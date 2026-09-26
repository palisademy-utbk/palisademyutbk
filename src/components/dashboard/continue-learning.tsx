import { ArrowRight, BookOpenText, PlayCircle } from "lucide-react";
import Link from "next/link";

import { ProgressBar } from "@/components/ui/progress-bar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  ROUTES,
  categoryDetailPath,
  categoryMaterialDetailPath,
} from "@/lib/constants";
import { padOrderNumber } from "@/lib/utils";

import type { ContinueLearningItem } from "@/services/stats-service";

/** Continue Learning (Bagian 10.2): materi yang sedang dipelajari. */
export function ContinueLearning({ items }: { items: ContinueLearningItem[] }) {
  return (
    <section className="pal-card h-100" aria-labelledby="judul-continue-learning">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <h2 id="judul-continue-learning" className="h6 fw-bold mb-0">
          Lanjutkan Belajar
        </h2>
        <Link href={ROUTES.tps} className="small fw-semibold text-primary-pal">
          Lihat semua
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={BookOpenText}
          title="Belum ada materi yang dimulai"
          description="Pilih satu subtes untuk mulai membaca materi pertamamu."
          actionLabel="Mulai dari TPS"
          actionHref={ROUTES.tps}
        />
      ) : (
        <ul className="list-unstyled d-grid gap-3 mb-0">
          {items.map((item, index) => (
            <li key={item.materialId}>
              <Link
                href={categoryMaterialDetailPath(
                  item.categoryType,
                  item.categorySlug,
                  item.slug,
                )}
                className="d-flex align-items-center gap-3 text-body-pal"
              >
                <span className="pal-material-number" aria-hidden="true">
                  {padOrderNumber(index + 1)}
                </span>
                <span className="flex-grow-1">
                  <span className="d-block fw-semibold" style={{ fontSize: "0.9375rem" }}>
                    {item.title}
                  </span>
                  <span className="d-block small text-muted-pal mb-2">{item.categoryName}</span>
                  <ProgressBar
                    value={item.progressPercent}
                    size="sm"
                    showValue={false}
                    label={`${item.progressPercent}% selesai`}
                  />
                </span>
                <span className="pal-icon-badge" aria-hidden="true">
                  <PlayCircle size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {items.length > 0 ? (
        <Link href={categoryDetailPath(items[0].categoryType, items[0].categorySlug)} className="btn btn-pal-outline btn-sm w-100 mt-4">
          Lanjutkan Belajar
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      ) : null}
    </section>
  );
}
