-- ============================================================================
-- PALISADEMY — 012 packages
-- Modul Paket Latihan (Bagian 10.12 & 10.13).
-- Paket 1 = FREE, Paket 2+ = PREMIUM. Skor maksimum 1000.
-- time_limit dalam MENIT.
-- ============================================================================

create table if not exists public.packages (
  id              uuid primary key default gen_random_uuid(),
  name            text        not null,
  slug            citext      not null,
  description     text,
  total_questions integer     not null default 0,
  time_limit      integer     not null default 60,
  max_score       integer     not null default 1000,
  access_level    text        not null default 'FREE',
  is_published    boolean     not null default false,
  order_number    integer     not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint packages_access_level_check check (access_level in ('FREE', 'PREMIUM')),
  constraint packages_name_not_blank     check (char_length(btrim(name)) >= 2),
  constraint packages_total_positive     check (total_questions >= 0),
  constraint packages_time_limit_check   check (time_limit between 1 and 600),
  constraint packages_max_score_check    check (max_score > 0)
);

comment on table public.packages is 'Paket latihan lengkap. max_score default 1000.';
comment on column public.packages.time_limit is 'Batas waktu pengerjaan dalam menit.';

create unique index if not exists packages_slug_unique on public.packages (slug);
create index if not exists packages_published_idx     on public.packages (is_published, order_number);
create index if not exists packages_access_level_idx  on public.packages (access_level);

drop trigger if exists packages_set_updated_at on public.packages;
create trigger packages_set_updated_at
  before update on public.packages
  for each row execute function public.set_updated_at();

alter table public.packages enable row level security;

-- KATALOG paket boleh terlihat oleh semua user login (termasuk FREE) supaya
-- badge "PREMIUM 🔒" dan locked state bisa tampil sesuai Bagian 8.
-- YANG DIKUNCI adalah isi soalnya: start_package_attempt() menolak user FREE.
drop policy if exists "packages_select_published" on public.packages;
create policy "packages_select_published"
  on public.packages for select
  to authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "packages_admin_all" on public.packages;
create policy "packages_admin_all"
  on public.packages for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
