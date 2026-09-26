import { SimulationIndex } from "@/components/attempt/simulation-index";

export const dynamic = "force-dynamic";

/** Daftar tes simulasi TPS (Bagian 4: /tps/[slug]/simulasi). */
export default async function TpsSimulationListPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SimulationIndex type="TPS" slug={slug} />;
}
