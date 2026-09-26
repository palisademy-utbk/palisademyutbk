import { MaterialDetailPage } from "@/components/material/material-detail-page";

export const dynamic = "force-dynamic";

/** Detail materi TPS (Bagian 4: /tps/[slug]/materi/[slug]). */
export default async function TpsMaterialDetailPage({
  params,
}: {
  params: Promise<{ slug: string; materialSlug: string }>;
}) {
  const { slug, materialSlug } = await params;
  return <MaterialDetailPage type="TPS" slug={slug} materialSlug={materialSlug} />;
}
