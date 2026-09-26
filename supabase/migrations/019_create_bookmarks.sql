-- ============================================================================
-- PALISADEMY — 019 bookmarks
-- Soal yang ditandai user untuk dipelajari ulang. Unique (user_id, question_id).
-- ============================================================================

create table if not exists public.bookmarks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  created_at  timestamptz not null default now()
);

comment on table public.bookmarks is 'Bookmark soal milik user.';

create unique index if not exists bookmarks_user_question_unique on public.bookmarks (user_id, question_id);
create index if not exists bookmarks_question_idx on public.bookmarks (question_id);
create index if not exists bookmarks_created_idx  on public.bookmarks (user_id, created_at desc);

alter table public.bookmarks enable row level security;

drop policy if exists "bookmarks_select_own" on public.bookmarks;
create policy "bookmarks_select_own"
  on public.bookmarks for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "bookmarks_insert_own" on public.bookmarks;
create policy "bookmarks_insert_own"
  on public.bookmarks for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "bookmarks_delete_own" on public.bookmarks;
create policy "bookmarks_delete_own"
  on public.bookmarks for delete
  to authenticated
  using (user_id = auth.uid());
