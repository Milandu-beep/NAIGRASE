-- =====================================================================
-- NAIGRASE : 0002 — Nouveautés (types d'activité), gratuit / payant,
-- catégories de billets (Standard, VIP, VVIP…) choisies à la réservation.
-- =====================================================================

-- 1. Type d'activité + payant ----------------------------------------
alter table public.events
  add column if not exists category text not null default 'autre',
  add column if not exists is_paid boolean not null default false;

do $$ begin
  alter table public.events add constraint events_category_check
    check (category in ('conference', 'atelier', 'echange', 'priere', 'concert', 'autre'));
exception when duplicate_object then null; end $$;

-- 2. Catégories de billets -------------------------------------------
-- style : apparence du billet généré (standard, vip, vvip)
alter table public.ticket_types
  add column if not exists style text not null default 'standard';

do $$ begin
  alter table public.ticket_types add constraint ticket_types_style_check
    check (style in ('standard', 'vip', 'vvip'));
exception when duplicate_object then null; end $$;

-- Montant enregistré au moment de la réservation (le prix peut changer ensuite)
alter table public.reservations
  add column if not exists unit_price numeric(12, 2) not null default 0,
  add column if not exists currency text not null default 'CDF';

-- 3. Places déjà prises par catégorie de billet -----------------------
create or replace function public.ticket_type_reserved_places(p_ticket_type_id uuid)
returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(places), 0)::int
  from public.reservations
  where ticket_type_id = p_ticket_type_id and status <> 'cancelled';
$$;
revoke all on function public.ticket_type_reserved_places(uuid) from public, anon;
grant execute on function public.ticket_type_reserved_places(uuid) to authenticated;

-- 4. Vitrine : événements publiés + billets disponibles ---------------
-- Nouvelle fonction (l'ancienne get_published_events reste en place, inutilisée).
create or replace function public.list_published_events()
returns table (
  id uuid, title text, location text, starts_at timestamptz, description text, poster_url text,
  category text, is_paid boolean,
  max_places int, requires_reservation boolean, reservations_closed boolean,
  reserved_places int, remaining_places int, reservation_open boolean,
  ticket_types jsonb
)
language sql stable security definer set search_path = public as $$
  select
    e.id, e.title, e.location, e.starts_at, e.description, e.poster_url,
    e.category, e.is_paid,
    e.max_places, e.requires_reservation, e.reservations_closed,
    r.reserved,
    case when e.max_places is null then null else greatest(e.max_places - r.reserved, 0) end,
    (e.requires_reservation
      and not e.reservations_closed
      and e.starts_at > now()
      and (e.max_places is null or e.max_places - r.reserved > 0)),
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id, 'name', t.name, 'price', t.price, 'currency', t.currency,
        'style', t.style, 'benefits', t.benefits, 'max_places', t.max_places,
        'remaining', case when t.max_places is null then null
                     else greatest(t.max_places - public.ticket_type_reserved_places(t.id), 0) end
      ) order by t.sort_order, t.price)
      from public.ticket_types t where t.event_id = e.id
    ), '[]'::jsonb)
  from public.events e
  cross join lateral (select public.event_reserved_places(e.id) as reserved) r
  where e.status = 'published'
  order by (e.starts_at < now()), case when e.starts_at >= now() then e.starts_at end asc, e.starts_at desc;
$$;
grant execute on function public.list_published_events() to anon, authenticated;

-- 5. Réservation avec choix du billet ---------------------------------
create or replace function public.reserve_billet(
  p_event_id uuid,
  p_full_name text,
  p_whatsapp text,
  p_places int default 1,
  p_ticket_type_id uuid default null
)
returns table (
  id uuid, ticket_number text, full_name text, whatsapp text, places int,
  status public.reservation_status, created_at timestamptz, event_id uuid,
  event_title text, event_location text, event_starts_at timestamptz, event_category text,
  ticket_type_name text, ticket_style text, unit_price numeric, currency text, benefits text[]
)
language plpgsql security definer set search_path = public, extensions as $$
#variable_conflict use_column
declare
  v_event public.events%rowtype;
  v_type public.ticket_types%rowtype;
  v_reserved int;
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

  select * into v_event from public.events e where e.id = p_event_id for update;

  if not found or v_event.status <> 'published' then
    raise exception 'Événement introuvable.' using errcode = 'P0001';
  end if;
  if not v_event.requires_reservation then
    raise exception 'Cette activité ne nécessite pas de réservation.' using errcode = 'P0001';
  end if;
  if v_event.reservations_closed or v_event.starts_at <= now() then
    raise exception 'Les réservations sont fermées pour cette activité.' using errcode = 'P0001';
  end if;

  -- Billet choisi (ou billet par défaut / le moins cher)
  if p_ticket_type_id is not null then
    select * into v_type from public.ticket_types t where t.id = p_ticket_type_id and t.event_id = v_event.id;
    if not found then
      raise exception 'Catégorie de billet introuvable.' using errcode = 'P0001';
    end if;
  else
    select * into v_type from public.ticket_types t where t.event_id = v_event.id
    order by t.is_default desc, t.sort_order, t.price limit 1;
  end if;

  v_reserved := public.event_reserved_places(v_event.id);
  if v_event.max_places is not null and v_reserved + p_places > v_event.max_places then
    if v_event.max_places - v_reserved <= 0 then
      raise exception 'Désolé, cette activité est complète.' using errcode = 'P0001';
    end if;
    raise exception 'Il ne reste que % place(s).', v_event.max_places - v_reserved using errcode = 'P0001';
  end if;

  if v_type.id is not null and v_type.max_places is not null then
    v_reserved := public.ticket_type_reserved_places(v_type.id);
    if v_reserved + p_places > v_type.max_places then
      if v_type.max_places - v_reserved <= 0 then
        raise exception 'Les billets % sont épuisés.', v_type.name using errcode = 'P0001';
      end if;
      raise exception 'Il ne reste que % billet(s) %.', v_type.max_places - v_reserved, v_type.name using errcode = 'P0001';
    end if;
  end if;

  loop
    v_number := 'NGR-' || substr(translate(upper(encode(gen_random_bytes(9), 'base64')), '+/=0O1I', 'XYZ'), 1, 6);
    exit when not exists (select 1 from public.reservations r where r.ticket_number = v_number);
  end loop;

  insert into public.reservations (event_id, ticket_type_id, full_name, whatsapp, places, ticket_number, unit_price, currency)
  values (v_event.id, v_type.id, p_full_name, p_whatsapp, p_places, v_number,
          case when v_event.is_paid then coalesce(v_type.price, 0) else 0 end,
          coalesce(v_type.currency, 'CDF'))
  returning * into v_res;

  return query select
    v_res.id, v_res.ticket_number, v_res.full_name, v_res.whatsapp, v_res.places,
    v_res.status, v_res.created_at, v_event.id, v_event.title, v_event.location,
    v_event.starts_at, v_event.category,
    coalesce(v_type.name, 'Standard'), coalesce(v_type.style, 'standard'),
    v_res.unit_price, v_res.currency, coalesce(v_type.benefits, '{}'::text[]);
end $$;
revoke all on function public.reserve_billet(uuid, text, text, int, uuid) from public;
grant execute on function public.reserve_billet(uuid, text, text, int, uuid) to anon, authenticated;

-- L'ancienne fonction de réservation est désactivée (elle ignorait les billets payants).
create or replace function public.create_reservation(p_event_id uuid, p_full_name text, p_whatsapp text, p_places int default 1)
returns table (
  id uuid, ticket_number text, full_name text, whatsapp text, places int,
  status public.reservation_status, created_at timestamptz, event_id uuid,
  event_title text, event_location text, event_starts_at timestamptz, ticket_type_name text
)
language plpgsql security definer set search_path = public as $$
begin
  raise exception 'Fonction remplacée par reserve_billet().' using errcode = 'P0001';
end $$;

-- 6. Lecture d'un billet ------------------------------------------------
create or replace function public.get_billet(p_id uuid)
returns table (
  id uuid, ticket_number text, full_name text, whatsapp text, places int,
  status public.reservation_status, created_at timestamptz, event_id uuid,
  event_title text, event_location text, event_starts_at timestamptz, event_category text,
  ticket_type_name text, ticket_style text, unit_price numeric, currency text, benefits text[]
)
language sql stable security definer set search_path = public as $$
  select r.id, r.ticket_number, r.full_name, r.whatsapp, r.places, r.status, r.created_at,
         e.id, e.title, e.location, e.starts_at, e.category,
         coalesce(t.name, 'Standard'), coalesce(t.style, 'standard'),
         r.unit_price, r.currency, coalesce(t.benefits, '{}'::text[])
  from public.reservations r
  join public.events e on e.id = r.event_id
  left join public.ticket_types t on t.id = r.ticket_type_id
  where r.id = p_id;
$$;
grant execute on function public.get_billet(uuid) to anon, authenticated;
