"use client";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Flag,
  Loader2,
  Save,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  finalizeAttemptAction,
  revealPracticeAnswerAction,
  type PracticeReveal,
} from "@/app/(attempt)/actions";
import { ResultView, type ScoreHistoryPoint } from "@/components/attempt/result-view";
import { QuestionNavigator } from "@/components/question/question-navigator";
import { ExplanationCard, QuestionCard } from "@/components/question/question-card";
import { Timer } from "@/components/question/timer";
import { ErrorState } from "@/components/ui/error-state";
import { ATTEMPT_TYPE_LABEL, TIMER_WARNING_SECONDS } from "@/lib/constants";
import { useAttemptSession } from "@/hooks/use-attempt-session";
import { useCountdown } from "@/hooks/use-countdown";
import { cx, friendlyErrorMessage } from "@/lib/utils";
import type { AnswerLetter, FinalizeResult, QuestionReview, SafeQuestion } from "@/types/database";

/**
 * AttemptRunner — komponen inti pengerjaan soal (Bagian 10.7–10.13).
 *
 * Dipakai bersama oleh Latihan Soal, Tes Simulasi, dan Modul Paket.
 * Perbedaan perilaku diatur lewat `mode`:
 *  - practice : pembahasan tampil setelah tiap soal dijawab, tanpa tekanan waktu
 *  - exam     : simulasi/paket — pembahasan disembunyikan selama tes,
 *               timer berjalan, auto submit saat waktu habis
 *
 * Kunci jawaban TIDAK pernah ada di komponen ini. Skor dihitung server-side
 * lewat `finalizeAttemptAction` (Bagian 0 poin 3).
 */

export type AttemptMode = "practice" | "exam";

export interface AttemptRunnerProps {
  attemptId: string;
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE";
  mode: AttemptMode;
  title: string;
  subtitle?: string;
  questions: SafeQuestion[];
  startedAt: string;
  timeLimitMinutes: number;
  serverNow: number;
  maxScore: number;
  backHref: string;
  backLabel?: string;
  retryHref?: string;
  nextHref?: string;
  nextLabel?: string;
  history?: ScoreHistoryPoint[];
}

export function AttemptRunner({
  attemptId,
  attemptType,
  mode,
  title,
  subtitle,
  questions,
  startedAt,
  timeLimitMinutes,
  serverNow,
  maxScore,
  backHref,
  backLabel,
  retryHref,
  nextHref,
  nextLabel,
  history = [],
}: AttemptRunnerProps) {
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<FinalizeResult | null>(null);
  const [review, setReview] = useState<QuestionReview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<string, PracticeReveal>>({});
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [autoSubmitted, setAutoSubmitted] = useState(false);

  const total = questions.length;
  const isExam = mode === "exam";
  const finished = result !== null;

  const session = useAttemptSession({
    attemptId,
    questions,
    autosave: true,
    enabled: !finished,
  });

  const submitRef = useRef<(auto: boolean) => Promise<void>>(async () => {});

  const { remainingSeconds, isExpired } = useCountdown({
    startedAt,
    totalSeconds: timeLimitMinutes * 60,
    serverNow,
    onExpire: () => {
      void submitRef.current(true);
    },
    enabled: isExam && !finished,
  });

  const handleSubmit = useCallback(
    async (auto = false) => {
      if (submitting || finished) return;
      setSubmitting(true);
      setError(null);
      setConfirmSubmit(false);

      try {
        // Pastikan jawaban yang belum tersimpan dikirim lebih dulu.
        await session.flush();

        const payload = questions.map((question) => ({
          question_id: question.id,
          selected_answer: session.answers[question.id] ?? null,
        }));

        const response = await finalizeAttemptAction(attemptId, attemptType, payload, !isExam);
        if (!response.ok || !response.data) {
          throw new Error(response.message ?? "Gagal menyimpan hasil.");
        }

        setResult(response.data.result);
        setReview(response.data.review);
        if (auto) setAutoSubmitted(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (submitError) {
        setError(friendlyErrorMessage(submitError, "Gagal menyimpan hasil pengerjaan."));
      } finally {
        setSubmitting(false);
      }
    },
    [attemptId, attemptType, finished, isExam, questions, session, submitting],
  );

  submitRef.current = handleSubmit;

  // Peringatan sebelum meninggalkan tes yang belum dikumpulkan
  useEffect(() => {
    if (!isExam || finished) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [finished, isExam]);

  // Navigasi keyboard: panah kiri/kanan untuk pindah soal
  useEffect(() => {
    if (finished) return;
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (event.key === "ArrowRight") setIndex((value) => Math.min(total - 1, value + 1));
      if (event.key === "ArrowLeft") setIndex((value) => Math.max(0, value - 1));
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [finished, total]);

  // -----------------------------------------------------------------------
  // Tampilan hasil
  // -----------------------------------------------------------------------
  if (finished && result) {
    return (
      <div>
        {autoSubmitted ? (
          <div
            className="alert d-flex align-items-start gap-2 mb-4"
            role="status"
            style={{ background: "#fff6e6", border: "1px solid #ffe3ad", color: "#a35b00", borderRadius: 12 }}
          >
            <AlertTriangle size={17} className="mt-1 flex-shrink-0" aria-hidden="true" />
            <span className="small fw-medium">
              Waktu pengerjaan telah habis, jawabanmu dikirim otomatis.
            </span>
          </div>
        ) : null}

        <ResultView
          result={result}
          review={review}
          title={title}
          attemptType={attemptType}
          history={history}
          retryHref={retryHref}
          nextHref={nextHref}
          nextLabel={nextLabel}
        />
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Tampilan pengerjaan
  // -----------------------------------------------------------------------
  const question = questions[index];
  const selected = question ? (session.answers[question.id] ?? null) : null;
  const groupName = `soal-${attemptId}-${question?.id ?? index}`;

  const revealedAnswer = question ? revealed[question.id] ?? null : null;

  function handleSelect(letter: AnswerLetter) {
    if (!question) return;
    session.selectAnswer(question.id, letter);
  }

  async function handleCheckAnswer() {
    if (!question) return;
    setSubmitting(true);
    setError(null);
    try {
      // Jawaban disimpan dulu agar penilaian di server memakai pilihan terbaru.
      await session.flush([question.id]);

      const response = await revealPracticeAnswerAction(question.id);
      if (!response.ok || !response.data) {
        throw new Error(response.message ?? "Gagal memuat pembahasan.");
      }
      setRevealed((previous) => ({ ...previous, [question.id]: response.data as PracticeReveal }));
    } catch (checkError) {
      setError(friendlyErrorMessage(checkError, "Gagal memeriksa jawaban."));
    } finally {
      setSubmitting(false);
    }
  }

  function goNext() {
    if (index < total - 1) {
      setIndex(index + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (isExam) {
      setConfirmSubmit(true);
    }
  }

  function goPrevious() {
    if (index > 0) {
      setIndex(index - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (!question) {
    return (
      <ErrorState
        title="Soal tidak tersedia"
        description="Terjadi kesalahan saat memuat soal. Silakan coba lagi."
        onRetry={() => window.location.reload()}
      />
    );
  }

  const answeredCount = session.answeredCount;
  const timeCritical = isExam && remainingSeconds <= TIMER_WARNING_SECONDS;

  return (
    <div>
      {/* Header sesi */}
      <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3 mb-4">
        <div>
          <Link href={backHref} className="small fw-semibold text-muted-pal d-inline-flex align-items-center gap-1 mb-2">
            <ChevronLeft size={14} aria-hidden="true" />
            {backLabel ?? "Kembali"}
          </Link>
          <h1 className="h4 fw-bold mb-1">{title}</h1>
          <p className="small text-muted-pal mb-0">
            {ATTEMPT_TYPE_LABEL[attemptType]}
            {subtitle ? ` — ${subtitle}` : ""} · Soal {index + 1} / {total}
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          {isExam ? (
            <Timer
              remainingSeconds={remainingSeconds}
              totalSeconds={timeLimitMinutes * 60}
            />
          ) : null}

          <span className="pal-saved-toast" role="status" aria-live="polite">
            {session.savedState === "saving" ? (
              <>
                <Loader2 size={13} className="pal-spin" aria-hidden="true" />
                Menyimpan...
              </>
            ) : session.savedState === "error" ? (
              <>
                <AlertTriangle size={13} aria-hidden="true" />
                Gagal menyimpan
              </>
            ) : session.savedState === "saved" ? (
              <>
                <Check size={13} aria-hidden="true" />
                Jawaban tersimpan
              </>
            ) : (
              <>
                <Save size={13} aria-hidden="true" />
                Tersimpan otomatis
              </>
            )}
          </span>
        </div>
      </div>

      {timeCritical ? (
        <div
          className="alert d-flex align-items-center gap-2 py-2 px-3 mb-3"
          role="alert"
          style={{ background: "#fff0f2", border: "1px solid #ffd6dd", color: "#d33b57", borderRadius: 12 }}
        >
          <AlertTriangle size={16} aria-hidden="true" />
          <span className="small fw-semibold">
            Sisa waktu kurang dari satu menit. Segera kumpulkan jawabanmu.
          </span>
        </div>
      ) : null}

      {error ? (
        <div
          className="alert alert-danger py-2 px-3 mb-3 d-flex align-items-start gap-2"
          role="alert"
          style={{ borderRadius: 12, fontSize: "0.875rem" }}
        >
          <AlertTriangle size={16} className="mt-1 flex-shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="row g-4">
        {/* Soal */}
        <div className="col-12 col-lg-8">
          <section className="pal-card" aria-labelledby="judul-soal">
            <h2 id="judul-soal" className="visually-hidden">
              Soal nomor {index + 1}
            </h2>

            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <span className="pal-badge pal-badge--soft">
                Soal {index + 1} dari {total}
              </span>
              {isExam ? (
                <span className="small text-muted-pal pal-tabular">
                  {answeredCount} terjawab · {total - answeredCount} belum
                </span>
              ) : null}
            </div>

            <QuestionCard
              question={question}
              groupName={groupName}
              selected={selected}
              onSelect={handleSelect}
              revealed={Boolean(revealedAnswer)}
              correctAnswer={revealedAnswer?.correct_answer ?? null}
              disabled={submitting}
            />

            {revealedAnswer ? (
              <ExplanationCard
                isCorrect={revealedAnswer.is_correct}
                selectedAnswer={selected}
                correctAnswer={revealedAnswer.correct_answer}
                explanation={revealedAnswer.explanation}
                quickTip={revealedAnswer.quick_tip}
              />
            ) : null}

            {/* Navigasi soal */}
            <div className="d-flex flex-wrap align-items-center gap-2 mt-4">
              <button
                type="button"
                className="btn btn-pal-outline"
                onClick={goPrevious}
                disabled={index === 0 || submitting}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Sebelumnya
              </button>

              {mode === "practice" && !revealedAnswer ? (
                <button
                  type="button"
                  className="btn btn-pal-soft"
                  onClick={handleCheckAnswer}
                  disabled={!selected || submitting}
                >
                  {submitting ? (
                    <Loader2 size={16} className="btn-spinner pal-spin" aria-hidden="true" />
                  ) : (
                    <Check size={16} aria-hidden="true" />
                  )}
                  Periksa Jawaban
                </button>
              ) : null}

              <button
                type="button"
                className="btn btn-pal ms-auto"
                onClick={goNext}
                disabled={submitting || (mode === "practice" && !revealedAnswer && !selected)}
              >
                {index === total - 1 ? "Soal Terakhir" : "Berikutnya"}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>

            {isExpired && isExam ? (
              <p className="small fw-semibold mt-3 mb-0" style={{ color: "#d33b57" }}>
                Waktu habis — jawaban sedang dikirim otomatis.
              </p>
            ) : null}
          </section>

          {/* Aksi submit (mobile sticky) */}
          {isExam ? (
            <div className="pal-sticky-mobile-cta d-lg-none mt-3">
              <button
                type="button"
                className="btn btn-pal w-100"
                onClick={() => setConfirmSubmit(true)}
                disabled={submitting}
              >
                <Flag size={16} aria-hidden="true" />
                {submitting ? "Mengirim jawaban..." : "Kumpulkan Jawaban"}
              </button>
            </div>
          ) : (
            <div className="mt-3">
              <button
                type="button"
                className="btn btn-pal w-100"
                onClick={() => handleSubmit(false)}
                disabled={submitting || answeredCount === 0}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="btn-spinner pal-spin" aria-hidden="true" />
                    Menyimpan hasil...
                  </>
                ) : (
                  <>
                    <Flag size={16} aria-hidden="true" />
                    Selesaikan Latihan
                  </>
                )}
              </button>
              <p className="small text-muted-pal text-center mt-2 mb-0">
                Skor dihitung di server Palisademy setelah jawaban terkumpul.
              </p>
            </div>
          )}
        </div>

        {/* Panel samping: navigator */}
        <aside className="col-12 col-lg-4">
          <div className="pal-card d-none d-lg-block" style={{ position: "sticky", top: 92 }}>
            <h2 className="h6 fw-bold mb-3">Navigasi Soal</h2>
            <QuestionNavigator
              total={total}
              currentIndex={index}
              answered={session.answeredIndexes}
              onSelect={(next) => {
                setIndex(next);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />

            {isExam ? (
              <>
                <hr className="pal-divider" />
                <button
                  type="button"
                  className="btn btn-pal w-100"
                  onClick={() => setConfirmSubmit(true)}
                  disabled={submitting}
                >
                  <Flag size={16} aria-hidden="true" />
                  Kumpulkan Jawaban
                </button>
                <p className="small text-muted-pal text-center mt-2 mb-0">
                  Tes berakhir otomatis saat waktu habis.
                </p>
              </>
            ) : (
              <>
                <hr className="pal-divider" />
                <div className="small text-muted-pal">
                  Mode latihan: pembahasan muncul setelah kamu memeriksa jawaban.
                </div>
              </>
            )}
          </div>

          {/* Navigator mobile (collapsible) */}
          <div className="d-lg-none">
            <button
              type="button"
              className="btn btn-pal-outline w-100"
              onClick={() => setNavigatorOpen((value) => !value)}
              aria-expanded={navigatorOpen}
              aria-controls="navigator-mobile"
            >
              Nomor Soal ({answeredCount}/{total})
            </button>
            {navigatorOpen ? (
              <div id="navigator-mobile" className="pal-card mt-2 pal-animate-fade">
                <QuestionNavigator
                  total={total}
                  currentIndex={index}
                  answered={session.answeredIndexes}
                  onSelect={(next) => {
                    setIndex(next);
                    setNavigatorOpen(false);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  compact
                />
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      {/* Konfirmasi submit */}
      {confirmSubmit ? (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(23,21,42,.45)", zIndex: 1080 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-konfirmasi"
        >
          <div className="pal-card pal-animate-pop" style={{ maxWidth: 460, width: "100%" }}>
            <h2 id="judul-konfirmasi" className="h5 fw-bold mb-2">
              Kumpulkan jawaban sekarang?
            </h2>
            <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
              Kamu sudah menjawab <strong className="text-body-pal">{answeredCount}</strong> dari{" "}
              <strong className="text-body-pal">{total}</strong> soal.
              {total - answeredCount > 0
                ? ` Masih ada ${total - answeredCount} soal yang belum dijawab dan akan dihitung kosong.`
                : " Semua soal sudah terjawab."}
            </p>

            {remainingSeconds > 0 && !isExpired ? (
              <p className="small text-muted-pal mb-4">
                Sisa waktu <strong className="text-body-pal pal-tabular">{Math.floor(remainingSeconds / 60)} menit</strong>.
                Kamu masih bisa mengubah jawaban sebelum waktu habis.
              </p>
            ) : null}

            <div className="d-flex flex-column flex-sm-row gap-2">
              <button
                type="button"
                className={cx("btn btn-pal-outline flex-grow-1")}
                onClick={() => setConfirmSubmit(false)}
                disabled={submitting}
              >
                Lanjut Mengerjakan
              </button>
              <button
                type="button"
                className="btn btn-pal flex-grow-1"
                onClick={() => void handleSubmit(false)}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="btn-spinner pal-spin" aria-hidden="true" />
                    Mengirim...
                  </>
                ) : (
                  <>
                    <Flag size={16} aria-hidden="true" />
                    Ya, Kumpulkan
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <p className="small text-muted-pal text-center mt-4 mb-0">
        Skor maksimum {maxScore} · perhitungan dilakukan di server, bukan di browser.
      </p>
    </div>
  );
}
