import { NextResponse } from "next/server";

import { ROUTES } from "@/lib/constants";
import { isSupabaseConfigured, siteUrl } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Route handler callback OAuth (PKCE) — Bagian 5.
 *
 * Alur: Google → Supabase → /auth/callback?code=...
 *   1. exchange code menjadi session
 *   2. cek profiles.is_complete
 *        - belum lengkap → /setup-profile
 *        - sudah lengkap → /dashboard (atau ?next=)
 *
 * PENTING: callback ini TIDAK PERNAH mengaktifkan Premium. Status premium
 * hanya berubah setelah pembayaran diverifikasi admin (Bagian 0 poin 5).
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorDescription = searchParams.get("error_description");
  const nextParam = searchParams.get("next");

  const next =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : null;
  const base = isSupabaseConfigured ? siteUrl : origin;

  if (errorDescription) {
    return NextResponse.redirect(
      `${base}/auth/error?message=${encodeURIComponent(errorDescription)}`,
    );
  }

  if (!code) {
    return NextResponse.redirect(`${base}/login?error=oauth`);
  }

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(`${base}/login?error=config`);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(
      `${base}/auth/error?message=${encodeURIComponent(
        error?.message ?? "Sesi gagal dibuat. Silakan coba masuk kembali.",
      )}`,
    );
  }

  // Profil dibuat otomatis oleh trigger handle_new_user() di database.
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_complete")
    .eq("id", data.user.id)
    .maybeSingle();

  const target = profile?.is_complete
    ? next ?? ROUTES.dashboard
    : ROUTES.setupProfile;

  return NextResponse.redirect(`${base}${target}`);
}
