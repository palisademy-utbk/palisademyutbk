-- ============================================================================
-- PALISADEMY — 005 payments
-- Pencatatan transaksi Lynk.id (Bagian 9). Palisademy TIDAK memproses
-- pembayaran; hanya mencatat, memverifikasi, dan memberi akses.
--
-- Flow: user klik "Beli Sekarang" → baris PENDING dibuat (RPC
-- create_pending_payment) → user bayar di Lynk.id → kembali ke /premium/success
-- (masih PENDING!) → admin verifikasi → PAID → subscription ACTIVE.
--
-- KEAMANAN: tidak ada policy INSERT/UPDATE untuk client. Jumlah, status, dan
-- external_reference hanya bisa diubah service role.
-- ============================================================================

create table if not exists public.payments (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  plan_id            uuid not null references public.subscription_plans (id) on delete restrict,
  subscription_id    uuid references public.subscriptions (id) on delete set null,
  amount             integer not null,
  payment_status     text not null default 'PENDING',
  external_reference text,
  payment_date       timestamptz,
  notes              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint payments_status_check
    check (payment_status in ('PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED')),
  constraint payments_amount_matches_plan check (amount >= 0),
  constraint payments_paid_requires_date check (payment_status <> 'PAID' or payment_date is not null)
);

comment on table public.payments is
  'Riwayat pembayaran via Lynk.id. PAID hanya boleh disetel oleh admin/service role.';
comment on column public.payments.external_reference is
  'Nomor transaksi / email pembeli dari Lynk.id untuk pencocokan manual.';

create index if not exists payments_user_idx           on public.payments (user_id);
create index if not exists payments_plan_idx           on public.payments (plan_id);
create index if not exists payments_subscription_idx   on public.payments (subscription_id);
create index if not exists payments_status_idx         on public.payments (payment_status);
create index if not exists payments_user_status_idx    on public.payments (user_id, payment_status);

drop trigger if exists payments_set_updated_at on public.payments;
create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS: user hanya SELECT miliknya sendiri. Tidak ada policy tulis.
-- ----------------------------------------------------------------------------
alter table public.payments enable row level security;

drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own"
  on public.payments for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());
