-- ============================================================================
-- PALISADEMY — 006 categories
-- Subkategori tes: 4 TPS + 3 LITERASI (Bagian 10.3 & 10.4).
--
-- TPS      : Penalaran Umum, Pengetahuan dan Pemahaman Umum,
--            Pemahaman Bacaan dan Menulis, Pengetahuan Kuantitatif
-- LITERASI : Literasi Bahasa Indonesia, Literasi Bahasa Inggris,
--            Penalaran Matematika
-- ============================================================================

create table if not exists public.categories (
  id           uuid primary key default gen_random_uuid(),
  name         text        not null,
  slug         citext      not null,
  type         text        not null,
  description  text,
  icon         text,
  order_number integer     not null default 0,
  is_active    boolean     not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  constraint categories_type_check check (type in ('TPS', 'LITERASI')),
  constraint categories_name_not_blank check (char_length(btrim(name)) >= 2)
);

comment on table public.categories is
  'Subkategori SNBT. type membedakan halaman /tps dan /literasi.';
comment on column public.categories.icon is
  'Nama ikon Lucide (mis. Brain, BookOpen, Calculator) yang dipetakan di frontend.';

-- slug unik per tipe tes: /tps/penalaran-umum vs /literasi/penalaran-matematika
create unique index if not exists categories_type_slug_unique on public.categories (type, slug);
create index if not exists categories_type_order_idx on public.categories (type, order_number);
create index if not exists categories_active_idx     on public.categories (is_active);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS: katalog kategori publik untuk user login. Tulis hanya service role/admin.
-- ----------------------------------------------------------------------------
alter table public.categories enable row level security;

drop policy if exists "categories_select_active" on public.categories;
create policy "categories_select_active"
  on public.categories for select
  to authenticated
  using (is_active = true or public.is_admin());
