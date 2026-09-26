/**
 * Utilitas format & helper kecil yang dipakai di banyak komponen.
 * Seluruh teks keluaran berbahasa Indonesia (Bagian 14 poin 4).
 */

import type { AnswerLetter } from "@/types/database";

// ---------------------------------------------------------------------------
// Rupiah
// ---------------------------------------------------------------------------

/** Format angka menjadi Rupiah: 69000 → "Rp69.000" */
export function formatRupiah(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "Rp0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

// ---------------------------------------------------------------------------
// Tanggal & waktu (locale id-ID, zona waktu Asia/Jakarta)
// ---------------------------------------------------------------------------

const TIME_ZONE = "Asia/Jakarta";

/** "26 Oktober 2026" */
export function formatDateLong(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(date);
}

/** "26 Sep 2026, 14.05" */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(date);
}

/** "Hari ini, 14.05" / "Kemarin" / "26 Sep 2026" */
export function formatRelativeDay(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "-";

  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday.getTime() - startOfTarget.getTime()) / 86_400_000);

  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Kemarin";
  if (diffDays > 1 && diffDays < 7) return `${diffDays} hari lalu`;
  return formatDateLong(date);
}

/** Detik → "29:45" atau "1:02:30" bila lebih dari sejam. */
export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

/** Detik → "1 jam 12 menit" / "45 menit" / "30 detik" */
export function formatDuration(totalSeconds: number | null | undefined): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  if (safe < 60) return `${safe} detik`;
  const minutes = Math.round(safe / 60);
  if (minutes < 60) return `${minutes} menit`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest > 0 ? `${hours} jam ${rest} menit` : `${hours} jam`;
}

/** Menit → "90 menit" */
export function formatMinutes(minutes: number | null | undefined): string {
  const safe = Math.max(0, Math.floor(minutes || 0));
  if (safe < 60) return `${safe} menit`;
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  return rest > 0 ? `${hours} jam ${rest} menit` : `${hours} jam`;
}

// ---------------------------------------------------------------------------
// Skor & persentase
// ---------------------------------------------------------------------------

/** "845 / 1000" */
export function formatScore(score: number, maxScore: number): string {
  return `${Math.round(score || 0)} / ${Math.round(maxScore || 0)}`;
}

/** Persentase akurasi dari jumlah benar & total soal. */
export function accuracyPercent(correct: number, total: number): number {
  if (!total) return 0;
  return Math.round((correct / total) * 100);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// ---------------------------------------------------------------------------
// Teks
// ---------------------------------------------------------------------------

/** Inisial dari nama untuk avatar cadangan: "Budi Santoso" → "BS" */
export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Nama depan saja untuk greeting: "Budi Santoso" → "Budi" */
export function getFirstName(name: string | null | undefined): string {
  if (!name) return "Teman Belajar";
  const first = name.trim().split(/\s+/)[0];
  return first || "Teman Belajar";
}

/** Potong teks panjang untuk kartu/pratinjau. */
export function truncate(text: string | null | undefined, max = 140): string {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

/** Nomor urut dua digit untuk daftar materi: 1 → "01" */
export function padOrderNumber(n: number): string {
  return String(Math.max(1, n)).padStart(2, "0");
}

/** Gabung class CSS, membuang nilai kosong. */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Slug sederhana (dipakai untuk anchor TOC materi). */
export function slugifyText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// ---------------------------------------------------------------------------
// Validasi
// ---------------------------------------------------------------------------

export function isAnswerLetter(value: unknown): value is AnswerLetter {
  return typeof value === "string" && ["A", "B", "C", "D", "E"].includes(value.toUpperCase());
}

export function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

/**
 * Memetakan error Postgres RPC (kode PALIS_*) ke pesan ramah untuk user.
 * Bagian 10.16: jangan tampilkan error teknis mentah.
 */
export function friendlyErrorMessage(error: unknown, fallback?: string): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : JSON.stringify(error ?? "");

  const map: Record<string, string> = {
    PALIS_NO_QUESTION: "Belum ada soal yang tersedia untuk bagian ini. Coba lagi nanti.",
    PALIS_LOCKED: "Konten ini khusus pengguna Premium.",
    PALIS_NOT_FOUND: "Data yang kamu cari tidak ditemukan.",
    PALIS_FORBIDDEN: "Kamu tidak punya akses ke bagian ini. Silakan masuk kembali.",
    PALIS_FINISHED: "Sesi ini sudah selesai.",
    PALIS_TIME_UP: "Waktu pengerjaan telah habis. Jawabanmu sudah dikirim otomatis.",
    PALIS_INVALID_ANSWER: "Jawaban tidak valid. Pilih salah satu opsi A sampai E.",
    AUTH_REQUIRED: "Sesi kamu berakhir. Silakan masuk kembali.",
  };

  for (const [code, text] of Object.entries(map)) {
    if (message.includes(code)) return text;
  }

  return (
    fallback ?? "Terjadi kesalahan saat memuat data. Silakan coba lagi dalam beberapa saat."
  );
}

/** Ekstrak message dari Supabase PostgrestError / Error / string. */
export function extractErrorMessage(error: unknown): string {
  if (!error) return "";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (typeof error === "object") {
    const candidate = error as { message?: string; details?: string; hint?: string };
    return candidate.message ?? candidate.details ?? candidate.hint ?? "";
  }
  return String(error);
}
