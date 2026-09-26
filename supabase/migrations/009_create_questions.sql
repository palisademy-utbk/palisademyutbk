-- ============================================================================
-- PALISADEMY — 009 questions
-- Bank soal SNBT. Pilihan A–E, satu kunci jawaban, pembahasan, dan cara cepat.
--
-- KEAMANAN SCORING (Bagian 0 poin 3 & Bagian 7):
--   * Kolom correct_answer, explanation, quick_tip TIDAK PERNAH dikirim ke
--     browser saat user sedang mengerjakan soal. RPC start_*_attempt()
--     mengembalikan payload "SafeQuestion" tanpa kunci jawaban.
--   * RLS di bawah ini juga menyembunyikan baris PREMIUM dari user FREE,
--     jadi soal premium tidak bisa diambil lewat DevTools/PostgREST.
--   * Perhitungan benar/salah/skor hanya terjadi di finalize_attempt()
--     (SECURITY DEFINER), bukan di frontend.
-- ============================================================================

create table if not exists public.questions (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid not null references public.categories (id) on delete cascade,
  question_text   text        not null,
  option_a        text        not null,
  option_b        text        not null,
  option_c        text        not null,
  option_d        text        not null,
  option_e        text        not null,
  correct_answer  text        not null,
  explanation     text,
  quick_tip       text,
  difficulty      text        not null default 'MEDIUM',
  access_level    text        not null default 'FREE',
  is_active       boolean     not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint questions_correct_answer_check check (correct_answer in ('A', 'B', 'C', 'D', 'E')),
  constraint questions_difficulty_check     check (difficulty in ('EASY', 'MEDIUM', 'HARD')),
  constraint questions_access_level_check   check (access_level in ('FREE', 'PREMIUM')),
  constraint questions_text_not_blank       check (char_length(btrim(question_text)) >= 10)
);

comment on table public.questions is 'Bank soal SNBT (TPS & Literasi).';
comment on column public.questions.quick_tip is 'Cara cepat / strategi praktis mengerjakan soal.';

create index if not exists questions_category_idx          on public.questions (category_id);
create index if not exists questions_category_active_idx    on public.questions (category_id, is_active);
create index if not exists questions_access_level_idx       on public.questions (access_level);
create index if not exists questions_difficulty_idx         on public.questions (difficulty);
-- Pencarian teks soal
create index if not exists questions_text_search_idx
  on public.questions using gin (to_tsvector('simple', question_text));

drop trigger if exists questions_set_updated_at on public.questions;
create trigger questions_set_updated_at
  before update on public.questions
  for each row execute function public.set_updated_at();

alter table public.questions enable row level security;

drop policy if exists "questions_select_accessible" on public.questions;
create policy "questions_select_accessible"
  on public.questions for select
  to authenticated
  using (
    (is_active = true and public.can_access_content(access_level))
    or public.is_admin()
  );

drop policy if exists "questions_admin_all" on public.questions;
create policy "questions_admin_all"
  on public.questions for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
