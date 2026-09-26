import { BookOpenCheck, Flame } from "lucide-react";

import { ProgressBar } from "@/components/ui/progress-bar";

/**
 * Kartu Progress Belajar (Bagian 10.2).
 * Contoh: 35% — "12 dari 34 materi selesai", progress bar modern + animasi.
 */
export function ProgressCard({
  percent,
  completed,
  total,
  streakDays = 0,
  studyMinutes = 0,
}: {
  percent: number;
  completed: number;
  total: number;
  streakDays?: number;
  studyMinutes?: number;
}) {
  return (
    <section className="pal-card pal-animate-in" aria-labelledby="judul-progress-belajar">
      <div className="d-flex flex-column flex-md-row align-items-md-start justify-content-between gap-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true">
            <BookOpenCheck size={20} />
          </span>
          <div>
            <h2 id="judul-progress-belajar" className="h6 fw-bold mb-0">
              Progress Belajar
            </h2>
            <p className="small text-muted-pal mb-0">
              {completed} dari {total} materi selesai
            </p>
          </div>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          {streakDays > 0 ? (
            <span className="pal-status-pill pal-status-pill--premium" style={{ padding: "0.375rem 0.75rem" }}>
              <Flame size={14} aria-hidden="true" />
              {streakDays} hari berturut-turut
            </span>
          ) : null}
          {studyMinutes > 0 ? (
            <span className="pal-status-pill pal-status-pill--free" style={{ padding: "0.375rem 0.75rem" }}>
              {Math.round(studyMinutes / 60) > 0
                ? `${Math.round(studyMinutes / 60)} jam belajar`
                : `${studyMinutes} menit belajar`}
            </span>
          ) : null}
        </div>
      </div>

      <ProgressBar value={percent} showValue label="Penyelesaian materi" />

      <p className="small text-muted-pal mt-3 mb-0">
        {percent === 0
          ? "Belum ada materi yang diselesaikan. Mulai dari materi pertama di TPS atau Tes Literasi."
          : percent >= 100
            ? "Luar biasa! Semua materi yang tersedia sudah kamu selesaikan. Lanjutkan ke simulasi dan paket latihan."
            : `Tinggal ${total - completed} materi lagi untuk menuntaskan seluruh materi yang tersedia.`}
      </p>
    </section>
  );
}
