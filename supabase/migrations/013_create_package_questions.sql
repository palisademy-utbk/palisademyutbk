-- ============================================================================
-- PALISADEMY — 013 package_questions
-- Komposisi soal tiap paket. Composite PK (package_id, question_id).
-- order_number MENENTUKAN URUTAN TETAP soal paket (Bagian 10.12:
-- "soal Paket 1 tidak boleh tertukar dengan Paket 2").
--
-- Satu soal dapat dipakai di beberapa paket tanpa duplikasi data.
-- ============================================================================

create table if not exists public.package_questions (
  package_id   uuid not null references public.packages (id)  on delete cascade,
  question_id  uuid not null references public.questions (id) on delete cascade,
  order_number integer not null default 0,

  primary key (package_id, question_id),

  constraint package_questions_order_positive check (order_number >= 0)
);

comment on table public.package_questions is 'Daftar soal per paket beserta urutannya (tidak diacak).';

create index if not exists package_questions_question_idx on public.package_questions (question_id);
create index if not exists package_questions_order_idx    on public.package_questions (package_id, order_number);

alter table public.package_questions enable row level security;

-- Komposisi paket (nomor + jumlah soal) aman dibaca user login;
-- isi soal tetap difilter oleh RPC.
drop policy if exists "package_questions_select" on public.package_questions;
create policy "package_questions_select"
  on public.package_questions for select
  to authenticated
  using (
    exists (
      select 1 from public.packages p
      where p.id = package_id and (p.is_published = true or public.is_admin())
    )
  );

drop policy if exists "package_questions_admin_all" on public.package_questions;
create policy "package_questions_admin_all"
  on public.package_questions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Trigger: jaga packages.total_questions tetap sinkron dengan komposisi soal
-- ----------------------------------------------------------------------------
create or replace function public.sync_package_total_questions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_package_id uuid := coalesce(new.package_id, old.package_id);
begin
  update public.packages p
     set total_questions = (
           select count(*) from public.package_questions pq
            where pq.package_id = v_package_id
         )
   where p.id = v_package_id;
  return null;
end;
$$;

drop trigger if exists package_questions_sync_total on public.package_questions;
create trigger package_questions_sync_total
  after insert or update or delete on public.package_questions
  for each row execute function public.sync_package_total_questions();
