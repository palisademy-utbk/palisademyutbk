import { MaterialDetailPage } from "@/components/material/material-detail-page";

export const dynamic = "force-dynamic";

/** Detail materi Tes Literasi (Bagian 4: /literasi/[slug]/materi/[slug]). */
export default async function LiterasiMaterialDetailPage({
  params,
}: {
  params: Promise<{ slug: string; materialSlug: string }>;
}) {
  const { slug, materialSlug } = await params;
  return <MaterialDetailPage type="LITERASI" slug={slug} materialSlug={materialSlug} />;
}
