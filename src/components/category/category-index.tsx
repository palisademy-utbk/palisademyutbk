import { Suspense } from "react";
import { BookX } from "lucide-react";

import { CategoryCard } from "@/components/ui/category-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { SkeletonGrid } from "@/components/ui/loading-states";
import { ROUTES } from "@/lib/constants";
import { getCategoriesByType, getSimulationCountByCategory } from "@/services/category-service";
import type { CategoryType } from "@/types/database";

/**
 * Halaman daftar subkategori (Bagian 10.3 & 10.4).
 * Dipakai bersama oleh /tps dan /literasi agar desain konsisten.
 */
export function CategoryIndex({
  type,
  title,
  description,
}: {
  type: CategoryType;
  title: string;
  description: string;
}) {
  return (
    <>
      <PageHeader
        eyebrow={<span className="pal-eyebrow">{type === "TPS" ? "Subtes 1" : "Subtes 2"}</span>}
        title={title}
        description={description}
        crumbs={[{ label: "Dashboard", href: ROUTES.dashboard }, { label: title }]}
      />

      <Suspense fallback={<SkeletonGrid count={4} />}>
        <CategoryGrid type={type} />
      </Suspense>
    </>
  );
}

async function CategoryGrid({ type }: { type: CategoryType }) {
  let categories;
  try {
    categories = await getCategoriesByType(type);
  } catch (error) {
    return <ErrorState error={error} title="Gagal memuat subkategori" />;
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        icon={BookX}
        title="Subkategori belum tersedia"
        description="Konten untuk bagian ini sedang disiapkan. Coba jalankan seed data Supabase atau kembali lagi nanti."
        actionLabel="Kembali ke Dashboard"
        actionHref={ROUTES.dashboard}
      />
    );
  }

  // Jumlah simulasi diambil per kategori (query ringan, hanya count).
  const simulationCounts = await Promise.all(
    categories.map((category) => getSimulationCountByCategory(category.id)),
  );

  return (
    <div className="row g-3 g-lg-4">
      {categories.map((category, index) => (
        <div key={category.id} className="col-12 col-sm-6 col-xl-3">
          <CategoryCard
            category={category}
            materialCount={category.material_count ?? 0}
            questionCount={category.question_count ?? 0}
            simulationCount={simulationCounts[index]}
            index={index}
          />
        </div>
      ))}
    </div>
  );
}
