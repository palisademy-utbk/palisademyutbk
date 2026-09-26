import { DEMO_CATEGORIES, DEMO_MATERIALS, DEMO_MATERIAL_SECTIONS } from "@/lib/demo-data";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canAccessContent } from "@/services/subscription-service";
import type { MaterialRow, MaterialSectionRow } from "@/types/database";

/**
 * Service layer materi (Bagian 10.6).
 *
 * Semua pembacaan konten lewat RPC SECURITY DEFINER:
 *  - get_material_list(category_id)   → daftar + progress + flag locked
 *  - get_material_detail(cat, mat)    → detail; ISI dikosongkan bila terkunci
 *
 * Dengan begitu konten PREMIUM tidak pernah bocor ke browser user FREE
 * (Bagian 7: kontrol akses diverifikasi server-side, bukan hanya difilter).
 */

export interface MaterialListItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  access_level: "FREE" | "PREMIUM";
  order_number: number;
  locked: boolean;
  progress_status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  progress_percent: number;
}

export interface MaterialDetailPayload {
  found: boolean;
  locked: boolean;
  reason?: "CATEGORY_NOT_FOUND" | "MATERIAL_NOT_FOUND";
  material: (MaterialRow & {
    category_name: string;
    category_slug: string;
    category_type: "TPS" | "LITERASI";
  }) | null;
  sections: MaterialSectionRow[];
  progress_status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  progress_percent: number;
}

export async function getMaterialsByCategory(categoryId: string): Promise<MaterialListItem[]> {
  if (isDemoMode) {
    const demoPremium = await canAccessContent("PREMIUM");
    return DEMO_MATERIALS.filter((m) => m.category_id === categoryId)
      .sort((a, b) => a.order_number - b.order_number)
      .map((m, index) => ({
        id: m.id,
        title: m.title,
        slug: m.slug,
        description: m.description,
        access_level: m.access_level,
        order_number: m.order_number,
        locked: !demoPremium && m.access_level === "PREMIUM",
        progress_status:
          index === 0 ? "COMPLETED" : index === 1 ? "IN_PROGRESS" : "NOT_STARTED",
        progress_percent: index === 0 ? 100 : index === 1 ? 80 : 0,
      }));
  }

  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_material_list", {
    p_category_id: categoryId,
  });

  if (error) {
    console.error("[material-service] get_material_list gagal:", error.message);
    throw new Error(error.message);
  }

  return ((data as MaterialListItem[]) ?? []).map((row) => ({
    ...row,
    progress_status: (row.progress_status ?? "NOT_STARTED") as MaterialListItem["progress_status"],
  }));
}

export async function getMaterialDetail(
  categorySlug: string,
  materialSlug: string,
): Promise<MaterialDetailPayload | null> {
  if (isDemoMode) {
    const material = DEMO_MATERIALS.find(
      (m) => m.slug.toLowerCase() === materialSlug.toLowerCase(),
    );
    if (!material) return null;

    // Gating tetap ditegakkan pada mode demo (Bagian 7): materi PREMIUM hanya
    // dikirim isinya bila user berhak. Bila terkunci, isi & bagian dikosongkan
    // sehingga TIDAK ADA konten premium yang pernah sampai ke browser.
    const allowed = await canAccessContent(material.access_level);
    const category = DEMO_CATEGORIES.find((c) => c.id === material.category_id);
    const base = {
      ...(material as unknown as MaterialRow),
      category_name: category?.name ?? "Penalaran Umum",
      category_slug: categorySlug,
      category_type: category?.type ?? "TPS",
    } as MaterialDetailPayload["material"] & { content?: string | null };

    if (!allowed) {
      return {
        found: true,
        locked: true,
        material: { ...base, content: null, tips: null },
        sections: [],
        progress_status: "NOT_STARTED",
        progress_percent: 0,
      };
    }

    return {
      found: true,
      locked: false,
      material: base,
      sections: DEMO_MATERIAL_SECTIONS.filter(
        (s) => s.material_id === material.id,
      ) as unknown as MaterialSectionRow[],
      progress_status: "IN_PROGRESS",
      progress_percent: 40,
    };
  }

  if (!isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_material_detail", {
    p_category_slug: categorySlug,
    p_material_slug: materialSlug,
  });

  if (error) {
    console.error("[material-service] get_material_detail gagal:", error.message);
    throw new Error(error.message);
  }

  const payload = data as
    | {
        found?: boolean;
        locked?: boolean;
        reason?: MaterialDetailPayload["reason"];
        material?: MaterialDetailPayload["material"];
        sections?: MaterialSectionRow[];
        progress_status?: MaterialDetailPayload["progress_status"];
        progress_percent?: number;
      }
    | null;

  if (!payload || payload.found === false) {
    return {
      found: false,
      locked: false,
      reason: payload?.reason ?? "MATERIAL_NOT_FOUND",
      material: null,
      sections: [],
      progress_status: "NOT_STARTED",
      progress_percent: 0,
    };
  }

  return {
    found: true,
    locked: Boolean(payload.locked),
    material: payload.material ?? null,
    sections: payload.sections ?? [],
    progress_status: payload.progress_status ?? "NOT_STARTED",
    progress_percent: payload.progress_percent ?? 0,
  };
}

/** Menyimpan progress baca materi (0-100) lewat RPC server-side. */
export async function saveMaterialProgress(
  materialId: string,
  progressPercent: number,
): Promise<{ ok: boolean; status?: string; message?: string }> {
  const percent = Math.max(0, Math.min(100, Math.round(progressPercent)));

  if (isDemoMode) {
    return { ok: true, status: percent >= 100 ? "COMPLETED" : "IN_PROGRESS" };
  }
  if (!isSupabaseConfigured) {
    return { ok: false, message: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("upsert_material_progress", {
    p_material_id: materialId,
    p_progress_percent: percent,
  });

  if (error) {
    console.error("[material-service] upsert_material_progress gagal:", error.message);
    return { ok: false, message: "Gagal menyimpan progress. Silakan coba lagi." };
  }

  return { ok: true, status: typeof data === "string" ? data : undefined };
}
