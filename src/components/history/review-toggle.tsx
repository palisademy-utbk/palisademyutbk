"use client";

import { ChevronDown, Loader2 } from "lucide-react";
import { useState } from "react";

import { ExplanationCard } from "@/components/question/question-card";
import { ErrorState } from "@/components/ui/error-state";
import { getAttemptReviewAction } from "@/app/history/actions";
import type { QuestionReview } from "@/types/database";

/**
 * Membuka pembahasan sebuah attempt dari halaman Riwayat Latihan.
 * Data diambil saat dibutuhkan (lazy) agar halaman riwayat tetap ringan.
 * Untuk simulasi/paket, server hanya mengirim pembahasan bila attempt selesai.
 */
export function ReviewToggle({ attemptId }: { attemptId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<QuestionReview[] | null>(null);

  async function handleToggle() {
    const next = !open;
    setOpen(next);
    if (!next || items) return;

    setLoading(true);
    setError(null);
    try {
      const result = await getAttemptReviewAction(attemptId);
      if (!result.ok || !result.questions) {
        setError(result.message ?? "Pembahasan untuk sesi ini tidak tersedia.");
      } else {
        setItems(result.questions);
      }
    } catch {
      setError("Gagal memuat pembahasan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        className="btn btn-pal-outline btn-sm w-100"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls={`review-${attemptId}`}
      >
        {loading ? (
          <Loader2 size={15} className="btn-spinner pal-spin" aria-hidden="true" />
        ) : (
          <ChevronDown
            size={15}
            aria-hidden="true"
            style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 200ms" }}
          />
        )}
        {open ? "Sembunyikan Pembahasan" : "Lihat Pembahasan"}
      </button>

      {open ? (
        <div id={`review-${attemptId}`} className="mt-3 pal-animate-fade">
          {error ? (
            <ErrorState title="Pembahasan tidak tersedia" description={error} compact />
          ) : loading ? (
            <p className="small text-muted-pal text-center py-3 mb-0">Memuat pembahasan...</p>
          ) : items && items.length > 0 ? (
            <div className="d-grid gap-3">
              {items.map((item) => (
                <article key={item.id} className="pal-card" style={{ background: "var(--pal-bg-soft)" }}>
                  <p className="small fw-bold text-muted-pal mb-2">Soal {item.question_order}</p>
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
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
