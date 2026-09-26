-- ============================================================================
-- PALISADEMY — 023 user_achievements
-- Pencapaian yang sudah dibuka user. Unique (user_id, achievement_id).
-- Ditulis oleh RPC check_user_achievements() — bukan oleh client.
-- ============================================================================

create table if not exists public.user_achievements (
  user_id        uuid not null references public.profiles (id)    on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  unlocked_at    timestamptz not null default now(),

  primary key (user_id, achievement_id)
);

comment on table public.user_achievements is 'Pencapaian yang telah dibuka oleh user.';

create index if not exists user_achievements_achievement_idx on public.user_achievements (achievement_id);
create index if not exists user_achievements_unlocked_idx    on public.user_achievements (user_id, unlocked_at desc);

alter table public.user_achievements enable row level security;

-- User hanya bisa MELIHAT pencapaiannya. Membuka pencapaian hanya lewat RPC.
drop policy if exists "user_achievements_select_own" on public.user_achievements;
create policy "user_achievements_select_own"
  on public.user_achievements for select
  to authenticated
  using (user_id = auth.uid());
