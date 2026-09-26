-- ============================================================================
-- PALISADEMY — 025 views
-- View siap pakai untuk dashboard, riwayat, dan katalog. Semua view di-set
-- security_invoker = true sehingga RLS tabel induk TETAP berlaku
-- (data user lain tidak akan bocor).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Status langganan terkini tiap user (dipakai badge Premium & gating)
-- ----------------------------------------------------------------------------
create or replace view public.v_user_subscription_status
with (security_invoker = true) as
select
  s.user_id,
  s.id                                   as subscription_id,
  s.status,
  s.started_at,
  s.expires_at,
  p.name                                 as plan_name,
  p.slug                                 as plan_slug,
  p.price                                as plan_price,
  p.duration_days,
  (s.expires_at is null)                 as is_lifetime,
  case
    when s.status = 'ACTIVE' and s.expires_at is null then true
    when s.status = 'ACTIVE' and s.expires_at > now() then true
    else false
  end                                    as is_premium,
  case
    when s.expires_at is null then null
    else greatest(0, ceil(extract(epoch from (s.expires_at - now())) / 86400.0))::int
  end                                    as days_remaining
from public.subscriptions s
join public.subscription_plans p on p.id = s.plan_id
where s.status = 'ACTIVE'
  and (s.expires_at is null or s.expires_at > now());

comment on view public.v_user_subscription_status is
  'Langganan ACTIVE yang belum kedaluwarsa. Sumber kebenaran status Premium.';

-- ----------------------------------------------------------------------------
-- 2. Riwayat attempt + nama kategori/paket/simulasi (halaman /history)
-- ----------------------------------------------------------------------------
create or replace view public.v_attempt_history
with (security_invoker = true) as
select
  a.id,
  a.user_id,
  a.attempt_type,
  a.score,
  a.max_score,
  a.correct_answers,
  a.wrong_answers,
  a.unanswered,
  a.duration_seconds,
  a.status,
  a.started_at,
  a.completed_at,
  a.created_at,
  coalesce(pk.name, sim.name, c.name)     as title,
  coalesce(pk.slug, sim.slug, c.slug)     as slug,
  c.type                                  as category_type,
  case
    when a.max_score > 0 then round(100.0 * a.correct_answers / nullif(a.correct_answers + a.wrong_answers + a.unanswered, 0))::int
    else 0
  end                                     as accuracy_percent
from public.attempts a
left join public.categories   c   on c.id   = a.category_id
left join public.packages     pk  on pk.id  = a.package_id
left join public.simulations  sim on sim.id = a.simulation_id
where a.status in ('COMPLETED', 'ABANDONED');

comment on view public.v_attempt_history is
  'Riwayat latihan yang sudah selesai, lengkap dengan judul & akurasi.';

-- ----------------------------------------------------------------------------
-- 3. Katalog materi + progress user (list materi per kategori)
-- ----------------------------------------------------------------------------
create or replace view public.v_material_with_progress
with (security_invoker = true) as
select
  m.id,
  m.category_id,
  m.title,
  m.slug,
  m.description,
  m.access_level,
  m.order_number,
  m.is_published,
  c.name                as category_name,
  c.slug                as category_slug,
  c.type                as category_type,
  coalesce(up.status, 'NOT_STARTED')      as progress_status,
  coalesce(up.progress_percent, 0)        as progress_percent,
  up.started_at         as progress_started_at,
  up.completed_at       as progress_completed_at
from public.materials m
join public.categories c on c.id = m.category_id
left join public.user_progress up
  on up.material_id = m.id
 and up.user_id = auth.uid()
where m.is_published = true;

comment on view public.v_material_with_progress is
  'Materi terbit beserta progress user yang sedang login.';

-- ----------------------------------------------------------------------------
-- 4. Statistik dashboard per user (kartu Total Latihan / Total Soal / dst.)
-- ----------------------------------------------------------------------------
create or replace view public.v_user_stats
with (security_invoker = true) as
select
  pr.id                                                            as user_id,
  coalesce(att.total_attempts, 0)                                  as total_attempts,
  coalesce(att.total_questions_answered, 0)                        as total_questions_answered,
  coalesce(att.total_correct, 0)                                   as total_correct,
  coalesce(att.average_score, 0)                                   as average_score,
  coalesce(att.best_score, 0)                                      as best_score,
  coalesce(mat.materials_completed, 0)                             as materials_completed,
  coalesce(act.study_minutes, 0)                                   as study_minutes
from public.profiles pr
left join lateral (
  select
    count(*)                                                       as total_attempts,
    coalesce(sum(a.correct_answers + a.wrong_answers + a.unanswered), 0) as total_questions_answered,
    coalesce(sum(a.correct_answers), 0)                            as total_correct,
    coalesce(round(avg(a.score))::int, 0)                          as average_score,
    coalesce(max(a.score), 0)                                      as best_score
  from public.attempts a
  where a.user_id = pr.id and a.status = 'COMPLETED'
) att on true
left join lateral (
  select count(*) as materials_completed
  from public.user_progress up
  where up.user_id = pr.id and up.status = 'COMPLETED'
) mat on true
left join lateral (
  select coalesce(sum(uda.study_minutes), 0) as study_minutes
  from public.user_daily_activity uda
  where uda.user_id = pr.id
) act on true;

comment on view public.v_user_stats is 'Ringkasan statistik belajar per user untuk dashboard.';

-- ----------------------------------------------------------------------------
-- 5. Aktivitas 14 hari terakhir (grafik batang dashboard)
-- ----------------------------------------------------------------------------
create or replace view public.v_recent_daily_activity
with (security_invoker = true) as
select
  uda.user_id,
  uda.activity_date,
  uda.questions_answered,
  uda.correct_answers,
  uda.study_minutes
from public.user_daily_activity uda
where uda.activity_date >= (now() at time zone 'Asia/Jakarta')::date - interval '13 days';

comment on view public.v_recent_daily_activity is 'Aktivitas harian 14 hari terakhir per user.';
