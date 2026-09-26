"use server";

import { revalidatePath } from "next/cache";

import {
  DEMO_PACKAGE_QUESTION_IDS,
  DEMO_QUESTIONS,
  DEMO_SIMULATION_QUESTION_IDS,
} from "@/lib/demo-data";
import { isDemoMode } from "@/lib/env";
import { friendlyErrorMessage } from "@/lib/utils";
import {
  abandonAttempt,
  finalizeAttempt,
  getAttemptReview,
  saveAnswers,
} from "@/services/attempt-service";
import { canAccessContent } from "@/services/subscription-service";
import type {
  AnswerInput,
  AnswerLetter,
  FinalizeResult,
  QuestionReview,
} from "@/types/database";

/**
 * Server actions untuk alur pengerjaan soal (Bagian 10.7–10.13).
 *
 * PRINSIP (Bagian 0 poin 3): client HANYA mengirim jawaban.
 * Kunci jawaban, pembahasan, dan skor selalu dihitung/dikirim dari server.
 * Pada produksi perhitungannya terjadi di PostgreSQL (RPC finalize_attempt);
 * pada mode demo tetap di server action ini — tidak pernah di komponen browser.
 */

export interface AttemptActionResult<T = undefined> {
  ok: boolean;
  data?: T;
  message?: string;
  code?: string;
}

const VALID_LETTERS: AnswerLetter[] = ["A", "B", "C", "D", "E"];

function sanitizeAnswers(answers: AnswerInput[]): AnswerInput[] {
  return (answers ?? [])
    .filter((answer) => answer && typeof answer.question_id === "string")
    .map((answer) => {
      const raw = answer.selected_answer;
      const letter =
        typeof raw === "string" && VALID_LETTERS.includes(raw.toUpperCase() as AnswerLetter)
          ? (raw.toUpperCase() as AnswerLetter)
          : null;
      return { question_id: answer.question_id, selected_answer: letter };
    });
}

// ---------------------------------------------------------------------------
// Autosave jawaban
// ---------------------------------------------------------------------------

export async function saveAnswersAction(
  attemptId: string,
  answers: AnswerInput[],
): Promise<AttemptActionResult<{ saved: number }>> {
  const valid = sanitizeAnswers(answers);
  if (valid.length === 0) return { ok: true, data: { saved: 0 } };

  try {
    const result = await saveAnswers(attemptId, valid);
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, message: friendlyErrorMessage(error, "Gagal menyimpan jawaban.") };
  }
}

// ---------------------------------------------------------------------------
// Latihan: buka pembahasan SATU soal (hanya untuk attempt PRACTICE)
// ---------------------------------------------------------------------------

export interface PracticeReveal {
  question_id: string;
  correct_answer: AnswerLetter;
  is_correct: boolean;
  explanation: string | null;
  quick_tip: string | null;
  options: { letter: AnswerLetter; text: string }[];
}

export async function revealPracticeAnswerAction(
  questionId: string,
): Promise<AttemptActionResult<PracticeReveal>> {
  if (isDemoMode) {
    const question = DEMO_QUESTIONS.find((item) => item.id === questionId);
    if (!question) return { ok: false, message: "Soal tidak ditemukan." };
    return {
      ok: true,
      data: {
        question_id: question.id,
        correct_answer: question.correct_answer,
        // Pada mode demo jawaban user tidak dikirim ke sini, jadi penilaian
        // dilakukan saat finalisasi. Field ini tetap disediakan agar kontraknya sama.
        is_correct: false,
        explanation: question.explanation,
        quick_tip: question.quick_tip,
        options: [
          { letter: "A", text: question.option_a },
          { letter: "B", text: question.option_b },
          { letter: "C", text: question.option_c },
          { letter: "D", text: question.option_d },
          { letter: "E", text: question.option_e },
        ],
      },
    };
  }

  try {
    const supabase = (await import("@/lib/supabase/server")).createSupabaseServerClient;
    const client = await supabase();

    // Pastikan attempt PRACTICE milik user masih berjalan & soal bagian darinya.
    const { data: attemptQuestions, error: aqError } = await client
      .from("attempt_questions")
      .select("attempt_id, selected_answer, attempts!inner(attempt_type, status, user_id)")
      .eq("question_id", questionId)
      .order("answered_at", { ascending: false })
      .limit(1);

    if (aqError) throw new Error(aqError.message);

    // Supabase mengembalikan relasi sebagai array; ambil elemen pertama.
    const rawRow = attemptQuestions?.[0] as Record<string, unknown> | undefined;
    const attemptsJoin = rawRow?.attempts as unknown;
    const attemptRecord = (
      Array.isArray(attemptsJoin) ? attemptsJoin[0] : attemptsJoin
    ) as { attempt_type?: string; status?: string } | undefined;

    const row = rawRow
      ? {
          attempt_id: rawRow.attempt_id as string,
          selected_answer: (rawRow.selected_answer ?? null) as AnswerLetter | null,
          attempt_type: attemptRecord?.attempt_type,
          status: attemptRecord?.status,
        }
      : undefined;

    if (!row || row.attempt_type !== "PRACTICE") {
      return {
        ok: false,
        message: "Pembahasan hanya tersedia pada mode latihan.",
        code: "PALIS_LOCKED",
      };
    }
    if (row.status !== "IN_PROGRESS") {
      return { ok: false, message: "Sesi latihan ini sudah selesai.", code: "PALIS_FINISHED" };
    }

    // Baca kunci jawaban & pembahasan di server (RLS mengizinkan user ini).
    const { data: question, error: qError } = await client
      .from("questions")
      .select(
        "id, question_text, option_a, option_b, option_c, option_d, option_e, correct_answer, explanation, quick_tip, access_level",
      )
      .eq("id", questionId)
      .maybeSingle();

    if (qError) throw new Error(qError.message);
    if (!question) return { ok: false, message: "Soal tidak ditemukan.", code: "PALIS_NOT_FOUND" };

    if (!(await canAccessContent(question.access_level as "FREE" | "PREMIUM"))) {
      return { ok: false, message: "Soal ini khusus pengguna Premium.", code: "PALIS_LOCKED" };
    }

    const isCorrect = row.selected_answer === question.correct_answer;

    // Simpan hasil penilaian agar finalize_attempt tidak menghitung ulang berbeda.
    await client
      .from("attempt_questions")
      .update({ is_correct: isCorrect })
      .eq("attempt_id", row.attempt_id)
      .eq("question_id", questionId);

    return {
      ok: true,
      data: {
        question_id: question.id as string,
        correct_answer: question.correct_answer as AnswerLetter,
        is_correct: isCorrect,
        explanation: (question.explanation as string | null) ?? null,
        quick_tip: (question.quick_tip as string | null) ?? null,
        options: [
          { letter: "A", text: question.option_a as string },
          { letter: "B", text: question.option_b as string },
          { letter: "C", text: question.option_c as string },
          { letter: "D", text: question.option_d as string },
          { letter: "E", text: question.option_e as string },
        ],
      },
    };
  } catch (error) {
    return { ok: false, message: friendlyErrorMessage(error, "Gagal memuat pembahasan.") };
  }
}

// ---------------------------------------------------------------------------
// Finalisasi & skor
// ---------------------------------------------------------------------------

export interface FinalizePayload {
  result: FinalizeResult;
  /** Pembahasan: hanya dikirim bila memang sudah boleh dilihat. */
  review: QuestionReview[] | null;
}

export async function finalizeAttemptAction(
  attemptId: string,
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE",
  answers: AnswerInput[],
  includeReview = true,
): Promise<AttemptActionResult<FinalizePayload>> {
  const valid = sanitizeAnswers(answers);

  try {
    if (isDemoMode) {
      return await finalizeDemo(attemptId, attemptType, valid, includeReview);
    }

    const result = await finalizeAttempt(attemptId, valid);
    const review = includeReview ? await getAttemptReview(attemptId) : null;

    // Segarkan data dashboard & riwayat setelah attempt selesai.
    revalidatePath("/dashboard");
    revalidatePath("/history");

    return { ok: true, data: { result, review: review?.questions ?? null } };
  } catch (error) {
    const code = error instanceof Error ? (error as Error & { code?: string }).code : undefined;
    return { ok: false, message: friendlyErrorMessage(error, "Gagal menyimpan hasil pengerjaan."), code };
  }
}

export async function abandonAttemptAction(attemptId: string): Promise<AttemptActionResult> {
  try {
    await abandonAttempt(attemptId);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: friendlyErrorMessage(error) };
  }
}

// ---------------------------------------------------------------------------
// Mode demo: skor tetap dihitung di server, bukan di browser
// ---------------------------------------------------------------------------

function demoQuestionIdsFor(attemptId: string, attemptType: string): string[] {
  if (attemptType === "PACKAGE") {
    const slug = attemptId.replace("demo-pkg-", "");
    return DEMO_PACKAGE_QUESTION_IDS[slug] ?? [];
  }
  if (attemptType === "SIMULATION") {
    const slug = attemptId.replace("demo-sim-", "");
    return DEMO_SIMULATION_QUESTION_IDS[slug] ?? [];
  }
  return [];
}

async function finalizeDemo(
  attemptId: string,
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE",
  answers: AnswerInput[],
  includeReview: boolean,
): Promise<AttemptActionResult<FinalizePayload>> {
  const answerMap = new Map<string, AnswerLetter | null>();
  answers.forEach((answer) => answerMap.set(answer.question_id, answer.selected_answer));

  const ids =
    attemptType === "PRACTICE"
      ? Array.from(answerMap.keys())
      : demoQuestionIdsFor(attemptId, attemptType);

  const questions = ids
    .map((id) => DEMO_QUESTIONS.find((question) => question.id === id))
    .filter(Boolean) as (typeof DEMO_QUESTIONS)[number][];

  if (questions.length === 0) {
    return { ok: false, message: "Soal untuk sesi ini tidak ditemukan." };
  }

  const maxScore = 1000;
  let correct = 0;
  let wrong = 0;
  let blank = 0;

  const review: QuestionReview[] = questions.map((question, index) => {
    const selected = answerMap.get(question.id) ?? null;
    const isCorrect = selected !== null && selected === question.correct_answer;

    if (selected === null) blank += 1;
    else if (isCorrect) correct += 1;
    else wrong += 1;

    return {
      id: question.id,
      question_text: question.question_text,
      options: [
        { letter: "A" as const, text: question.option_a },
        { letter: "B" as const, text: question.option_b },
        { letter: "C" as const, text: question.option_c },
        { letter: "D" as const, text: question.option_d },
        { letter: "E" as const, text: question.option_e },
      ],
      difficulty: question.difficulty,
      access_level: question.access_level,
      question_order: index + 1,
      selected_answer: selected,
      correct_answer: question.correct_answer,
      is_correct: isCorrect,
      explanation: question.explanation,
      quick_tip: question.quick_tip,
    };
  });

  const total = questions.length;
  const score = Math.round((maxScore * correct) / total);
  const accuracy = Math.round((100 * correct) / total);

  const result: FinalizeResult = {
    attempt_id: attemptId,
    score,
    max_score: maxScore,
    correct_answers: correct,
    wrong_answers: wrong,
    unanswered: blank,
    accuracy_percent: accuracy,
    duration_seconds: 0,
    status: "COMPLETED",
  };

  return { ok: true, data: { result, review: includeReview ? review : null } };
}
