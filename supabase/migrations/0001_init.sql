-- =====================================================================
-- NAIGRASE : Naître, Grandir et Servir Ensemble
-- Schéma Supabase (Postgres + Auth + Storage)
-- À exécuter dans Supabase > SQL Editor (ou via `supabase db push`).
-- =====================================================================

create extension if not exists pgcrypto; -- sur Supabase : schéma "extensions"

-- ---------------------------------------------------------------------
-- 1. Types
-- ---------------------------------------------------------------------
do $$ begin
  create type public.event_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

do $$ begin
  -- pending = En attente, validated = Validée, used = Utilisée, cancelled = Annulée
  create type public.reservation_status as enum ('pending', 'validated', 'used', 'cancelled');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- 2. Administrateurs
-- Un compte Supabase Auth devient admin quand son id est dans cette table.
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- 3. Contenu éditable (C'EST QUOI, VISION, MISSION, contacts...)
-- ---------------------------------------------------------------------
create table if not exists public.site_content (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. Fondateurs
-- ---------------------------------------------------------------------
create table if not exists public.founders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. Événements
-- ---------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,                       -- Thème / Titre
  location text not null default '',
  starts_at timestamptz not null,            -- Date et heure
  description text not null default '',
  poster_url text,                           -- Affiche (Storage)
  max_places int check (max_places is null or max_places > 0), -- null = illimité
  status public.event_status not null default 'draft',
  requires_reservation boolean not null default false,
  reservations_closed boolean not null default false,          -- fermeture manuelle
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists events_status_starts_idx on public.events (status, starts_at);

-- ---------------------------------------------------------------------
-- 6. Types de billets (préparé pour plus tard : VIP, Standard...)
-- Aujourd'hui : chaque événement reçoit automatiquement 1 type "Standard"
-- gratuit (is_default = true). Le front n'utilise que celui-là.
-- ---------------------------------------------------------------------
create table if not exists public.ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null default 'Standard',
  price numeric(12, 2) not null default 0 check (price >= 0),
  currency text not null default 'CDF' check (currency in ('CDF', 'USD')), -- Franc congolais ou dollar US
  max_places int check (max_places is null or max_places > 0), -- null = limité seulement par l'événement
  benefits text[] not null default '{}',     -- Avantages
  is_default boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists ticket_types_event_idx on public.ticket_types (event_id);
create unique index if not exists ticket_types_one_default_idx
  on public.ticket_types (event_id) where is_default;

-- ---------------------------------------------------------------------
-- 7. Réservations
-- ---------------------------------------------------------------------
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),     -- encodé dans le QR code
  event_id uuid not null references public.events (id) on delete cascade,
  ticket_type_id uuid references public.ticket_types (id) on delete set null,
  full_name text not null check (char_length(full_name) between 2 and 120),
  whatsapp text not null check (char_length(whatsapp) between 6 and 30),
  places int not null default 1 check (places between 1 and 20),
  ticket_number text not null unique,
  status public.reservation_status not null default 'pending',
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists reservations_event_idx on public.reservations (event_id, created_at desc);

-- ---------------------------------------------------------------------
-- 8. Triggers
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists events_touch on public.events;
create trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

-- Crée le type de billet "Standard" gratuit par défaut pour chaque événement.
create or replace function public.create_default_ticket_type()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.ticket_types (event_id, name, price, is_default)
  values (new.id, 'Standard', 0, true);
  return new;
end $$;

drop trigger if exists events_default_ticket_type on public.events;
create trigger events_default_ticket_type after insert on public.events
  for each row execute function public.create_default_ticket_type();

-- ---------------------------------------------------------------------
-- 9. Vue / fonctions de calcul des places
-- ---------------------------------------------------------------------
create or replace function public.event_reserved_places(p_event_id uuid)
returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(places), 0)::int
  from public.reservations
  where event_id = p_event_id and status <> 'cancelled';
$$;

-- Événements publiés + places restantes + état de réservation (vitrine).
create or replace function public.get_published_events()
returns table (
  id uuid,
  title text,
  location text,
  starts_at timestamptz,
  description text,
  poster_url text,
  max_places int,
  requires_reservation boolean,
  reservations_closed boolean,
  reserved_places int,
  remaining_places int,
  reservation_open boolean
)
language sql stable security definer set search_path = public as $$
  select
    e.id, e.title, e.location, e.starts_at, e.description, e.poster_url,
    e.max_places, e.requires_reservation, e.reservations_closed,
    r.reserved,
    case when e.max_places is null then null else greatest(e.max_places - r.reserved, 0) end,
    (e.requires_reservation
      and not e.reservations_closed
      and e.starts_at > now()
      and (e.max_places is null or e.max_places - r.reserved > 0))
  from public.events e
  cross join lateral (select public.event_reserved_places(e.id) as reserved) r
  where e.status = 'published'
  order by (e.starts_at < now()), case when e.starts_at >= now() then e.starts_at end asc, e.starts_at desc;
$$;

-- ---------------------------------------------------------------------
-- 10. Réserver (appelé par la vitrine, sans compte)
-- Vérifie : publié, réservation ON, non fermée, date non passée, places dispo.
-- ---------------------------------------------------------------------
create or replace function public.create_reservation(
  p_event_id uuid,
  p_full_name text,
  p_whatsapp text,
  p_places int default 1
)
returns table (
  id uuid,
  ticket_number text,
  full_name text,
  whatsapp text,
  places int,
  status public.reservation_status,
  created_at timestamptz,
  event_id uuid,
  event_title text,
  event_location text,
  event_starts_at timestamptz,
  ticket_type_name text
)
language plpgsql security definer set search_path = public, extensions as $$
#variable_conflict use_column
declare
  v_event public.events%rowtype;
  v_reserved int;
  v_type_id uuid;
  v_type_name text;
  v_number text;
  v_res public.reservations%rowtype;
begin
  p_full_name := btrim(coalesce(p_full_name, ''));
  p_whatsapp := btrim(coalesce(p_whatsapp, ''));

  if char_length(p_full_name) < 2 then
    raise exception 'Merci d''indiquer votre nom complet.' using errcode = 'P0001';
  end if;
  if p_whatsapp !~ '^\+?[0-9 ().-]{6,30}$' then
    raise exception 'Numéro WhatsApp invalide.' using errcode = 'P0001';
  end if;
  if p_places is null or p_places < 1 or p_places > 20 then
    raise exception 'Nombre de places invalide (1 à 20).' using errcode = 'P0001';
  end if;

  -- Verrou sur l'événement : évite la survente en cas de réservations simultanées.
  select * into v_event from public.events e where e.id = p_event_id for update;

  if not found or v_event.status <> 'published' then
    raise exception 'Événement introuvable.' using errcode = 'P0001';
  end if;
  if not v_event.requires_reservation then
    raise exception 'Cet événement ne nécessite pas de réservation.' using errcode = 'P0001';
  end if;
  if v_event.reservations_closed or v_event.starts_at <= now() then
    raise exception 'Les réservations sont fermées pour cet événement.' using errcode = 'P0001';
  end if;

  v_reserved := public.event_reserved_places(v_event.id);
  if v_event.max_places is not null and v_reserved + p_places > v_event.max_places then
    if v_event.max_places - v_reserved <= 0 then
      raise exception 'Désolé, cet événement est complet.' using errcode = 'P0001';
    end if;
    raise exception 'Il ne reste que % place(s).', v_event.max_places - v_reserved using errcode = 'P0001';
  end if;

  select t.id, t.name into v_type_id, v_type_name
  from public.ticket_types t where t.event_id = v_event.id and t.is_default limit 1;

  -- Numéro de ticket unique lisible : NGR-XXXXXX
  loop
    v_number := 'NGR-' || substr(translate(upper(encode(gen_random_bytes(9), 'base64')), '+/=0O1I', 'XYZ'), 1, 6);
    exit when not exists (select 1 from public.reservations r where r.ticket_number = v_number);
  end loop;

  insert into public.reservations (event_id, ticket_type_id, full_name, whatsapp, places, ticket_number)
  values (v_event.id, v_type_id, p_full_name, p_whatsapp, p_places, v_number)
  returning * into v_res;

  return query select
    v_res.id, v_res.ticket_number, v_res.full_name, v_res.whatsapp, v_res.places,
    v_res.status, v_res.created_at, v_event.id, v_event.title, v_event.location,
    v_event.starts_at, coalesce(v_type_name, 'Standard');
end $$;

-- Lecture d'un ticket par son id (UUID non devinable) pour la page /ticket/[id].
create or replace function public.get_ticket(p_id uuid)
returns table (
  id uuid,
  ticket_number text,
  full_name text,
  whatsapp text,
  places int,
  status public.reservation_status,
  created_at timestamptz,
  event_id uuid,
  event_title text,
  event_location text,
  event_starts_at timestamptz,
  ticket_type_name text
)
language sql stable security definer set search_path = public as $$
  select r.id, r.ticket_number, r.full_name, r.whatsapp, r.places, r.status, r.created_at,
         e.id, e.title, e.location, e.starts_at, coalesce(t.name, 'Standard')
  from public.reservations r
  join public.events e on e.id = r.event_id
  left join public.ticket_types t on t.id = r.ticket_type_id
  where r.id = p_id;
$$;

-- ---------------------------------------------------------------------
-- 11. Row Level Security
-- ---------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.site_content enable row level security;
alter table public.founders enable row level security;
alter table public.events enable row level security;
alter table public.ticket_types enable row level security;
alter table public.reservations enable row level security;

-- admins : un admin peut voir la liste
drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select to authenticated using (public.is_admin());

-- site_content : lecture publique, écriture admin
drop policy if exists "content public read" on public.site_content;
create policy "content public read" on public.site_content for select using (true);
drop policy if exists "content admin write" on public.site_content;
create policy "content admin write" on public.site_content for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- founders : lecture publique, écriture admin
drop policy if exists "founders public read" on public.founders;
create policy "founders public read" on public.founders for select using (true);
drop policy if exists "founders admin write" on public.founders;
create policy "founders admin write" on public.founders for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- events : public voit seulement les publiés, admin voit tout
drop policy if exists "events public read" on public.events;
create policy "events public read" on public.events for select
  using (status = 'published' or public.is_admin());
drop policy if exists "events admin write" on public.events;
create policy "events admin write" on public.events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ticket_types : public voit ceux des événements publiés
drop policy if exists "ticket types public read" on public.ticket_types;
create policy "ticket types public read" on public.ticket_types for select
  using (public.is_admin() or exists (
    select 1 from public.events e where e.id = event_id and e.status = 'published'));
drop policy if exists "ticket types admin write" on public.ticket_types;
create policy "ticket types admin write" on public.ticket_types for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- reservations : JAMAIS lisibles publiquement (données personnelles).
-- Création publique uniquement via create_reservation(), lecture via get_ticket().
drop policy if exists "reservations admin all" on public.reservations;
create policy "reservations admin all" on public.reservations for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Droits d'exécution des fonctions
revoke all on function public.create_reservation(uuid, text, text, int) from public;
grant execute on function public.create_reservation(uuid, text, text, int) to anon, authenticated;
grant execute on function public.get_ticket(uuid) to anon, authenticated;
grant execute on function public.get_published_events() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
revoke all on function public.event_reserved_places(uuid) from public, anon;
grant execute on function public.event_reserved_places(uuid) to authenticated;
revoke all on function public.create_default_ticket_type() from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 12. Storage : bucket public "media" (affiches + photos des fondateurs)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select
  using (bucket_id = 'media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ---------------------------------------------------------------------
-- 13. Contenu par défaut
-- ---------------------------------------------------------------------
insert into public.site_content (key, value) values
  ('cest_quoi', 'Une communauté de jeunes qui ont décidé de ne plus marcher seuls, mais de naître, grandir et servir ensemble.'),
  ('vision', 'Nous sommes convaincus que Dieu ne veut pas seulement que nous soyons nés de nouveau, mais aussi que nous grandissions en Lui, et qu''après avoir grandi, nous Le servions. Et surtout, que nous ne le fassions pas seuls, mais ensemble.'),
  ('mission', 'Servir ensemble, c''est partager les peines comme les bons moments, partager les réussites comme les échecs, surmonter les épreuves ensemble, et surtout partager l''amour du prochain, qui est parmi les commandements de notre Seigneur Jésus-Christ.'),
  ('hero_description', 'Une communauté de jeunes chrétiens qui avancent ensemble : naître de nouveau, grandir dans la foi et servir les autres.'),
  ('contact_email', ''),
  ('contact_phone', ''),
  ('whatsapp', ''),
  ('facebook', ''),
  ('instagram', ''),
  ('tiktok', ''),
  ('youtube', '')
on conflict (key) do nothing;
