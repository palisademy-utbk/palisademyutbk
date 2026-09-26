import { SimulationRunner } from "@/components/attempt/simulation-runner";

export const dynamic = "force-dynamic";

/** Tes simulasi Literasi (Bagian 10.9). */
export default async function LiterasiSimulationRunnerPage({
  params,
}: {
  params: Promise<{ slug: string; simulationSlug: string }>;
}) {
  const { slug, simulationSlug } = await params;
  return <SimulationRunner type="LITERASI" slug={slug} simulationSlug={simulationSlug} />;
}
