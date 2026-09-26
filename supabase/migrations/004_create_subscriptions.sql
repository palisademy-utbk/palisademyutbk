-- ============================================================================
-- PALISADEMY — 004 subscriptions
-- Sumber kebenaran status PREMIUM (Bagian 0 poin 4 & Bagian 7).
--
-- ATURAN KEAMANAN KRITIS:
--   * User HANYA bisa SELECT baris miliknya sendiri.
--   * TIDAK ADA policy INSERT / UPDATE / DELETE untuk client.
--     Perubahan status & expires_at hanya oleh server-side (service role),
--     yaitu lewat RPC verify_payment_admin() setelah pembayaran diverifikasi.
--   * expires_at NULL = premium SELAMANYA (lifetime).
-- ============================================================================

create table if not exists public.subscriptions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  plan_id     uuid not null references public.subscription_plans (id) on delete restrict,
  status      text not null default 'PENDING',
  started_at  timestamptz,
  expires_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint subscriptions_status_check
    check (status in ('PENDING', 'ACTIVE', 'EXPIRED', 'CANCELLED')),
  -- ACTIVE dengan duration → wajib punya started_at
  constraint subscriptions_active_requires_started
    check (status <> 'ACTIVE' or started_at is not null)
);

comment on table public.subscriptions is
  'Riwayat langganan user. Premium aktif = status ACTIVE DAN (expires_at IS NULL ATAU expires_at > now()).';
comment on column public.subscriptions.expires_at is 'NULL berarti paket selamanya (lifetime).';

create index if not exists subscriptions_user_idx          on public.subscriptions (user_id);
create index if not exists subscriptions_plan_idx          on public.subscriptions (plan_id);
create index if not exists subscriptions_user_status_idx   on public.subscriptions (user_id, status);
create index if not exists subscriptions_expires_at_idx    on public.subscriptions (expires_at) where expires_at is not null;
-- Satu subscription ACTIVE per user (mencegah dobel langganan aktif)
create unique index if not exists subscriptions_one_active_per_user
  on public.subscriptions (user_id) where status = 'ACTIVE';

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Trigger: auto-EXPIRED bila expires_at sudah lewat saat baris disentuh
-- (jaring pengaman; pengecekan utama tetap di is_premium_user()).
-- ----------------------------------------------------------------------------
create or replace function public.subscriptions_expire_guard()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'ACTIVE'
     and new.expires_at is not null
     and new.expires_at <= now() then
    new.status := 'EXPIRED';
  end if;
  return new;
end;
$$;

drop trigger if exists subscriptions_expire_guard on public.subscriptions;
create trigger subscriptions_expire_guard
  before insert or update on public.subscriptions
  for each row execute function public.subscriptions_expire_guard();

-- ----------------------------------------------------------------------------
-- RLS: SELECT milik sendiri (+ admin). TIDAK ada policy tulis untuk client.
-- ----------------------------------------------------------------------------
alter table public.subscriptions enable row level security;

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own"
  on public.subscriptions for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());
