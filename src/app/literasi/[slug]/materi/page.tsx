import { notFound } from "next/navigation";

import { MaterialList } from "@/components/material/material-list";
import { getCategoryBySlug } from "@/services/category-service";

export const dynamic = "force-dynamic";

/** Daftar materi Tes Literasi (Bagian 4: /literasi/[slug]/materi). */
export default async function LiterasiMaterialListPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug("LITERASI", slug);
  if (!category) notFound();

  return <MaterialList type="LITERASI" category={category} />;
}
