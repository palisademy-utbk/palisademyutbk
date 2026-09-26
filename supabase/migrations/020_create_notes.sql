-- ============================================================================
-- PALISADEMY — 020 notes
-- Catatan pribadi user, bisa ditempelkan ke materi atau soal tertentu.
-- Minimal salah satu dari material_id / question_id boleh NULL (catatan umum).
-- ============================================================================

create table if not exists public.notes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  material_id uuid references public.materials (id) on delete cascade,
  question_id uuid references public.questions (id) on delete cascade,
  content     text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint notes_content_not_blank check (char_length(btrim(content)) >= 1),
  constraint notes_content_max_length check (char_length(content) <= 5000)
);

comment on table public.notes is 'Catatan belajar user (umum, per materi, atau per soal).';

create index if not exists notes_user_idx      on public.notes (user_id, created_at desc);
create index if not exists notes_material_idx  on public.notes (material_id);
create index if not exists notes_question_idx  on public.notes (question_id);

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

alter table public.notes enable row level security;

drop policy if exists "notes_select_own" on public.notes;
create policy "notes_select_own"
  on public.notes for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "notes_insert_own" on public.notes;
create policy "notes_insert_own"
  on public.notes for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "notes_update_own" on public.notes;
create policy "notes_update_own"
  on public.notes for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "notes_delete_own" on public.notes;
create policy "notes_delete_own"
  on public.notes for delete
  to authenticated
  using (user_id = auth.uid());
