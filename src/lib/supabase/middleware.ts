import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  GUEST_ONLY_ROUTES,
  PROTECTED_ROUTES,
  ROUTES,
} from "@/lib/constants";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";

/**
 * Middleware Supabase (Bagian 4 & 5).
 *
 * Tugas:
 * 1. Menyegarkan session token sebelum halaman dirender (anti token kedaluwarsa).
 * 2. Melindungi PROTECTED_ROUTES: belum login → redirect "/".
 * 3. GUEST_ONLY_ROUTES: sudah login → redirect "/setup-profile" bila profil
 *    belum lengkap, selain itu "/dashboard". Jangan minta profil tiap login.
 * 4. "/setup-profile": belum login → "/"; profil sudah lengkap → "/dashboard".
 *
 * CATATAN DEMO MODE: bila Supabase belum dikonfigurasi (pratinjau UI lokal),
 * middleware tidak memaksa redirect supaya halaman tetap bisa dilihat.
 * Data & status Premium sungguhan tetap hanya berasal dari database.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured) {
    // Belum ada kredensial Supabase: lanjutkan tanpa penegakan rute.
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // PENTING: jangan letakkan logika di antara createServerClient dan getUser().
  // getUser() memvalidasi JWT ke server Supabase (bukan sekadar decode).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;
  const url = request.nextUrl.clone();

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  const isGuestOnly = GUEST_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  const isSetupProfile = pathname.startsWith(ROUTES.setupProfile);

  // --- 1. Rute wajib login -------------------------------------------------
  if (isProtected && !user) {
    url.pathname = ROUTES.home;
    url.search = "";
    url.searchParams.set("next", pathname + search);
    url.searchParams.set("reason", "auth");
    return NextResponse.redirect(url);
  }

  // --- 2. Rute hanya untuk yang belum login --------------------------------
  if (isGuestOnly && user) {
    const target = await resolvePostLoginPath(supabase, user.id);
    url.pathname = target;
    url.search = "";
    return NextResponse.redirect(url);
  }

  // --- 3. /setup-profile ----------------------------------------------------
  if (isSetupProfile) {
    if (!user) {
      url.pathname = ROUTES.home;
      url.search = "";
      return NextResponse.redirect(url);
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_complete")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.is_complete) {
      url.pathname = ROUTES.dashboard;
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

/**
 * Menentukan tujuan setelah login: /setup-profile bila profil belum lengkap,
 * /dashboard bila sudah. Dipakai middleware & route callback OAuth.
 */
async function resolvePostLoginPath(
  supabase: ReturnType<typeof createServerClient>,
  userId: string,
): Promise<string> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_complete")
    .eq("id", userId)
    .maybeSingle();

  return profile?.is_complete ? ROUTES.dashboard : ROUTES.setupProfile;
}

export { resolvePostLoginPath };
