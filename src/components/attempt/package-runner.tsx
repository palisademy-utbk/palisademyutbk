import { AttemptRunner } from "@/components/attempt/attempt-runner";
import { ErrorState } from "@/components/ui/error-state";
import { LockedContentCard } from "@/components/ui/locked-content-card";
import { PageHeader } from "@/components/ui/page-header";
import { ROUTES } from "@/lib/constants";
import { friendlyErrorMessage, formatMinutes } from "@/lib/utils";
import {
  findInProgressAttempt,
  resumeAttempt,
  startPackageAttempt,
} from "@/services/attempt-service";
import { getPackageBySlug } from "@/services/package-service";
import { getScoreHistory } from "@/services/stats-service";

/**
 * Halaman pengerjaan paket (Bagian 10.12 & 10.13).
 *
 * Flow: Dashboard → Modul → Paket → Mulai → Soal → Submit → Hasil.
 * Soal sesuai paketnya (package_questions) dengan urutan TETAP.
 * Skor maksimum 1000 dihitung server-side.
 */
export async function PackageRunner({ slug }: { slug: string }) {
  const pkg = await getPackageBySlug(slug);

  const crumbs = [
    { label: "Dashboard", href: ROUTES.dashboard },
    { label: "Modul Latihan", href: ROUTES.modul },
    { label: pkg?.name ?? slug },
  ];

  if (!pkg) {
    return (
      <>
        <PageHeader title="Modul Paket Latihan" crumbs={crumbs} />
        <ErrorState
          title="Paket tidak ditemukan"
          description="Paket latihan yang kamu cari tidak tersedia atau belum dipublikasikan."
        />
      </>
    );
  }

  if (pkg.locked) {
    return (
      <>
        <PageHeader
          eyebrow={<span className="pal-eyebrow">{pkg.name}</span>}
          title={pkg.name}
          description={pkg.description ?? undefined}
          crumbs={crumbs}
        />
        <LockedContentCard
          contentType="Modul Paket"
          title={`${pkg.name} [PREMIUM]`}
          description="Paket latihan ini tersedia untuk pengguna Premium. Dapatkan akses ke seluruh materi, latihan, simulasi, dan modul Palisademy."
        />
      </>
    );
  }

  let attempt;
  try {
    const inProgress = await findInProgressAttempt({
      attemptType: "PACKAGE",
      packageId: pkg.id,
    });
    attempt = inProgress
      ? await resumeAttempt(inProgress.attemptId)
      : await startPackageAttempt(pkg.id);
  } catch (error) {
    return (
      <>
        <PageHeader title={pkg.name} crumbs={crumbs} />
        <ErrorState
          title="Gagal memulai paket"
          description={friendlyErrorMessage(error, "Terjadi kesalahan saat memuat soal paket.")}
        />
      </>
    );
  }

  if (!attempt || attempt.questions.length === 0) {
    return (
      <>
        <PageHeader title={pkg.name} crumbs={crumbs} />
        <ErrorState
          title="Soal paket belum tersedia"
          description="Komposisi soal untuk paket ini sedang disiapkan. Silakan coba lagi nanti."
        />
      </>
    );
  }

  const history = await getScoreHistory(6, { attemptType: "PACKAGE", refId: pkg.id });

  return (
    <>
      <div className="pal-card mb-4 d-flex flex-column flex-md-row align-items-md-center gap-3" style={{ background: "var(--pal-bg-soft)" }}>
        <div className="flex-grow-1">
          <p className="fw-bold mb-1">{pkg.name}</p>
          <p className="small text-muted-pal mb-0">
            {attempt.questions.length} soal · batas waktu {formatMinutes(attempt.timeLimitMinutes)} ·
            skor maksimum {pkg.max_score}
          </p>
        </div>
        <span className="pal-badge pal-badge--premium flex-shrink-0">
          Dinilai otomatis oleh server
        </span>
      </div>

      <AttemptRunner
        attemptId={attempt.attemptId}
        attemptType="PACKAGE"
        mode="exam"
        title={pkg.name}
        subtitle={`Skor maksimum ${pkg.max_score}`}
        questions={attempt.questions}
        startedAt={attempt.startedAt}
        timeLimitMinutes={attempt.timeLimitMinutes}
        serverNow={Date.now()}
        maxScore={pkg.max_score}
        backHref={ROUTES.modul}
        backLabel="Daftar Paket"
        retryHref={`${ROUTES.modul}/${pkg.slug}`}
        nextHref={ROUTES.history}
        nextLabel="Lihat Riwayat Latihan"
        history={history}
      />
    </>
  );
}
