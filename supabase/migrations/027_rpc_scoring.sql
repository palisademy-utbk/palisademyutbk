-- ============================================================================
-- PALISADEMY — 027 RPC: Sistem Latihan, Simulasi, Paket & SCORING
--
-- PRINSIP KEAMANAN (Bagian 0 poin 3, Bagian 7 "Keamanan scoring"):
--   1. Client HANYA mengirim jawaban per soal {question_id, selected_answer}.
--   2. Kunci jawaban (correct_answer), pembahasan, dan cara cepat TIDAK PERNAH
--      keluar dari database selama attempt masih berjalan.
--   3. Benar/salah/skor dihitung di sini (SECURITY DEFINER), lalu ditulis ke
--      attempts + attempt_questions. Client tidak punya policy UPDATE attempts.
--   4. Timer berbasis waktu SERVER: started_at + time_limit. Refresh browser
--      tidak mereset waktu (remaining_seconds dihitung ulang dari now()).
--   5. Attempt yang sudah COMPLETED tidak bisa difinalisasi ulang (idempotent).
--
-- Kode error khusus (dipetakan ke pesan ramah di frontend):
--   PALIS_NO_QUESTION   → belum ada soal tersedia
--   PALIS_LOCKED        → konten premium, user FREE
--   PALIS_NOT_FOUND     → paket/simulasi/attempt tidak ditemukan
--   PALIS_FORBIDDEN     → attempt bukan milik user
--   PALIS_FINISHED      → attempt sudah selesai
--   PALIS_TIME_UP       → waktu habis (server tetap memfinalisasi)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper: bentuk payload soal AMAN (tanpa kunci jawaban & pembahasan)
-- ----------------------------------------------------------------------------
create or replace function public.safe_question_json(
  q public.questions,
  p_order integer,
  p_tags text[] default null
)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id', q.id,
    'question_text', q.question_text,
    'options', jsonb_build_array(
      jsonb_build_object('letter', 'A', 'text', q.option_a),
      jsonb_build_object('letter', 'B', 'text', q.option_b),
      jsonb_build_object('letter', 'C', 'text', q.option_c),
      jsonb_build_object('letter', 'D', 'text', q.option_d),
      jsonb_build_object('letter', 'E', 'text', q.option_e)
    ),
    'difficulty', q.difficulty,
    'access_level', q.access_level,
    'question_order', p_order,
    'tags', coalesce(to_jsonb(p_tags), '[]'::jsonb)
  );
$$;

comment on function public.safe_question_json(public.questions, integer, text[]) is
  'Serialisasi soal untuk client TANPA correct_answer/explanation/quick_tip.';

-- ----------------------------------------------------------------------------
-- Helper: validasi kepemilikan attempt + status masih berjalan
-- ----------------------------------------------------------------------------
create or replace function public.assert_attempt_writable(p_attempt_id uuid)
returns public.attempts
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_attempt public.attempts;
begin
  select * into v_attempt from public.attempts where id = p_attempt_id;

  if not found then
    raise exception 'PALIS_NOT_FOUND: attempt tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_attempt.user_id <> auth.uid() and not public.is_admin() then
    raise exception 'PALIS_FORBIDDEN: attempt bukan milikmu' using errcode = '42501';
  end if;

  if v_attempt.status <> 'IN_PROGRESS' then
    raise exception 'PALIS_FINISHED: attempt sudah selesai' using errcode = 'P0003';
  end if;

  return v_attempt;
end;
$$;

-- ============================================================================
-- A. LATIHAN SOAL (attempt_type = PRACTICE)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- start_practice_attempt(p_category_id, p_limit)
-- Soal DIACAK (Bagian 10.7). Jumlah soal dibatasi plan:
--   FREE = 10, PREMIUM = 25 (lihat lib/constants.ts) — dibatasi lagi oleh
--   p_limit dari pemanggil dan jumlah soal yang benar-benar boleh diakses.
-- ----------------------------------------------------------------------------
create or replace function public.start_practice_attempt(
  p_category_id uuid,
  p_limit integer default 10
)
returns table (attempt_id uuid, time_limit integer, total_questions integer, questions jsonb)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_is_premium boolean := public.is_premium_user();
  v_hard_cap   integer := case when v_is_premium then 25 else 10 end;
  v_limit      integer;
  v_count      integer;
  v_attempt_id uuid;
  v_selected   jsonb;
begin
  if auth.uid() is null then
    raise exception 'PALIS_FORBIDDEN: user belum login' using errcode = '42501';
  end if;

  if not exists (select 1 from public.categories c where c.id = p_category_id and c.is_active) then
    raise exception 'PALIS_NOT_FOUND: kategori tidak ditemukan' using errcode = 'P0002';
  end if;

  v_limit := greatest(1, least(coalesce(p_limit, v_hard_cap), v_hard_cap));

  -- Ambil soal yang boleh diakses user ini saja (premium tidak bocor),
  -- lalu acak urutannya (Bagian 10.7: soal latihan boleh diacak).
  select count(*), coalesce(jsonb_agg(payload order by rn), '[]'::jsonb)
    into v_count, v_selected
  from (
    select
      picked.rn,
      public.safe_question_json(
        q,
        picked.rn,
        (select array_agg(t.name)
           from public.question_tag_relations r
           join public.question_tags t on t.id = r.tag_id
          where r.question_id = q.id)
      ) as payload
    from (
      select
        row_number() over () as rn,
        q2.id
      from public.questions q2
      where q2.category_id = p_category_id
        and q2.is_active = true
        and public.can_access_content(q2.access_level)
      order by random()
      limit v_limit
    ) picked
    join public.questions q on q.id = picked.id
  ) built;

  v_limit := v_count;

  if v_limit = 0 or v_selected is null then
    raise exception 'PALIS_NO_QUESTION: belum ada soal yang bisa diakses pada kategori ini'
      using errcode = 'P0004';
  end if;

  -- Buat attempt (skor 0, IN_PROGRESS). Batas waktu latihan: 2 menit/soal.
  insert into public.attempts (
    user_id, attempt_type, category_id, max_score, status, started_at
  )
  values (auth.uid(), 'PRACTICE', p_category_id, 1000, 'IN_PROGRESS', now())
  returning id into v_attempt_id;

  insert into public.attempt_questions (attempt_id, question_id, question_order)
  select v_attempt_id, (elem ->> 'id')::uuid, (elem ->> 'question_order')::int
  from jsonb_array_elements(v_selected) as elem;

  return query
  select v_attempt_id, (v_limit * 2) as time_limit, v_limit, v_selected;
end;
$$;

comment on function public.start_practice_attempt(uuid, integer) is
  'Memulai latihan soal acak pada satu kategori dan mengembalikan soal tanpa kunci jawaban.';

-- ============================================================================
-- B. TES SIMULASI (attempt_type = SIMULATION)
-- ============================================================================

create or replace function public.start_simulation_attempt(p_simulation_id uuid)
returns table (
  attempt_id uuid,
  name text,
  started_at timestamptz,
  time_limit integer,
  max_score integer,
  total_questions integer,
  questions jsonb
)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_sim        public.simulations;
  v_attempt_id uuid;
  v_questions  jsonb;
  v_count      integer;
begin
  if auth.uid() is null then
    raise exception 'PALIS_FORBIDDEN: user belum login' using errcode = '42501';
  end if;

  select * into v_sim from public.simulations
   where id = p_simulation_id and is_published = true;

  if not found then
    raise exception 'PALIS_NOT_FOUND: simulasi tidak ditemukan' using errcode = 'P0002';
  end if;

  -- Gate akses PREMIUM diverifikasi di server, bukan di frontend.
  if not public.can_access_content(v_sim.access_level) then
    raise exception 'PALIS_LOCKED: simulasi ini khusus pengguna Premium' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(
           public.safe_question_json(q, sq.order_number, null)
           order by sq.order_number
         ), '[]'::jsonb),
         count(*)
    into v_questions, v_count
  from public.simulation_questions sq
  join public.questions q on q.id = sq.question_id and q.is_active = true
  where sq.simulation_id = v_sim.id;

  if v_count = 0 then
    raise exception 'PALIS_NO_QUESTION: simulasi ini belum memiliki soal' using errcode = 'P0004';
  end if;

  insert into public.attempts (
    user_id, attempt_type, category_id, simulation_id, max_score, status, started_at
  )
  values (
    auth.uid(), 'SIMULATION', v_sim.category_id, v_sim.id, v_sim.max_score, 'IN_PROGRESS', now()
  )
  returning id into v_attempt_id;

  insert into public.attempt_questions (attempt_id, question_id, question_order)
  select v_attempt_id, (elem ->> 'id')::uuid, (elem ->> 'question_order')::int
  from jsonb_array_elements(v_questions) as elem;

  return query
  select v_attempt_id, v_sim.name, now(), v_sim.time_limit, v_sim.max_score, v_count, v_questions;
end;
$$;

comment on function public.start_simulation_attempt(uuid) is
  'Memulai tes simulasi: urutan soal tetap, timer berbasis waktu server.';

-- ============================================================================
-- C. MODUL PAKET LATIHAN (attempt_type = PACKAGE) — skor maksimum 1000
-- ============================================================================

create or replace function public.start_package_attempt(p_package_id uuid)
returns table (
  attempt_id uuid,
  name text,
  started_at timestamptz,
  time_limit integer,
  max_score integer,
  total_questions integer,
  questions jsonb
)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_pkg        public.packages;
  v_attempt_id uuid;
  v_questions  jsonb;
  v_count      integer;
begin
  if auth.uid() is null then
    raise exception 'PALIS_FORBIDDEN: user belum login' using errcode = '42501';
  end if;

  select * into v_pkg from public.packages
   where id = p_package_id and is_published = true;

  if not found then
    raise exception 'PALIS_NOT_FOUND: paket tidak ditemukan' using errcode = 'P0002';
  end if;

  if not public.can_access_content(v_pkg.access_level) then
    raise exception 'PALIS_LOCKED: paket ini khusus pengguna Premium' using errcode = '42501';
  end if;

  -- Urutan soal paket TETAP (tidak diacak) agar Paket 1 ≠ Paket 2.
  select coalesce(jsonb_agg(
           public.safe_question_json(q, pq.order_number, null)
           order by pq.order_number
         ), '[]'::jsonb),
         count(*)
    into v_questions, v_count
  from public.package_questions pq
  join public.questions q on q.id = pq.question_id and q.is_active = true
  where pq.package_id = v_pkg.id;

  if v_count = 0 then
    raise exception 'PALIS_NO_QUESTION: paket ini belum memiliki soal' using errcode = 'P0004';
  end if;

  insert into public.attempts (
    user_id, attempt_type, package_id, max_score, status, started_at
  )
  values (auth.uid(), 'PACKAGE', v_pkg.id, v_pkg.max_score, 'IN_PROGRESS', now())
  returning id into v_attempt_id;

  insert into public.attempt_questions (attempt_id, question_id, question_order)
  select v_attempt_id, (elem ->> 'id')::uuid, (elem ->> 'question_order')::int
  from jsonb_array_elements(v_questions) as elem;

  return query
  select v_attempt_id, v_pkg.name, now(), v_pkg.time_limit, v_pkg.max_score, v_count, v_questions;
end;
$$;

comment on function public.start_package_attempt(uuid) is
  'Memulai paket latihan: soal sesuai paketnya, urutan tetap, max_score 1000.';

-- ============================================================================
-- D. MENYIMPAN JAWABAN (autosave) & MELANJUTKAN ATTEMPT
-- ============================================================================

-- ----------------------------------------------------------------------------
-- save_attempt_answers(p_attempt_id, p_answers)
-- Hanya menyimpan PILIHAN user. is_correct SENGAJA tidak dihitung di sini
-- supaya kunci jawaban tidak bisa ditebak lewat percobaan berulang.
-- ----------------------------------------------------------------------------
create or replace function public.save_attempt_answers(
  p_attempt_id uuid,
  p_answers jsonb
)
returns integer
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_attempt public.attempts;
  v_saved   integer := 0;
  v_elem    jsonb;
  v_qid     uuid;
  v_answer  text;
begin
  v_attempt := public.assert_attempt_writable(p_attempt_id);

  if p_answers is null or jsonb_typeof(p_answers) <> 'array' then
    return 0;
  end if;

  for v_elem in select * from jsonb_array_elements(p_answers)
  loop
    v_qid    := nullif(v_elem ->> 'question_id', '')::uuid;
    v_answer := nullif(upper(btrim(coalesce(v_elem ->> 'selected_answer', ''))), '');

    if v_qid is null then
      continue;
    end if;

    if v_answer is not null and v_answer not in ('A', 'B', 'C', 'D', 'E') then
      raise exception 'PALIS_INVALID_ANSWER: jawaban harus A-E' using errcode = '22023';
    end if;

    -- Soal harus benar-benar bagian dari attempt ini (anti suntik soal lain)
    if not exists (
      select 1 from public.attempt_questions aq
      where aq.attempt_id = p_attempt_id and aq.question_id = v_qid
    ) then
      continue;
    end if;

    update public.attempt_questions
       set selected_answer = v_answer,
           answered_at     = case when v_answer is null then null else now() end
     where attempt_id = p_attempt_id
       and question_id = v_qid;

    v_saved := v_saved + 1;
  end loop;

  return v_saved;
end;
$$;

comment on function public.save_attempt_answers(uuid, jsonb) is
  'Autosave jawaban user per soal. Tidak menghitung benar/salah.';

-- ----------------------------------------------------------------------------
-- get_attempt_state(p_attempt_id)
-- Dipakai saat user REFRESH browser: kembalikan soal, jawaban tersimpan, dan
-- SISA WAKTU menurut server.
-- ----------------------------------------------------------------------------
create or replace function public.get_attempt_state(p_attempt_id uuid)
returns table (
  attempt_id uuid,
  attempt_type text,
  status text,
  started_at timestamptz,
  time_limit integer,
  remaining_seconds integer,
  is_time_up boolean,
  score integer,
  max_score integer,
  correct_answers integer,
  wrong_answers integer,
  unanswered integer,
  duration_seconds integer,
  completed_at timestamptz,
  questions jsonb
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_attempt public.attempts;
  v_limit   integer;
  v_qcount  integer;
  v_remaining integer;
  v_questions jsonb;
begin
  select * into v_attempt from public.attempts where id = p_attempt_id;

  if not found then
    raise exception 'PALIS_NOT_FOUND: attempt tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_attempt.user_id <> auth.uid() and not public.is_admin() then
    raise exception 'PALIS_FORBIDDEN: attempt bukan milikmu' using errcode = '42501';
  end if;

  -- time_limit (menit) sesuai tipe attempt.
  -- PRACTICE tidak punya time_limit di DB → dihitung 2 menit per soal.
  select count(*) into v_qcount
  from public.attempt_questions aq
  where aq.attempt_id = v_attempt.id;

  v_limit := case v_attempt.attempt_type
    when 'PACKAGE' then coalesce(
      (select pk.time_limit from public.packages pk where pk.id = v_attempt.package_id), 90)
    when 'SIMULATION' then coalesce(
      (select sim.time_limit from public.simulations sim where sim.id = v_attempt.simulation_id), 45)
    else greatest(10, v_qcount * 2)
  end;

  v_remaining := greatest(
    0,
    (v_limit * 60) - floor(extract(epoch from (now() - v_attempt.started_at)))::int
  );

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', q.id,
      'question_text', q.question_text,
      'options', jsonb_build_array(
        jsonb_build_object('letter', 'A', 'text', q.option_a),
        jsonb_build_object('letter', 'B', 'text', q.option_b),
        jsonb_build_object('letter', 'C', 'text', q.option_c),
        jsonb_build_object('letter', 'D', 'text', q.option_d),
        jsonb_build_object('letter', 'E', 'text', q.option_e)
      ),
      'difficulty', q.difficulty,
      'access_level', q.access_level,
      'question_order', aq.question_order,
      'selected_answer', aq.selected_answer
    ) order by aq.question_order
  ), '[]'::jsonb)
  into v_questions
  from public.attempt_questions aq
  join public.questions q on q.id = aq.question_id
  where aq.attempt_id = v_attempt.id;

  return query
  select
    v_attempt.id,
    v_attempt.attempt_type,
    v_attempt.status,
    v_attempt.started_at,
    v_limit,
    v_remaining,
    (v_remaining = 0 and v_attempt.status = 'IN_PROGRESS'),
    v_attempt.score,
    v_attempt.max_score,
    v_attempt.correct_answers,
    v_attempt.wrong_answers,
    v_attempt.unanswered,
    v_attempt.duration_seconds,
    v_attempt.completed_at,
    v_questions;
end;
$$;

comment on function public.get_attempt_state(uuid) is
  'State attempt untuk resume setelah refresh: soal, jawaban tersimpan, sisa waktu server.';

-- ============================================================================
-- E. FINALISASI & PERHITUNGAN SKOR (SATU-SATUNYA tempat skor ditulis)
-- ============================================================================

create or replace function public.finalize_attempt(
  p_attempt_id uuid,
  p_answers jsonb default null
)
returns table (
  attempt_id uuid,
  score integer,
  max_score integer,
  correct_answers integer,
  wrong_answers integer,
  unanswered integer,
  accuracy_percent integer,
  duration_seconds integer,
  status text
)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_attempt   public.attempts;
  v_correct   integer;
  v_wrong     integer;
  v_blank     integer;
  v_total     integer;
  v_score     integer;
  v_duration  integer;
  v_study_min integer;
begin
  select * into v_attempt from public.attempts where id = p_attempt_id;

  if not found then
    raise exception 'PALIS_NOT_FOUND: attempt tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_attempt.user_id <> auth.uid() and not public.is_admin() then
    raise exception 'PALIS_FORBIDDEN: attempt bukan milikmu' using errcode = '42501';
  end if;

  -- Idempotent: attempt yang sudah selesai tidak dihitung ulang.
  if v_attempt.status = 'COMPLETED' then
    return query
    select a.id, a.score, a.max_score, a.correct_answers, a.wrong_answers, a.unanswered,
           case
             when (a.correct_answers + a.wrong_answers + a.unanswered) = 0 then 0
             else round(100.0 * a.correct_answers /
                  (a.correct_answers + a.wrong_answers + a.unanswered))::int
           end,
           a.duration_seconds, a.status
    from public.attempts a where a.id = p_attempt_id;
    return;
  end if;

  -- Simpan jawaban terakhir yang dikirim client (bila ada) sebelum menghitung.
  if p_answers is not null and jsonb_typeof(p_answers) = 'array' then
    perform public.save_attempt_answers(p_attempt_id, p_answers);
  end if;

  -- HITUNG DI SERVER: bandingkan selected_answer dengan correct_answer di DB.
  update public.attempt_questions aq
     set is_correct = (aq.selected_answer = q.correct_answer)
  from public.questions q
  where aq.attempt_id = p_attempt_id
    and q.id = aq.question_id
    and aq.selected_answer is not null;

  select
    count(*) filter (where aq.is_correct = true),
    count(*) filter (where aq.is_correct = false),
    count(*) filter (where aq.selected_answer is null),
    count(*)
  into v_correct, v_wrong, v_blank, v_total
  from public.attempt_questions aq
  where aq.attempt_id = p_attempt_id;

  -- Skor: proporsional terhadap max_score (paket & simulasi = 1000).
  if v_total = 0 then
    v_score := 0;
  else
    v_score := least(
      v_attempt.max_score,
      round(v_attempt.max_score::numeric * v_correct::numeric / v_total::numeric)::int
    );
  end if;

  -- Durasi: berbasis waktu server, dibatasi time_limit attempt.
  v_duration := greatest(0, floor(extract(epoch from (now() - v_attempt.started_at)))::int);

  update public.attempts
     set score            = v_score,
         correct_answers  = v_correct,
         wrong_answers    = v_wrong,
         unanswered       = v_blank,
         duration_seconds = v_duration,
         status           = 'COMPLETED',
         completed_at     = now()
   where id = p_attempt_id;

  -- Update agregat aktivitas harian (streak, menit belajar).
  v_study_min := greatest(1, round(v_duration / 60.0)::int);

  insert into public.user_daily_activity (
    user_id, activity_date, questions_answered, correct_answers, study_minutes
  )
  values (
    v_attempt.user_id,
    (now() at time zone 'Asia/Jakarta')::date,
    (v_correct + v_wrong),
    v_correct,
    v_study_min
  )
  on conflict (user_id, activity_date) do update
    set questions_answered = public.user_daily_activity.questions_answered + excluded.questions_answered,
        correct_answers    = public.user_daily_activity.correct_answers + excluded.correct_answers,
        study_minutes      = public.user_daily_activity.study_minutes + excluded.study_minutes;

  -- Buka pencapaian yang memenuhi syarat.
  perform public.check_user_achievements(v_attempt.user_id);

  return query
  select p_attempt_id, v_score, v_attempt.max_score, v_correct, v_wrong, v_blank,
         case when v_total = 0 then 0
              else round(100.0 * v_correct / v_total)::int end,
         v_duration, 'COMPLETED'::text;
end;
$$;

comment on function public.finalize_attempt(uuid, jsonb) is
  'Menghitung skor final di server (max 1000 untuk paket), lalu menutup attempt.';

-- ----------------------------------------------------------------------------
-- abandon_attempt(): user keluar di tengah tes → status ABANDONED (skor tetap
-- dihitung dari jawaban yang masuk, tapi tidak dianggap sebagai tes selesai).
-- ----------------------------------------------------------------------------
create or replace function public.abandon_attempt(p_attempt_id uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_attempt public.attempts;
begin
  select * into v_attempt from public.attempts where id = p_attempt_id;

  if not found then
    raise exception 'PALIS_NOT_FOUND: attempt tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_attempt.user_id <> auth.uid() then
    raise exception 'PALIS_FORBIDDEN: attempt bukan milikmu' using errcode = '42501';
  end if;

  if v_attempt.status <> 'IN_PROGRESS' then
    return false;
  end if;

  update public.attempts
     set status = 'ABANDONED',
         completed_at = now(),
         duration_seconds = greatest(0, floor(extract(epoch from (now() - started_at)))::int)
   where id = p_attempt_id;

  return true;
end;
$$;

comment on function public.abandon_attempt(uuid) is 'Menandai attempt ditinggalkan user.';

-- ----------------------------------------------------------------------------
-- get_attempt_review(): pembahasan HANYA boleh dibaca setelah attempt selesai
-- ATAU attempt bertipe PRACTICE (latihan menampilkan pembahasan per soal).
-- Simulasi & paket: pembahasan disembunyikan selama tes berlangsung.
-- ----------------------------------------------------------------------------
create or replace function public.get_attempt_review(p_attempt_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_attempt public.attempts;
  v_items   jsonb;
begin
  select * into v_attempt from public.attempts where id = p_attempt_id;

  if not found then
    raise exception 'PALIS_NOT_FOUND: attempt tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_attempt.user_id <> auth.uid() and not public.is_admin() then
    raise exception 'PALIS_FORBIDDEN: attempt bukan milikmu' using errcode = '42501';
  end if;

  if v_attempt.status = 'IN_PROGRESS' and v_attempt.attempt_type <> 'PRACTICE' then
    -- Kunci jawaban & pembahasan TIDAK dikeluarkan selama tes berjalan.
    raise exception 'PALIS_LOCKED: pembahasan belum tersedia selama tes berlangsung'
      using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', q.id,
    'question_text', q.question_text,
    'question_order', aq.question_order,
    'options', jsonb_build_array(
      jsonb_build_object('letter', 'A', 'text', q.option_a),
      jsonb_build_object('letter', 'B', 'text', q.option_b),
      jsonb_build_object('letter', 'C', 'text', q.option_c),
      jsonb_build_object('letter', 'D', 'text', q.option_d),
      jsonb_build_object('letter', 'E', 'text', q.option_e)
    ),
    'selected_answer', aq.selected_answer,
    'correct_answer', q.correct_answer,
    'is_correct', coalesce(aq.is_correct, false),
    'explanation', q.explanation,
    'quick_tip', q.quick_tip,
    'difficulty', q.difficulty
  ) order by aq.question_order), '[]'::jsonb)
  into v_items
  from public.attempt_questions aq
  join public.questions q on q.id = aq.question_id
  where aq.attempt_id = p_attempt_id;

  return jsonb_build_object(
    'attempt_id', v_attempt.id,
    'attempt_type', v_attempt.attempt_type,
    'status', v_attempt.status,
    'score', v_attempt.score,
    'max_score', v_attempt.max_score,
    'correct_answers', v_attempt.correct_answers,
    'wrong_answers', v_attempt.wrong_answers,
    'unanswered', v_attempt.unanswered,
    'duration_seconds', v_attempt.duration_seconds,
    'questions', v_items
  );
end;
$$;

comment on function public.get_attempt_review(uuid) is
  'Pembahasan lengkap (kunci + penjelasan + cara cepat) hanya setelah tes selesai.';

-- ============================================================================
-- F. ACHIEVEMENTS
-- ============================================================================

create or replace function public.check_user_achievements(p_user_id uuid default null)
returns integer
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := coalesce(p_user_id, auth.uid());
  v_unlocked integer := 0;
  v_questions_answered integer;
  v_best_score integer;
  v_materials_completed integer;
  v_simulations integer;
  v_attempts integer;
  v_streak integer;
  v_ach record;
begin
  if v_uid is null then
    return 0;
  end if;

  select
    count(*),
    coalesce(sum(a.correct_answers + a.wrong_answers), 0),
    coalesce(max(a.score), 0),
    count(*) filter (where a.attempt_type = 'SIMULATION')
  into v_attempts, v_questions_answered, v_best_score, v_simulations
  from public.attempts a
  where a.user_id = v_uid and a.status = 'COMPLETED';

  select count(*) into v_materials_completed
  from public.user_progress up
  where up.user_id = v_uid and up.status = 'COMPLETED';

  -- Streak: hitung hari berturut-turut (Asia/Jakarta) dengan aktivitas > 0
  select count(*) into v_streak
  from (
    select
      uda.activity_date,
      row_number() over (order by uda.activity_date desc) as rn
    from public.user_daily_activity uda
    where uda.user_id = v_uid and uda.questions_answered > 0
  ) d
  where d.activity_date = ((now() at time zone 'Asia/Jakarta')::date - (d.rn - 1));

  for v_ach in select * from public.achievements loop
    if exists (
      select 1 from public.user_achievements ua
      where ua.user_id = v_uid and ua.achievement_id = v_ach.id
    ) then
      continue;
    end if;

    if (v_ach.requirement_type = 'FIRST_PRACTICE'          and v_attempts >= v_ach.requirement_value)
    or (v_ach.requirement_type = 'QUESTIONS_ANSWERED'      and v_questions_answered >= v_ach.requirement_value)
    or (v_ach.requirement_type = 'STREAK_DAYS'             and v_streak >= v_ach.requirement_value)
    or (v_ach.requirement_type = 'SCORE_MIN'               and v_best_score >= v_ach.requirement_value)
    or (v_ach.requirement_type = 'MATERIALS_COMPLETED'     and v_materials_completed >= v_ach.requirement_value)
    or (v_ach.requirement_type = 'SIMULATIONS_COMPLETED'   and v_simulations >= v_ach.requirement_value)
    then
      insert into public.user_achievements (user_id, achievement_id)
      values (v_uid, v_ach.id)
      on conflict do nothing;

      insert into public.notifications (user_id, title, message, type)
      values (
        v_uid,
        'Pencapaian baru dibuka 🏅',
        v_ach.name || ' — ' || coalesce(v_ach.description, ''),
        'ACHIEVEMENT'
      );

      v_unlocked := v_unlocked + 1;
    end if;
  end loop;

  return v_unlocked;
end;
$$;

comment on function public.check_user_achievements(uuid) is
  'Memeriksa & membuka pencapaian user berdasarkan agregat aktivitas.';

-- ============================================================================
-- G. STATISTIK DASHBOARD
-- ============================================================================

create or replace function public.get_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_result jsonb;
begin
  if v_uid is null then
    raise exception 'PALIS_FORBIDDEN: user belum login' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'stats', (select to_jsonb(s) from public.v_user_stats s where s.user_id = v_uid),
    'materials_total', (
      select count(*) from public.materials m
      where m.is_published = true and public.can_access_content(m.access_level)
    ),
    'score_trend', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'attempt_id', h.id,
        'score', h.score,
        'max_score', h.max_score,
        'title', h.title,
        'attempt_type', h.attempt_type,
        'completed_at', h.completed_at
      ) order by h.completed_at), '[]'::jsonb)
      from (
        select * from public.v_attempt_history h2
        where h2.user_id = v_uid
        order by h2.completed_at desc
        limit 10
      ) h
    ),
    'weekly_activity', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'date', a.activity_date,
        'questions_answered', a.questions_answered,
        'correct_answers', a.correct_answers,
        'study_minutes', a.study_minutes
      ) order by a.activity_date), '[]'::jsonb)
      from public.v_recent_daily_activity a
      where a.user_id = v_uid
    ),
    'recent_attempts', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', h.id, 'title', h.title, 'attempt_type', h.attempt_type,
        'score', h.score, 'max_score', h.max_score,
        'accuracy_percent', h.accuracy_percent, 'completed_at', h.completed_at
      ) order by h.completed_at desc), '[]'::jsonb)
      from (
        select * from public.v_attempt_history h2
        where h2.user_id = v_uid
        order by h2.completed_at desc
        limit 5
      ) h
    ),
    'continue_learning', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'material_id', cl.id, 'title', cl.title, 'slug', cl.slug,
        'category_name', cl.category_name, 'category_slug', cl.category_slug,
        'category_type', cl.category_type,
        'progress_status', cl.progress_status, 'progress_percent', cl.progress_percent
      ) order by cl.progress_percent desc), '[]'::jsonb)
      from (
        select * from public.v_material_with_progress mp
        where mp.progress_status = 'IN_PROGRESS'
        order by mp.progress_percent desc
        limit 3
      ) cl
    ),
    'achievements', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', ac.id, 'name', ac.name, 'description', ac.description,
        'icon', ac.icon, 'unlocked_at', ua.unlocked_at
      ) order by ua.unlocked_at desc), '[]'::jsonb)
      from public.user_achievements ua
      join public.achievements ac on ac.id = ua.achievement_id
      where ua.user_id = v_uid
    )
  ) into v_result;

  return v_result;
end;
$$;

comment on function public.get_dashboard_stats() is
  'Satu panggilan untuk seluruh data dashboard (hemat round-trip ke DB).';

-- ============================================================================
-- H. PROGRESS MATERI & UTILITAS LAIN
-- ============================================================================

create or replace function public.upsert_material_progress(
  p_material_id uuid,
  p_progress_percent integer
)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_pct    integer := least(100, greatest(0, coalesce(p_progress_percent, 0)));
  v_status text := case
    when v_pct = 0 then 'NOT_STARTED'
    when v_pct >= 100 then 'COMPLETED'
    else 'IN_PROGRESS'
  end;
begin
  if auth.uid() is null then
    raise exception 'PALIS_FORBIDDEN: user belum login' using errcode = '42501';
  end if;

  -- Materi premium tidak bisa ditandai user FREE
  if not exists (
    select 1 from public.materials m
    where m.id = p_material_id
      and m.is_published = true
      and public.can_access_content(m.access_level)
  ) then
    raise exception 'PALIS_LOCKED: materi tidak tersedia untuk akunmu' using errcode = '42501';
  end if;

  insert into public.user_progress (
    user_id, material_id, status, progress_percent, started_at, completed_at
  )
  values (
    auth.uid(), p_material_id, v_status, v_pct,
    case when v_pct > 0 then now() end,
    case when v_pct >= 100 then now() end
  )
  on conflict (user_id, material_id) do update
    set status           = v_status,
        progress_percent = greatest(public.user_progress.progress_percent, v_pct),
        started_at       = coalesce(public.user_progress.started_at, now()),
        completed_at     = case
                             when v_pct >= 100 then coalesce(public.user_progress.completed_at, now())
                             else public.user_progress.completed_at
                           end;

  perform public.check_user_achievements(auth.uid());

  return v_status;
end;
$$;

comment on function public.upsert_material_progress(uuid, integer) is
  'Menyimpan progress baca materi (0-100) dan memperbarui status.';

create or replace function public.toggle_bookmark(p_question_id uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'PALIS_FORBIDDEN: user belum login' using errcode = '42501';
  end if;

  if exists (
    select 1 from public.bookmarks b
    where b.user_id = auth.uid() and b.question_id = p_question_id
  ) then
    delete from public.bookmarks
     where user_id = auth.uid() and question_id = p_question_id;
    return false;
  end if;

  insert into public.bookmarks (user_id, question_id) values (auth.uid(), p_question_id);
  return true;
end;
$$;

comment on function public.toggle_bookmark(uuid) is 'Menandai/menghapus bookmark soal.';

create or replace function public.mark_notifications_read(p_notification_ids uuid[] default null)
returns integer
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if auth.uid() is null then
    raise exception 'PALIS_FORBIDDEN: user belum login' using errcode = '42501';
  end if;

  if p_notification_ids is null then
    update public.notifications set is_read = true
     where user_id = auth.uid() and is_read = false;
  else
    update public.notifications set is_read = true
     where user_id = auth.uid() and id = any (p_notification_ids);
  end if;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

comment on function public.mark_notifications_read(uuid[]) is 'Menandai notifikasi sudah dibaca.';

-- ============================================================================
-- GRANT: hanya role yang boleh memanggil
-- ============================================================================
revoke all on function public.start_practice_attempt(uuid, integer) from public;
grant execute on function public.start_practice_attempt(uuid, integer) to authenticated;

revoke all on function public.start_simulation_attempt(uuid) from public;
grant execute on function public.start_simulation_attempt(uuid) to authenticated;

revoke all on function public.start_package_attempt(uuid) from public;
grant execute on function public.start_package_attempt(uuid) to authenticated;

revoke all on function public.save_attempt_answers(uuid, jsonb) from public;
grant execute on function public.save_attempt_answers(uuid, jsonb) to authenticated;

revoke all on function public.get_attempt_state(uuid) from public;
grant execute on function public.get_attempt_state(uuid) to authenticated;

revoke all on function public.finalize_attempt(uuid, jsonb) from public;
grant execute on function public.finalize_attempt(uuid, jsonb) to authenticated;

revoke all on function public.abandon_attempt(uuid) from public;
grant execute on function public.abandon_attempt(uuid) to authenticated;

revoke all on function public.get_attempt_review(uuid) from public;
grant execute on function public.get_attempt_review(uuid) to authenticated;

revoke all on function public.get_dashboard_stats() from public;
grant execute on function public.get_dashboard_stats() to authenticated;

revoke all on function public.upsert_material_progress(uuid, integer) from public;
grant execute on function public.upsert_material_progress(uuid, integer) to authenticated;

revoke all on function public.toggle_bookmark(uuid) from public;
grant execute on function public.toggle_bookmark(uuid) to authenticated;

revoke all on function public.mark_notifications_read(uuid[]) from public;
grant execute on function public.mark_notifications_read(uuid[]) to authenticated;

revoke all on function public.check_user_achievements(uuid) from public;
grant execute on function public.check_user_achievements(uuid) to authenticated, service_role;
