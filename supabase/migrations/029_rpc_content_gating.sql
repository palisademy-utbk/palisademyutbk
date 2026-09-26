-- ============================================================================
-- PALISADEMY — 029 RPC: Gating Konten (materi & katalog)
--
-- Tujuan (Bagian 8): user FREE harus MELIHAT bahwa ada konten premium
-- (judul + badge 🔒) tetapi TIDAK BOLEH menerima isinya.
-- Karena itu seluruh pembacaan konten sensitif lewat fungsi SECURITY DEFINER
-- yang menghapus isi sebelum dikirim ke client.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- get_material_list(p_category_id)
-- Daftar materi + progress user. Kolom berat (content, tips) tidak dikirim.
-- Materi PREMIUM tetap muncul sebagai entri terkunci (locked = true).
-- ----------------------------------------------------------------------------
create or replace function public.get_material_list(p_category_id uuid)
returns table (
  id uuid,
  title text,
  slug text,
  description text,
  access_level text,
  order_number integer,
  locked boolean,
  progress_status text,
  progress_percent integer
)
language sql
stable
security definer
set search_path = public
as $$
  select
    m.id,
    m.title,
    m.slug::text,
    m.description,
    m.access_level,
    m.order_number,
    not public.can_access_content(m.access_level) as locked,
    case
      when not public.can_access_content(m.access_level) then 'NOT_STARTED'
      else coalesce(up.status, 'NOT_STARTED')
    end as progress_status,
    case
      when not public.can_access_content(m.access_level) then 0
      else coalesce(up.progress_percent, 0)
    end as progress_percent
  from public.materials m
  left join public.user_progress up
    on up.material_id = m.id and up.user_id = auth.uid()
  where m.category_id = p_category_id
    and m.is_published = true
  order by m.order_number, m.created_at;
$$;

comment on function public.get_material_list(uuid) is
  'Daftar materi per kategori dengan status kunci premium & progress user.';

-- ----------------------------------------------------------------------------
-- get_material_detail(p_category_slug, p_material_slug)
-- Isi materi HANYA dikirim bila user berhak. Bila terkunci: locked = true,
-- content/tips/sections dikosongkan sehingga tidak ada yang bocor.
-- ----------------------------------------------------------------------------
create or replace function public.get_material_detail(
  p_category_slug text,
  p_material_slug text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_material public.materials;
  v_category public.categories;
  v_allowed  boolean;
  v_sections jsonb;
  v_progress jsonb;
begin
  select * into v_category
  from public.categories c
  where lower(c.slug::text) = lower(p_category_slug) and c.is_active = true;

  if not found then
    return jsonb_build_object('found', false, 'reason', 'CATEGORY_NOT_FOUND');
  end if;

  select * into v_material
  from public.materials m
  where lower(m.slug::text) = lower(p_material_slug)
    and m.category_id = v_category.id
    and m.is_published = true;

  if not found then
    return jsonb_build_object('found', false, 'reason', 'MATERIAL_NOT_FOUND');
  end if;

  v_allowed := public.can_access_content(v_material.access_level);

  if not v_allowed then
    -- Locked state elegan: tampilkan judul & badge, kosongkan seluruh isi.
    return jsonb_build_object(
      'found', true,
      'locked', true,
      'material', jsonb_build_object(
        'id', v_material.id,
        'title', v_material.title,
        'slug', v_material.slug::text,
        'access_level', v_material.access_level,
        'description', null,
        'content', null,
        'tips', null,
        'category_id', v_category.id,
        'category_name', v_category.name,
        'category_slug', v_category.slug::text,
        'category_type', v_category.type
      ),
      'sections', '[]'::jsonb,
      'progress_status', 'NOT_STARTED',
      'progress_percent', 0
    );
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', ms.id,
    'title', ms.title,
    'content', ms.content,
    'order_number', ms.order_number
  ) order by ms.order_number), '[]'::jsonb)
  into v_sections
  from public.material_sections ms
  where ms.material_id = v_material.id;

  select coalesce(
    to_jsonb(jsonb_build_object('status', up.status, 'progress_percent', up.progress_percent)),
    to_jsonb(jsonb_build_object('status', 'NOT_STARTED', 'progress_percent', 0))
  )
  into v_progress
  from public.user_progress up
  where up.material_id = v_material.id and up.user_id = auth.uid();

  return jsonb_build_object(
    'found', true,
    'locked', false,
    'material', jsonb_build_object(
      'id', v_material.id,
      'title', v_material.title,
      'slug', v_material.slug::text,
      'description', v_material.description,
      'content', v_material.content,
      'tips', v_material.tips,
      'access_level', v_material.access_level,
      'order_number', v_material.order_number,
      'category_id', v_category.id,
      'category_name', v_category.name,
      'category_slug', v_category.slug::text,
      'category_type', v_category.type
    ),
    'sections', v_sections,
    'progress_status', v_progress ->> 'status',
    'progress_percent', coalesce((v_progress ->> 'progress_percent')::int, 0)
  );
end;
$$;

comment on function public.get_material_detail(text, text) is
  'Detail materi dengan gating premium di server: isi dikosongkan bila terkunci.';

-- ----------------------------------------------------------------------------
-- get_category_overview(p_type, p_slug)
-- Ringkasan halaman /tps/[slug] atau /literasi/[slug]: jumlah materi, soal,
-- dan simulasi yang tersedia untuk user ini.
-- ----------------------------------------------------------------------------
create or replace function public.get_category_overview(p_type text, p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_category public.categories;
  v_result   jsonb;
begin
  select * into v_category
  from public.categories c
  where c.type = p_type
    and lower(c.slug::text) = lower(p_slug)
    and c.is_active = true;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  select jsonb_build_object(
    'found', true,
    'category', jsonb_build_object(
      'id', v_category.id,
      'name', v_category.name,
      'slug', v_category.slug::text,
      'type', v_category.type,
      'description', v_category.description,
      'icon', v_category.icon
    ),
    'material_count', (
      select count(*) from public.materials m
      where m.category_id = v_category.id
        and m.is_published = true
        and public.can_access_content(m.access_level)
    ),
    'material_total', (
      select count(*) from public.materials m
      where m.category_id = v_category.id and m.is_published = true
    ),
    'question_count', (
      select count(*) from public.questions q
      where q.category_id = v_category.id
        and q.is_active = true
        and public.can_access_content(q.access_level)
    ),
    'simulations', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', s.id, 'name', s.name, 'slug', s.slug::text,
        'total_questions', s.total_questions, 'time_limit', s.time_limit,
        'max_score', s.max_score, 'access_level', s.access_level,
        'locked', not public.can_access_content(s.access_level)
      ) order by s.order_number), '[]'::jsonb)
      from public.simulations s
      where s.category_id = v_category.id and s.is_published = true
    )
  ) into v_result;

  return v_result;
end;
$$;

comment on function public.get_category_overview(text, text) is
  'Data halaman detail subkategori: materi, latihan, dan simulasi yang tersedia.';

revoke all on function public.get_material_list(uuid) from public;
grant execute on function public.get_material_list(uuid) to authenticated;

revoke all on function public.get_material_detail(text, text) from public;
grant execute on function public.get_material_detail(text, text) to authenticated;

revoke all on function public.get_category_overview(text, text) from public;
grant execute on function public.get_category_overview(text, text) to authenticated;
