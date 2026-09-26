-- ============================================================================
-- PALISADEMY — 021 user_daily_activity
-- Agregat aktivitas harian: jumlah soal dijawab, jumlah benar, menit belajar.
-- Fondasi streak, grafik mingguan/bulanan (Bagian 6.20 & 10.2).
--
-- Ditulis oleh trigger saat attempt diselesaikan (026_create_triggers.sql)
-- dan/atau RPC upsert_daily_activity().
-- ============================================================================

create table if not exists public.user_daily_activity (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  activity_date      date not null default (now() at time zone 'Asia/Jakarta')::date,
  questions_answered integer not null default 0,
  correct_answers    integer not null default 0,
  study_minutes      integer not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint user_daily_activity_counts_range check (
    questions_answered >= 0 and correct_answers >= 0 and study_minutes >= 0
  ),
  constraint user_daily_activity_correct_lte_answered check (correct_answers <= questions_answered)
);

comment on table public.user_daily_activity is
  'Ringkasan aktivitas belajar per user per hari (zona waktu Asia/Jakarta).';

create unique index if not exists user_daily_activity_user_date_unique
  on public.user_daily_activity (user_id, activity_date);
create index if not exists user_daily_activity_date_idx on public.user_daily_activity (activity_date desc);

drop trigger if exists user_daily_activity_set_updated_at on public.user_daily_activity;
create trigger user_daily_activity_set_updated_at
  before update on public.user_daily_activity
  for each row execute function public.set_updated_at();

alter table public.user_daily_activity enable row level security;

drop policy if exists "user_daily_activity_select_own" on public.user_daily_activity;
create policy "user_daily_activity_select_own"
  on public.user_daily_activity for select
  to authenticated
  using (user_id = auth.uid());

-- Tulis dilakukan oleh RPC/trigger SECURITY DEFINER, bukan langsung dari client.
