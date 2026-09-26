-- ============================================================================
-- PALISADEMY — 014 simulations
-- Tes Simulasi per kategori (Bagian 10.9). Terasa seperti ujian sungguhan:
-- timer berjalan, pembahasan disembunyikan, navigasi nomor soal.
-- time_limit dalam MENIT.
-- ============================================================================

create table if not exists public.simulations (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid not null references public.categories (id) on delete cascade,
  name            text        not null,
  slug            citext      not null,
  description     text,
  total_questions integer     not null default 0,
  time_limit      integer     not null default 45,
  max_score       integer     not null default 1000,
  access_level    text        not null default 'FREE',
  is_published    boolean     not null default false,
  order_number    integer     not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint simulations_access_level_check check (access_level in ('FREE', 'PREMIUM')),
  constraint simulations_name_not_blank     check (char_length(btrim(name)) >= 2),
  constraint simulations_total_positive     check (total_questions >= 0),
  constraint simulations_time_limit_check   check (time_limit between 1 and 600),
  constraint simulations_max_score_check    check (max_score > 0)
);

comment on table public.simulations is 'Paket tes simulasi per subkategori SNBT.';

create unique index if not exists simulations_category_slug_unique on public.simulations (category_id, slug);
create index if not exists simulations_category_idx     on public.simulations (category_id);
create index if not exists simulations_published_idx    on public.simulations (is_published, order_number);
create index if not exists simulations_access_level_idx on public.simulations (access_level);

drop trigger if exists simulations_set_updated_at on public.simulations;
create trigger simulations_set_updated_at
  before update on public.simulations
  for each row execute function public.set_updated_at();

alter table public.simulations enable row level security;

-- Katalog simulasi terlihat oleh user login agar badge PREMIUM & locked state
-- bisa ditampilkan; soal di dalamnya tetap dikunci oleh start_simulation_attempt().
drop policy if exists "simulations_select_published" on public.simulations;
create policy "simulations_select_published"
  on public.simulations for select
  to authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "simulations_admin_all" on public.simulations;
create policy "simulations_admin_all"
  on public.simulations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
