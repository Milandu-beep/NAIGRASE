-- =====================================================================
-- NAIGRASE : 0003 — Équipe admin (profil, mot de passe provisoire),
-- notifications (in-app + push) et traçabilité created_by / updated_by.
-- =====================================================================

-- 1. Profil administrateur (isolé par user_id) -------------------------
alter table public.admins
  add column if not exists email text,
  add column if not exists display_name text not null default '',
  add column if not exists avatar_url text,
  add column if not exists must_change_password boolean not null default false,
  add column if not exists created_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

update public.admins a set email = u.email
from auth.users u where u.id = a.user_id and a.email is null;

-- Un admin voit l'équipe, mais ne modifie que SON profil.
drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select to authenticated using (public.is_admin());
drop policy if exists "admins update self" on public.admins;
create policy "admins update self" on public.admins for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Empêche un admin de modifier lui-même les champs sensibles de son profil.
create or replace function public.admins_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null then
    new.user_id := old.user_id;
    new.email := old.email;
    new.created_by := old.created_by;
    -- On peut seulement passer must_change_password de true à false.
    if new.must_change_password and not old.must_change_password then
      new.must_change_password := false;
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists admins_guard on public.admins;
create trigger admins_guard before update on public.admins
  for each row execute function public.admins_guard();

-- 2. Traçabilité : created_by / updated_by -----------------------------
alter table public.events
  add column if not exists created_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_by uuid references auth.users (id) on delete set null;
alter table public.founders
  add column if not exists created_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();
alter table public.site_content
  add column if not exists created_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_by uuid references auth.users (id) on delete set null;
alter table public.ticket_types
  add column if not exists created_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();
alter table public.reservations
  add column if not exists updated_by uuid references auth.users (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

create or replace function public.audit_insert()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null then
    new.created_by := coalesce(new.created_by, auth.uid());
    new.updated_by := auth.uid();
  end if;
  return new;
end $$;

create or replace function public.audit_update()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if auth.uid() is not null then
    new.updated_by := auth.uid();
  end if;
  return new;
end $$;

-- created_by sur les tables qui l'ont
do $$
declare t text;
begin
  foreach t in array array['events', 'founders', 'site_content', 'ticket_types'] loop
    execute format('drop trigger if exists %I_audit_insert on public.%I', t, t);
    execute format('create trigger %I_audit_insert before insert on public.%I for each row execute function public.audit_insert()', t, t);
  end loop;
  foreach t in array array['events', 'founders', 'site_content', 'ticket_types', 'reservations'] loop
    execute format('drop trigger if exists %I_audit_update on public.%I', t, t);
    execute format('create trigger %I_audit_update before update on public.%I for each row execute function public.audit_update()', t, t);
  end loop;
end $$;
drop trigger if exists events_touch on public.events; -- remplacé par audit_update

-- 3. Notifications (une ligne par admin destinataire) ------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.admins (user_id) on delete cascade,
  type text not null,               -- reservation, complet, admin, publication…
  title text not null,
  body text not null default '',
  link text,
  read_at timestamptz,
  pushed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_admin_idx on public.notifications (admin_id, created_at desc);
create index if not exists notifications_push_idx on public.notifications (created_at) where pushed_at is null;
alter table public.notifications enable row level security;
drop policy if exists "notifications own read" on public.notifications;
create policy "notifications own read" on public.notifications for select to authenticated using (admin_id = auth.uid());
drop policy if exists "notifications own update" on public.notifications;
create policy "notifications own update" on public.notifications for update to authenticated
  using (admin_id = auth.uid()) with check (admin_id = auth.uid());

create or replace function public.notify_admins(p_type text, p_title text, p_body text, p_link text, p_except uuid default null)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (admin_id, type, title, body, link)
  select a.user_id, p_type, p_title, p_body, p_link from public.admins a
  where p_except is null or a.user_id <> p_except;
$$;
revoke all on function public.notify_admins(text, text, text, text, uuid) from public, anon, authenticated;

-- Nouvelle réservation (+ alerte « complet »)
create or replace function public.on_reservation_created()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_event public.events%rowtype;
  v_type text;
  v_reserved int;
begin
  select * into v_event from public.events where id = new.event_id;
  select name into v_type from public.ticket_types where id = new.ticket_type_id;
  perform public.notify_admins(
    'reservation',
    'Nouvelle réservation · ' || v_event.title,
    new.full_name || ' · ' || new.places || ' place(s) · billet ' || coalesce(v_type, 'Standard'),
    '/admin/reservations?event=' || v_event.id);
  if v_event.max_places is not null then
    v_reserved := public.event_reserved_places(v_event.id);
    if v_reserved >= v_event.max_places then
      perform public.notify_admins('complet', 'Complet · ' || v_event.title,
        'Toutes les places sont réservées (' || v_event.max_places || ').', '/admin/evenements/' || v_event.id);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists reservations_notify on public.reservations;
create trigger reservations_notify after insert on public.reservations
  for each row execute function public.on_reservation_created();

-- Publication d'une activité
create or replace function public.on_event_published()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    perform public.notify_admins('publication', 'Activité publiée · ' || new.title,
      'Elle est maintenant visible sur le site.', '/admin/evenements/' || new.id, auth.uid());
  end if;
  return new;
end $$;
drop trigger if exists events_notify on public.events;
create trigger events_notify after insert or update of status on public.events
  for each row execute function public.on_event_published();

-- Nouvel administrateur
create or replace function public.on_admin_created()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.notify_admins('admin', 'Nouvel administrateur',
    coalesce(nullif(new.display_name, ''), new.email, 'Un admin') || ' a rejoint l''équipe.', '/admin/equipe', new.user_id);
  return new;
end $$;
drop trigger if exists admins_notify on public.admins;
create trigger admins_notify after insert on public.admins
  for each row execute function public.on_admin_created();

revoke all on function public.on_reservation_created() from public, anon, authenticated;
revoke all on function public.on_event_published() from public, anon, authenticated;
revoke all on function public.on_admin_created() from public, anon, authenticated;

-- Temps réel (cloche de notifications)
do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when others then null; end $$;

-- 4. Abonnements push (Web Push) par admin -----------------------------
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.admins (user_id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "push own" on public.push_subscriptions;
create policy "push own" on public.push_subscriptions for all to authenticated
  using (admin_id = auth.uid()) with check (admin_id = auth.uid());
