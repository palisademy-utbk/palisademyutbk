import { DEMO_CATEGORIES, DEMO_MATERIALS, DEMO_QUESTIONS, DEMO_SIMULATIONS } from "@/lib/demo-data";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CategoryRow, CategoryType, CategoryWithCounts } from "@/types/database";

/**
 * Service layer kategori (Bagian 10.3 & 10.4).
 * Query selalu sesuai kebutuhan — tidak mengambil seluruh bank soal.
 */

export async function getCategoriesByType(type: CategoryType): Promise<CategoryWithCounts[]> {
  if (isDemoMode) {
    return DEMO_CATEGORIES.filter((c) => c.type === type)
      .sort((a, b) => a.order_number - b.order_number)
      .map((c) => ({
        ...c,
        material_count: DEMO_MATERIALS.filter((m) => m.category_id === c.id).length,
        question_count: DEMO_QUESTIONS.filter((q) => q.category_id === c.id).length,
      })) as unknown as CategoryWithCounts[];
  }

  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("type", type)
    .eq("is_active", true)
    .order("order_number", { ascending: true });

  if (error) {
    console.error("[category-service] getCategoriesByType gagal:", error.message);
    throw new Error(error.message);
  }

  const categories = (data as CategoryRow[]) ?? [];
  if (categories.length === 0) return [];

  // Hitung materi & soal per kategori dalam dua query agregat (bukan N+1).
  const ids = categories.map((c) => c.id);

  const [{ data: materials }, { data: questions }, { data: simulations }] = await Promise.all([
    supabase
      .from("materials")
      .select("category_id")
      .in("category_id", ids)
      .eq("is_published", true),
    supabase.from("questions").select("category_id").in("category_id", ids).eq("is_active", true),
    supabase
      .from("simulations")
      .select("category_id")
      .in("category_id", ids)
      .eq("is_published", true),
  ]);

  const countBy = (rows: { category_id: string }[] | null) => {
    const map = new Map<string, number>();
    (rows ?? []).forEach((r) => map.set(r.category_id, (map.get(r.category_id) ?? 0) + 1));
    return map;
  };

  const materialCounts = countBy(materials as { category_id: string }[] | null);
  const questionCounts = countBy(questions as { category_id: string }[] | null);
  const simulationCounts = countBy(simulations as { category_id: string }[] | null);

  return categories.map((c) => ({
    ...c,
    material_count: materialCounts.get(c.id) ?? 0,
    question_count: questionCounts.get(c.id) ?? 0,
    simulation_count: simulationCounts.get(c.id) ?? 0,
  }));
}

export async function getCategoryBySlug(
  type: CategoryType,
  slug: string,
): Promise<CategoryRow | null> {
  if (isDemoMode) {
    return (
      (DEMO_CATEGORIES.find(
        (c) => c.type === type && c.slug.toLowerCase() === slug.toLowerCase(),
      ) as CategoryRow | undefined) ?? null
    );
  }

  if (!isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("type", type)
    .eq("slug", slug.toLowerCase())
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    console.error("[category-service] getCategoryBySlug gagal:", error.message);
    return null;
  }
  return (data as CategoryRow | null) ?? null;
}

/** Ringkasan untuk halaman kategori: jumlah simulasi yang tersedia. */
export async function getSimulationCountByCategory(categoryId: string): Promise<number> {
  if (isDemoMode) {
    return DEMO_SIMULATIONS.filter((s) => s.category_id === categoryId).length;
  }
  if (!isSupabaseConfigured) return 0;

  const supabase = await createSupabaseServerClient();
  const { count, error } = await supabase
    .from("simulations")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId)
    .eq("is_published", true);

  if (error) {
    console.error("[category-service] getSimulationCountByCategory gagal:", error.message);
    return 0;
  }
  return count ?? 0;
}

// ---------------------------------------------------------------------------
// Ringkasan halaman detail subkategori (RPC get_category_overview)
// ---------------------------------------------------------------------------

export interface CategoryOverviewSimulation {
  id: string;
  name: string;
  slug: string;
  total_questions: number;
  time_limit: number;
  max_score: number;
  access_level: "FREE" | "PREMIUM";
  locked: boolean;
}

export interface CategoryOverview {
  found: boolean;
  category: CategoryRow | null;
  materialCount: number;
  materialTotal: number;
  questionCount: number;
  simulations: CategoryOverviewSimulation[];
}

export async function getCategoryOverview(
  type: CategoryType,
  slug: string,
): Promise<CategoryOverview> {
  const empty: CategoryOverview = {
    found: false,
    category: null,
    materialCount: 0,
    materialTotal: 0,
    questionCount: 0,
    simulations: [],
  };

  if (isDemoMode) {
    const category =
      DEMO_CATEGORIES.find(
        (c) => c.type === type && c.slug.toLowerCase() === slug.toLowerCase(),
      ) ?? null;
    if (!category) return empty;

    const materials = DEMO_MATERIALS.filter((m) => m.category_id === category.id);
    const questions = DEMO_QUESTIONS.filter((q) => q.category_id === category.id);
    const simulations = DEMO_SIMULATIONS.filter((s) => s.category_id === category.id).map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      total_questions: s.total_questions,
      time_limit: s.time_limit,
      max_score: s.max_score,
      access_level: s.access_level,
      locked: false,
    }));

    return {
      found: true,
      category: category as unknown as CategoryRow,
      materialCount: materials.length,
      materialTotal: materials.length,
      questionCount: questions.length,
      simulations,
    };
  }

  if (!isSupabaseConfigured) return empty;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_category_overview", {
    p_type: type,
    p_slug: slug,
  });

  if (error) {
    console.error("[category-service] get_category_overview gagal:", error.message);
    throw new Error(error.message);
  }

  const payload = data as Record<string, unknown> | null;
  if (!payload || payload.found === false) return empty;

  const simulationsRaw = (payload.simulations ?? []) as Record<string, unknown>[];

  return {
    found: true,
    category: payload.category as unknown as CategoryRow,
    materialCount: Number(payload.material_count ?? 0),
    materialTotal: Number(payload.material_total ?? 0),
    questionCount: Number(payload.question_count ?? 0),
    simulations: simulationsRaw.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      slug: String(row.slug),
      total_questions: Number(row.total_questions ?? 0),
      time_limit: Number(row.time_limit ?? 0),
      max_score: Number(row.max_score ?? 1000),
      access_level: row.access_level as "FREE" | "PREMIUM",
      locked: Boolean(row.locked),
    })),
  };
}
