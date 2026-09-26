-- ============================================================================
-- PALISADEMY — 011 question_tag_relations
-- Relasi many-to-many soal ↔ tag. Composite PK (question_id, tag_id).
-- ============================================================================

create table if not exists public.question_tag_relations (
  question_id uuid not null references public.questions (id)     on delete cascade,
  tag_id      uuid not null references public.question_tags (id) on delete cascade,

  primary key (question_id, tag_id)
);

comment on table public.question_tag_relations is 'Penghubung soal dengan tag topik.';

create index if not exists question_tag_relations_tag_idx on public.question_tag_relations (tag_id);

alter table public.question_tag_relations enable row level security;

drop policy if exists "question_tag_relations_select" on public.question_tag_relations;
create policy "question_tag_relations_select"
  on public.question_tag_relations for select
  to authenticated
  using (
    exists (
      select 1 from public.questions q
      where q.id = question_id
        and (
          (q.is_active = true and public.can_access_content(q.access_level))
          or public.is_admin()
        )
    )
  );

drop policy if exists "question_tag_relations_admin_all" on public.question_tag_relations;
create policy "question_tag_relations_admin_all"
  on public.question_tag_relations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
