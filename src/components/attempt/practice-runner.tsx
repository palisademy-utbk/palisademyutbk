import { AttemptRunner } from "@/components/attempt/attempt-runner";
import { ErrorState } from "@/components/ui/error-state";
import { LockedContentCard } from "@/components/ui/locked-content-card";
import { PageHeader } from "@/components/ui/page-header";
import {
  FREE_PRACTICE_QUESTION_LIMIT,
  PREMIUM_PRACTICE_QUESTION_LIMIT,
  ROUTES,
  categoryDetailPath,
} from "@/lib/constants";
import { friendlyErrorMessage } from "@/lib/utils";
import {
  findInProgressAttempt,
  resumeAttempt,
  startPracticeAttempt,
} from "@/services/attempt-service";
import { getCategoryBySlug } from "@/services/category-service";
import { getScoreHistory } from "@/services/stats-service";
import { isPremiumUser } from "@/services/subscription-service";
import type { CategoryType } from "@/types/database";

/**
 * Latihan soal (Bagian 10.7 & 10.8).
 *
 * - Soal diambil dari server lewat RPC (tanpa kunci jawaban).
 * - Soal DIACAK, jumlah dibatasi plan: FREE 10 soal, PREMIUM 25 soal.
 * - Pembahasan + Cara Cepat tampil setelah user memeriksa jawaban.
 * - Bila user melakukan refresh, attempt yang masih berjalan dilanjutkan.
 */
export async function PracticeRunner({
  type,
  slug,
}: {
  type: CategoryType;
  slug: string;
}) {
  const baseHref = type === "TPS" ? ROUTES.tps : ROUTES.literasi;
  const baseLabel = type === "TPS" ? "Tes Potensi Skolastik" : "Tes Literasi";
  const crumbs = [
    { label: "Dashboard", href: ROUTES.dashboard },
    { label: baseLabel, href: baseHref },
    { label: slug, href: `${baseHref}/${slug}` },
    { label: "Latihan Soal" },
  ];

  const category = await getCategoryBySlug(type, slug);
  if (!category) {
    return (
      <ErrorState
        title="Subkategori tidak ditemukan"
        description="Latihan untuk subkategori ini tidak tersedia."
      />
    );
  }

  const premium = await isPremiumUser();
  const limit = premium ? PREMIUM_PRACTICE_QUESTION_LIMIT : FREE_PRACTICE_QUESTION_LIMIT;

  let attempt;
  try {
    // Lanjutkan attempt yang masih berjalan bila ada (anti kehilangan progres).
    const inProgress = await findInProgressAttempt({
      attemptType: "PRACTICE",
      categoryId: category.id,
    });

    attempt = inProgress
      ? await resumeAttempt(inProgress.attemptId)
      : await startPracticeAttempt(category.id, limit);
  } catch (error) {
    const message = friendlyErrorMessage(error);

    if (message.includes("Premium") || message.includes("PALIS_LOCKED")) {
      return (
        <>
          <PageHeader title={`Latihan Soal — ${category.name}`} crumbs={crumbs} />
          <LockedContentCard contentType="Latihan Soal" title={`Latihan ${category.name}`} />
        </>
      );
    }

    return (
      <>
        <PageHeader title={`Latihan Soal — ${category.name}`} crumbs={crumbs} />
        <ErrorState
          title="Gagal memuat soal"
          description={
            message.includes("belum ada soal")
              ? "Belum ada soal yang tersedia untuk kategori ini. Silakan coba kategori lain atau kembali lagi nanti."
              : "Terjadi kesalahan saat memuat soal. Silakan coba lagi."
          }
        />
      </>
    );
  }

  if (!attempt || attempt.questions.length === 0) {
    return (
      <>
        <PageHeader title={`Latihan Soal — ${category.name}`} crumbs={crumbs} />
        {premium ? (
          <ErrorState
            title="Belum ada soal tersedia"
            description="Bank soal untuk kategori ini sedang disiapkan. Coba kategori lain terlebih dahulu."
          />
        ) : (
          <ErrorState
            title="Belum ada soal yang bisa diakses"
            description="Soal gratis untuk kategori ini sedang disiapkan. Kamu tetap bisa mempelajari materinya lebih dulu."
          />
        )}
      </>
    );
  }

  const history = await getScoreHistory(6, {
    attemptType: "PRACTICE",
    refId: category.id,
  });

  return (
    <>
      <AttemptRunner
        attemptId={attempt.attemptId}
        attemptType="PRACTICE"
        mode="practice"
        title={`Latihan Soal — ${category.name}`}
        subtitle={category.name}
        questions={attempt.questions}
        startedAt={attempt.startedAt}
        timeLimitMinutes={attempt.timeLimitMinutes}
        serverNow={Date.now()}
        maxScore={attempt.maxScore}
        backHref={categoryDetailPath(type, category.slug)}
        backLabel={`Kembali ke ${category.name}`}
        retryHref={`${categoryDetailPath(type, category.slug)}/latihan`}
        nextHref={`${categoryDetailPath(type, category.slug)}/simulasi`}
        nextLabel="Lanjut ke Tes Simulasi"
        history={history}
      />
      {!premium ? (
        <p className="small text-muted-pal text-center mt-4 mb-0">
          Akun Free mendapat {FREE_PRACTICE_QUESTION_LIMIT} soal acak per sesi. Upgrade ke Premium
          untuk {PREMIUM_PRACTICE_QUESTION_LIMIT} soal per sesi dan akses seluruh bank soal.
        </p>
      ) : null}
    </>
  );
}
