import { PracticeRunner } from "@/components/attempt/practice-runner";

export const dynamic = "force-dynamic";

/** Latihan soal TPS (Bagian 4: /tps/[slug]/latihan). */
export default async function TpsPracticePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PracticeRunner type="TPS" slug={slug} />;
}
