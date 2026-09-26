-- ============================================================================
-- PALISADEMY — 008 material_sections
-- Satu materi bisa punya banyak bagian: Pendahuluan, Konsep, Contoh Soal,
-- Pembahasan, Cara Cepat, Latihan (Bagian 6.7 & 10.6).
--
-- access_level mengikuti materi induknya — section tidak dijual terpisah.
-- ============================================================================

create table if not exists public.material_sections (
  id           uuid primary key default gen_random_uuid(),
  material_id  uuid not null references public.materials (id) on delete cascade,
  title        text        not null,
  content      text,
  order_number integer     not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  constraint material_sections_title_not_blank check (char_length(btrim(title)) >= 2),
  constraint material_sections_order_positive check (order_number >= 0)
);

comment on table public.material_sections is
  'Bagian materi (Pendahuluan, Konsep, Contoh Soal, Pembahasan, Cara Cepat, Latihan).';

create index if not exists material_sections_material_idx on public.material_sections (material_id);
create index if not exists material_sections_order_idx    on public.material_sections (material_id, order_number);

drop trigger if exists material_sections_set_updated_at on public.material_sections;
create trigger material_sections_set_updated_at
  before update on public.material_sections
  for each row execute function public.set_updated_at();

alter table public.material_sections enable row level security;

-- Ikut aturan akses materi induk (premium tidak bocor ke user FREE).
drop policy if exists "material_sections_select_accessible" on public.material_sections;
create policy "material_sections_select_accessible"
  on public.material_sections for select
  to authenticated
  using (
    exists (
      select 1
      from public.materials m
      where m.id = material_id
        and (
          (m.is_published = true and public.can_access_content(m.access_level))
          or public.is_admin()
        )
    )
  );

drop policy if exists "material_sections_admin_all" on public.material_sections;
create policy "material_sections_admin_all"
  on public.material_sections for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());
