/**
 * Konstanta aplikasi Palisademy.
 * Nilai yang boleh berubah oleh pemilik produk (harga, URL Lynk.id, isi materi)
 * TIDAK disimpan di sini — semuanya berasal dari database.
 */

export const APP_NAME = "Palisademy";

export const APP_TAGLINE = "Platform Latihan & Persiapan SNBT";
export const APP_TAGLINE_ALT = "Belajar. Berlatih. Siap Menghadapi SNBT.";

export const APP_DESCRIPTION =
  "Belajar materi SNBT, latihan soal, cara cepat mengerjakan soal, dan simulasi tes bersama Palisademy.";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");

// ---------------------------------------------------------------------------
// ROUTES — satu sumber agar tidak ada typo path di seluruh aplikasi
// ---------------------------------------------------------------------------

export const ROUTES = {
  home: "/",
  login: "/login",
  setupProfile: "/setup-profile",
  dashboard: "/dashboard",
  tps: "/tps",
  literasi: "/literasi",
  modul: "/modul",
  history: "/history",
  profile: "/profile",
  settings: "/settings",
  premium: "/premium",
  premiumSuccess: "/premium/success",
} as const;

/** Rute yang wajib login. Belum login → redirect ke "/". */
export const PROTECTED_ROUTES = [
  ROUTES.dashboard,
  ROUTES.tps,
  ROUTES.literasi,
  ROUTES.modul,
  ROUTES.history,
  ROUTES.profile,
  ROUTES.settings,
  ROUTES.premium,
] as const;

/** Rute yang hanya untuk user BELUM login. Sudah login → redirect ke /dashboard. */
export const GUEST_ONLY_ROUTES = [ROUTES.login] as const;

/** Rute yang selalu publik (landing + callback auth). */
export const PUBLIC_ROUTES = ["/", "/auth/callback", "/auth/error", "/privacy", "/terms"] as const;

export const categoryDetailPath = (type: "TPS" | "LITERASI", slug: string) =>
  `${type === "TPS" ? ROUTES.tps : ROUTES.literasi}/${slug}`;

export const categoryMaterialPath = (type: "TPS" | "LITERASI", slug: string) =>
  `${categoryDetailPath(type, slug)}/materi`;

export const categoryMaterialDetailPath = (
  type: "TPS" | "LITERASI",
  slug: string,
  materialSlug: string,
) => `${categoryMaterialPath(type, slug)}/${materialSlug}`;

export const categoryPracticePath = (type: "TPS" | "LITERASI", slug: string) =>
  `${categoryDetailPath(type, slug)}/latihan`;

export const categorySimulationPath = (type: "TPS" | "LITERASI", slug: string) =>
  `${categoryDetailPath(type, slug)}/simulasi`;

export const packagePath = (slug: string) => `${ROUTES.modul}/${slug}`;

// ---------------------------------------------------------------------------
// KONFIGURASI BELAJAR
// ---------------------------------------------------------------------------

/** Skor maksimum paket latihan & simulasi (dihitung di server/database). */
export const MAX_PACKAGE_SCORE = 1000;

/** Jumlah soal latihan bebas per sesi untuk user FREE. */
export const FREE_PRACTICE_QUESTION_LIMIT = 10;
/** Jumlah soal latihan bebas per sesi untuk user PREMIUM. */
export const PREMIUM_PRACTICE_QUESTION_LIMIT = 25;

/** Interval autosave jawaban (ms). */
export const ANSWER_AUTOSAVE_INTERVAL = 4000;

/** Peringatan waktu simulasi hampir habis (detik). */
export const TIMER_WARNING_SECONDS = 60;

/** Premium dianggap "hampir habis" bila sisa hari <= angka ini. */
export const PREMIUM_EXPIRING_THRESHOLD_DAYS = 7;

// ---------------------------------------------------------------------------
// 38 PROVINSI INDONESIA (dropdown Setup Profile)
// ---------------------------------------------------------------------------

export const INDONESIAN_PROVINCES = [
  "Aceh",
  "Sumatera Utara",
  "Sumatera Barat",
  "Riau",
  "Jambi",
  "Sumatera Selatan",
  "Bengkulu",
  "Lampung",
  "Kepulauan Bangka Belitung",
  "Kepulauan Riau",
  "DKI Jakarta",
  "Jawa Barat",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
  "Banten",
  "Bali",
  "Nusa Tenggara Barat",
  "Nusa Tenggara Timur",
  "Kalimantan Barat",
  "Kalimantan Tengah",
  "Kalimantan Selatan",
  "Kalimantan Timur",
  "Kalimantan Utara",
  "Sulawesi Utara",
  "Sulawesi Tengah",
  "Sulawesi Selatan",
  "Sulawesi Tenggara",
  "Gorontalo",
  "Sulawesi Barat",
  "Maluku",
  "Maluku Utara",
  "Papua",
  "Papua Barat",
  "Papua Selatan",
  "Papua Tengah",
  "Papua Pegunungan",
  "Papua Barat Daya",
] as const;

export type Province = (typeof INDONESIAN_PROVINCES)[number];

// ---------------------------------------------------------------------------
// LABEL UI (bahasa Indonesia)
// ---------------------------------------------------------------------------

export const CATEGORY_TYPE_LABEL: Record<"TPS" | "LITERASI", string> = {
  TPS: "Tes Potensi Skolastik",
  LITERASI: "Tes Literasi",
};

export const DIFFICULTY_LABEL: Record<"EASY" | "MEDIUM" | "HARD", string> = {
  EASY: "Mudah",
  MEDIUM: "Sedang",
  HARD: "Sulit",
};

export const ATTEMPT_TYPE_LABEL: Record<"PRACTICE" | "SIMULATION" | "PACKAGE", string> = {
  PRACTICE: "Latihan Soal",
  SIMULATION: "Tes Simulasi",
  PACKAGE: "Modul Paket",
};

export const PROGRESS_STATUS_LABEL: Record<
  "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED",
  string
> = {
  NOT_STARTED: "Belum dipelajari",
  IN_PROGRESS: "Sedang dipelajari",
  COMPLETED: "Selesai",
};

export const PREMIUM_PLAN_PLACEHOLDER_URL = "URL_LYNK_ID_DISINI";
