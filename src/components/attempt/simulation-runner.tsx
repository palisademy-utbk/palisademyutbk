import { AttemptRunner } from "@/components/attempt/attempt-runner";
import { ErrorState } from "@/components/ui/error-state";
import { LockedContentCard } from "@/components/ui/locked-content-card";
import { PageHeader } from "@/components/ui/page-header";
import { ROUTES, categoryDetailPath } from "@/lib/constants";
import { friendlyErrorMessage } from "@/lib/utils";
import {
  findInProgressAttempt,
  resumeAttempt,
  startSimulationAttempt,
} from "@/services/attempt-service";
import { getCategoryBySlug } from "@/services/category-service";
import { getSimulationBySlug } from "@/services/package-service";
import { getScoreHistory } from "@/services/stats-service";
import type { CategoryType } from "@/types/database";

/**
 * Tes simulasi (Bagian 10.9–10.11).
 *
 * Timer berbasis waktu server: refresh browser → sisa waktu tetap benar dan
 * jawaban yang sudah tersimpan dimuat ulang.
 */
export async function SimulationRunner({
  type,
  slug,
  simulationSlug,
}: {
  type: CategoryType;
  slug: string;
  simulationSlug: string;
}) {
  const baseHref = type === "TPS" ? ROUTES.tps : ROUTES.literasi;
  const baseLabel = type === "TPS" ? "Tes Potensi Skolastik" : "Tes Literasi";
  const category = await getCategoryBySlug(type, slug);
  const simulation = await getSimulationBySlug(slug, simulationSlug);

  const crumbs = [
    { label: "Dashboard", href: ROUTES.dashboard },
    { label: baseLabel, href: baseHref },
    { label: category?.name ?? slug, href: categoryDetailPath(type, slug) },
    { label: "Tes Simulasi", href: `${categoryDetailPath(type, slug)}/simulasi` },
    { label: simulation?.name ?? simulationSlug },
  ];

  if (!category || !simulation) {
    return (
      <>
        <PageHeader title="Tes Simulasi" crumbs={crumbs} />
        <ErrorState
          title="Simulasi tidak ditemukan"
          description="Tes simulasi yang kamu cari tidak tersedia atau belum dipublikasikan."
        />
      </>
    );
  }

  // Konten PREMIUM untuk user FREE → locked state, soal tidak dikirim.
  if (simulation.locked) {
    return (
      <>
        <PageHeader title={simulation.name} crumbs={crumbs} />
        <LockedContentCard
          contentType="Tes Simulasi"
          title={simulation.name}
          description="Tes simulasi ini tersedia untuk pengguna Premium. Dapatkan akses ke seluruh materi, latihan, simulasi, dan modul Palisademy."
        />
      </>
    );
  }

  let attempt;
  try {
    const inProgress = await findInProgressAttempt({
      attemptType: "SIMULATION",
      simulationId: simulation.id,
    });
    attempt = inProgress
      ? await resumeAttempt(inProgress.attemptId)
      : await startSimulationAttempt(simulation.id);
  } catch (error) {
    return (
      <>
        <PageHeader title={simulation.name} crumbs={crumbs} />
        <ErrorState
          title="Gagal memulai simulasi"
          description={friendlyErrorMessage(error, "Terjadi kesalahan saat memuat soal simulasi.")}
        />
      </>
    );
  }

  if (!attempt || attempt.questions.length === 0) {
    return (
      <>
        <PageHeader title={simulation.name} crumbs={crumbs} />
        <ErrorState
          title="Soal simulasi belum tersedia"
          description="Bank soal untuk simulasi ini sedang disiapkan. Silakan coba lagi nanti."
        />
      </>
    );
  }

  const history = await getScoreHistory(6, {
    attemptType: "SIMULATION",
    refId: simulation.id,
  });

  return (
    <AttemptRunner
      attemptId={attempt.attemptId}
      attemptType="SIMULATION"
      mode="exam"
      title={`Tes Simulasi — ${category.name}`}
      subtitle={simulation.name}
      questions={attempt.questions}
      startedAt={attempt.startedAt}
      timeLimitMinutes={attempt.timeLimitMinutes}
      serverNow={Date.now()}
      maxScore={attempt.maxScore}
      backHref={`${categoryDetailPath(type, slug)}/simulasi`}
      backLabel="Daftar Simulasi"
      retryHref={`${categoryDetailPath(type, slug)}/simulasi`}
      nextHref={ROUTES.history}
      nextLabel="Lihat Riwayat Latihan"
      history={history}
    />
  );
}
