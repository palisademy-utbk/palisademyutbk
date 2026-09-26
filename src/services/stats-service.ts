import {
  DEMO_RECENT_ATTEMPTS,
  DEMO_SCORE_TREND,
  DEMO_STATS,
  DEMO_WEEKLY_ACTIVITY,
} from "@/lib/demo-data";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Service layer statistik, riwayat, dan notifikasi (Bagian 10.2 & 10.15).
 * Semua agregasi dilakukan di database (view + RPC), bukan di browser.
 */

export interface DashboardStats {
  totalAttempts: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  averageScore: number;
  bestScore: number;
  materialsCompleted: number;
  materialsTotal: number;
  progressPercent: number;
  studyMinutes: number;
  currentStreak: number;
}

export interface ScoreTrendPoint {
  attemptId: string;
  label: string;
  score: number;
  maxScore: number;
  attemptType: string;
  completedAt: string | null;
}

export interface WeeklyActivityPoint {
  date: string;
  questionsAnswered: number;
  correctAnswers: number;
  studyMinutes: number;
}

export interface RecentAttempt {
  id: string;
  title: string;
  attemptType: "PRACTICE" | "SIMULATION" | "PACKAGE";
  score: number;
  maxScore: number;
  accuracyPercent: number;
  completedAt: string | null;
}

export interface ContinueLearningItem {
  materialId: string;
  title: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  categoryType: "TPS" | "LITERASI";
  progressStatus: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  progressPercent: number;
}

export interface AchievementItem {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  unlockedAt: string;
}

export interface DashboardPayload {
  stats: DashboardStats;
  scoreTrend: ScoreTrendPoint[];
  weeklyActivity: WeeklyActivityPoint[];
  recentAttempts: RecentAttempt[];
  continueLearning: ContinueLearningItem[];
  achievements: AchievementItem[];
}

const EMPTY_DASHBOARD: DashboardPayload = {
  stats: {
    totalAttempts: 0,
    totalQuestionsAnswered: 0,
    totalCorrect: 0,
    averageScore: 0,
    bestScore: 0,
    materialsCompleted: 0,
    materialsTotal: 0,
    progressPercent: 0,
    studyMinutes: 0,
    currentStreak: 0,
  },
  scoreTrend: [],
  weeklyActivity: [],
  recentAttempts: [],
  continueLearning: [],
  achievements: [],
};

export async function getDashboardData(): Promise<DashboardPayload> {
  if (isDemoMode) {
    const materialsTotal = DEMO_STATS.materials_total;
    return {
      stats: {
        totalAttempts: DEMO_STATS.total_attempts,
        totalQuestionsAnswered: DEMO_STATS.total_questions_answered,
        totalCorrect: Math.round(DEMO_STATS.total_questions_answered * 0.72),
        averageScore: DEMO_STATS.average_score,
        bestScore: DEMO_STATS.best_score,
        materialsCompleted: DEMO_STATS.materials_completed,
        materialsTotal,
        progressPercent: DEMO_STATS.progress_percent,
        studyMinutes: DEMO_STATS.study_minutes,
        currentStreak: DEMO_STATS.current_streak,
      },
      scoreTrend: DEMO_SCORE_TREND.map((point, index) => ({
        attemptId: `demo-trend-${index}`,
        label: point.label,
        score: point.score,
        maxScore: 1000,
        attemptType: "SIMULATION",
        completedAt: new Date(Date.now() - (DEMO_SCORE_TREND.length - index) * 86_400_000).toISOString(),
      })),
      weeklyActivity: DEMO_WEEKLY_ACTIVITY.map((point, index) => ({
        date: new Date(Date.now() - (6 - index) * 86_400_000).toISOString().slice(0, 10),
        questionsAnswered: point.questions,
        correctAnswers: Math.round(point.questions * 0.7),
        studyMinutes: Math.round(point.questions * 1.6),
      })),
      recentAttempts: DEMO_RECENT_ATTEMPTS.map((attempt) => ({
        id: attempt.id,
        title: attempt.title,
        attemptType: attempt.attempt_type,
        score: attempt.score,
        maxScore: attempt.max_score,
        accuracyPercent: attempt.accuracy_percent,
        completedAt: attempt.completed_at,
      })),
      continueLearning: [
        {
          materialId: "mat-deduktif",
          title: "Penalaran Deduktif",
          slug: "penalaran-deduktif",
          categoryName: "Penalaran Umum",
          categorySlug: "penalaran-umum",
          categoryType: "TPS",
          progressStatus: "IN_PROGRESS",
          progressPercent: 80,
        },
        {
          materialId: "mat-strategi-matematika",
          title: "Strategi Penalaran Matematika",
          slug: "strategi-penalaran-matematika",
          categoryName: "Penalaran Matematika",
          categorySlug: "penalaran-matematika",
          categoryType: "LITERASI",
          progressStatus: "IN_PROGRESS",
          progressPercent: 45,
        },
      ],
      achievements: [
        {
          id: "ach-first",
          name: "Langkah Pertama",
          description: "Selesaikan latihan pertamamu di Palisademy.",
          icon: "Sparkles",
          unlockedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
        },
      ],
    };
  }

  if (!isSupabaseConfigured) return EMPTY_DASHBOARD;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_dashboard_stats");

  if (error) {
    console.error("[stats-service] get_dashboard_stats gagal:", error.message);
    return EMPTY_DASHBOARD;
  }

  const payload = (data ?? {}) as Record<string, unknown>;
  const stats = (payload.stats ?? {}) as Record<string, number>;
  const materialsTotal = Number(payload.materials_total ?? 0);
  const materialsCompleted = Number(stats.materials_completed ?? 0);

  const trendRaw = (payload.score_trend ?? []) as Record<string, unknown>[];
  const weeklyRaw = (payload.weekly_activity ?? []) as Record<string, unknown>[];
  const recentRaw = (payload.recent_attempts ?? []) as Record<string, unknown>[];
  const continueRaw = (payload.continue_learning ?? []) as Record<string, unknown>[];
  const achievementRaw = (payload.achievements ?? []) as Record<string, unknown>[];

  return {
    stats: {
      totalAttempts: Number(stats.total_attempts ?? 0),
      totalQuestionsAnswered: Number(stats.total_questions_answered ?? 0),
      totalCorrect: Number(stats.total_correct ?? 0),
      averageScore: Number(stats.average_score ?? 0),
      bestScore: Number(stats.best_score ?? 0),
      materialsCompleted,
      materialsTotal,
      progressPercent:
        materialsTotal > 0 ? Math.round((materialsCompleted / materialsTotal) * 100) : 0,
      studyMinutes: Number(stats.study_minutes ?? 0),
      currentStreak: await getCurrentStreak(),
    },
    scoreTrend: trendRaw.map((row) => ({
      attemptId: String(row.attempt_id),
      label: String(row.title ?? "Tes"),
      score: Number(row.score ?? 0),
      maxScore: Number(row.max_score ?? 1000),
      attemptType: String(row.attempt_type ?? ""),
      completedAt: (row.completed_at as string | null) ?? null,
    })),
    weeklyActivity: weeklyRaw.map((row) => ({
      date: String(row.date),
      questionsAnswered: Number(row.questions_answered ?? 0),
      correctAnswers: Number(row.correct_answers ?? 0),
      studyMinutes: Number(row.study_minutes ?? 0),
    })),
    recentAttempts: recentRaw.map((row) => ({
      id: String(row.id),
      title: String(row.title ?? "Latihan"),
      attemptType: row.attempt_type as RecentAttempt["attemptType"],
      score: Number(row.score ?? 0),
      maxScore: Number(row.max_score ?? 1000),
      accuracyPercent: Number(row.accuracy_percent ?? 0),
      completedAt: (row.completed_at as string | null) ?? null,
    })),
    continueLearning: continueRaw.map((row) => ({
      materialId: String(row.material_id),
      title: String(row.title),
      slug: String(row.slug),
      categoryName: String(row.category_name ?? ""),
      categorySlug: String(row.category_slug ?? ""),
      categoryType: row.category_type as ContinueLearningItem["categoryType"],
      progressStatus: row.progress_status as ContinueLearningItem["progressStatus"],
      progressPercent: Number(row.progress_percent ?? 0),
    })),
    achievements: achievementRaw.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      description: (row.description as string | null) ?? null,
      icon: (row.icon as string | null) ?? null,
      unlockedAt: String(row.unlocked_at),
    })),
  };
}

/** Streak hari berturut-turut (Asia/Jakarta) dengan aktivitas > 0. */
export async function getCurrentStreak(): Promise<number> {
  if (isDemoMode) return DEMO_STATS.current_streak;
  if (!isSupabaseConfigured) return 0;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_daily_activity")
    .select("activity_date")
    .gt("questions_answered", 0)
    .order("activity_date", { ascending: false })
    .limit(120);

  if (error || !data || data.length === 0) return 0;

  const dates = new Set(
    (data as { activity_date: string }[]).map((row) => row.activity_date.slice(0, 10)),
  );

  const today = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }),
  );
  let streak = 0;
  for (let i = 0; i < 120; i += 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const key = day.toISOString().slice(0, 10);
    if (dates.has(key)) streak += 1;
    else if (i > 0) break;
  }
  return streak;
}

// ---------------------------------------------------------------------------
// RIWAYAT LATIHAN (Bagian 10.15)
// ---------------------------------------------------------------------------

export type HistoryFilter = "ALL" | "TPS" | "LITERASI" | "PACKAGE";

export interface HistoryItem extends RecentAttempt {
  slug: string | null;
  categoryType: "TPS" | "LITERASI" | null;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  durationSeconds: number;
}

export async function getAttemptHistory(
  filter: HistoryFilter = "ALL",
  limit = 50,
): Promise<HistoryItem[]> {
  if (isDemoMode) {
    return DEMO_RECENT_ATTEMPTS.filter((attempt) => {
      if (filter === "ALL") return true;
      if (filter === "PACKAGE") return attempt.attempt_type === "PACKAGE";
      return attempt.attempt_type !== "PACKAGE";
    }).map((attempt) => ({
      id: attempt.id,
      title: attempt.title,
      attemptType: attempt.attempt_type,
      score: attempt.score,
      maxScore: attempt.max_score,
      accuracyPercent: attempt.accuracy_percent,
      completedAt: attempt.completed_at,
      slug: null,
      categoryType: attempt.attempt_type === "PACKAGE" ? null : "TPS",
      correctAnswers: Math.round((attempt.accuracy_percent / 100) * 20),
      wrongAnswers: 20 - Math.round((attempt.accuracy_percent / 100) * 20),
      unanswered: 0,
      durationSeconds: 1800,
    }));
  }

  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("v_attempt_history")
    .select("*")
    .order("completed_at", { ascending: false })
    .limit(limit);

  if (filter === "PACKAGE") {
    query = query.eq("attempt_type", "PACKAGE");
  } else if (filter === "TPS" || filter === "LITERASI") {
    query = query.eq("category_type", filter).neq("attempt_type", "PACKAGE");
  }

  const { data, error } = await query;

  if (error) {
    console.error("[stats-service] getAttemptHistory gagal:", error.message);
    throw new Error(error.message);
  }

  const rows = (data ?? []) as Record<string, unknown>[];
  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title ?? "Latihan"),
    attemptType: row.attempt_type as RecentAttempt["attemptType"],
    score: Number(row.score ?? 0),
    maxScore: Number(row.max_score ?? 1000),
    accuracyPercent: Number(row.accuracy_percent ?? 0),
    completedAt: (row.completed_at as string | null) ?? null,
    slug: (row.slug as string | null) ?? null,
    categoryType: (row.category_type as HistoryItem["categoryType"]) ?? null,
    correctAnswers: Number(row.correct_answers ?? 0),
    wrongAnswers: Number(row.wrong_answers ?? 0),
    unanswered: Number(row.unanswered ?? 0),
    durationSeconds: Number(row.duration_seconds ?? 0),
  }));
}

// ---------------------------------------------------------------------------
// NOTIFIKASI
// ---------------------------------------------------------------------------

export interface NotificationItem {
  id: string;
  title: string;
  message: string | null;
  type: "PREMIUM_EXPIRING" | "NEW_CONTENT" | "SYSTEM" | "ACHIEVEMENT";
  isRead: boolean;
  createdAt: string;
}

export async function getNotifications(limit = 10): Promise<NotificationItem[]> {
  if (isDemoMode) {
    return [
      {
        id: "notif-demo-1",
        title: "Selamat datang di Palisademy 👋",
        message: "Lengkapi profilmu lalu mulai latihan soal SNBT pertamamu.",
        type: "SYSTEM",
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ];
  }

  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[stats-service] getNotifications gagal:", error.message);
    return [];
  }

  const rows = (data ?? []) as Record<string, unknown>[];
  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    message: (row.message as string | null) ?? null,
    type: row.type as NotificationItem["type"],
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at),
  }));
}

export async function markNotificationsRead(ids?: string[]): Promise<boolean> {
  if (isDemoMode || !isSupabaseConfigured) return true;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("mark_notifications_read", {
    p_notification_ids: ids ?? null,
  });

  if (error) {
    console.error("[stats-service] mark_notifications_read gagal:", error.message);
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Riwayat skor untuk grafik hasil (Bagian 10.11)
// ---------------------------------------------------------------------------

export interface ScoreHistoryItem {
  attemptId: string;
  label: string;
  score: number;
  maxScore: number;
  attemptType: string;
  completedAt: string | null;
}

/** Mengambil N skor terakhir (di luar attempt yang sedang dikerjakan). */
export async function getScoreHistory(
  limit = 6,
  scope?: { attemptType?: "PRACTICE" | "SIMULATION" | "PACKAGE"; refId?: string },
): Promise<ScoreHistoryItem[]> {
  if (isDemoMode) {
    return DEMO_SCORE_TREND.slice(-limit).map((point, index) => ({
      attemptId: `demo-history-${index}`,
      label: point.label,
      score: point.score,
      maxScore: 1000,
      attemptType: "SIMULATION",
      completedAt: new Date(Date.now() - (limit - index) * 86_400_000).toISOString(),
    }));
  }

  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("v_attempt_history")
    .select("id, title, attempt_type, score, max_score, completed_at, package_id, simulation_id, category_id")
    .order("completed_at", { ascending: false })
    .limit(limit);

  if (scope?.attemptType) query = query.eq("attempt_type", scope.attemptType);
  if (scope?.refId && scope.attemptType === "PACKAGE") query = query.eq("package_id", scope.refId);
  if (scope?.refId && scope.attemptType === "SIMULATION") query = query.eq("simulation_id", scope.refId);
  if (scope?.refId && scope.attemptType === "PRACTICE") query = query.eq("category_id", scope.refId);

  const { data, error } = await query;

  if (error) {
    console.error("[stats-service] getScoreHistory gagal:", error.message);
    return [];
  }

  const rows = ((data ?? []) as Record<string, unknown>[]).reverse();
  return rows.map((row, index) => ({
    attemptId: String(row.id),
    label: String(row.title ?? `Tes ${index + 1}`),
    score: Number(row.score ?? 0),
    maxScore: Number(row.max_score ?? 1000),
    attemptType: String(row.attempt_type ?? ""),
    completedAt: (row.completed_at as string | null) ?? null,
  }));
}
