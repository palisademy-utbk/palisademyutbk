import { ArrowRight, Clock, Crown, ListChecks, Timer } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { PremiumBadge } from "@/components/ui/premium-badge";
import {
  ROUTES,
  categoryDetailPath,
} from "@/lib/constants";
import { formatMinutes } from "@/lib/utils";
import { getCategoryBySlug } from "@/services/category-service";
import { getSimulationsByCategory } from "@/services/package-service";
import type { CategoryType } from "@/types/database";

/**
 * Daftar tes simulasi per subkategori (Bagian 10.9).
 * Sebelum mulai, user melihat ringkasan: jumlah soal, batas waktu, skor maks.
 */
export async function SimulationIndex({
  type,
  slug,
}: {
  type: CategoryType;
  slug: string;
}) {
  const baseHref = type === "TPS" ? ROUTES.tps : ROUTES.literasi;
  const baseLabel = type === "TPS" ? "Tes Potensi Skolastik" : "Tes Literasi";

  const category = await getCategoryBySlug(type, slug);
  if (!category) {
    return (
      <ErrorState
        title="Subkategori tidak ditemukan"
        description="Daftar simulasi untuk subkategori ini tidak tersedia."
      />
    );
  }

  const crumbs = [
    { label: "Dashboard", href: ROUTES.dashboard },
    { label: baseLabel, href: baseHref },
    { label: category.name, href: categoryDetailPath(type, slug) },
    { label: "Tes Simulasi" },
  ];

  let simulations;
  try {
    simulations = await getSimulationsByCategory(category.id);
  } catch (error) {
    return (
      <>
        <PageHeader title={`Tes Simulasi — ${category.name}`} crumbs={crumbs} />
        <ErrorState error={error} title="Gagal memuat daftar simulasi" />
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={<span className="pal-eyebrow">{category.name}</span>}
        title={`Tes Simulasi — ${category.name}`}
        description="Simulasi berjalan seperti ujian sesungguhnya: timer aktif, pembahasan disembunyikan selama tes, dan skor dihitung di server."
        crumbs={crumbs}
        actions={
          <Link href={categoryDetailPath(type, slug)} className="btn btn-pal-outline btn-sm">
            Kembali ke {category.name}
          </Link>
        }
      />

      <div className="pal-card mb-4 d-flex align-items-start gap-3" style={{ background: "var(--pal-bg-soft)" }}>
        <span className="pal-icon-badge" aria-hidden="true">
          <Timer size={18} />
        </span>
        <div>
          <p className="fw-bold mb-1">Sebelum mulai</p>
          <ul className="small text-muted-pal mb-0 ps-3" style={{ lineHeight: 1.8 }}>
            <li>Waktu dihitung sejak tes dimulai dan tetap berjalan bila kamu memuat ulang halaman.</li>
            <li>Jawaban disimpan otomatis; saat waktu habis tes dikumpulkan sendiri.</li>
            <li>Pembahasan baru terbuka setelah tes selesai.</li>
          </ul>
        </div>
      </div>

      {simulations.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="Belum ada simulasi tersedia"
          description="Tes simulasi untuk subkategori ini sedang disiapkan. Kamu tetap bisa berlatih soal sekarang."
          actionLabel="Mulai Latihan Soal"
          actionHref={`${categoryDetailPath(type, slug)}/latihan`}
          secondaryLabel="Kembali"
          secondaryHref={categoryDetailPath(type, slug)}
        />
      ) : (
        <div className="row g-3 g-lg-4">
          {simulations.map((simulation, index) => (
            <div key={simulation.id} className="col-12 col-md-6 col-xl-4">
              <article
                className={`pal-card pal-card--hover h-100 d-flex flex-column pal-animate-in pal-delay-${Math.min(index + 1, 4)}`}
              >
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true">
                    <Timer size={20} />
                  </span>
                  {simulation.access_level === "PREMIUM" ? <PremiumBadge /> : null}
                </div>

                <h2 className="h6 fw-bold mt-3 mb-2">{simulation.name}</h2>
                <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
                  {simulation.description}
                </p>

                <ul className="list-unstyled d-grid gap-2 small text-muted-pal mb-4">
                  <li className="d-flex align-items-center gap-2">
                    <ListChecks size={14} aria-hidden="true" />
                    {simulation.total_questions} soal
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <Clock size={14} aria-hidden="true" />
                    {formatMinutes(simulation.time_limit)}
                  </li>
                  <li className="d-flex align-items-center gap-2">
                    <Crown size={14} aria-hidden="true" />
                    Skor maksimum {simulation.max_score}
                  </li>
                </ul>

                <Link
                  href={`${categoryDetailPath(type, slug)}/simulasi/${simulation.slug}`}
                  className="btn btn-pal btn-sm w-100 mt-auto"
                >
                  {simulation.locked ? (
                    <>
                      <Crown size={15} aria-hidden="true" />
                      Buka dengan Premium
                    </>
                  ) : (
                    <>
                      Mulai Simulasi
                      <ArrowRight size={15} aria-hidden="true" />
                    </>
                  )}
                </Link>
              </article>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
