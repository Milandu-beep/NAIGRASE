-- Thème du billet : "naigrase" (selon Standard / VIP / VVIP) ou "affiche" (couleurs et image de l'affiche).
alter table public.events
  add column if not exists billet_theme text not null default 'naigrase',
  add column if not exists poster_color text;

do $$ begin
  alter table public.events add constraint events_billet_theme_check check (billet_theme in ('naigrase', 'affiche'));
exception when duplicate_object then null; end $$;

do $$ begin
  alter table public.events add constraint events_poster_color_check check (poster_color is null or poster_color ~ '^#[0-9a-fA-F]{6}$');
exception when duplicate_object then null; end $$;

-- Lecture publique du thème d'un billet (ne révèle que l'apparence).
create or replace function public.billet_theme(p_event_id uuid)
returns table (poster_url text, billet_theme text, poster_color text)
language sql
stable
security definer
set search_path = public
as $$
  select e.poster_url, e.billet_theme, e.poster_color from public.events e where e.id = p_event_id;
$$;

grant execute on function public.billet_theme(uuid) to anon, authenticated;
