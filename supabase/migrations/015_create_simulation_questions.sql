-- ============================================================================
-- PALISADEMY — 015 simulation_questions
-- Komposisi soal tiap simulasi. Composite PK (simulation_id, question_id).
-- Urutan tetap (tidak diacak) supaya simulasi konsisten antar peserta.
-- ============================================================================

create table if not exists public.simulation_questions (
  simulation_id uuid not null references public.simulations (id) on delete cascade,
  question_id   uuid not null references public.questions (id)   on delete cascade,
  order_number  integer not null default 0,

  primary key (simulation_id, question_id),

  constraint simulation_questions_order_positive check (order_number >= 0)
);

comment on table public.simulation_questions is 'Daftar soal per simulasi beserta urutannya.';

create index if not exists simulation_questions_question_idx on public.simulation_questions (question_id);
create index if not exists simulation_questions_order_idx    on public.simulation_questions (simulation_id, order_number);

alter table public.simulation_questions enable row level security;

drop policy if exists "simulation_questions_select" on public.simulation_questions;
create policy "simulation_questions_select"
  on public.simulation_questions for select
  to authenticated
  using (
    exists (
      select 1 from public.simulations s
      where s.id = simulation_id and (s.is_published = true or public.is_admin())
    )
  );

drop policy if exists "simulation_questions_admin_all" on public.simulation_questions;
create policy "simulation_questions_admin_all"
  on public.simulation_questions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Trigger: jaga simulations.total_questions tetap sinkron
-- ----------------------------------------------------------------------------
create or replace function public.sync_simulation_total_questions()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_simulation_id uuid := coalesce(new.simulation_id, old.simulation_id);
begin
  update public.simulations s
     set total_questions = (
           select count(*) from public.simulation_questions sq
            where sq.simulation_id = v_simulation_id
         )
   where s.id = v_simulation_id;
  return null;
end;
$$;

drop trigger if exists simulation_questions_sync_total on public.simulation_questions;
create trigger simulation_questions_sync_total
  after insert or update or delete on public.simulation_questions
  for each row execute function public.sync_simulation_total_questions();
