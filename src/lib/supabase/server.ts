import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";

/**
 * Supabase client untuk SERVER (Server Component, Server Action, Route Handler).
 *
 * Memakai anon key + cookie session user, sehingga RLS tetap berlaku dan
 * identitas user tidak bisa dipalsukan dari browser.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    isSupabaseConfigured ? supabaseUrl : "https://placeholder.supabase.co",
    isSupabaseConfigured ? supabaseAnonKey : "placeholder-anon-key",
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Dipanggil dari Server Component: boleh diabaikan karena
            // middleware yang menyegarkan session secara berkala.
          }
        },
      },
    },
  );
}

/**
 * Supabase client dengan SERVICE ROLE KEY — HANYA untuk server-side.
 *
 * Dipakai untuk:
 * - verifikasi pembayaran admin (verify_payment_admin)
 * - maintenance langganan kedaluwarsa (mark_premium_expiring)
 *
 * JANGAN PERNAH diimpor dari client component: key ini melewati RLS.
 */
export function createSupabaseAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey || !isSupabaseConfigured) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi. Fungsi ini hanya boleh berjalan di server.",
    );
  }

  // createClient dipanggil hanya di dalam fungsi ini (server-side),
  // sehingga service role key tidak pernah terbaca oleh bundle client.
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
