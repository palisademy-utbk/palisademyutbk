import { CategoryDetail } from "@/components/category/category-detail";

export const dynamic = "force-dynamic";

/** Detail subkategori Tes Literasi (Bagian 10.5). */
export default async function LiterasiCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryDetail type="LITERASI" slug={slug} />;
}
