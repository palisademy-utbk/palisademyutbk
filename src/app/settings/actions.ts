"use server";

import { revalidatePath } from "next/cache";

import { INDONESIAN_PROVINCES, ROUTES } from "@/lib/constants";
import { updateProfile } from "@/services/profile-service";
import type { ProfileFormState } from "@/components/profile/profile-form";

/**
 * Server action Pengaturan Akun (Bagian 10.14).
 * Email & foto berasal dari Google dan TIDAK dapat diubah dari Palisademy.
 */
export async function updateSettingsAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const fullName = String(formData.get("full_name") ?? "").trim();
  const school = String(formData.get("school") ?? "").trim();
  const province = String(formData.get("province") ?? "").trim();

  const fieldErrors: ProfileFormState["fieldErrors"] = {};

  if (fullName.length < 2 || fullName.length > 120) {
    fieldErrors.full_name = "Nama lengkap harus 2–120 karakter.";
  }
  if (school.length < 2 || school.length > 120) {
    fieldErrors.school = "Asal sekolah harus 2–120 karakter.";
  }
  if (!INDONESIAN_PROVINCES.includes(province as (typeof INDONESIAN_PROVINCES)[number])) {
    fieldErrors.province = "Pilih provinsi dari daftar yang tersedia.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Periksa kembali isian formulirmu.", fieldErrors };
  }

  const result = await updateProfile({ full_name: fullName, school, province });

  if (!result.ok) {
    return { error: result.message };
  }

  revalidatePath(ROUTES.settings);
  revalidatePath(ROUTES.profile);
  revalidatePath(ROUTES.dashboard);

  return { success: "Perubahan tersimpan. Profil akademiknya sudah diperbarui." };
}
