-- ============================================================================
-- PALISADEMY — 018 user_progress
-- Progress belajar user per materi (Bagian 6.17 & 10.2 "Progress Belajar").
-- ============================================================================

create table if not exists public.user_progress (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  material_id      uuid not null references public.materials (id) on delete cascade,
  status           text not null default 'NOT_STARTED',
  progress_percent integer not null default 0,
  started_at       timestamptz,
  completed_at     timestamptz,
  updated_at       timestamptz not null default now(),

  constraint user_progress_status_check check (status in ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
  constraint user_progress_percent_range check (progress_percent between 0 and 100),
  -- status & percent harus konsisten
  constraint user_progress_status_percent_check check (
    (status = 'NOT_STARTED' and progress_percent = 0)
    or (status = 'IN_PROGRESS' and progress_percent between 1 and 99)
    or (status = 'COMPLETED' and progress_percent = 100)
  ),
  constraint user_progress_completed_requires_date check (status <> 'COMPLETED' or completed_at is not null)
);

comment on table public.user_progress is 'Status & persentase penyelesaian materi per user.';

create unique index if not exists user_progress_user_material_unique on public.user_progress (user_id, material_id);
create index if not exists user_progress_material_idx on public.user_progress (material_id);
create index if not exists user_progress_status_idx   on public.user_progress (user_id, status);

drop trigger if exists user_progress_set_updated_at on public.user_progress;
create trigger user_progress_set_updated_at
  before update on public.user_progress
  for each row execute function public.set_updated_at();

alter table public.user_progress enable row level security;

drop policy if exists "user_progress_select_own" on public.user_progress;
create policy "user_progress_select_own"
  on public.user_progress for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "user_progress_insert_own" on public.user_progress;
create policy "user_progress_insert_own"
  on public.user_progress for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "user_progress_update_own" on public.user_progress;
create policy "user_progress_update_own"
  on public.user_progress for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "user_progress_delete_own" on public.user_progress;
create policy "user_progress_delete_own"
  on public.user_progress for delete
  to authenticated
  using (user_id = auth.uid());
