import { PracticeRunner } from "@/components/attempt/practice-runner";

export const dynamic = "force-dynamic";

/** Latihan soal Tes Literasi (Bagian 4: /literasi/[slug]/latihan). */
export default async function LiterasiPracticePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PracticeRunner type="LITERASI" slug={slug} />;
}
