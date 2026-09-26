-- ============================================================================
-- PALISADEMY — 010 question_tags
-- Topik soal: Aljabar, Geometri, Logika, Silogisme, Analogi, Statistika,
-- Reading, Grammar, dst. Dipakai untuk filter & analisis performa.
-- ============================================================================

create table if not exists public.question_tags (
  id         uuid primary key default gen_random_uuid(),
  name       text        not null,
  slug       citext      not null,
  created_at timestamptz not null default now(),

  constraint question_tags_name_not_blank check (char_length(btrim(name)) >= 2)
);

comment on table public.question_tags is 'Label topik soal.';

create unique index if not exists question_tags_slug_unique on public.question_tags (slug);
create unique index if not exists question_tags_name_unique on public.question_tags (lower(btrim(name)));

alter table public.question_tags enable row level security;

drop policy if exists "question_tags_select" on public.question_tags;
create policy "question_tags_select"
  on public.question_tags for select
  to authenticated
  using (true);

drop policy if exists "question_tags_admin_all" on public.question_tags;
create policy "question_tags_admin_all"
  on public.question_tags for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
