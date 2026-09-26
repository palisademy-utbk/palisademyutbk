-- ============================================================================
-- PALISADEMY — 001 Foundation
-- Extension, tabel admin_users, helper is_admin(), trigger updated_at, slug util.
-- Jalankan di Supabase SQL Editor / `supabase db push` sesuai urutan angka.
--
-- PENTING (Bagian 7 — Role system):
-- Role ADMIN TIDAK boleh dipercaya dari browser. Otorisasi admin dibaca dari
-- tabel public.admin_users via helper SECURITY DEFINER, sehingga tidak bisa
-- disetel oleh client.
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ----------------------------------------------------------------------------
-- Daftar user dengan hak admin (kelola konten, verifikasi pembayaran, dsb.)
-- Isi manual setelah login pertama:
--   insert into public.admin_users (user_id) values ('<uuid dari auth.users>');
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  note       text,
  created_at timestamptz not null default now()
);

comment on table public.admin_users is
  'Whitelist user dengan role ADMIN. Diisi manual oleh pemilik project.';

alter table public.admin_users enable row level security;

-- Tidak ada policy SELECT/INSERT/UPDATE untuk client: hanya service role
-- (yang melewati RLS) dan pemilik database yang bisa mengubah tabel ini.

-- ----------------------------------------------------------------------------
-- Helper otorisasi admin — SECURITY DEFINER agar bisa membaca admin_users
-- walau RLS tabel tersebut menutup akses client.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = auth.uid()
  );
$$;

comment on function public.is_admin() is
  'true bila user yang sedang login terdaftar di public.admin_users.';

-- Batasi eksekusi helper ini: boleh dipanggil anon/authenticated/service_role.
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- Trigger: otomatis perbarui updated_at pada setiap UPDATE
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

comment on function public.set_updated_at() is
  'Trigger helper: mengisi kolom updated_at secara otomatis.';

-- ----------------------------------------------------------------------------
-- Helper slug
-- ----------------------------------------------------------------------------
create or replace function public.normalize_slug(value text)
returns text
language sql
immutable
as $$
  select lower(trim(value));
$$;

comment on function public.normalize_slug(text) is
  'Normalisasi slug (lowercase + trim) agar perbandingan unik konsisten.';

create or replace function public.slugify(value text)
returns text
language sql
immutable
as $$
  select trim(
    both '-' from
    lower(
      regexp_replace(
        regexp_replace(coalesce(value, ''), '[^a-zA-Z0-9]+', '-', 'g'),
        '-{2,}', '-', 'g'
      )
    )
  );
$$;

comment on function public.slugify(text) is
  'Mengubah teks bebas menjadi slug URL-friendly (dipakai admin panel).';
