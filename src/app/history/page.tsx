import { History } from "lucide-react";
import Link from "next/link";

import { HistoryList } from "@/components/history/history-list";
import { AuthShell } from "@/components/layout/auth-shell";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { ROUTES } from "@/lib/constants";
import { getShellData } from "@/lib/shell-data";
import { cx } from "@/lib/utils";
import { getAttemptHistory, type HistoryFilter, type HistoryItem } from "@/services/stats-service";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Riwayat Latihan",
  description: "Lihat kembali latihan, simulasi, dan paket yang sudah kamu kerjakan lengkap dengan skor dan pembahasan.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const FILTERS: { id: HistoryFilter; label: string }[] = [
  { id: "ALL", label: "Semua" },
  { id: "TPS", label: "TPS" },
  { id: "LITERASI", label: "Literasi" },
  { id: "PACKAGE", label: "Modul Paket" },
];

function normalizeFilter(value?: string): HistoryFilter {
  const candidate = (value ?? "ALL").toUpperCase();
  return FILTERS.some((filter) => filter.id === candidate)
    ? (candidate as HistoryFilter)
    : "ALL";
}

/** Riwayat Latihan (Bagian 10.15) dengan filter Semua | TPS | Literasi | Modul Paket. */
export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const shell = await getShellData("/history");
  const { filter: rawFilter } = await searchParams;
  const filter = normalizeFilter(rawFilter);

  let items: HistoryItem[] = [];
  let loadError: unknown = null;
  try {
    items = await getAttemptHistory(filter, 50);
  } catch (error) {
    items = [];
    loadError = error;
  }

  const counts = items.length;

  return (
    <AuthShell
      fullName={shell.profile.full_name ?? shell.user.full_name}
      email={shell.user.email}
      avatarUrl={shell.profile.avatar_url ?? shell.user.avatar_url}
      isPremium={shell.subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/history"
    >
      <PageHeader
        eyebrow={
          <span className="pal-eyebrow">
            <History size={13} aria-hidden="true" />
            Rekaman Belajar
          </span>
        }
        title="Riwayat Latihan"
        description="Semua sesi latihan, tes simulasi, dan paket yang pernah kamu kerjakan beserta skor dan akurasinya."
        crumbs={[{ label: "Dashboard", href: ROUTES.dashboard }, { label: "Riwayat Latihan" }]}
        actions={
          <Link href={ROUTES.tps} className="btn btn-pal btn-sm">
            Mulai Latihan Baru
          </Link>
        }
      />

      <div className="d-flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Filter riwayat">
        {FILTERS.map((item) => (
          <Link
            key={item.id}
            href={item.id === "ALL" ? ROUTES.history : `${ROUTES.history}?filter=${item.id}`}
            role="tab"
            aria-selected={filter === item.id}
            className={cx(
              "btn btn-sm",
              filter === item.id ? "btn-pal" : "btn-pal-outline",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {loadError ? (
        <ErrorState
          error={loadError}
          title="Gagal memuat riwayat"
          description="Terjadi kesalahan saat memuat riwayat latihan. Silakan coba lagi."
        />
      ) : (
        <>
          {counts > 0 ? (
            <p className="small text-muted-pal mb-3">
              Menampilkan {counts} sesi pada filter <strong className="text-body-pal">{FILTERS.find((f) => f.id === filter)?.label}</strong>.
            </p>
          ) : null}
          <HistoryList items={items} />
        </>
      )}
    </AuthShell>
  );
}
