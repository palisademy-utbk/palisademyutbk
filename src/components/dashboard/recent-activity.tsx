import { ArrowRight, History, ListChecks, Package, Timer } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { ATTEMPT_TYPE_LABEL, ROUTES } from "@/lib/constants";
import { formatRelativeDay, formatScore } from "@/lib/utils";

import type { RecentAttempt } from "@/services/stats-service";

/** Recent Activity (Bagian 10.2): latihan/simulasi/paket terakhir. */
export function RecentActivity({ items }: { items: RecentAttempt[] }) {
  return (
    <section className="pal-card h-100" aria-labelledby="judul-aktivitas-terbaru">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <h2 id="judul-aktivitas-terbaru" className="h6 fw-bold mb-0">
          Aktivitas Terbaru
        </h2>
        <Link href={ROUTES.history} className="small fw-semibold text-primary-pal">
          Riwayat lengkap
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={History}
          title="Belum ada riwayat latihan"
          description="Setiap latihan, simulasi, dan paket yang kamu selesaikan akan tercatat di sini."
          actionLabel="Mulai Latihan"
          actionHref={ROUTES.tps}
        />
      ) : (
        <ul className="list-unstyled d-grid gap-3 mb-0">
          {items.map((item) => {
            const Icon =
              item.attemptType === "PACKAGE"
                ? Package
                : item.attemptType === "SIMULATION"
                  ? Timer
                  : ListChecks;

            return (
              <li key={item.id} className="d-flex align-items-center gap-3">
                <span className="pal-icon-badge" aria-hidden="true" style={{ width: 38, height: 38 }}>
                  <Icon size={17} />
                </span>
                <span className="flex-grow-1 overflow-hidden">
                  <span className="d-block fw-semibold text-truncate" style={{ fontSize: "0.9375rem" }}>
                    {item.title}
                  </span>
                  <span className="d-block small text-muted-pal">
                    {ATTEMPT_TYPE_LABEL[item.attemptType]} · {formatRelativeDay(item.completedAt)}
                  </span>
                </span>
                <span className="text-end flex-shrink-0">
                  <span className="d-block fw-bold pal-tabular" style={{ fontSize: "0.9375rem" }}>
                    {formatScore(item.score, item.maxScore)}
                  </span>
                  <span className="d-block small text-muted-pal pal-tabular">
                    {item.accuracyPercent}% akurat
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {items.length > 0 ? (
        <Link href={ROUTES.history} className="btn btn-pal-outline btn-sm w-100 mt-4">
          Lihat Semua Riwayat
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      ) : null}
    </section>
  );
}
