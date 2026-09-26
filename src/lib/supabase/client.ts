import { createBrowserClient } from "@supabase/ssr";

import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/env";

/**
 * Supabase client untuk BROWSER (client component).
 *
 * Hanya memakai anon key + URL publik. Semua operasi tetap dibatasi oleh RLS,
 * jadi client tidak bisa membaca data user lain atau mengubah skor.
 *
 * Nilai kosong sengaja dipakai sebagai fallback agar proses build/prerender
 * tidak gagal saat env belum diisi; pemanggil wajib mengecek `isSupabaseConfigured`.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    isSupabaseConfigured ? supabaseUrl : "https://placeholder.supabase.co",
    isSupabaseConfigured ? supabaseAnonKey : "placeholder-anon-key",
  );
}
