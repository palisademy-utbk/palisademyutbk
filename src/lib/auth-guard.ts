import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/constants";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { getDemoProfile, getDemoUser } from "@/lib/demo-session";
import type { CurrentUser } from "@/lib/demo-session";
import { getProfile } from "@/services/profile-service";
import type { ProfileRow } from "@/types/database";

/**
 * Penjaga rute sisi server (Bagian 4 — Protected routes).
 *
 * Dipakai di layout/halaman wajib login. Bila belum login → redirect "/".
 * Bila profil belum lengkap → redirect "/setup-profile".
 */

export interface SessionContext {
  user: CurrentUser;
  profile: ProfileRow | null;
}

/** Mengambil session; redirect bila tidak berhak. */
export async function requireUser(redirectTo?: string): Promise<SessionContext> {
  if (isDemoMode) {
    return { user: getDemoUser(), profile: getDemoProfile() };
  }

  if (!isSupabaseConfigured) {
    // Tanpa Supabase, halaman terlindungi tidak bisa diverifikasi.
    redirect(`${ROUTES.home}?reason=config`);
  }

  const { getCurrentUser } = await import("@/services/profile-service");
  const user = await getCurrentUser();

  if (!user) {
    const next = redirectTo ? `?next=${encodeURIComponent(redirectTo)}` : "";
    redirect(`${ROUTES.home}${next}`);
  }

  const profile = await getProfile(user.id);

  if (!profile || !profile.is_complete) {
    redirect(ROUTES.setupProfile);
  }

  return { user, profile };
}

/** Seperti requireUser, tetapi tidak memaksa profil lengkap. */
export async function requireSession(): Promise<{ user: CurrentUser; profile: ProfileRow | null }> {
  if (isDemoMode) {
    return { user: getDemoUser(), profile: getDemoProfile() };
  }

  if (!isSupabaseConfigured) {
    redirect(`${ROUTES.home}?reason=config`);
  }

  const { getCurrentUser } = await import("@/services/profile-service");
  const user = await getCurrentUser();
  if (!user) redirect(ROUTES.home);

  const profile = await getProfile(user.id);
  return { user, profile };
}

/** Halaman yang hanya untuk user BELUM login (contoh: /login). */
export async function redirectIfAuthenticated(): Promise<void> {
  if (isDemoMode) return;
  if (!isSupabaseConfigured) return;

  const { getCurrentUser } = await import("@/services/profile-service");
  const user = await getCurrentUser();
  if (!user) return;

  const profile = await getProfile(user.id);
  redirect(profile?.is_complete ? ROUTES.dashboard : ROUTES.setupProfile);
}
