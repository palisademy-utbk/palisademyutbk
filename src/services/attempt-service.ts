import {
  DEMO_PACKAGES,
  DEMO_PACKAGE_QUESTION_IDS,
  DEMO_QUESTIONS,
  DEMO_SIMULATIONS,
  DEMO_SIMULATION_QUESTION_IDS,
} from "@/lib/demo-data";
import {
  FREE_PRACTICE_QUESTION_LIMIT,
  PREMIUM_PRACTICE_QUESTION_LIMIT,
} from "@/lib/constants";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canAccessContent, isPremiumUser } from "@/services/subscription-service";
import type {
  AnswerInput,
  AnswerLetter,
  FinalizeResult,
  QuestionReview,
  SafeQuestion,
} from "@/types/database";

/**
 * Service layer attempt: latihan, simulasi, paket (Bagian 10.7–10.13).
 *
 * PRINSIP KEAMANAN (Bagian 0 poin 3 & Bagian 7):
 *  - Client hanya mengirim JAWABAN. Kunci jawaban tidak pernah dikirim ke
 *    browser selama tes berlangsung (payload `SafeQuestion`).
 *  - Skor dihitung oleh RPC `finalize_attempt` di database, lalu ditulis ke
 *    tabel attempts. Client tidak punya policy UPDATE pada attempts.
 *  - Timer berbasis waktu server (started_at + time_limit), sehingga refresh
 *    browser tidak mereset waktu.
 */

export interface StartAttemptResult {
  attemptId: string;
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE";
  title: string;
  startedAt: string;
  timeLimitMinutes: number;
  maxScore: number;
  questions: SafeQuestion[];
  locked?: boolean;
}

export interface AttemptServiceError extends Error {
  code?: string;
}

function buildError(message: string, code?: string): AttemptServiceError {
  const error = new Error(message) as AttemptServiceError;
  error.code = code;
  return error;
}

function toSafeQuestion(
  row: {
    id: string;
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    option_e: string;
    difficulty: SafeQuestion["difficulty"];
    access_level: SafeQuestion["access_level"];
  },
  order: number,
  selected?: AnswerLetter | null,
): SafeQuestion & { selected_answer?: AnswerLetter | null } {
  return {
    id: row.id,
    question_text: row.question_text,
    options: [
      { letter: "A", text: row.option_a },
      { letter: "B", text: row.option_b },
      { letter: "C", text: row.option_c },
      { letter: "D", text: row.option_d },
      { letter: "E", text: row.option_e },
    ],
    difficulty: row.difficulty,
    access_level: row.access_level,
    question_order: order,
    ...(selected !== undefined ? { selected_answer: selected } : {}),
  };
}

// ---------------------------------------------------------------------------
// LATIHAN SOAL
// ---------------------------------------------------------------------------

export async function startPracticeAttempt(
  categoryId: string,
  limit?: number,
): Promise<StartAttemptResult> {
  if (isDemoMode) {
    const premium = await isPremiumUser();
    const cap = premium ? PREMIUM_PRACTICE_QUESTION_LIMIT : FREE_PRACTICE_QUESTION_LIMIT;
    // Soal PREMIUM tidak ikut dibagikan ke user FREE (gating server-side).
    const pool = DEMO_QUESTIONS.filter(
      (q) => q.category_id === categoryId && (premium || q.access_level === "FREE"),
    );
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(limit ?? cap, cap));
    if (shuffled.length === 0) {
      throw buildError("Belum ada soal yang tersedia untuk kategori ini.", "PALIS_NO_QUESTION");
    }
    return {
      attemptId: `demo-practice-${categoryId}`,
      attemptType: "PRACTICE",
      title: "Latihan Soal",
      startedAt: new Date().toISOString(),
      timeLimitMinutes: Math.max(10, shuffled.length * 2),
      maxScore: 1000,
      questions: shuffled.map((q, i) => toSafeQuestion(q, i + 1)),
    };
  }

  if (!isSupabaseConfigured) throw buildError("Supabase belum dikonfigurasi.", "PALIS_CONFIG");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("start_practice_attempt", {
    p_category_id: categoryId,
    p_limit: limit ?? FREE_PRACTICE_QUESTION_LIMIT,
  });

  if (error) throw buildError(error.message, extractCode(error.message));

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw buildError("Gagal memulai latihan.", "PALIS_NO_QUESTION");

  return {
    attemptId: row.attempt_id,
    attemptType: "PRACTICE",
    title: "Latihan Soal",
    startedAt: new Date().toISOString(),
    timeLimitMinutes: row.time_limit,
    maxScore: 1000,
    questions: (row.questions as SafeQuestion[]) ?? [],
  };
}

// ---------------------------------------------------------------------------
// SIMULASI
// ---------------------------------------------------------------------------

export async function startSimulationAttempt(simulationId: string): Promise<StartAttemptResult> {
  if (isDemoMode) {
    const sim = DEMO_SIMULATIONS.find((s) => s.id === simulationId);
    if (!sim) throw buildError("Simulasi tidak ditemukan.", "PALIS_NOT_FOUND");
    if (!(await canAccessContent(sim.access_level))) {
      throw buildError("Simulasi ini tersedia untuk pengguna Premium.", "PALIS_LOCKED");
    }
    const ids = DEMO_SIMULATION_QUESTION_IDS[sim.slug] ?? [];
    const questions = ids
      .map((id, index) => {
        const q = DEMO_QUESTIONS.find((item) => item.id === id);
        return q ? toSafeQuestion(q, index + 1) : null;
      })
      .filter(Boolean) as SafeQuestion[];

    return {
      attemptId: `demo-sim-${sim.slug}`,
      attemptType: "SIMULATION",
      title: sim.name,
      startedAt: new Date().toISOString(),
      timeLimitMinutes: sim.time_limit,
      maxScore: sim.max_score,
      questions,
    };
  }

  if (!isSupabaseConfigured) throw buildError("Supabase belum dikonfigurasi.", "PALIS_CONFIG");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("start_simulation_attempt", {
    p_simulation_id: simulationId,
  });

  if (error) throw buildError(error.message, extractCode(error.message));

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw buildError("Gagal memulai simulasi.", "PALIS_NO_QUESTION");

  return {
    attemptId: row.attempt_id,
    attemptType: "SIMULATION",
    title: row.name,
    startedAt: row.started_at,
    timeLimitMinutes: row.time_limit,
    maxScore: row.max_score,
    questions: (row.questions as SafeQuestion[]) ?? [],
  };
}

// ---------------------------------------------------------------------------
// PAKET LATIHAN
// ---------------------------------------------------------------------------

export async function startPackageAttempt(packageId: string): Promise<StartAttemptResult> {
  if (isDemoMode) {
    const pkg = DEMO_PACKAGES.find((p) => p.id === packageId);
    if (!pkg) throw buildError("Paket tidak ditemukan.", "PALIS_NOT_FOUND");
    if (!(await canAccessContent(pkg.access_level))) {
      throw buildError("Paket ini tersedia untuk pengguna Premium.", "PALIS_LOCKED");
    }
    const ids = DEMO_PACKAGE_QUESTION_IDS[pkg.slug] ?? [];
    const questions = ids
      .map((id, index) => {
        const q = DEMO_QUESTIONS.find((item) => item.id === id);
        return q ? toSafeQuestion(q, index + 1) : null;
      })
      .filter(Boolean) as SafeQuestion[];

    return {
      attemptId: `demo-pkg-${pkg.slug}`,
      attemptType: "PACKAGE",
      title: pkg.name,
      startedAt: new Date().toISOString(),
      timeLimitMinutes: pkg.time_limit,
      maxScore: pkg.max_score,
      questions,
    };
  }

  if (!isSupabaseConfigured) throw buildError("Supabase belum dikonfigurasi.", "PALIS_CONFIG");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("start_package_attempt", { p_package_id: packageId });

  if (error) throw buildError(error.message, extractCode(error.message));

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw buildError("Gagal memulai paket.", "PALIS_NO_QUESTION");

  return {
    attemptId: row.attempt_id,
    attemptType: "PACKAGE",
    title: row.name,
    startedAt: row.started_at,
    timeLimitMinutes: row.time_limit,
    maxScore: row.max_score,
    questions: (row.questions as SafeQuestion[]) ?? [],
  };
}

// ---------------------------------------------------------------------------
// AUTOSAVE JAWABAN
// ---------------------------------------------------------------------------

export async function saveAnswers(
  attemptId: string,
  answers: AnswerInput[],
): Promise<{ saved: number }> {
  if (answers.length === 0) return { saved: 0 };
  if (isDemoMode || !isSupabaseConfigured) return { saved: answers.length };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("save_attempt_answers", {
    p_attempt_id: attemptId,
    p_answers: answers,
  });

  if (error) {
    console.error("[attempt-service] save_attempt_answers gagal:", error.message);
    throw buildError(error.message, extractCode(error.message));
  }

  return { saved: Number(data ?? 0) };
}

// ---------------------------------------------------------------------------
// RESUME SETELAH REFRESH (timer berbasis waktu server)
// ---------------------------------------------------------------------------

export interface AttemptState {
  attemptId: string;
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE";
  status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
  startedAt: string;
  timeLimitMinutes: number;
  remainingSeconds: number;
  isTimeUp: boolean;
  score: number;
  maxScore: number;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  durationSeconds: number;
  questions: (SafeQuestion & { selected_answer: AnswerLetter | null })[];
}

export async function getAttemptState(attemptId: string): Promise<AttemptState | null> {
  if (isDemoMode || !isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_attempt_state", { p_attempt_id: attemptId });

  if (error) {
    console.error("[attempt-service] get_attempt_state gagal:", error.message);
    return null;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;

  return {
    attemptId: row.attempt_id,
    attemptType: row.attempt_type,
    status: row.status,
    startedAt: row.started_at,
    timeLimitMinutes: row.time_limit,
    remainingSeconds: row.remaining_seconds,
    isTimeUp: Boolean(row.is_time_up),
    score: row.score,
    maxScore: row.max_score,
    correctAnswers: row.correct_answers,
    wrongAnswers: row.wrong_answers,
    unanswered: row.unanswered,
    durationSeconds: row.duration_seconds,
    questions: (row.questions ?? []) as AttemptState["questions"],
  };
}

// ---------------------------------------------------------------------------
// FINALISASI & SKOR (server-side)
// ---------------------------------------------------------------------------

export async function finalizeAttempt(
  attemptId: string,
  answers?: AnswerInput[],
): Promise<FinalizeResult> {
  if (isDemoMode || !isSupabaseConfigured) {
    // Demo: skor dihitung di route handler server (/api/demo/finalize-attempt),
    // bukan di komponen browser. Lihat app/api/demo/finalize-attempt/route.ts.
    throw buildError(
      "Mode demo: finalisasi skor dilakukan lewat route handler server.",
      "PALIS_DEMO",
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("finalize_attempt", {
    p_attempt_id: attemptId,
    p_answers: answers ?? null,
  });

  if (error) throw buildError(error.message, extractCode(error.message));

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw buildError("Gagal menyimpan hasil.", "PALIS_UNKNOWN");

  return {
    attempt_id: row.attempt_id,
    score: row.score,
    max_score: row.max_score,
    correct_answers: row.correct_answers,
    wrong_answers: row.wrong_answers,
    unanswered: row.unanswered,
    accuracy_percent: row.accuracy_percent,
    duration_seconds: row.duration_seconds,
    status: row.status,
  };
}

export async function abandonAttempt(attemptId: string): Promise<boolean> {
  if (isDemoMode || !isSupabaseConfigured) return true;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("abandon_attempt", { p_attempt_id: attemptId });
  if (error) {
    console.error("[attempt-service] abandon_attempt gagal:", error.message);
    return false;
  }
  return Boolean(data);
}

// ---------------------------------------------------------------------------
// PEMBAHASAN (hanya setelah tes selesai / untuk latihan)
// ---------------------------------------------------------------------------

export interface AttemptReview {
  attemptId: string;
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE";
  status: string;
  score: number;
  maxScore: number;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  durationSeconds: number;
  questions: QuestionReview[];
}

export async function getAttemptReview(attemptId: string): Promise<AttemptReview | null> {
  if (isDemoMode || !isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_attempt_review", { p_attempt_id: attemptId });

  if (error) {
    console.error("[attempt-service] get_attempt_review gagal:", error.message);
    return null;
  }
  if (!data) return null;

  const payload = data as Record<string, unknown>;
  return {
    attemptId: String(payload.attempt_id),
    attemptType: payload.attempt_type as AttemptReview["attemptType"],
    status: String(payload.status),
    score: Number(payload.score),
    maxScore: Number(payload.max_score),
    correctAnswers: Number(payload.correct_answers),
    wrongAnswers: Number(payload.wrong_answers),
    unanswered: Number(payload.unanswered),
    durationSeconds: Number(payload.duration_seconds),
    questions: (payload.questions as QuestionReview[]) ?? [],
  };
}

function extractCode(message: string): string | undefined {
  const match = message.match(/PALIS_[A-Z_]+|AUTH_REQUIRED/);
  return match?.[0];
}

// ---------------------------------------------------------------------------
// RESUME: cari attempt yang masih berjalan (refresh browser tidak kehilangan progres)
// ---------------------------------------------------------------------------

export interface ResumableAttempt {
  attemptId: string;
  startedAt: string;
}

/** Attempt PRACTICE/SIMULATION/PACKAGE yang masih IN_PROGRESS untuk ref tertentu. */
export async function findInProgressAttempt(params: {
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE";
  categoryId?: string;
  simulationId?: string;
  packageId?: string;
}): Promise<ResumableAttempt | null> {
  if (isDemoMode || !isSupabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("attempts")
    .select("id, started_at")
    .eq("attempt_type", params.attemptType)
    .eq("status", "IN_PROGRESS")
    .order("started_at", { ascending: false })
    .limit(1);

  if (params.categoryId) query = query.eq("category_id", params.categoryId);
  if (params.simulationId) query = query.eq("simulation_id", params.simulationId);
  if (params.packageId) query = query.eq("package_id", params.packageId);

  const { data, error } = await query.maybeSingle();

  if (error) {
    console.error("[attempt-service] findInProgressAttempt gagal:", error.message);
    return null;
  }
  if (!data) return null;

  return { attemptId: data.id as string, startedAt: data.started_at as string };
}

/**
 * Memuat ulang attempt yang sedang berjalan lengkap dengan sisa waktu SERVER.
 * Dipakai saat user melakukan refresh di tengah tes (Bagian 10.10).
 */
export async function resumeAttempt(
  attemptId: string,
): Promise<(StartAttemptResult & { remainingSeconds: number; status: string }) | null> {
  const state = await getAttemptState(attemptId);
  if (!state) return null;

  const title =
    state.attemptType === "PACKAGE"
      ? "Modul Paket Latihan"
      : state.attemptType === "SIMULATION"
        ? "Tes Simulasi"
        : "Latihan Soal";

  return {
    attemptId: state.attemptId,
    attemptType: state.attemptType,
    title,
    startedAt: state.startedAt,
    timeLimitMinutes: state.timeLimitMinutes,
    maxScore: state.maxScore,
    questions: state.questions,
    remainingSeconds: state.remainingSeconds,
    status: state.status,
  };
}
