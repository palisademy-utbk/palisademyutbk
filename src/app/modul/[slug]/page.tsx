import { PackageRunner } from "@/components/attempt/package-runner";
import { AuthShell } from "@/components/layout/auth-shell";
import { getShellData } from "@/lib/shell-data";

export const dynamic = "force-dynamic";

/**
 * Halaman pengerjaan paket (Bagian 4: /modul/[slug]).
 * Langsung menampilkan soal — tanpa materi/latihan/simulasi di antaranya.
 */
export default async function PackageAttemptPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, shell] = await Promise.all([params, getShellData("/modul")]);

  return (
    <AuthShell
      fullName={shell.profile.full_name ?? shell.user.full_name}
      email={shell.user.email}
      avatarUrl={shell.profile.avatar_url ?? shell.user.avatar_url}
      isPremium={shell.subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/modul"
    >
      <PackageRunner slug={slug} />
    </AuthShell>
  );
}
