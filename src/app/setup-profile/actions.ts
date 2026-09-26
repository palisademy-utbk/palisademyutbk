"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { INDONESIAN_PROVINCES, ROUTES } from "@/lib/constants";
import { isDemoMode } from "@/lib/env";
import { updateProfile } from "@/services/profile-service";

/**
 * Server action Setup Profile (Bagian 5 — "Lengkapi Profilmu").
 * Validasi dilakukan di server; database punya CHECK constraint tambahan.
 */

export interface SetupProfileState {
  error?: string;
  fieldErrors?: {
    full_name?: string;
    school?: string;
    province?: string;
  };
}

export async function submitProfileAction(
  _prevState: SetupProfileState,
  formData: FormData,
): Promise<SetupProfileState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const school = String(formData.get("school") ?? "").trim();
  const province = String(formData.get("province") ?? "").trim();

  const fieldErrors: SetupProfileState["fieldErrors"] = {};

  if (fullName.length < 2) {
    fieldErrors.full_name = "Nama lengkap minimal 2 karakter.";
  } else if (fullName.length > 120) {
    fieldErrors.full_name = "Nama lengkap maksimal 120 karakter.";
  }

  if (school.length < 2) {
    fieldErrors.school = "Asal sekolah minimal 2 karakter.";
  } else if (school.length > 120) {
    fieldErrors.school = "Asal sekolah maksimal 120 karakter.";
  }

  if (!province) {
    fieldErrors.province = "Provinsi wajib dipilih.";
  } else if (!INDONESIAN_PROVINCES.includes(province as (typeof INDONESIAN_PROVINCES)[number])) {
    fieldErrors.province = "Provinsi tidak dikenali. Pilih dari daftar yang tersedia.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Periksa kembali isian formulirmu.", fieldErrors };
  }

  const result = await updateProfile({ full_name: fullName, school, province });

  if (!result.ok) {
    return { error: result.message };
  }

  if (!isDemoMode) {
    revalidatePath(ROUTES.dashboard);
    revalidatePath(ROUTES.settings);
  }

  redirect(ROUTES.dashboard);
}
