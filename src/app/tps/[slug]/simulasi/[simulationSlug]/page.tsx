import { SimulationRunner } from "@/components/attempt/simulation-runner";

export const dynamic = "force-dynamic";

/** Tes simulasi TPS (Bagian 10.9). */
export default async function TpsSimulationRunnerPage({
  params,
}: {
  params: Promise<{ slug: string; simulationSlug: string }>;
}) {
  const { slug, simulationSlug } = await params;
  return <SimulationRunner type="TPS" slug={slug} simulationSlug={simulationSlug} />;
}
