-- ============================================================================
-- PALISADEMY — 999 RLS AUDIT & SECURITY CHECKLIST (Bagian 7)
--
-- Kebijakan RLS sudah ditulis di tiap migration tabel. File ini berfungsi
-- sebagai AUDIT: jalankan query di bawah untuk memastikan tidak ada tabel
-- yang terlupa, dan tidak ada celah tulis yang membocorkan skor/premium.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Pastikan RLS aktif di SEMUA tabel public
--    Hasil yang diharapkan: 0 baris.
-- ----------------------------------------------------------------------------
select c.relname as table_without_rls
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and not c.relrowsecurity;

-- ----------------------------------------------------------------------------
-- 2. Daftar tabel + paksa RLS untuk user tabel (anti bypass via ownership)
-- ----------------------------------------------------------------------------
do $$
declare
  t record;
begin
  for t in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
  loop
    execute format('alter table public.%I enable row level security', t.relname);
    execute format('alter table public.%I force row level security', t.relname);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 3. AUDIT KRITIS: tabel yang tidak boleh punya policy INSERT/UPDATE/DELETE
--    untuk role `authenticated` (selain yang diizinkan).
--
--    expectations:
--      subscriptions     → SELECT only
--      payments          → SELECT only
--      attempts          → SELECT + INSERT (IN_PROGRESS, angka 0)
--      attempt_questions → SELECT only
--      user_achievements → SELECT only
--      user_daily_activity → SELECT only
-- ----------------------------------------------------------------------------
select
  schemaname,
  tablename,
  policyname,
  cmd,
  roles
from pg_policies
where schemaname = 'public'
  and tablename in (
    'subscriptions', 'payments', 'attempts', 'attempt_questions',
    'user_achievements', 'user_daily_activity', 'subscription_plans',
    'admin_users'
  )
order by tablename, cmd;

-- Verifikasi manual yang WAJIB lolos:
--   * Tidak ada policy cmd = 'UPDATE'/'DELETE' pada subscriptions & payments.
--   * Tidak ada policy cmd = 'UPDATE' pada attempts.
--   * Tidak ada policy cmd = 'INSERT'/'UPDATE' pada attempt_questions.
--   * admin_users tidak punya policy sama sekali (hanya service role).

-- ----------------------------------------------------------------------------
-- 4. Pastikan semua fungsi SECURITY DEFINER mengunci search_path
--    (mencegah search_path hijacking).
--    Hasil yang diharapkan: 0 baris.
-- ----------------------------------------------------------------------------
select p.proname as function_without_search_path
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prosecdef = true
  and coalesce(array_to_string(p.proconfig, ','), '') not like '%search_path%';

-- ----------------------------------------------------------------------------
-- 5. Pastikan tidak ada fungsi yang masih bisa dieksekusi role PUBLIC
-- ----------------------------------------------------------------------------
select p.proname, pg_get_function_identity_arguments(p.oid) as args
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and has_function_privilege('public', p.oid, 'EXECUTE')
  and p.proname not like '\_%'
order by p.proname;

-- ----------------------------------------------------------------------------
-- 6. Uji cepat status premium (jalankan sebagai user tertentu di SQL Editor):
--    select public.is_premium_user('UUID_USER');
--    select * from public.get_user_subscription('UUID_USER');
--    select public.can_access_content('PREMIUM', 'UUID_USER');
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- RINGKASAN MATRIKS AKSES (dokumentasi)
-- ----------------------------------------------------------------------------
-- tabel                    | anon | authenticated (own) | authenticated (lain) | admin | service_role
-- -------------------------+------+---------------------+----------------------+-------+-------------
-- profiles                 |  -   | SELECT, UPDATE      |          -           | SELECT| full
-- subscription_plans       |  -   | SELECT (katalog)    |          -           | full  | full
-- subscriptions            |  -   | SELECT              |          -           | SELECT| full (RPC)
-- payments                 |  -   | SELECT              |          -           | SELECT| full (RPC)
-- categories               |  -   | SELECT              |          -           | full  | full
-- materials                |  -   | SELECT (gated)      |          -           | full  | full
-- material_sections        |  -   | SELECT (gated)      |          -           | full  | full
-- questions                |  -   | SELECT (gated)      |          -           | full  | full
-- question_tags            |  -   | SELECT              |          -           | full  | full
-- question_tag_relations   |  -   | SELECT              |          -           | full  | full
-- packages                 |  -   | SELECT (katalog)    |          -           | full  | full
-- package_questions        |  -   | SELECT              |          -           | full  | full
-- simulations              |  -   | SELECT (katalog)    |          -           | full  | full
-- simulation_questions     |  -   | SELECT              |          -           | full  | full
-- attempts                 |  -   | SELECT, INSERT(0)   |          -           | SELECT| full (RPC)
-- attempt_questions        |  -   | SELECT              |          -           | SELECT| full (RPC)
-- user_progress            |  -   | SELECT, INSERT, UPDATE, DELETE |  -         |   -   | full
-- bookmarks                |  -   | SELECT, INSERT, DELETE |        -           |   -   | full
-- notes                    |  -   | SELECT, INSERT, UPDATE, DELETE |  -         |   -   | full
-- user_daily_activity      |  -   | SELECT              |          -           |   -   | full (RPC)
-- achievements             |  -   | SELECT              |          -           | full  | full
-- user_achievements        |  -   | SELECT              |          -           |   -   | full (RPC)
-- notifications            |  -   | SELECT, UPDATE(is_read) |      -           |   -   | full
-- admin_users              |  -   |        -            |          -           |   -   | full
-- ----------------------------------------------------------------------------
-- "gated" = baris access_level='PREMIUM' hanya terlihat bila
--           public.can_access_content() mengembalikan true (premium/admin).
