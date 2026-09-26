"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/constants";
import { isSupabaseConfigured, siteUrl } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Server action login Google OAuth (Bagian 5 & 0 poin 9).
 * Autentikasi HANYA Google — tidak ada email/password atau provider lain.
 */

/** Cegah open redirect: hanya menerima path internal. */
function safeNextPath(next?: string): string | undefined {
  if (!next) return undefined;
  if (!next.startsWith("/")) return undefined;
  if (next.startsWith("//")) return undefined;
  return next;
}

export async function startGoogleSignIn(next?: string) {
  if (!isSupabaseConfigured) {
    return {
      error:
        "Login Google belum aktif. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY pada .env.local, lalu aktifkan provider Google di dashboard Supabase.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const target = safeNextPath(next);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      // URL dibangun dari env (bukan header browser) agar konsisten di Vercel.
      redirectTo: `${siteUrl}/auth/callback${target ? `?next=${encodeURIComponent(target)}` : ""}`,
      queryParams: {
        // Minta Google mengembalikan nama & foto profil untuk mengisi profiles.
        access_type: "offline",
        prompt: "select_account",
      },
    },
  });

  if (error || !data?.url) {
    return { error: "Gagal memulai proses masuk dengan Google. Silakan coba lagi." };
  }

  redirect(data.url);
}

/** Keluar dari akun (dipakai dropdown navbar user). */
export async function signOutAction() {
  if (!isSupabaseConfigured) redirect(ROUTES.home);

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect(ROUTES.home);
}
