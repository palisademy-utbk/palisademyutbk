import { notFound } from "next/navigation";

import { MaterialList } from "@/components/material/material-list";
import { getCategoryBySlug } from "@/services/category-service";

export const dynamic = "force-dynamic";

/** Daftar materi TPS (Bagian 4: /tps/[slug]/materi). */
export default async function TpsMaterialListPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug("TPS", slug);
  if (!category) notFound();

  return <MaterialList type="TPS" category={category} />;
}
