-- ============================================================================
-- PALISADEMY — 022 achievements
-- Katalog pencapaian: First Practice, 100 Questions, 7 Day Streak, Score 900+.
-- requirement_type + requirement_value dibaca oleh RPC check_user_achievements().
-- ============================================================================

create table if not exists public.achievements (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  slug              citext not null,
  description       text,
  icon              text,
  requirement_type  text not null,
  requirement_value integer not null default 1,
  created_at        timestamptz not null default now(),

  constraint achievements_requirement_type_check check (
    requirement_type in (
      'FIRST_PRACTICE',
      'QUESTIONS_ANSWERED',
      'STREAK_DAYS',
      'SCORE_MIN',
      'MATERIALS_COMPLETED',
      'SIMULATIONS_COMPLETED'
    )
  ),
  constraint achievements_name_not_blank check (char_length(btrim(name)) >= 2),
  constraint achievements_value_positive check (requirement_value >= 1)
);

comment on table public.achievements is 'Definisi pencapaian (badge) yang bisa dibuka user.';
comment on column public.achievements.icon is 'Nama ikon Lucide, mis. Trophy, Flame, Target, Medal.';

create unique index if not exists achievements_slug_unique on public.achievements (slug);

alter table public.achievements enable row level security;

drop policy if exists "achievements_select" on public.achievements;
create policy "achievements_select"
  on public.achievements for select
  to authenticated
  using (true);

drop policy if exists "achievements_admin_all" on public.achievements;
create policy "achievements_admin_all"
  on public.achievements for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
