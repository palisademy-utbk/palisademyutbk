-- ============================================================================
-- PALISADEMY — 007 materials
-- Materi belajar per kategori. access_level menentukan FREE / PREMIUM.
--
-- KEAMANAN (Bagian 7): baris PREMIUM tidak terlihat oleh user FREE karena
-- policy SELECT memanggil public.can_access_content() yang SECURITY DEFINER.
-- Dengan begitu konten premium (termasuk pembahasan) tidak bocor ke browser.
-- ============================================================================

create table if not exists public.materials (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.categories (id) on delete cascade,
  title        text        not null,
  slug         citext      not null,
  description  text,
  content      text,
  tips         text,
  access_level text        not null default 'FREE',
  order_number integer     not null default 0,
  is_published boolean     not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  constraint materials_access_level_check check (access_level in ('FREE', 'PREMIUM')),
  constraint materials_title_not_blank check (char_length(btrim(title)) >= 3),
  constraint materials_order_positive check (order_number >= 0)
);

comment on table public.materials is 'Materi belajar SNBT per subkategori.';
comment on column public.materials.content is 'Ringkasan/pengantar materi; detail per bagian ada di material_sections.';
comment on column public.materials.tips is 'Tips belajar singkat yang tampil di kartu daftar materi.';

create unique index if not exists materials_slug_unique on public.materials (slug);
create index if not exists materials_category_idx       on public.materials (category_id);
create index if not exists materials_category_order_idx on public.materials (category_id, order_number);
create index if not exists materials_published_idx      on public.materials (is_published);
create index if not exists materials_access_level_idx   on public.materials (access_level);

drop trigger if exists materials_set_updated_at on public.materials;
create trigger materials_set_updated_at
  before update on public.materials
  for each row execute function public.set_updated_at();

alter table public.materials enable row level security;

-- User login boleh membaca materi yang sudah terbit dan boleh diaksesnya.
drop policy if exists "materials_select_accessible" on public.materials;
create policy "materials_select_accessible"
  on public.materials for select
  to authenticated
  using (
    (is_published = true and public.can_access_content(access_level))
    or public.is_admin()
  );

-- Tulis hanya service role / admin.
drop policy if exists "materials_admin_all" on public.materials;
create policy "materials_admin_all"
  on public.materials for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
