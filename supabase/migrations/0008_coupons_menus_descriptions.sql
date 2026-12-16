-- Owner-built coupons, structured menus, and a marker that separates a
-- description DineBranson generated from one the business wrote.

-- ---------------------------------------------------------------- descriptions
alter table public.restaurants
  add column if not exists description_source text not null default 'owner'
    check (description_source in ('owner', 'auto'));
comment on column public.restaurants.description_source is
  'auto = built by DineBranson from facts already on the listing. owner = written by the business. The generator only ever touches auto rows.';

-- -------------------------------------------------------------------- coupons
create table if not exists public.business_coupons (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  title text not null check (length(btrim(title)) between 3 and 80),
  details text check (length(details) <= 400),
  code text check (length(btrim(code)) between 1 and 24),
  terms text check (length(terms) <= 600),
  -- what the deal is worth, so it can be rendered and marked up consistently
  discount_kind text not null default 'other'
    check (discount_kind in ('percent', 'amount', 'bogo', 'freebie', 'other')),
  discount_value numeric(8,2) check (discount_value >= 0),
  -- the window the coupon runs live on the site
  starts_on date,
  ends_on date,
  -- when it may actually be redeemed: 0 = Sunday .. 6 = Saturday, null = any day
  valid_days smallint[] check (valid_days is null or (
    array_length(valid_days, 1) between 1 and 7 and valid_days <@ array[0,1,2,3,4,5,6]::smallint[])),
  valid_from_time time,
  valid_to_time time,
  redemption_limit integer check (redemption_limit > 0),
  per_person_limit integer check (per_person_limit > 0),
  status text not null default 'draft' check (status in ('draft', 'live', 'paused')),
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coupon_dates check (ends_on is null or starts_on is null or ends_on >= starts_on),
  constraint coupon_times check (valid_to_time is null or valid_from_time is null or valid_to_time > valid_from_time)
);
create index if not exists business_coupons_restaurant_idx on public.business_coupons (restaurant_id, sort);
create index if not exists business_coupons_live_idx on public.business_coupons (status, starts_on, ends_on);

-- Live now: published, started, and not finished. Used by the public site.
create or replace function public.coupon_running(c public.business_coupons)
returns boolean language sql immutable as $$
  select c.status = 'live'
     and (c.starts_on is null or c.starts_on <= current_date)
     and (c.ends_on is null or c.ends_on >= current_date);
$$;

alter table public.business_coupons enable row level security;
create policy "public read running coupons" on public.business_coupons for select
  using (public.coupon_running(business_coupons) or public.is_owner(restaurant_id));
create policy "owners add coupons" on public.business_coupons for insert to authenticated
  with check (public.is_owner(restaurant_id));
create policy "owners edit coupons" on public.business_coupons for update to authenticated
  using (public.is_owner(restaurant_id)) with check (public.is_owner(restaurant_id));
create policy "owners remove coupons" on public.business_coupons for delete to authenticated
  using (public.is_owner(restaurant_id));
revoke insert, update, delete on public.business_coupons from anon;

-- Ten live coupons per restaurant is plenty and keeps the listing readable.
create or replace function public.coupon_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.business_coupons c where c.restaurant_id = new.restaurant_id) >= 10 then
    raise exception 'coupon limit reached';
  end if;
  return new;
end;
$$;
drop trigger if exists coupon_limit on public.business_coupons;
create trigger coupon_limit before insert on public.business_coupons
  for each row execute function public.coupon_limit();

-- ---------------------------------------------------------------------- menus
create table if not exists public.menus (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null check (length(btrim(name)) between 2 and 60),
  note text check (length(note) <= 300),
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists menus_restaurant_idx on public.menus (restaurant_id, sort);

create table if not exists public.menu_sections (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.menus(id) on delete cascade,
  name text not null check (length(btrim(name)) between 2 and 60),
  note text check (length(note) <= 300),
  sort integer not null default 0
);
create index if not exists menu_sections_menu_idx on public.menu_sections (menu_id, sort);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.menu_sections(id) on delete cascade,
  name text not null check (length(btrim(name)) between 2 and 80),
  description text check (length(description) <= 300),
  price numeric(8,2) check (price >= 0),
  -- schema.org suitableForDiet maps straight off these
  diet text[] check (diet is null or diet <@ array['vegetarian','vegan','gluten-free','dairy-free','halal','kosher','low-calorie']),
  spicy boolean not null default false,
  popular boolean not null default false,
  sort integer not null default 0
);
create index if not exists menu_items_section_idx on public.menu_items (section_id, sort);

alter table public.menus enable row level security;
alter table public.menu_sections enable row level security;
alter table public.menu_items enable row level security;

create policy "public read menus" on public.menus for select using (true);
create policy "owners manage menus" on public.menus for all to authenticated
  using (public.is_owner(restaurant_id)) with check (public.is_owner(restaurant_id));

create policy "public read menu sections" on public.menu_sections for select using (true);
create policy "owners manage menu sections" on public.menu_sections for all to authenticated
  using (exists (select 1 from public.menus m where m.id = menu_id and public.is_owner(m.restaurant_id)))
  with check (exists (select 1 from public.menus m where m.id = menu_id and public.is_owner(m.restaurant_id)));

create policy "public read menu items" on public.menu_items for select using (true);
create policy "owners manage menu items" on public.menu_items for all to authenticated
  using (exists (select 1 from public.menu_sections s join public.menus m on m.id = s.menu_id
                 where s.id = section_id and public.is_owner(m.restaurant_id)))
  with check (exists (select 1 from public.menu_sections s join public.menus m on m.id = s.menu_id
                      where s.id = section_id and public.is_owner(m.restaurant_id)));

revoke insert, update, delete on public.menus, public.menu_sections, public.menu_items from anon;
