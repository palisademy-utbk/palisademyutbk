import { Loader2 } from "lucide-react";

import { cx } from "@/lib/utils";

/**
 * Loading state (Bagian 10.16). Skeleton dipakai untuk data besar,
 * spinner untuk aksi singkat, dan loading button untuk proses submit.
 */

export function LoadingSpinner({
  label = "Memuat...",
  className,
  size = 18,
}: {
  label?: string;
  className?: string;
  size?: number;
}) {
  return (
    <span
      className={cx("d-inline-flex align-items-center gap-2 text-muted-pal", className)}
      role="status"
      aria-live="polite"
    >
      <Loader2 size={size} className="pal-spin" aria-hidden="true" />
      <span className="small fw-medium">{label}</span>
    </span>
  );
}

export function LoadingButton({
  loading,
  children,
  label = "Memproses...",
}: {
  loading: boolean;
  children: React.ReactNode;
  label?: string;
}) {
  return loading ? (
    <>
      <Loader2 size={16} className="btn-spinner pal-spin" aria-hidden="true" />
      {label}
    </>
  ) : (
    <>{children}</>
  );
}

export function SkeletonBlock({
  height = 16,
  width = "100%",
  radius,
  className,
}: {
  height?: number | string;
  width?: number | string;
  radius?: number | string;
  className?: string;
}) {
  return (
    <div
      className={cx("pal-skeleton", className)}
      style={{ height, width, ...(radius ? { borderRadius: radius } : {}) }}
      aria-hidden="true"
    />
  );
}

/** Skeleton kartu — dipakai saat daftar kategori/materi/paket dimuat. */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="pal-card" aria-hidden="true">
      <div className="d-flex align-items-center gap-3 mb-3">
        <SkeletonBlock height={44} width={44} radius={12} />
        <div className="flex-grow-1">
          <SkeletonBlock height={14} width="60%" className="mb-2" />
          <SkeletonBlock height={10} width="35%" />
        </div>
      </div>
      {Array.from({ length: lines }).map((_, index) => (
        <SkeletonBlock
          key={index}
          height={10}
          width={index === lines - 1 ? "55%" : "100%"}
          className="mb-2"
        />
      ))}
    </div>
  );
}

export function SkeletonGrid({
  count = 4,
  lines = 3,
}: {
  count?: number;
  lines?: number;
}) {
  return (
    <div className="row g-3 g-lg-4" aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="col-12 col-md-6 col-xl-3">
          <SkeletonCard lines={lines} />
        </div>
      ))}
    </div>
  );
}

/** Skeleton baris daftar (materi, riwayat). */
export function SkeletonList({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Memuat daftar">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="pal-card mb-3">
          <div className="d-flex align-items-center gap-3">
            <SkeletonBlock height={34} width={34} />
            <div className="flex-grow-1">
              <SkeletonBlock height={12} width="45%" className="mb-2" />
              <SkeletonBlock height={10} width="70%" />
            </div>
            <SkeletonBlock height={28} width={88} />
          </div>
        </div>
      ))}
    </div>
  );
}
