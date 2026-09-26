import { AuthShell } from "@/components/layout/auth-shell";
import { CategoryIndex } from "@/components/category/category-index";
import { getShellData } from "@/lib/shell-data";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tes Literasi",
  description:
    "Latihan Tes Literasi SNBT: Literasi Bahasa Indonesia, Literasi Bahasa Inggris, dan Penalaran Matematika.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Halaman Tes Literasi (Bagian 10.4). */
export default async function LiterasiPage() {
  const shell = await getShellData("/literasi");

  return (
    <AuthShell
      fullName={shell.profile.full_name ?? shell.user.full_name}
      email={shell.user.email}
      avatarUrl={shell.profile.avatar_url ?? shell.user.avatar_url}
      isPremium={shell.subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/literasi"
    >
      <CategoryIndex
        type="LITERASI"
        title="Tes Literasi"
        description="Menguji kemampuan memahami teks, menarik kesimpulan, dan memecahkan masalah."
      />
    </AuthShell>
  );
}
