import { ArrowRight, BookOpenText, ListChecks, Timer } from "lucide-react";
import Link from "next/link";

import { getLucideIcon } from "@/lib/lucide";
import { CATEGORY_TYPE_LABEL, categoryDetailPath } from "@/lib/constants";
import type { CategoryWithCounts } from "@/types/database";

/**
 * Kartu subkategori (Bagian 10.3 & 10.4): Penalaran Umum, dst.
 * Menampilkan jumlah materi/soal/simulasi yang benar-benar tersedia.
 */
export function CategoryCard({
  category,
  materialCount = 0,
  questionCount = 0,
  simulationCount = 0,
  index = 0,
}: {
  category: CategoryWithCounts;
  materialCount?: number;
  questionCount?: number;
  simulationCount?: number;
  index?: number;
}) {
  const Icon = getLucideIcon(category.icon);
  const href = categoryDetailPath(category.type, category.slug);

  return (
    <Link
      href={href}
      className={`pal-card pal-card--hover pal-card--interactive pal-animate-in pal-delay-${Math.min(index + 1, 4)}`}
    >
      <div className="d-flex align-items-start justify-content-between gap-2">
        <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true">
          <Icon size={20} />
        </span>
        <span className="pal-badge pal-badge--soft">{CATEGORY_TYPE_LABEL[category.type]}</span>
      </div>

      <h3 className="h6 fw-bold mt-3 mb-2">{category.name}</h3>
      <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7, minHeight: 66 }}>
        {category.description}
      </p>

      <div className="d-flex flex-wrap gap-3 small text-muted-pal mb-3">
        <span className="d-inline-flex align-items-center gap-1">
          <BookOpenText size={14} aria-hidden="true" />
          {materialCount} materi
        </span>
        <span className="d-inline-flex align-items-center gap-1">
          <ListChecks size={14} aria-hidden="true" />
          {questionCount} soal
        </span>
        <span className="d-inline-flex align-items-center gap-1">
          <Timer size={14} aria-hidden="true" />
          {simulationCount} simulasi
        </span>
      </div>

      <span className="btn btn-pal-soft btn-sm w-100">
        Pelajari
        <ArrowRight size={15} aria-hidden="true" />
      </span>
    </Link>
  );
}
