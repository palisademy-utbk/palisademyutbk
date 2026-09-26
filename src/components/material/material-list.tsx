import { ArrowRight, BookOpenText, Crown, Lock } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressStatusBadge } from "@/components/ui/status-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  ROUTES,
  categoryDetailPath,
  categoryMaterialDetailPath,
} from "@/lib/constants";
import { padOrderNumber, truncate } from "@/lib/utils";
import { getMaterialsByCategory } from "@/services/material-service";
import type { CategoryRow } from "@/types/database";

/**
 * Daftar materi (Bagian 10.6): list bernomor (01 — Dasar Penalaran, dst.)
 * dengan status Belum dipelajari / Sedang dipelajari / Selesai + progress.
 *
 * Materi PREMIUM tetap terlihat (judul + badge) agar user tahu apa yang akan
 * terbuka, tetapi tautannya menuju locked state — isinya tidak dikirim.
 */
export async function MaterialList({
  type,
  category,
}: {
  type: "TPS" | "LITERASI";
  category: CategoryRow;
}) {
  const baseHref = type === "TPS" ? ROUTES.tps : ROUTES.literasi;
  const baseLabel = type === "TPS" ? "Tes Potensi Skolastik" : "Tes Literasi";

  let materials;
  try {
    materials = await getMaterialsByCategory(category.id);
  } catch (error) {
    return (
      <ErrorState
        error={error}
        title="Gagal memuat daftar materi"
        description="Terjadi kesalahan saat memuat daftar materi. Silakan coba lagi."
      />
    );
  }

  const premiumLocked = materials.filter((m) => m.locked).length;

  return (
    <>
      <PageHeader
        eyebrow={<span className="pal-eyebrow">{category.name}</span>}
        title={`Materi ${category.name}`}
        description="Pelajari materi secara berurutan. Setiap materi memuat konsep utama, contoh soal, pembahasan, dan cara cepat."
        crumbs={[
          { label: "Dashboard", href: ROUTES.dashboard },
          { label: baseLabel, href: baseHref },
          { label: category.name, href: categoryDetailPath(type, category.slug) },
          { label: "Materi" },
        ]}
        actions={
          <Link href={categoryDetailPath(type, category.slug)} className="btn btn-pal-outline btn-sm">
            Kembali ke {category.name}
          </Link>
        }
      />

      {premiumLocked > 0 ? (
        <div className="pal-card mb-4 d-flex flex-column flex-md-row align-items-md-center gap-3" style={{ background: "linear-gradient(135deg, rgba(108,75,244,.07), rgba(79,140,255,.07))", borderColor: "#ddd3ff" }}>
          <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true">
            <Crown size={20} />
          </span>
          <div className="flex-grow-1">
            <p className="fw-bold mb-1">
              {premiumLocked} materi Premium tersedia di bagian ini
            </p>
            <p className="small text-muted-pal mb-0">
              Upgrade untuk membuka seluruh materi, cara cepat, latihan, simulasi, dan modul
              paket Palisademy.
            </p>
          </div>
          <Link href={ROUTES.premium} className="btn btn-pal btn-sm flex-shrink-0">
            Upgrade ke Premium
          </Link>
        </div>
      ) : null}

      {materials.length === 0 ? (
        <EmptyState
          icon={BookOpenText}
          title="Materi belum tersedia"
          description="Materi untuk subkategori ini sedang disiapkan. Kamu tetap bisa mengerjakan latihan soal yang sudah tersedia."
          actionLabel="Mulai Latihan Soal"
          actionHref={`${categoryDetailPath(type, category.slug)}/latihan`}
          secondaryLabel="Kembali"
          secondaryHref={categoryDetailPath(type, category.slug)}
        />
      ) : (
        <ol className="list-unstyled d-grid gap-3 mb-0">
          {materials.map((material, index) => {
            const href = categoryMaterialDetailPath(type, category.slug, material.slug);
            const isPremium = material.access_level === "PREMIUM";

            return (
              <li key={material.id}>
                <Link
                  href={href}
                  className={`pal-card pal-card--hover pal-card--interactive pal-animate-in pal-delay-${Math.min((index % 4) + 1, 4)}`}
                >
                  <div className="d-flex align-items-start gap-3">
                    <span className="pal-material-number" aria-hidden="true">
                      {padOrderNumber(material.order_number || index + 1)}
                    </span>

                    <div className="flex-grow-1 overflow-hidden">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h2 className="h6 fw-bold mb-0">{material.title}</h2>
                        {isPremium ? (
                          material.locked ? (
                            <span className="pal-badge pal-badge--premium">
                              <Lock size={11} aria-hidden="true" />
                              Premium
                            </span>
                          ) : (
                            <span className="pal-badge pal-badge--premium">
                              <Crown size={11} aria-hidden="true" />
                              Premium
                            </span>
                          )
                        ) : null}
                        <ProgressStatusBadge status={material.progress_status} />
                      </div>

                      {material.description ? (
                        <p className="small text-muted-pal mb-2" style={{ lineHeight: 1.7 }}>
                          {truncate(material.description, 150)}
                        </p>
                      ) : null}

                      {material.progress_percent > 0 && !material.locked ? (
                        <ProgressBar
                          value={material.progress_percent}
                          size="sm"
                          showValue={false}
                          label={`${material.progress_percent}% selesai`}
                        />
                      ) : null}
                    </div>

                    <span className="pal-icon-badge flex-shrink-0" aria-hidden="true">
                      {material.locked ? <Lock size={17} /> : <ArrowRight size={17} />}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
