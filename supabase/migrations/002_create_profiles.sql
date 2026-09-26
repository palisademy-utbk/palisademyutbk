-- ============================================================================
-- PALISADEMY — 002 profiles
-- Profil user. 1 baris per auth.users. TANPA password (auth dikelola Supabase).
-- Baris dibuat otomatis oleh trigger handle_new_user() — lihat 026_create_triggers.sql.
--
-- Catatan penting (Bagian 0 & 8):
-- TIDAK ADA kolom `is_premium` di sini. Status premium dihitung dari tabel
-- subscriptions (status = ACTIVE DAN expires_at IS NULL / > now()).
-- `is_complete` adalah GENERATED column, bukan hasil hitung frontend.
-- ============================================================================

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  school      text,
  province    text,
  avatar_url  text,

  -- true bila nama, sekolah, dan provinsi sudah terisi → skip /setup-profile
  is_complete boolean generated always as (
    nullif(btrim(coalesce(full_name, '')), '') is not null
    and nullif(btrim(coalesce(school, '')), '') is not null
    and nullif(btrim(coalesce(province, '')), '') is not null
  ) stored,

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint profiles_full_name_length check (full_name is null or char_length(btrim(full_name)) between 2 and 120),
  constraint profiles_school_length    check (school is null or char_length(btrim(school)) between 2 and 120),
  constraint profiles_province_length  check (province is null or char_length(btrim(province)) between 2 and 80)
);

comment on table public.profiles is 'Profil pengguna Palisademy (nama, sekolah, provinsi, avatar Google).';

create index if not exists profiles_is_complete_idx on public.profiles (is_complete);
create index if not exists profiles_province_idx    on public.profiles (province);
create index if not exists profiles_full_name_idx   on public.profiles (full_name);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS: user hanya bisa melihat & mengubah profilnya sendiri.
-- INSERT dilakukan trigger SECURITY DEFINER, bukan oleh client.
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Admin boleh melihat semua profil (untuk admin panel masa depan).
drop policy if exists "profiles_admin_select" on public.profiles;
create policy "profiles_admin_select"
  on public.profiles for select
  using (public.is_admin());
