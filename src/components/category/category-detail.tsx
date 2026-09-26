import { ArrowRight, BookOpenText, Crown, ListChecks, Timer } from "lucide-react";
import Link from "next/link";

import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { PremiumBadge } from "@/components/ui/premium-badge";
import {
  ROUTES,
  categoryMaterialPath,
  categoryPracticePath,
  categorySimulationPath,
} from "@/lib/constants";
import { getLucideIcon } from "@/lib/lucide";
import { getCategoryOverview } from "@/services/category-service";
import type { CategoryType } from "@/types/database";

/**
 * Detail subkategori (Bagian 10.5): judul + deskripsi kategori, lalu 3 pilihan
 * card — Materi (Pelajari Materi), Latihan Soal (Mulai Latihan), Tes Simulasi
 * (Mulai Simulasi). Struktur sama untuk ke-7 subkategori.
 */
export async function CategoryDetail({
  type,
  slug,
}: {
  type: CategoryType;
  slug: string;
}) {
  let overview;
  try {
    overview = await getCategoryOverview(type, slug);
  } catch (error) {
    return (
      <ErrorState
        error={error}
        title="Gagal memuat subkategori"
        description="Terjadi kesalahan saat memuat data subkategori. Silakan coba lagi."
      />
    );
  }

  const baseHref = type === "TPS" ? ROUTES.tps : ROUTES.literasi;
  const baseLabel = type === "TPS" ? "Tes Potensi Skolastik" : "Tes Literasi";

  if (!overview.found || !overview.category) {
    return (
      <ErrorState
        title="Subkategori tidak ditemukan"
        description="Subkategori yang kamu cari tidak tersedia. Mungkin slug-nya berubah atau kontennya belum dipublikasikan."
        retryLabel="Kembali"
        onRetry={undefined}
      />
    );
  }

  const { category } = overview;
  const Icon = getLucideIcon(category.icon);

  const choices = [
    {
      href: categoryMaterialPath(type, category.slug),
      icon: BookOpenText,
      title: "Materi",
      description:
        "Pelajari konsep, contoh soal, pembahasan, dan cara cepat untuk subtes ini.",
      cta: "Pelajari Materi",
      meta: `${overview.materialTotal} materi tersedia`,
      disabled: overview.materialTotal === 0,
    },
    {
      href: categoryPracticePath(type, category.slug),
      icon: ListChecks,
      title: "Latihan Soal",
      description:
        "Kerjakan soal satu per satu dengan pembahasan langsung setelah menjawab.",
      cta: "Mulai Latihan",
      meta: `${overview.questionCount} soal dapat diakses`,
      disabled: overview.questionCount === 0,
    },
    {
      href: categorySimulationPath(type, category.slug),
      icon: Timer,
      title: "Tes Simulasi",
      description:
        "Uji kesiapanmu dengan timer berjalan dan penilaian seperti ujian sebenarnya.",
      cta: "Mulai Simulasi",
      meta:
        overview.simulations.length > 0
          ? `${overview.simulations.length} simulasi tersedia`
          : "Belum ada simulasi",
      disabled: overview.simulations.length === 0,
      premium: overview.simulations.some((s) => s.access_level === "PREMIUM"),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={
          <span className="pal-eyebrow">
            <Icon size={13} aria-hidden="true" />
            {baseLabel}
          </span>
        }
        title={category.name}
        description={category.description ?? undefined}
        crumbs={[
          { label: "Dashboard", href: ROUTES.dashboard },
          { label: baseLabel, href: baseHref },
          { label: category.name },
        ]}
      />

      <div className="row g-3 g-lg-4">
        {choices.map((choice, index) => (
          <div key={choice.title} className="col-12 col-lg-4">
            {choice.disabled ? (
              <div className={`pal-card h-100 pal-animate-in pal-delay-${index + 1}`} aria-disabled="true">
                <span className="pal-icon-badge" aria-hidden="true" style={{ opacity: 0.5 }}>
                  <choice.icon size={20} />
                </span>
                <h2 className="h6 fw-bold mt-3 mb-2">{choice.title}</h2>
                <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
                  {choice.description}
                </p>
                <button type="button" className="btn btn-pal-outline btn-sm w-100" disabled>
                  Segera Hadir
                </button>
              </div>
            ) : (
              <Link
                href={choice.href}
                className={`pal-card pal-card--hover pal-card--interactive h-100 pal-animate-in pal-delay-${index + 1}`}
              >
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true">
                    <choice.icon size={20} />
                  </span>
                  {choice.premium ? <PremiumBadge /> : null}
                </div>
                <h2 className="h6 fw-bold mt-3 mb-2">{choice.title}</h2>
                <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
                  {choice.description}
                </p>
                <p className="small fw-semibold text-muted-pal mb-3">{choice.meta}</p>
                <span className="btn btn-pal-soft btn-sm w-100 mt-auto">
                  {choice.cta}
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </Link>
            )}
          </div>
        ))}
      </div>

      {overview.simulations.length > 0 ? (
        <section className="mt-4 mt-lg-5" aria-labelledby="judul-simulasi-tersedia">
          <h2 id="judul-simulasi-tersedia" className="h5 fw-bold mb-3">
            Tes Simulasi yang Tersedia
          </h2>
          <div className="row g-3">
            {overview.simulations.map((simulation) => (
              <div key={simulation.id} className="col-12 col-md-6">
                <Link
                  href={categorySimulationPath(type, category.slug)}
                  className="pal-card pal-card--hover pal-card--interactive"
                >
                  <div className="d-flex align-items-start justify-content-between gap-2">
                    <div>
                      <h3 className="h6 fw-bold mb-1">{simulation.name}</h3>
                      <p className="small text-muted-pal mb-0">
                        {simulation.total_questions} soal · {simulation.time_limit} menit · skor
                        maks {simulation.max_score}
                      </p>
                    </div>
                    {simulation.access_level === "PREMIUM" ? (
                      simulation.locked ? (
                        <span className="pal-badge pal-badge--premium flex-shrink-0">
                          <Crown size={11} aria-hidden="true" />
                          Premium
                        </span>
                      ) : (
                        <PremiumBadge className="flex-shrink-0" />
                      )
                    ) : null}
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
