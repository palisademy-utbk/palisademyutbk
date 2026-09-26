import type { PropsWithChildren } from "react";

import { AuthShell } from "@/components/layout/auth-shell";
import { getShellData } from "@/lib/shell-data";

export const dynamic = "force-dynamic";

/** Kerangka halaman subkategori Tes Literasi (Bagian 4: /literasi/[slug]/...). */
export default async function LiterasiSlugLayout({ children }: PropsWithChildren) {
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
      {children}
    </AuthShell>
  );
}
