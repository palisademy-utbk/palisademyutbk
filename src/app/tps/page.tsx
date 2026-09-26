import { AuthShell } from "@/components/layout/auth-shell";
import { CategoryIndex } from "@/components/category/category-index";
import { getShellData } from "@/lib/shell-data";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tes Potensi Skolastik",
  description:
    "Latihan Tes Potensi Skolastik SNBT: Penalaran Umum, Pengetahuan dan Pemahaman Umum, Pemahaman Bacaan dan Menulis, serta Pengetahuan Kuantitatif.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Halaman TPS (Bagian 10.3). */
export default async function TpsPage() {
  const shell = await getShellData("/tps");

  return (
    <AuthShell
      fullName={shell.profile.full_name ?? shell.user.full_name}
      email={shell.user.email}
      avatarUrl={shell.profile.avatar_url ?? shell.user.avatar_url}
      isPremium={shell.subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/tps"
    >
      <CategoryIndex
        type="TPS"
        title="Tes Potensi Skolastik"
        description="Menguji kemampuan bernalar secara induktif, deduktif, dan kuantitatif."
      />
    </AuthShell>
  );
}
