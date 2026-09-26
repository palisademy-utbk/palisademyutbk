import { PackageList } from "@/components/attempt/package-list";
import { AuthShell } from "@/components/layout/auth-shell";
import { getShellData } from "@/lib/shell-data";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Modul Paket Latihan",
  description:
    "Paket latihan soal SNBT lengkap dengan sistem penilaian hingga 1000. Paket 1 gratis, paket berikutnya untuk pengguna Premium.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Modul Paket Latihan (Bagian 10.12). */
export default async function ModulPage() {
  const shell = await getShellData("/modul");

  return (
    <AuthShell
      fullName={shell.profile.full_name ?? shell.user.full_name}
      email={shell.user.email}
      avatarUrl={shell.profile.avatar_url ?? shell.user.avatar_url}
      isPremium={shell.subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/modul"
    >
      <PackageList />
    </AuthShell>
  );
}
