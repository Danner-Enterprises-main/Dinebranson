-- Owner portal build-out: richer listing fields, photos, reviews and staff moderation.

-- 1. Listing fields owners can edit -------------------------------------------------
alter table public.restaurants
  add column if not exists zip text,
  add column if not exists phone_alt text,
  add column if not exists menu_url text,
  add column if not exists price text check (price in ('$','$$','$$$','$$$$')),
  add column if not exists features text[] not null default '{}',
  add column if not exists hours_json jsonb;

alter table public.restaurants add constraint restaurants_town_known check (town in (
  'branson','branson-west','forsyth','hollister','indian-point','kimberling-city',
  'reeds-spring','ridgedale','shell-knob','taneyville','walnut-shade'));
alter table public.restaurants add constraint restaurants_features_known check (features <@ array[
  'kid-friendly','outdoor-seating','live-music','takeout','delivery','reservations','groups',
  'full-bar','breakfast-all-day','buffet','lake-view','gluten-free-options','vegetarian-options','open-late']::text[]);

grant update (address, zip, town, phone_alt, menu_url, price, features, hours_json) on public.restaurants to authenticated;

create or replace function public.is_owner(p_restaurant uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.restaurant_owners o
                 where o.restaurant_id = p_restaurant and o.user_id = (select auth.uid()));
$$;
revoke all on function public.is_owner(uuid) from public, anon;
grant execute on function public.is_owner(uuid) to authenticated;

-- 2. Photos -------------------------------------------------------------------------
create table public.restaurant_photos (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  path text not null unique,           -- storage path: {restaurant_id}/{file}
  caption text,
  sort integer not null default 0,
  uploaded_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index on public.restaurant_photos (restaurant_id, sort);
alter table public.restaurant_photos enable row level security;
create policy "public read photos" on public.restaurant_photos for select using (true);
create policy "owners add photos" on public.restaurant_photos for insert to authenticated
  with check (public.is_owner(restaurant_id) and path like restaurant_id::text || '/%');
create policy "owners edit photos" on public.restaurant_photos for update to authenticated
  using (public.is_owner(restaurant_id)) with check (public.is_owner(restaurant_id));
create policy "owners remove photos" on public.restaurant_photos for delete to authenticated
  using (public.is_owner(restaurant_id));
revoke insert, update, delete on public.restaurant_photos from anon;
revoke update on public.restaurant_photos from authenticated;
grant update (caption, sort) on public.restaurant_photos to authenticated;

create or replace function public.photo_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.restaurant_photos p where p.restaurant_id = new.restaurant_id) >= 24 then
    raise exception 'photo limit reached';
  end if;
  return new;
end;
$$;
create trigger photo_limit before insert on public.restaurant_photos
  for each row execute function public.photo_limit();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('restaurant-photos', 'restaurant-photos', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "owners upload restaurant photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'restaurant-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_owner(((storage.foldername(name))[1])::uuid));
create policy "owners see own restaurant photos" on storage.objects for select to authenticated
  using (bucket_id = 'restaurant-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_owner(((storage.foldername(name))[1])::uuid));
create policy "owners delete restaurant photos" on storage.objects for delete to authenticated
  using (bucket_id = 'restaurant-photos'
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and public.is_owner(((storage.foldername(name))[1])::uuid));

-- 3. Reviews ------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  title text,
  body text not null,
  author_name text not null,
  author_email text not null,          -- never shown publicly
  visited text,                        -- e.g. 2026-11
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  owner_reply text,
  owner_reply_at timestamptz,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index on public.reviews (restaurant_id, status, created_at desc);
create unique index reviews_one_per_email on public.reviews (restaurant_id, lower(author_email));
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select (id, restaurant_id, rating, title, body, author_name, visited, status, owner_reply, owner_reply_at, created_at)
  on public.reviews to anon, authenticated;
create policy "public read approved reviews" on public.reviews for select using (status = 'approved');

create or replace function public.submit_review(p jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_restaurant uuid;
  v_email text := lower(trim(coalesce(p->>'email','')));
  v_name text := trim(coalesce(p->>'name',''));
  v_body text := trim(coalesce(p->>'body',''));
  v_rating int := (p->>'rating')::int;
begin
  if length(p::text) > 6000 then return 'invalid'; end if;
  select id into v_restaurant from public.restaurants where slug = p->>'slug' and status = 'published';
  if v_restaurant is null then return 'invalid'; end if;
  if v_rating is null or v_rating < 1 or v_rating > 5 then return 'invalid'; end if;
  if length(v_name) < 2 or length(v_body) < 20 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return 'invalid'; end if;
  if (select count(*) from public.reviews r where lower(r.author_email) = v_email and r.created_at > now() - interval '1 day') >= 5 then
    return 'limit';
  end if;
  begin
    insert into public.reviews (restaurant_id, rating, title, body, author_name, author_email, visited)
    values (v_restaurant, v_rating, nullif(left(trim(coalesce(p->>'title','')), 100), ''), left(v_body, 2000),
            left(v_name, 60), left(v_email, 200), nullif(left(coalesce(p->>'visited',''), 7), ''));
  exception when unique_violation then
    return 'duplicate';
  end;
  return 'ok';
end;
$$;
revoke all on function public.submit_review(jsonb) from public;
grant execute on function public.submit_review(jsonb) to anon, authenticated;

create or replace function public.reply_review(p_review uuid, p_reply text)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.reviews;
begin
  select * into r from public.reviews where id = p_review and status = 'approved';
  if not found or not public.is_owner(r.restaurant_id) then raise exception 'not allowed'; end if;
  update public.reviews
     set owner_reply = nullif(left(trim(coalesce(p_reply,'')), 1000), ''),
         owner_reply_at = case when nullif(trim(coalesce(p_reply,'')), '') is null then null else now() end
   where id = p_review;
end;
$$;
revoke all on function public.reply_review(uuid, text) from public, anon;
grant execute on function public.reply_review(uuid, text) to authenticated;

-- 4. Staff moderation ---------------------------------------------------------------
create table public.staff (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table public.staff enable row level security;
revoke all on public.staff from anon, authenticated;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.email = lower(coalesce((select auth.jwt()) ->> 'email', '')));
$$;
revoke all on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;

create or replace function public.staff_queue()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  return jsonb_build_object(
    'claims', coalesce((select jsonb_agg(jsonb_build_object(
        'id', c.id, 'restaurant', r.name, 'slug', r.slug, 'listed_phone', r.phone,
        'contact_name', c.contact_name, 'contact_phone', c.contact_phone, 'role', c.role_at_restaurant,
        'email', u.email, 'created_at', c.created_at) order by c.created_at)
      from public.claims c join public.restaurants r on r.id = c.restaurant_id
      left join auth.users u on u.id = c.user_id where c.status = 'pending'), '[]'::jsonb),
    'reviews', coalesce((select jsonb_agg(jsonb_build_object(
        'id', v.id, 'restaurant', r.name, 'slug', r.slug, 'rating', v.rating, 'title', v.title, 'body', v.body,
        'author_name', v.author_name, 'author_email', v.author_email, 'visited', v.visited, 'created_at', v.created_at)
        order by v.created_at)
      from public.reviews v join public.restaurants r on r.id = v.restaurant_id where v.status = 'pending'), '[]'::jsonb));
end;
$$;
revoke all on function public.staff_queue() from public, anon;
grant execute on function public.staff_queue() to authenticated;

create or replace function public.staff_decide_review(p_id uuid, p_approve boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  update public.reviews set status = case when p_approve then 'approved' else 'rejected' end, decided_at = now()
   where id = p_id;
end;
$$;
revoke all on function public.staff_decide_review(uuid, boolean) from public, anon;
grant execute on function public.staff_decide_review(uuid, boolean) to authenticated;

create or replace function public.staff_decide_claim(p_id uuid, p_approve boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  if p_approve then
    perform public.approve_claim(p_id);
  else
    update public.claims set status = 'rejected', decided_at = now() where id = p_id;
  end if;
end;
$$;
revoke all on function public.staff_decide_claim(uuid, boolean) from public, anon;
grant execute on function public.staff_decide_claim(uuid, boolean) to authenticated;
