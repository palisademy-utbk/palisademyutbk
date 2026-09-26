/**
 * Konfigurasi environment terpusat.
 *
 * ATURAN KEAMANAN (Bagian 0 poin 2):
 * - Tidak ada secret yang di-hardcode di source code.
 * - SUPABASE_SERVICE_ROLE_KEY TIDAK BERPREFIX NEXT_PUBLIC_ sehingga tidak
 *   pernah ikut ter-bundle ke client. Hanya boleh dibaca di server.
 */

const PLACEHOLDER_URL = "https://YOUR-PROJECT.supabase.co";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Hanya untuk server-side (API route / server action / RPC admin). */
export const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** true bila kredensial Supabase client sudah diisi dan bukan placeholder. */
export const isSupabaseConfigured =
  supabaseUrl.startsWith("https://") &&
  supabaseUrl !== PLACEHOLDER_URL &&
  supabaseAnonKey.length > 20;

/** true bila service role key tersedia (dipakai RPC verifikasi admin). */
export const hasServiceRole = supabaseServiceRoleKey.length > 20;

/**
 * DEMO MODE — hanya untuk pengembangan/pratinjau UI sebelum Supabase terhubung.
 *
 * Catatan penting:
 * - Demo mode TIDAK PERNAH dipakai untuk menghitung skor atau menetapkan
 *   status Premium sungguhan (Bagian 0 poin 3 & 4 tetap berlaku).
 * - Otomatis mati bila kredensial Supabase valid sudah diisi.
 */
export const isDemoMode =
  !isSupabaseConfigured && process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Memastikan error konfigurasi tidak muncul sebagai pesan teknis mentah ke user.
 */
export function getSupabaseConfigError(): string | null {
  if (isSupabaseConfigured) return null;
  return (
    "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan " +
    "NEXT_PUBLIC_SUPABASE_ANON_KEY pada file .env.local lalu jalankan ulang server."
  );
}
