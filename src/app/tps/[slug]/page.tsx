import { CategoryDetail } from "@/components/category/category-detail";

export const dynamic = "force-dynamic";

/** Detail subkategori TPS (Bagian 10.5). */
export default async function TpsCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryDetail type="TPS" slug={slug} />;
}
