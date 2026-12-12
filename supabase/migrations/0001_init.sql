-- DineBranson schema. Public reads go through row-level security;
-- leads are write-only from the site through one function.

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  old_id integer unique,               -- 4-digit ID from the old site, kept for redirects
  slug text not null unique,
  name text not null,
  town text not null default 'branson',
  cuisines text[] not null default '{}',
  status text not null default 'published' check (status in ('published','closed','hidden')),
  description text,
  phone text,
  website text,
  address text,
  hours text,
  offer text,
  claimed boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.restaurant_owners (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);
create index on public.restaurant_owners (user_id);

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_name text not null,
  contact_phone text not null,
  role_at_restaurant text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  unique (restaurant_id, user_id)
);
create index on public.claims (user_id);

create table public.edit_log (
  id bigint generated always as identity primary key,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid,
  changes jsonb not null,
  created_at timestamptz not null default now()
);
create index on public.edit_log (restaurant_id);

create table public.leads (
  id uuid primary key,
  status text not null default 'partial' check (status in ('partial','complete')),
  first_name text,
  phone text,
  email text,
  when_coming text,
  party_size text,
  senior text,
  sms_consent boolean not null default false,
  sms_consent_text text,
  newsletter boolean not null default false,
  extras jsonb not null default '{}',
  source jsonb not null default '{}',
  forwarded_at timestamptz,            -- set when the lead is pushed to the sales system
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.restaurants enable row level security;
alter table public.restaurant_owners enable row level security;
alter table public.claims enable row level security;
alter table public.edit_log enable row level security;
alter table public.leads enable row level security;

-- Anyone can read published and closed listings.
create policy "public read" on public.restaurants for select
  using (status in ('published','closed'));

-- Owners can edit their own listing, limited to the columns granted below.
create policy "owners update" on public.restaurants for update to authenticated
  using (exists (select 1 from public.restaurant_owners o where o.restaurant_id = restaurants.id and o.user_id = (select auth.uid())))
  with check (exists (select 1 from public.restaurant_owners o where o.restaurant_id = restaurants.id and o.user_id = (select auth.uid())));

revoke insert, update, delete on public.restaurants from anon, authenticated;
grant update (description, phone, website, hours, offer, updated_at) on public.restaurants to authenticated;

create policy "see own ownerships" on public.restaurant_owners for select to authenticated
  using (user_id = (select auth.uid()));

create policy "see own claims" on public.claims for select to authenticated
  using (user_id = (select auth.uid()));
create policy "file own claim" on public.claims for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');
revoke update, delete on public.claims from anon, authenticated;

create policy "owners log edits" on public.edit_log for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.restaurant_owners o where o.restaurant_id = edit_log.restaurant_id and o.user_id = (select auth.uid())));

-- Leads: no direct table access from the site. One function saves or updates a
-- lead by its unguessable ID, so a visitor can only ever touch their own row.
revoke all on public.leads from anon, authenticated;

create or replace function public.save_lead(p_id uuid, p jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if length(p::text) > 8000 then
    raise exception 'payload too large';
  end if;
  insert into public.leads as l (id, status, first_name, phone, email, when_coming, party_size, senior,
                                 sms_consent, sms_consent_text, newsletter, extras, source)
  values (
    p_id,
    coalesce(nullif(p->>'status',''), 'partial'),
    left(p->>'first_name', 80), left(p->>'phone', 30), left(p->>'email', 200),
    left(p->>'when_coming', 40), left(p->>'party_size', 20), left(p->>'senior', 10),
    coalesce((p->>'sms_consent')::boolean, false), left(p->>'sms_consent_text', 1000),
    coalesce((p->>'newsletter')::boolean, false),
    coalesce(p->'extras', '{}'::jsonb), coalesce(p->'source', '{}'::jsonb)
  )
  on conflict (id) do update set
    status = case when l.status = 'complete' then 'complete' else excluded.status end,
    first_name = coalesce(excluded.first_name, l.first_name),
    phone = coalesce(excluded.phone, l.phone),
    email = coalesce(excluded.email, l.email),
    when_coming = coalesce(excluded.when_coming, l.when_coming),
    party_size = coalesce(excluded.party_size, l.party_size),
    senior = coalesce(excluded.senior, l.senior),
    sms_consent = l.sms_consent or excluded.sms_consent,
    sms_consent_text = coalesce(excluded.sms_consent_text, l.sms_consent_text),
    newsletter = l.newsletter or excluded.newsletter,
    extras = l.extras || excluded.extras,
    updated_at = now();
end;
$$;
revoke all on function public.save_lead(uuid, jsonb) from public;
grant execute on function public.save_lead(uuid, jsonb) to anon, authenticated;

-- Staff approve a claim from the Supabase dashboard (or a future admin screen).
create or replace function public.approve_claim(p_claim uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare c public.claims;
begin
  select * into c from public.claims where id = p_claim;
  if not found then raise exception 'claim not found'; end if;
  update public.claims set status = 'approved', decided_at = now() where id = p_claim;
  insert into public.restaurant_owners (restaurant_id, user_id) values (c.restaurant_id, c.user_id)
    on conflict do nothing;
  update public.restaurants set claimed = true where id = c.restaurant_id;
end;
$$;
revoke all on function public.approve_claim(uuid) from public, anon, authenticated;
