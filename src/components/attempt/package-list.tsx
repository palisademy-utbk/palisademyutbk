import { ArrowRight, Clock, Crown, ListChecks, Package as PackageIcon, Trophy } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { PremiumBadge } from "@/components/ui/premium-badge";
import { MAX_PACKAGE_SCORE, ROUTES, packagePath } from "@/lib/constants";
import { formatMinutes, padOrderNumber } from "@/lib/utils";
import { getPackages } from "@/services/package-service";

/**
 * Modul Paket Latihan — daftar paket (Bagian 10.12).
 *
 * Paket 1 FREE, Paket 2+ PREMIUM. Klik "Mulai Paket" → langsung ke halaman
 * pengerjaan (tanpa materi/latihan/simulasi di antaranya).
 */
export async function PackageList() {
  let packages;
  try {
    packages = await getPackages();
  } catch (error) {
    return <ErrorState error={error} title="Gagal memuat daftar paket" />;
  }

  return (
    <>
      <PageHeader
        eyebrow={
          <span className="pal-eyebrow">
            <PackageIcon size={13} aria-hidden="true" />
            Modul Latihan
          </span>
        }
        title="Modul Paket Latihan"
        description="Uji kemampuanmu melalui paket soal lengkap dengan sistem penilaian hingga 1000. Setiap paket punya kumpulan soal sendiri dan urutan tetap."
        crumbs={[{ label: "Dashboard", href: ROUTES.dashboard }, { label: "Modul Latihan" }]}
      />

      {packages.length === 0 ? (
        <EmptyState
          icon={PackageIcon}
          title="Belum ada paket latihan"
          description="Paket latihan sedang disiapkan. Jalankan seed data Supabase atau kembali lagi nanti."
          actionLabel="Latihan Soal Dulu"
          actionHref={ROUTES.tps}
        />
      ) : (
        <div className="row g-3 g-lg-4">
          {packages.map((pkg, index) => (
            <div key={pkg.id} className="col-12 col-md-6 col-xl-4">
              <article
                className={`pal-card pal-card--hover h-100 d-flex flex-column pal-animate-in pal-delay-${Math.min(index + 1, 4)}`}
              >
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <span className="pal-material-number" aria-hidden="true">
                    {padOrderNumber(pkg.order_number || index + 1)}
                  </span>
                  {pkg.access_level === "PREMIUM" ? (
                    pkg.locked ? (
                      <span className="pal-badge pal-badge--premium">
                        <Crown size={11} aria-hidden="true" />
                        Premium
                      </span>
                    ) : (
                      <PremiumBadge />
                    )
                  ) : (
                    <span className="pal-badge pal-badge--free">Gratis</span>
                  )}
                </div>

                <h2 className="h6 fw-bold mt-3 mb-2">{pkg.name}</h2>
                <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7, minHeight: 66 }}>
                  {pkg.description}
                </p>

                <ul className="list-unstyled d-grid gap-2 small text-muted-pal mb-4">
                  <li className="d-flex align-items-center gap-2">
                    <ListChecks size={14} aria-hidden="true" />
                    {pkg.total_questions} soal
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <Clock size={14} aria-hidden="true" />
                    Estimasi {formatMinutes(pkg.time_limit)}
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <Trophy size={14} aria-hidden="true" />
                    Skor maksimal {pkg.max_score || MAX_PACKAGE_SCORE}
                  </li>
                </ul>

                <Link href={packagePath(pkg.slug)} className="btn btn-pal btn-sm w-100 mt-auto">
                  {pkg.locked ? (
                    <>
                      <Crown size={15} aria-hidden="true" />
                      Mulai Paket
                    </>
                  ) : (
                    <>
                      Mulai Paket
                      <ArrowRight size={15} aria-hidden="true" />
                    </>
                  )}
                </Link>
              </article>
            </div>
          ))}
        </div>
      )}

      <div className="pal-card mt-4 d-flex flex-column flex-md-row align-items-md-center gap-3" style={{ background: "var(--pal-bg-soft)" }}>
        <span className="pal-icon-badge" aria-hidden="true">
          <Trophy size={18} />
        </span>
        <div className="flex-grow-1">
          <p className="fw-bold mb-1">Cara penilaian paket</p>
          <p className="small text-muted-pal mb-0">
            Skor maksimum {MAX_PACKAGE_SCORE} dihitung di server berdasarkan jumlah jawaban benar,
            dilengkapi rincian benar, salah, dan tidak dijawab. Nilai tidak dapat diubah dari
            browser.
          </p>
        </div>
      </div>
    </>
  );
}
