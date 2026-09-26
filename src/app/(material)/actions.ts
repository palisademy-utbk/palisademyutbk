"use server";

import { revalidatePath } from "next/cache";

import { saveMaterialProgress } from "@/services/material-service";

/**
 * Server action progress materi (Bagian 10.6).
 * Dibungkus sebagai Server Action karena pembaca materi adalah komponen klien,
 * sedangkan penulisan progress harus terjadi di server lewat RPC
 * `upsert_material_progress` (RPC sudah memakai auth.uid(), jadi user tidak
 * bisa menulis progress milik orang lain).
 */
export async function saveMaterialProgressAction(
  materialId: string,
  progressPercent: number,
): Promise<{ ok: boolean; status?: string; message?: string }> {
  if (!materialId) return { ok: false, message: "Materi tidak valid." };

  const result = await saveMaterialProgress(materialId, progressPercent);

  if (result.ok) {
    // Segarkan daftar materi & statistik dashboard agar progress terbaru tampil.
    revalidatePath("/dashboard");
  }

  return result;
}
