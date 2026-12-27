-- Ordubad Əmlak: əsas sxem (Supabase / PostgreSQL + PostGIS)
-- Supabase → SQL Editor-də bir dəfə bütöv icra edin.

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- ───────────── Tiplər ─────────────
create type public.deal_type       as enum ('sale', 'rent');
create type public.property_kind   as enum ('apartment', 'house', 'land', 'commercial', 'office');
create type public.property_status as enum ('pending', 'active', 'paused', 'closed', 'rejected');

-- ───────────── Profillər ─────────────
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null default '',
  phone      text not null default '',
  role       text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80),
                  left(coalesce(new.raw_user_meta_data ->> 'phone', ''), 20));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ───────────── Elanlar ─────────────
create table public.properties (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 10 and 120),
  description   text not null check (char_length(description) between 20 and 4000),
  deal          public.deal_type not null,
  kind          public.property_kind not null,
  price         bigint not null check (price > 0),              -- AZN
  rooms         smallint check (rooms between 1 and 50),
  area_m2       numeric(10, 1) check (area_m2 > 0),
  land_sot      numeric(10, 2) check (land_sot > 0),
  floor         smallint,
  floors_total  smallint check (floors_total between 1 and 100),
  city          text not null,                                  -- 'ordubad', 'naxcivan', ...
  district      text not null default '',                       -- məhəllə / kənd
  address       text not null default '',
  lat           double precision not null check (lat between 38.3 and 42.0),
  lng           double precision not null check (lng between 44.7 and 50.7),
  location      extensions.geography(point, 4326) generated always as
                  (extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography) stored,
  features      text[] not null default '{}',                   -- 'kupca', 'temirli', ...
  contact_name  text not null check (char_length(contact_name) between 2 and 80),
  contact_phone text not null check (contact_phone ~ '^\+994[0-9]{9}$'),
  status        public.property_status not null default 'pending',
  views         integer not null default 0,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (area_m2 is not null or land_sot is not null),
  check (floor is null or floors_total is null or floor <= floors_total)
);

create table public.property_images (
  id          bigint generated always as identity primary key,
  property_id uuid not null references public.properties (id) on delete cascade,
  key         text not null,                                    -- R2 açarı, uzantısız: properties/<user>/<uuid>
  position    smallint not null default 0,
  unique (property_id, key)
);

-- Xəritə sorğuları GiST indeksindən istifadə edir
create index properties_location_gix on public.properties using gist (location) where status = 'active';
create index properties_filter_idx   on public.properties (city, deal, kind, price) where status = 'active';
create index properties_recent_idx   on public.properties (published_at desc) where status = 'active';
create index properties_price_idx    on public.properties (price) where status = 'active';
create index properties_owner_idx    on public.properties (owner_id, created_at desc);
create index properties_text_idx     on public.properties using gin
  ((title || ' ' || district || ' ' || address) extensions.gin_trgm_ops) where status = 'active';
create index property_images_idx     on public.property_images (property_id, position);

-- ───────────── Slug, status və tarix qaydaları ─────────────
create function public.slugify(t text) returns text
language sql immutable set search_path = '' as $$
  select trim(both '-' from regexp_replace(
    translate(lower(translate(t, 'İIƏĞÖÜŞÇ', 'iieğöüşç')), 'əığöüşç', 'eigousc'),
    '[^a-z0-9]+', '-', 'g'));
$$;

create function public.properties_before_write() returns trigger
language plpgsql set search_path = '' as $$
declare trusted boolean := auth.uid() is null or public.is_admin();
begin
  if tg_op = 'INSERT' then
    new.slug := left(public.slugify(new.title), 70) || '-' || substr(replace(new.id::text, '-', ''), 1, 8);
    if not trusted then
      new.owner_id := auth.uid(); new.status := 'pending'; new.views := 0; new.published_at := null;
    end if;
  else
    new.slug := old.slug; new.id := old.id; new.created_at := old.created_at;
    if not trusted then
      new.owner_id := old.owner_id; new.published_at := old.published_at;
      -- Məzmun dəyişibsə, elan yenidən yoxlamaya düşür. Yalnız qiymət dəyişibsə, aktiv qalır.
      if (new.title, new.description, new.deal, new.kind, new.city, new.district, new.address, new.lat, new.lng,
          new.contact_name, new.contact_phone)
         is distinct from
         (old.title, old.description, old.deal, old.kind, old.city, old.district, old.address, old.lat, old.lng,
          old.contact_name, old.contact_phone) then
        new.status := 'pending';
      -- İstifadəçi elanı özü təsdiqləyə bilməz: yalnız dayandırıb yenidən aça və ya bağlaya bilər.
      elsif new.status is distinct from old.status
        and not (old.status = 'active' and new.status in ('paused', 'closed'))
        and not (old.status = 'paused' and new.status in ('active', 'closed'))
        and new.status <> 'pending' then
        raise exception 'status_not_allowed';
      end if;
    end if;
  end if;
  if new.status = 'active' and new.published_at is null then new.published_at := now(); end if;
  return new;
end $$;

create trigger properties_before_write before insert or update on public.properties
  for each row execute function public.properties_before_write();

-- Aktiv elana yeni şəkil əlavə olunanda da elan yoxlamaya qayıdır
create function public.images_after_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    update public.properties set status = 'pending' where id = new.property_id and status in ('active', 'paused');
  end if;
  return null;
end $$;
create trigger images_after_insert after insert on public.property_images
  for each row execute function public.images_after_insert();

-- ───────────── Row Level Security ─────────────
alter table public.profiles        enable row level security;
alter table public.properties      enable row level security;
alter table public.property_images enable row level security;

create policy "öz profili"            on public.profiles for select using (id = (select auth.uid()) or (select public.is_admin()));
create policy "öz profilini yenilə"   on public.profiles for update using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.profiles from anon, authenticated;
grant  update (full_name, phone) on public.profiles to authenticated;       -- rolu dəyişmək olmaz

create policy "aktiv və ya öz elanı"  on public.properties for select
  using (status = 'active' or owner_id = (select auth.uid()) or (select public.is_admin()));
create policy "elan əlavə et"         on public.properties for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "öz elanını yenilə"     on public.properties for update to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_admin()));
create policy "öz elanını sil"        on public.properties for delete to authenticated
  using (owner_id = (select auth.uid()) or (select public.is_admin()));

create policy "görünən elanın şəkli"  on public.property_images for select
  using (exists (select 1 from public.properties p where p.id = property_id));
create policy "öz şəklini əlavə et"   on public.property_images for insert to authenticated
  with check (key ~ ('^properties/' || (select auth.uid())::text || '/[0-9a-f-]{36}$')
    and exists (select 1 from public.properties p where p.id = property_id and p.owner_id = (select auth.uid())));
create policy "öz şəklini yenilə"     on public.property_images for update to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id and p.owner_id = (select auth.uid())))
  with check (key ~ ('^properties/' || (select auth.uid())::text || '/[0-9a-f-]{36}$')
    and exists (select 1 from public.properties p where p.id = property_id and p.owner_id = (select auth.uid())));
create policy "öz şəklini sil"        on public.property_images for delete to authenticated
  using (exists (select 1 from public.properties p where p.id = property_id
                 and (p.owner_id = (select auth.uid()) or (select public.is_admin()))));

-- ───────────── Axtarış RPC ─────────────
-- Ərazi:  p_min_lng, p_min_lat, p_max_lng, p_max_lat   (xəritədə görünən düzbucaqlı)
-- Radius: p_lat, p_lng, p_radius_m                     (nöqtədən məsafə, metrlə)
create function public.search_properties(
  p_deal public.deal_type default null, p_kind public.property_kind default null, p_city text default null, p_q text default null,
  p_price_min bigint default null, p_price_max bigint default null,
  p_rooms smallint[] default null,                               -- 5 = "5 və daha çox"
  p_area_min numeric default null, p_area_max numeric default null,
  p_min_lng float8 default null, p_min_lat float8 default null, p_max_lng float8 default null, p_max_lat float8 default null,
  p_lat float8 default null, p_lng float8 default null, p_radius_m float8 default null,
  p_sort text default 'new', p_limit int default 24, p_offset int default 0
) returns table (
  id uuid, slug text, title text, deal public.deal_type, kind public.property_kind, price bigint, rooms smallint,
  area_m2 numeric, land_sot numeric, floor smallint, floors_total smallint, city text, district text,
  lat float8, lng float8, features text[], published_at timestamptz, images text[], distance_m float8, total_count bigint
)
language plpgsql stable security invoker
set search_path = public, extensions
set plan_cache_mode = force_custom_plan                          -- hər filtr dəsti üçün uyğun indeks seçilsin
as $$
declare
  v_box    geometry  := case when p_min_lng is not null and p_min_lat is not null and p_max_lng is not null and p_max_lat is not null
                             then st_makeenvelope(p_min_lng, p_min_lat, p_max_lng, p_max_lat, 4326) end;
  v_center geography := case when p_lat is not null and p_lng is not null
                             then st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography end;
  v_radius float8    := least(p_radius_m, 50000);
  v_q      text      := nullif(replace(replace(replace(trim(p_q), '\', '\\'), '%', '\%'), '_', '\_'), '');
begin
  return query
  with hits as (
    select p.*, case when v_center is not null then st_distance(p.location, v_center) end as dist, count(*) over () as total
    from properties p
    where p.status = 'active'
      and (p_deal is null or p.deal = p_deal)
      and (p_kind is null or p.kind = p_kind)
      and (p_city is null or p.city = p_city)
      and (p_price_min is null or p.price >= p_price_min)
      and (p_price_max is null or p.price <= p_price_max)
      and (p_area_min is null or p.area_m2 >= p_area_min)
      and (p_area_max is null or p.area_m2 <= p_area_max)
      and (p_rooms is null or p.rooms = any (p_rooms) or (5 = any (p_rooms) and p.rooms >= 5))
      and (v_q is null or (p.title || ' ' || p.district || ' ' || p.address) ilike '%' || v_q || '%')
      and (v_box is null or (p.location && v_box::geography
           and p.lng between p_min_lng and p_max_lng and p.lat between p_min_lat and p_max_lat))
      and (v_center is null or v_radius is null or st_dwithin(p.location, v_center, v_radius))
    order by
      case when p_sort = 'price_asc'  then p.price end asc,
      case when p_sort = 'price_desc' then p.price end desc,
      case when p_sort = 'near' and v_center is not null then st_distance(p.location, v_center) end asc,
      p.published_at desc, p.id
    limit least(greatest(p_limit, 1), 500) offset greatest(p_offset, 0)
  )
  select h.id, h.slug, h.title, h.deal, h.kind, h.price, h.rooms, h.area_m2, h.land_sot, h.floor, h.floors_total, h.city, h.district,
         h.lat, h.lng, h.features, h.published_at,
         array(select i.key from property_images i where i.property_id = h.id order by i.position limit 5),
         h.dist, h.total
  from hits h
  order by
    case when p_sort = 'price_asc'  then h.price end asc,
    case when p_sort = 'price_desc' then h.price end desc,
    case when p_sort = 'near' then h.dist end asc,
    h.published_at desc, h.id;
end $$;

-- Baxış sayğacı (ISR səhifəsindən brauzer çağırır)
create function public.increment_views(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  update public.properties set views = views + 1 where id = p_id and status = 'active';
$$;

grant execute on function public.search_properties to anon, authenticated;
grant execute on function public.increment_views(uuid) to anon, authenticated;
