import { ArrowRight, ListChecks, RotateCcw } from "lucide-react";
import Link from "next/link";

import { ScoreTrendChart } from "@/components/charts/score-trend-chart";
import { ExplanationCard } from "@/components/question/question-card";
import { ScoreCard } from "@/components/question/score-card";
import { ROUTES } from "@/lib/constants";
import type { FinalizeResult, QuestionReview } from "@/types/database";

/**
 * Halaman hasil (Bagian 10.11 & 10.13):
 * "Tes Selesai 🎉" → Skor → Benar/Salah/Akurasi/Waktu → Grafik Riwayat Skor
 * → Pembahasan per soal (untuk latihan & setelah tes selesai).
 */

export interface ScoreHistoryPoint {
  attemptId: string;
  label: string;
  score: number;
  maxScore: number;
  attemptType: string;
  completedAt: string | null;
}

interface ResultViewProps {
  result: FinalizeResult;
  review: QuestionReview[] | null;
  title: string;
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE";
  history?: ScoreHistoryPoint[];
  retryHref?: string;
  nextHref?: string;
  nextLabel?: string;
}

export function ResultView({
  result,
  review,
  title,
  attemptType,
  history = [],
  retryHref,
  nextHref,
  nextLabel,
}: ResultViewProps) {
  const isPractice = attemptType === "PRACTICE";

  // Grafik riwayat skor: gabungkan hasil sekarang dengan riwayat sebelumnya.
  const chartData: ScoreHistoryPoint[] = [
    ...history.slice(-5),
    {
      attemptId: result.attempt_id,
      label: isPractice ? "Latihan ini" : `Tes ${(history?.length ?? 0) + 1}`,
      score: result.score,
      maxScore: result.max_score,
      attemptType,
      completedAt: new Date().toISOString(),
    },
  ];

  return (
    <div className="row g-4 g-lg-5">
      <div className="col-12 col-lg-5">
        <ScoreCard result={result} subtitle={title} />

        <div className="d-grid gap-2 mt-3">
          {nextHref ? (
            <Link href={nextHref} className="btn btn-pal">
              {nextLabel ?? "Lanjutkan"}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ) : null}
          {retryHref ? (
            <Link href={retryHref} className="btn btn-pal-outline">
              <RotateCcw size={16} aria-hidden="true" />
              Kerjakan Lagi
            </Link>
          ) : null}
          <Link href={ROUTES.history} className="btn btn-pal-soft">
            <ListChecks size={16} aria-hidden="true" />
            Lihat Riwayat Latihan
          </Link>
        </div>
      </div>

      <div className="col-12 col-lg-7">
        <section className="pal-card mb-4" aria-labelledby="judul-riwayat-skor">
          <h2 id="judul-riwayat-skor" className="h6 fw-bold mb-1">
            Riwayat Skor
          </h2>
          <p className="small text-muted-pal mb-3">
            Perbandingan skor dengan pengerjaan sebelumnya.
          </p>
          <ScoreTrendChart data={chartData} height={190} maxScore={result.max_score} />
        </section>

        {review && review.length > 0 ? (
          <section aria-labelledby="judul-pembahasan">
            <h2 id="judul-pembahasan" className="h5 fw-bold mb-3">
              Pembahasan Soal
            </h2>
            <div className="d-grid gap-3">
              {review.map((item) => (
                <article key={item.id} className="pal-card">
                  <p className="small fw-bold text-muted-pal mb-2">
                    Soal {item.question_order}
                  </p>
                  <p className="pal-question-text mb-3" style={{ fontSize: "0.9375rem" }}>
                    {item.question_text}
                  </p>
                  <ExplanationCard
                    isCorrect={item.is_correct}
                    selectedAnswer={item.selected_answer}
                    correctAnswer={item.correct_answer}
                    explanation={item.explanation}
                    quickTip={item.quick_tip}
                  />
                </article>
              ))}
            </div>
          </section>
        ) : (
          <section className="pal-card">
            <h2 className="h6 fw-bold mb-2">Pembahasan tersedia di riwayat</h2>
            <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
              Pembahasan lengkap setiap soal dapat kamu buka kembali dari halaman Riwayat Latihan.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
