-- ============================================================================
-- PALISADEMY — 026 Functions: Premium Access & Pembayaran Lynk.id
--
-- Ini adalah SATU-SATUNYA tempat status Premium ditentukan (Bagian 0 poin 4,
-- Bagian 7, Bagian 8). Frontend TIDAK PERNAH memutuskan sendiri.
--
-- Kontrak helper (Bagian 8):
--   getUserSubscription(userId)  → get_user_subscription()
--   isPremiumUser(userId)        → is_premium_user()
--   canAccessContent(userId, lvl)→ can_access_content()
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. is_premium_user()
--    Premium aktif = subscriptions.status = 'ACTIVE'
--                    DAN (expires_at IS NULL  -> lifetime
--                         ATAU expires_at > now())
-- ----------------------------------------------------------------------------
create or replace function public.is_premium_user(p_user_id uuid default null)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.subscriptions s
    where s.user_id = coalesce(p_user_id, auth.uid())
      and s.status = 'ACTIVE'
      and (s.expires_at is null or s.expires_at > now())
  );
$$;

comment on function public.is_premium_user(uuid) is
  'true bila user punya langganan ACTIVE yang belum kedaluwarsa (expires_at NULL = lifetime).';

-- ----------------------------------------------------------------------------
-- 2. can_access_content()
--    FREE    → selalu boleh
--    PREMIUM → boleh bila is_premium_user() atau admin
-- ----------------------------------------------------------------------------
create or replace function public.can_access_content(
  p_access_level text,
  p_user_id uuid default null
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    p_access_level = 'FREE'
    or public.is_premium_user(p_user_id)
    or public.is_admin();
$$;

comment on function public.can_access_content(text, uuid) is
  'Gate akses konten FREE/PREMIUM. Dipakai oleh RLS maupun RPC.';

revoke all on function public.is_premium_user(uuid) from public;
grant execute on function public.is_premium_user(uuid) to anon, authenticated, service_role;
revoke all on function public.can_access_content(text, uuid) from public;
grant execute on function public.can_access_content(text, uuid) to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 3. get_user_subscription()
--    Mengembalikan status premium lengkap untuk UI dashboard / halaman premium.
--    state: NONE | PENDING | ACTIVE | EXPIRING_SOON | EXPIRED | CANCELLED
-- ----------------------------------------------------------------------------
create or replace function public.get_user_subscription(p_user_id uuid default null)
returns table (
  is_premium       boolean,
  state            text,
  plan_name        text,
  plan_slug        text,
  started_at       timestamptz,
  expires_at       timestamptz,
  days_remaining   integer,
  is_lifetime      boolean,
  subscription_id  uuid,
  pending_payment  boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := coalesce(p_user_id, auth.uid());
  v_active public.subscriptions;
  v_plan   public.subscription_plans;
  v_last   public.subscriptions;
  v_days   integer;
  v_pending boolean;
begin
  if v_uid is null then
    return query select
      false, 'NONE'::text, null::text, null::text, null::timestamptz,
      null::timestamptz, null::integer, false, null::uuid, false;
    return;
  end if;

  select * into v_active
  from public.subscriptions s
  where s.user_id = v_uid
    and s.status = 'ACTIVE'
    and (s.expires_at is null or s.expires_at > now())
  order by s.started_at desc nulls last, s.created_at desc
  limit 1;

  if found then
    select * into v_plan from public.subscription_plans p where p.id = v_active.plan_id;

    if v_active.expires_at is null then
      v_days := null;   -- lifetime
    else
      v_days := greatest(0, ceil(extract(epoch from (v_active.expires_at - now())) / 86400.0))::int;
    end if;

    select exists (
      select 1 from public.payments pay
      where pay.user_id = v_uid and pay.payment_status = 'PENDING'
    ) into v_pending;

    return query select
      true,
      case when v_days is not null and v_days <= 7 then 'EXPIRING_SOON'::text else 'ACTIVE'::text end,
      v_plan.name,
      v_plan.slug::text,
      v_active.started_at,
      v_active.expires_at,
      v_days,
      (v_active.expires_at is null),
      v_active.id,
      v_pending;
    return;
  end if;

  -- Tidak ada langganan aktif → cek riwayat terakhir / pembayaran pending
  select exists (
    select 1 from public.payments pay
    where pay.user_id = v_uid and pay.payment_status = 'PENDING'
  ) into v_pending;

  select * into v_last
  from public.subscriptions s
  where s.user_id = v_uid
  order by s.created_at desc
  limit 1;

  if v_pending then
    return query select
      false, 'PENDING'::text, null::text, null::text, null::timestamptz,
      null::timestamptz, null::integer, false, null::uuid, true;
    return;
  end if;

  if v_last is not null then
    select * into v_plan from public.subscription_plans p where p.id = v_last.plan_id;
    return query select
      false,
      case when v_last.status = 'CANCELLED' then 'CANCELLED'::text else 'EXPIRED'::text end,
      v_plan.name,
      v_plan.slug::text,
      v_last.started_at,
      v_last.expires_at,
      0,
      false,
      v_last.id,
      false;
    return;
  end if;

  return query select
    false, 'NONE'::text, null::text, null::text, null::timestamptz,
    null::timestamptz, null::integer, false, null::uuid, false;
end;
$$;

comment on function public.get_user_subscription(uuid) is
  'Status langganan user untuk UI (badge Premium, sisa hari, pending payment).';

-- ----------------------------------------------------------------------------
-- 4. create_pending_payment()
--    Dipanggil saat user menekan "Beli Sekarang". Membuat baris payments
--    PENDING dan mengembalikan lynk_url dari database.
--
--    PENTING (Bagian 0 poin 5 & 6): fungsi ini TIDAK mengaktifkan premium.
--    Bila lynk_url masih placeholder, dikembalikan apa adanya agar frontend
--    menampilkan "pembayaran belum dikonfigurasi" — bukan URL karangan.
-- ----------------------------------------------------------------------------
create or replace function public.create_pending_payment(p_plan_id uuid)
returns table (payment_id uuid, lynk_url text, is_configured boolean, amount integer)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid  uuid := auth.uid();
  v_plan public.subscription_plans;
  v_pay  uuid;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED: user belum login' using errcode = '28000';
  end if;

  select * into v_plan
  from public.subscription_plans
  where id = p_plan_id and is_active = true;

  if not found then
    raise exception 'PLAN_NOT_FOUND: paket tidak tersedia' using errcode = 'P0002';
  end if;

  insert into public.payments (user_id, plan_id, amount, payment_status)
  values (v_uid, v_plan.id, v_plan.price, 'PENDING')
  returning id into v_pay;

  return query
  select
    v_pay,
    v_plan.lynk_url,
    (v_plan.lynk_url is not null
       and btrim(v_plan.lynk_url) <> ''
       and v_plan.lynk_url <> 'URL_LYNK_ID_DISINI'),
    v_plan.price;
end;
$$;

comment on function public.create_pending_payment(uuid) is
  'Catat pembayaran PENDING + kembalikan URL Lynk.id dari database.';

-- ----------------------------------------------------------------------------
-- 5. verify_payment_admin()
--    Verifikasi MANUAL oleh admin (Bagian 9). Aksi server-side/service role.
--    valid  → payments.PAID + subscription ACTIVE
--             expires_at = now() + duration_days  (NULL bila paket selamanya)
--    invalid→ payments.FAILED
--
--    Arsitektur ini siap diganti webhook otomatis tanpa rombak schema:
--    cukup tambahkan pemanggil fungsi yang sama dari Edge Function.
-- ----------------------------------------------------------------------------
create or replace function public.verify_payment_admin(
  p_payment_id uuid,
  p_is_valid   boolean,
  p_notes      text default null,
  p_external_reference text default null
)
returns table (subscription_id uuid, status text, started_at timestamptz, expires_at timestamptz)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_pay     public.payments;
  v_plan    public.subscription_plans;
  v_sub     public.subscriptions;
  v_expiry  timestamptz;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN: hanya admin yang boleh memverifikasi pembayaran'
      using errcode = '42501';
  end if;

  select * into v_pay from public.payments where id = p_payment_id;
  if not found then
    raise exception 'PAYMENT_NOT_FOUND' using errcode = 'P0002';
  end if;

  select * into v_plan from public.subscription_plans where id = v_pay.plan_id;

  if p_is_valid then
    -- expiry: paket SELAMANYA (duration_days NULL) → expires_at NULL
    if v_plan.duration_days is null then
      v_expiry := null;
    else
      v_expiry := now() + make_interval(days => v_plan.duration_days);
    end if;

    -- 1) tandai pembayaran PAID
    update public.payments
       set payment_status     = 'PAID',
           payment_date       = coalesce(payment_date, now()),
           external_reference = coalesce(p_external_reference, external_reference),
           notes              = coalesce(p_notes, notes)
     where id = v_pay.id;

    -- 2) langganan aktif sebelumnya (bila ada) → EXPIRED supaya tidak dobel
    update public.subscriptions
       set status = 'EXPIRED'
     where user_id = v_pay.user_id
       and status = 'ACTIVE'
       and id is distinct from v_pay.subscription_id;

    -- 3) buat/perbarui subscription jadi ACTIVE
    if v_pay.subscription_id is not null then
      update public.subscriptions
         set status     = 'ACTIVE',
             plan_id    = v_pay.plan_id,
             started_at = now(),
             expires_at = v_expiry
       where id = v_pay.subscription_id
      returning * into v_sub;
    else
      insert into public.subscriptions (user_id, plan_id, status, started_at, expires_at)
      values (v_pay.user_id, v_pay.plan_id, 'ACTIVE', now(), v_expiry)
      returning * into v_sub;

      update public.payments
         set subscription_id = v_sub.id
       where id = v_pay.id;
    end if;

    -- 4) notifikasi ke user
    insert into public.notifications (user_id, title, message, type)
    values (
      v_pay.user_id,
      'Premium kamu aktif 👑',
      case
        when v_expiry is null then
          'Pembayaran terverifikasi. Paket ' || v_plan.name || ' berlaku selamanya. Selamat belajar!'
        else
          'Pembayaran terverifikasi. Paket ' || v_plan.name ||
          ' berlaku sampai ' || to_char(v_expiry at time zone 'Asia/Jakarta', 'DD Month YYYY') || '.'
      end,
      'SYSTEM'
    );

    return query select v_sub.id, v_sub.status, v_sub.started_at, v_sub.expires_at;
  else
    update public.payments
       set payment_status = 'FAILED',
           notes          = coalesce(p_notes, notes)
     where id = v_pay.id;

    insert into public.notifications (user_id, title, message, type)
    values (
      v_pay.user_id,
      'Pembayaran belum dapat diverifikasi',
      'Kami belum menemukan pembayaranmu untuk paket ' || v_plan.name ||
      '. Hubungi admin bila kamu sudah membayar.',
      'SYSTEM'
    );

    return query select null::uuid, 'FAILED'::text, null::timestamptz, null::timestamptz;
  end if;
end;
$$;

comment on function public.verify_payment_admin(uuid, boolean, text, text) is
  'Verifikasi pembayaran Lynk.id oleh admin → aktifkan/nonaktifkan premium.';

revoke all on function public.get_user_subscription(uuid) from public;
grant execute on function public.get_user_subscription(uuid) to authenticated, service_role;
revoke all on function public.create_pending_payment(uuid) from public;
grant execute on function public.create_pending_payment(uuid) to authenticated, service_role;
revoke all on function public.verify_payment_admin(uuid, boolean, text, text) from public;
grant execute on function public.verify_payment_admin(uuid, boolean, text, text) to service_role;

-- ----------------------------------------------------------------------------
-- 6. mark_premium_expiring()
--    Job berkala (pg_cron / Edge Function scheduled): tandai EXPIRED +
--    kirim notifikasi "premium hampir habis". Aman dipanggil kapan saja.
-- ----------------------------------------------------------------------------
create or replace function public.mark_premium_expiring()
returns integer
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_expired_count integer;
begin
  -- notifikasi untuk yang habis dalam <= 7 hari (sekali per subscription)
  insert into public.notifications (user_id, title, message, type)
  select
    s.user_id,
    'Premium kamu akan segera berakhir',
    'Masa Premium kamu berakhir dalam ' ||
      greatest(0, ceil(extract(epoch from (s.expires_at - now())) / 86400.0))::int ||
      ' hari. Perpanjang agar akses belajar tidak terputus.',
    'PREMIUM_EXPIRING'
  from public.subscriptions s
  where s.status = 'ACTIVE'
    and s.expires_at is not null
    and s.expires_at > now()
    and s.expires_at <= now() + interval '7 days'
    and not exists (
      select 1 from public.notifications n
      where n.user_id = s.user_id
        and n.type = 'PREMIUM_EXPIRING'
        and n.created_at > now() - interval '7 days'
    );

  -- tandai yang sudah lewat masa berlakunya
  update public.subscriptions
     set status = 'EXPIRED'
   where status = 'ACTIVE'
     and expires_at is not null
     and expires_at <= now();

  get diagnostics v_expired_count = row_count;
  return v_expired_count;
end;
$$;

comment on function public.mark_premium_expiring() is
  'Maintenance: kirim pengingat & tandai langganan kedaluwarsa. Panggil via cron.';

revoke all on function public.mark_premium_expiring() from public;
grant execute on function public.mark_premium_expiring() to service_role;
