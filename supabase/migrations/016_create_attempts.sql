-- ============================================================================
-- PALISADEMY — 016 attempts
-- Satu baris per sesi pengerjaan (latihan / simulasi / paket).
--
-- KEAMANAN SCORING (Bagian 0 poin 3, Bagian 7):
--   * Client boleh INSERT attempt miliknya sendiri HANYA dengan
--     status 'IN_PROGRESS' dan seluruh angka = 0.
--   * TIDAK ADA policy UPDATE untuk client → user TIDAK BISA mengubah
--     score = 1000 lewat DevTools.
--   * Finalisasi skor HANYA lewat RPC public.finalize_attempt()
--     (SECURITY DEFINER) yang menghitung ulang dari kunci jawaban di DB.
--   * started_at + time_limit menjadi sumber timer server-side: refresh
--     browser tidak mereset waktu (Bagian 10.10).
-- ============================================================================

create table if not exists public.attempts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  attempt_type     text not null,
  category_id      uuid references public.categories (id)  on delete set null,
  package_id       uuid references public.packages (id)    on delete set null,
  simulation_id    uuid references public.simulations (id) on delete set null,

  score            integer not null default 0,
  max_score        integer not null default 1000,
  correct_answers  integer not null default 0,
  wrong_answers    integer not null default 0,
  unanswered       integer not null default 0,
  duration_seconds integer not null default 0,

  status           text not null default 'IN_PROGRESS',
  started_at       timestamptz not null default now(),
  completed_at     timestamptz,
  created_at       timestamptz not null default now(),

  constraint attempts_type_check   check (attempt_type in ('PRACTICE', 'SIMULATION', 'PACKAGE')),
  constraint attempts_status_check check (status in ('IN_PROGRESS', 'COMPLETED', 'ABANDONED')),
  constraint attempts_score_range  check (score between 0 and max_score),
  constraint attempts_counts_range check (
    correct_answers >= 0 and wrong_answers >= 0 and unanswered >= 0
  ),
  constraint attempts_duration_range check (duration_seconds >= 0),
  constraint attempts_max_score_range check (max_score > 0),
  -- attempt_type menentukan referensi yang wajib diisi
  constraint attempts_package_ref check (attempt_type <> 'PACKAGE' or package_id is not null),
  constraint attempts_simulation_ref check (attempt_type <> 'SIMULATION' or simulation_id is not null),
  constraint attempts_completed_requires_date check (status <> 'COMPLETED' or completed_at is not null)
);

comment on table public.attempts is 'Sesi pengerjaan soal. Skor final hanya ditulis oleh RPC server-side.';

create index if not exists attempts_user_idx            on public.attempts (user_id);
create index if not exists attempts_user_type_idx       on public.attempts (user_id, attempt_type);
create index if not exists attempts_category_idx        on public.attempts (category_id);
create index if not exists attempts_package_idx         on public.attempts (package_id);
create index if not exists attempts_simulation_idx      on public.attempts (simulation_id);
create index if not exists attempts_user_status_idx     on public.attempts (user_id, status);
create index if not exists attempts_created_at_idx      on public.attempts (user_id, created_at desc);

alter table public.attempts enable row level security;

-- Baca milik sendiri (+ admin untuk analytics).
drop policy if exists "attempts_select_own" on public.attempts;
create policy "attempts_select_own"
  on public.attempts for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- Insert milik sendiri, wajib IN_PROGRESS & semua angka 0 (anti-titip skor).
drop policy if exists "attempts_insert_own_in_progress" on public.attempts;
create policy "attempts_insert_own_in_progress"
  on public.attempts for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and status = 'IN_PROGRESS'
    and score = 0
    and correct_answers = 0
    and wrong_answers = 0
    and unanswered = 0
    and duration_seconds = 0
    and completed_at is null
  );

-- SENGAJA TIDAK ADA policy UPDATE/DELETE untuk client.
-- Finalisasi & perubahan status hanya lewat RPC SECURITY DEFINER.
