import { SimulationIndex } from "@/components/attempt/simulation-index";

export const dynamic = "force-dynamic";

/** Daftar tes simulasi Literasi (Bagian 4: /literasi/[slug]/simulasi). */
export default async function LiterasiSimulationListPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SimulationIndex type="LITERASI" slug={slug} />;
}
