-- ============================================================================
-- PALISADEMY — 017 attempt_questions
-- Snapshot soal yang BENAR-BENAR diberikan ke user pada attempt tertentu,
-- beserta jawaban pilihan user (Bagian 6.16).
--
-- is_correct di sini HANYA diisi oleh server (RPC save/finalize), bukan client.
-- ============================================================================

create table if not exists public.attempt_questions (
  id              uuid primary key default gen_random_uuid(),
  attempt_id      uuid not null references public.attempts (id) on delete cascade,
  question_id     uuid not null references public.questions (id) on delete restrict,
  question_order  integer not null default 1,
  selected_answer text,
  is_correct      boolean,
  answered_at     timestamptz,

  constraint attempt_questions_selected_check check (selected_answer is null or selected_answer in ('A', 'B', 'C', 'D', 'E')),
  constraint attempt_questions_order_positive check (question_order >= 1),
  -- is_correct hanya boleh bernilai bila ada jawaban
  constraint attempt_questions_correct_requires_answer check (is_correct is null or selected_answer is not null)
);

comment on table public.attempt_questions is 'Jawaban user per soal dalam sebuah attempt (snapshot soal).';

create unique index if not exists attempt_questions_unique on public.attempt_questions (attempt_id, question_id);
create index if not exists attempt_questions_attempt_order_idx on public.attempt_questions (attempt_id, question_order);
create index if not exists attempt_questions_question_idx on public.attempt_questions (question_id);

alter table public.attempt_questions enable row level security;

-- User boleh membaca jawaban attempt miliknya sendiri (untuk pembahasan).
-- Menulis hanya lewat RPC SECURITY DEFINER (save_attempt_answers / finalize_attempt).
drop policy if exists "attempt_questions_select_own" on public.attempt_questions;
create policy "attempt_questions_select_own"
  on public.attempt_questions for select
  to authenticated
  using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_id and (a.user_id = auth.uid() or public.is_admin())
    )
  );
