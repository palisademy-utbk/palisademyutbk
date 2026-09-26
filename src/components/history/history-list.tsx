import { History, ListChecks, Package, Timer } from "lucide-react";

import { ReviewToggle } from "@/components/history/review-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { AttemptStatusBadge } from "@/components/ui/status-badge";
import { ATTEMPT_TYPE_LABEL, ROUTES } from "@/lib/constants";
import { formatDateTime, formatDuration, formatScore } from "@/lib/utils";

import type { HistoryItem } from "@/services/stats-service";

/**
 * Daftar riwayat latihan (Bagian 10.15): nama kategori/paket, tanggal, skor,
 * akurasi, plus rincian benar/salah/kosong dan pembahasan yang bisa dibuka.
 */
export function HistoryList({ items }: { items: HistoryItem[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="Belum ada riwayat latihan."
        description="Setiap latihan soal, tes simulasi, dan paket yang kamu selesaikan akan tercatat di sini lengkap dengan skor dan pembahasannya."
        actionLabel="Mulai Latihan"
        actionHref={ROUTES.tps}
        secondaryLabel="Lihat Modul Paket"
        secondaryHref={ROUTES.modul}
      />
    );
  }

  return (
    <ul className="list-unstyled d-grid gap-3 mb-0">
      {items.map((item, index) => {
        const Icon =
          item.attemptType === "PACKAGE"
            ? Package
            : item.attemptType === "SIMULATION"
              ? Timer
              : ListChecks;

        return (
          <li key={item.id}>
            <article className={`pal-card pal-animate-in pal-delay-${Math.min((index % 4) + 1, 4)}`}>
              <div className="d-flex flex-column flex-md-row align-items-md-center gap-3">
                <span className="pal-icon-badge" aria-hidden="true">
                  <Icon size={18} />
                </span>

                <div className="flex-grow-1">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <h2 className="h6 fw-bold mb-0">{item.title}</h2>
                    <span className="pal-badge pal-badge--soft">
                      {ATTEMPT_TYPE_LABEL[item.attemptType]}
                    </span>
                    <AttemptStatusBadge
                      status={item.correctAnswers + item.wrongAnswers + item.unanswered > 0 ? "COMPLETED" : "ABANDONED"}
                    />
                  </div>
                  <p className="small text-muted-pal mb-0">
                    {formatDateTime(item.completedAt)} · {formatDuration(item.durationSeconds)}
                  </p>
                </div>

                <div className="d-flex align-items-center gap-3 gap-md-4 flex-wrap flex-shrink-0">
                  <div className="text-end">
                    <p className="small text-muted-pal mb-0">Skor</p>
                    <p className="fw-bold pal-tabular mb-0" style={{ fontSize: "1.0625rem" }}>
                      {formatScore(item.score, item.maxScore)}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="small text-muted-pal mb-0">Akurasi</p>
                    <p className="fw-bold pal-tabular mb-0" style={{ fontSize: "1.0625rem" }}>
                      {item.accuracyPercent}%
                    </p>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-3 small text-muted-pal mt-3 pt-3" style={{ borderTop: "1px solid var(--pal-border)" }}>
                <span>
                  Benar: <strong className="text-body-pal pal-tabular">{item.correctAnswers}</strong>
                </span>
                <span>
                  Salah: <strong className="text-body-pal pal-tabular">{item.wrongAnswers}</strong>
                </span>
                <span>
                  Tidak dijawab: <strong className="text-body-pal pal-tabular">{item.unanswered}</strong>
                </span>
              </div>

              <ReviewToggle attemptId={item.id} />
            </article>
          </li>
        );
      })}
    </ul>
  );
}
