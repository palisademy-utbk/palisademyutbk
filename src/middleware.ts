import type { NextRequest } from "next/server";

import { isDemoMode } from "@/lib/env";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Middleware Next.js: menyegarkan session Supabase + melindungi rute.
 * Detail logika ada di src/lib/supabase/middleware.ts agar mudah diuji.
 *
 * Tambahan khusus mode pratinjau (tanpa Supabase): "?preview=public" di halaman
 * utama memasang cookie supaya landing page publik tetap bisa dilihat walaupun
 * identitas demo sedang aktif. Cookie tidak berdampak apa pun saat Supabase
 * sudah dikonfigurasi.
 */
const PUBLIC_PREVIEW_COOKIE = "palisademy_public_preview";

export async function middleware(request: NextRequest) {
  const response = await updateSession(request);

  if (
    isDemoMode &&
    request.nextUrl.pathname === "/" &&
    request.nextUrl.searchParams.get("preview") === "public"
  ) {
    // updateSession() selalu mengembalikan NextResponse (next atau redirect),
    // jadi cookie pratinjau aman dipasang pada response yang sama.
    response.cookies.set(PUBLIC_PREVIEW_COOKIE, "1", {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Jalankan pada semua rute kecuali:
     * - _next/static & _next/image (aset Next.js)
     * - favicon.ico, icon.svg, file gambar/font
     */
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
