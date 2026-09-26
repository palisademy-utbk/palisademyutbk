-- ============================================================================
-- PALISADEMY — 003 subscription_plans
-- Paket berlangganan. Harga & URL Lynk.id DISIMPAN DI SINI, bukan hardcode
-- di frontend (Bagian 0 poin 6 & Bagian 9).
--
-- duration_days NULL  = paket SELAMANYA (lifetime) → expires_at NULL
-- lynk_url            = placeholder 'URL_LYNK_ID_DISINI' sampai diisi pemilik
-- ============================================================================

create table if not exists public.subscription_plans (
  id            uuid primary key default gen_random_uuid(),
  name          text        not null,
  slug          citext      not null,
  description   text,
  price         integer     not null default 0,
  duration_days integer,
  lynk_url      text,
  is_active     boolean     not null default true,
  order_number  integer     not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint subscription_plans_slug_unique unique (slug),
  constraint subscription_plans_price_positive check (price >= 0),
  constraint subscription_plans_duration_positive check (duration_days is null or duration_days > 0),
  constraint subscription_plans_name_not_blank check (char_length(btrim(name)) >= 2)
);

comment on table public.subscription_plans is
  'Paket harga Palisademy. duration_days NULL berarti paket selamanya (lifetime).';
comment on column public.subscription_plans.lynk_url is
  'URL checkout Lynk.id. Placeholder: URL_LYNK_ID_DISINI (jangan dikarang).';

create index if not exists subscription_plans_active_idx on public.subscription_plans (is_active, order_number);

drop trigger if exists subscription_plans_set_updated_at on public.subscription_plans;
create trigger subscription_plans_set_updated_at
  before update on public.subscription_plans
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS: katalog paket boleh dibaca semua user login (dipakai halaman /premium).
-- Perubahan paket HANYA oleh service role / admin.
-- ----------------------------------------------------------------------------
alter table public.subscription_plans enable row level security;

drop policy if exists "plans_select_active" on public.subscription_plans;
create policy "plans_select_active"
  on public.subscription_plans for select
  to authenticated
  using (is_active = true or public.is_admin());
