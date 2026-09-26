import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoProfile, getDemoUser, demoModeActive } from "@/lib/demo-session";
import { isSupabaseConfigured } from "@/lib/env";
import type { CurrentUser } from "@/lib/demo-session";
import type { ProfileRow } from "@/types/database";

/**
 * Service layer profil (Bagian 5 — Authentication Flow).
 *
 * Alur setelah Google OAuth:
 *   1. ambil user dari Supabase Auth
 *   2. cek profiles.is_complete
 *      - belum lengkap → /setup-profile
 *      - sudah lengkap → /dashboard
 * Profil hanya diminta SEKALI, tidak setiap login.
 */

export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (demoModeActive()) return getDemoUser();
  if (!isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  return {
    id: user.id,
    email: user.email ?? null,
    full_name:
      (user.user_metadata?.full_name as string | undefined) ??
      (user.user_metadata?.name as string | undefined) ??
      null,
    avatar_url:
      (user.user_metadata?.avatar_url as string | undefined) ??
      (user.user_metadata?.picture as string | undefined) ??
      null,
  };
}

export async function getProfile(userId?: string): Promise<ProfileRow | null> {
  if (demoModeActive()) return getDemoProfile();
  if (!isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const id = userId ?? (await supabase.auth.getUser()).data.user?.id;
  if (!id) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[profile-service] getProfile gagal:", error.message);
    return null;
  }

  return (data as ProfileRow | null) ?? null;
}

export interface UpdateProfileInput {
  full_name: string;
  school: string;
  province: string;
}

/**
 * Menyimpan profil (Setup Profile & Pengaturan Akun).
 * Validasi dilakukan di sini DAN di database (CHECK constraint).
 */
export async function updateProfile(
  input: UpdateProfileInput,
): Promise<{ ok: true; profile: ProfileRow } | { ok: false; message: string }> {
  const fullName = input.full_name.trim();
  const school = input.school.trim();
  const province = input.province.trim();

  if (fullName.length < 2) {
    return { ok: false, message: "Nama lengkap minimal 2 karakter." };
  }
  if (school.length < 2) {
    return { ok: false, message: "Asal sekolah minimal 2 karakter." };
  }
  if (!province) {
    return { ok: false, message: "Provinsi wajib dipilih." };
  }

  if (demoModeActive()) {
    return {
      ok: true,
      profile: { ...getDemoProfile(), full_name: fullName, school, province },
    };
  }

  if (!isSupabaseConfigured) {
    return { ok: false, message: "Supabase belum dikonfigurasi." };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Sesi kamu berakhir. Silakan masuk kembali." };

  const { data, error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, school, province })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error) {
    console.error("[profile-service] updateProfile gagal:", error.message);
    return { ok: false, message: "Gagal menyimpan profil. Silakan coba lagi." };
  }

  return { ok: true, profile: data as ProfileRow };
}
