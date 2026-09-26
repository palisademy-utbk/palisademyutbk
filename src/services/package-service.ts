import { DEMO_PACKAGES, DEMO_SIMULATIONS } from "@/lib/demo-data";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canAccessContent } from "@/services/subscription-service";
import type { PackageRow, SimulationRow } from "@/types/database";

/**
 * Service layer Modul Paket Latihan & Tes Simulasi (Bagian 10.9, 10.12).
 *
 * Katalog (nama, jumlah soal, waktu, badge FREE/PREMIUM) boleh terlihat oleh
 * semua user login. Soal di dalamnya hanya diberikan oleh RPC bila user berhak.
 */

export interface PackageListItem extends PackageRow {
  locked: boolean;
}

export async function getPackages(): Promise<PackageListItem[]> {
  if (isDemoMode) {
    // Mode demo tetap menegakkan gating: katalog boleh terlihat, tetapi paket
    // PREMIUM hanya terbuka bila toggle premium demo aktif.
    const demoPremium = await canAccessContent("PREMIUM");
    return DEMO_PACKAGES.map((p) => ({
      ...(p as unknown as PackageRow),
      locked: !demoPremium && p.access_level === "PREMIUM",
    }));
  }

  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("is_published", true)
    .order("order_number", { ascending: true });

  if (error) {
    console.error("[package-service] getPackages gagal:", error.message);
    throw new Error(error.message);
  }

  const packages = (data as PackageRow[]) ?? [];
  const premium = await canAccessContent("PREMIUM");

  return packages.map((p) => ({
    ...p,
    locked: !premium && p.access_level === "PREMIUM",
  }));
}

export async function getPackageBySlug(slug: string): Promise<PackageListItem | null> {
  const packages = await getPackages();
  return packages.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) ?? null;
}

export interface SimulationListItem extends SimulationRow {
  locked: boolean;
  category_name?: string;
  category_slug?: string;
}

export async function getSimulationsByCategory(categoryId: string): Promise<SimulationListItem[]> {
  if (isDemoMode) {
    const demoPremium = await canAccessContent("PREMIUM");
    return DEMO_SIMULATIONS.filter((s) => s.category_id === categoryId).map((s) => ({
      ...(s as unknown as SimulationRow),
      locked: !demoPremium && s.access_level === "PREMIUM",
    }));
  }

  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("simulations")
    .select("*")
    .eq("category_id", categoryId)
    .eq("is_published", true)
    .order("order_number", { ascending: true });

  if (error) {
    console.error("[package-service] getSimulationsByCategory gagal:", error.message);
    throw new Error(error.message);
  }

  const simulations = (data as SimulationRow[]) ?? [];
  const premium = await canAccessContent("PREMIUM");

  return simulations.map((s) => ({
    ...s,
    locked: !premium && s.access_level === "PREMIUM",
  }));
}

export async function getSimulationBySlug(
  categorySlug: string,
  slug: string,
): Promise<SimulationListItem | null> {
  if (isDemoMode) {
    const sim = DEMO_SIMULATIONS.find((s) => s.slug.toLowerCase() === slug.toLowerCase());
    if (!sim) return null;
    const demoPremium = await canAccessContent("PREMIUM");
    return {
      ...(sim as unknown as SimulationRow),
      locked: !demoPremium && sim.access_level === "PREMIUM",
      category_slug: categorySlug,
    };
  }

  if (!isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("simulations")
    .select("*, categories(name, slug)")
    .eq("slug", slug.toLowerCase())
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    if (error) console.error("[package-service] getSimulationBySlug gagal:", error.message);
    return null;
  }

  const category = data.categories as unknown as { name: string; slug: string } | null;
  const { categories: _omit, ...simulation } = data as SimulationRow & { categories?: unknown };
  void _omit;

  const premium = await canAccessContent("PREMIUM");

  return {
    ...(simulation as SimulationRow),
    locked: !premium && simulation.access_level === "PREMIUM",
    category_name: category?.name,
    category_slug: category?.slug ?? categorySlug,
  };
}
