import { ArrowLeft, ArrowRight, ListChecks } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MaterialReader } from "@/components/material/material-reader";
import { ErrorState } from "@/components/ui/error-state";
import { LockedContentCard } from "@/components/ui/locked-content-card";
import { PageHeader } from "@/components/ui/page-header";
import {
  ROUTES,
  categoryDetailPath,
  categoryMaterialPath,
  categoryPracticePath,
} from "@/lib/constants";
import { getMaterialDetail } from "@/services/material-service";
import type { CategoryType } from "@/types/database";

/**
 * Halaman detail materi (Bagian 10.6).
 * Bila materi PREMIUM dibuka oleh user FREE → tampil locked state elegan
 * dan isinya TIDAK dikirim dari server sama sekali.
 */
export async function MaterialDetailPage({
  type,
  slug,
  materialSlug,
}: {
  type: CategoryType;
  slug: string;
  materialSlug: string;
}) {
  let detail;
  try {
    detail = await getMaterialDetail(slug, materialSlug);
  } catch (error) {
    return (
      <ErrorState
        error={error}
        title="Gagal memuat materi"
        description="Terjadi kesalahan saat memuat materi. Silakan coba lagi."
      />
    );
  }

  if (!detail || !detail.found || !detail.material) {
    notFound();
  }

  const { material } = detail;
  const baseHref = type === "TPS" ? ROUTES.tps : ROUTES.literasi;
  const baseLabel = type === "TPS" ? "Tes Potensi Skolastik" : "Tes Literasi";
  const categoryHref = categoryDetailPath(type, slug);
  const listHref = categoryMaterialPath(type, slug);

  // Konten PREMIUM untuk user FREE: hanya judul + locked state.
  if (detail.locked) {
    return (
      <>
        <PageHeader
          eyebrow={<span className="pal-eyebrow">{material.category_name}</span>}
          title={material.title}
          crumbs={[
            { label: "Dashboard", href: ROUTES.dashboard },
            { label: baseLabel, href: baseHref },
            { label: material.category_name, href: categoryHref },
            { label: "Materi", href: listHref },
            { label: material.title },
          ]}
          actions={
            <Link href={listHref} className="btn btn-pal-outline btn-sm">
              <ArrowLeft size={15} aria-hidden="true" />
              Daftar Materi
            </Link>
          }
        />
        <LockedContentCard
          contentType="Materi"
          title={material.title}
          description="Materi ini tersedia untuk pengguna Premium. Dapatkan akses ke seluruh materi, latihan, simulasi, dan modul Palisademy."
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={<span className="pal-eyebrow">{material.category_name}</span>}
        title={material.title}
        description={material.description ?? undefined}
        crumbs={[
          { label: "Dashboard", href: ROUTES.dashboard },
          { label: baseLabel, href: baseHref },
          { label: material.category_name, href: categoryHref },
          { label: "Materi", href: listHref },
          { label: material.title },
        ]}
        actions={
          <>
            <Link href={listHref} className="btn btn-pal-outline btn-sm">
              <ArrowLeft size={15} aria-hidden="true" />
              Daftar Materi
            </Link>
            <Link href={categoryPracticePath(type, slug)} className="btn btn-pal btn-sm">
              <ListChecks size={15} aria-hidden="true" />
              Latihan Soal
            </Link>
          </>
        }
      />

      <MaterialReader
        materialId={material.id}
        title={material.title}
        description={material.description}
        content={material.content}
        tips={material.tips}
        sections={detail.sections}
        initialProgress={detail.progress_percent}
        initialStatus={detail.progress_status}
      />

      <div className="d-flex flex-column flex-sm-row gap-2 justify-content-between mt-4">
        <Link href={listHref} className="btn btn-pal-outline">
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke Daftar Materi
        </Link>
        <Link href={categoryPracticePath(type, slug)} className="btn btn-pal">
          Lanjut Latihan Soal
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}
