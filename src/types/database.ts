/**
 * Tipe database Palisademy.
 * Sumber kebenaran: supabase/migrations/*.sql
 * File ini harus selalu sinkron dengan schema Postgres.
 */

// ---------------------------------------------------------------------------
// ENUM-LIKE (disimpan sebagai TEXT + CHECK constraint di Postgres)
// ---------------------------------------------------------------------------

export type SubscriptionStatus = "PENDING" | "ACTIVE" | "EXPIRED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED";
export type CategoryType = "TPS" | "LITERASI";
export type AccessLevel = "FREE" | "PREMIUM";
export type Difficulty = "EASY" | "MEDIUM" | "HARD";
export type AttemptType = "PRACTICE" | "SIMULATION" | "PACKAGE";
export type AttemptStatus = "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
export type AnswerLetter = "A" | "B" | "C" | "D" | "E";
export type MaterialProgressStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
export type NotificationType = "PREMIUM_EXPIRING" | "NEW_CONTENT" | "SYSTEM" | "ACHIEVEMENT";
export type AchievementRequirementType =
  | "FIRST_PRACTICE"
  | "QUESTIONS_ANSWERED"
  | "STREAK_DAYS"
  | "SCORE_MIN"
  | "MATERIALS_COMPLETED"
  | "SIMULATIONS_COMPLETED";

export const ANSWER_LETTERS: AnswerLetter[] = ["A", "B", "C", "D", "E"];

// ---------------------------------------------------------------------------
// ROW TYPES
// ---------------------------------------------------------------------------

export interface ProfileRow {
  id: string;
  full_name: string | null;
  school: string | null;
  province: string | null;
  avatar_url: string | null;
  is_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionPlanRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  /** NULL = paket selamanya / lifetime */
  duration_days: number | null;
  /** Diisi pemilik project. Placeholder: URL_LYNK_ID_DISINI */
  lynk_url: string | null;
  is_active: boolean;
  order_number: number;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionRow {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  started_at: string | null;
  /** NULL = premium selamanya / lifetime */
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentRow {
  id: string;
  user_id: string;
  plan_id: string;
  subscription_id: string | null;
  amount: number;
  payment_status: PaymentStatus;
  external_reference: string | null;
  payment_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  type: CategoryType;
  description: string | null;
  icon: string | null;
  order_number: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MaterialRow {
  id: string;
  category_id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  tips: string | null;
  access_level: AccessLevel;
  order_number: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface MaterialSectionRow {
  id: string;
  material_id: string;
  title: string;
  content: string | null;
  order_number: number;
  created_at: string;
  updated_at: string;
}

export interface QuestionRow {
  id: string;
  category_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: AnswerLetter;
  explanation: string | null;
  quick_tip: string | null;
  difficulty: Difficulty;
  access_level: AccessLevel;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuestionTagRow {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface QuestionTagRelationRow {
  question_id: string;
  tag_id: string;
}

export interface PackageRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  total_questions: number;
  time_limit: number;
  max_score: number;
  access_level: AccessLevel;
  is_published: boolean;
  order_number: number;
  created_at: string;
  updated_at: string;
}

export interface PackageQuestionRow {
  package_id: string;
  question_id: string;
  order_number: number;
}

export interface SimulationRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  total_questions: number;
  time_limit: number;
  max_score: number;
  access_level: AccessLevel;
  is_published: boolean;
  order_number: number;
  created_at: string;
  updated_at: string;
}

export interface SimulationQuestionRow {
  simulation_id: string;
  question_id: string;
  order_number: number;
}

export interface AttemptRow {
  id: string;
  user_id: string;
  attempt_type: AttemptType;
  category_id: string | null;
  package_id: string | null;
  simulation_id: string | null;
  score: number;
  max_score: number;
  correct_answers: number;
  wrong_answers: number;
  unanswered: number;
  duration_seconds: number;
  status: AttemptStatus;
  started_at: string;
  completed_at: string | null;
  created_at: string;
}

export interface AttemptQuestionRow {
  id: string;
  attempt_id: string;
  question_id: string;
  question_order: number;
  selected_answer: AnswerLetter | null;
  is_correct: boolean | null;
  answered_at: string | null;
}

export interface UserProgressRow {
  id: string;
  user_id: string;
  material_id: string;
  status: MaterialProgressStatus;
  progress_percent: number;
  started_at: string | null;
  completed_at: string | null;
  updated_at: string;
}

export interface BookmarkRow {
  id: string;
  user_id: string;
  question_id: string;
  created_at: string;
}

export interface NoteRow {
  id: string;
  user_id: string;
  material_id: string | null;
  question_id: string | null;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface UserDailyActivityRow {
  id: string;
  user_id: string;
  activity_date: string;
  questions_answered: number;
  correct_answers: number;
  study_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface AchievementRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  requirement_type: AchievementRequirementType;
  requirement_value: number;
  created_at: string;
}

export interface UserAchievementRow {
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
}

// ---------------------------------------------------------------------------
// RELASI / VIEW TYPE (hasil join di service layer)
// ---------------------------------------------------------------------------

export type MaterialWithProgress = MaterialRow & {
  user_progress?: Pick<UserProgressRow, "status" | "progress_percent"> | null;
};

export type CategoryWithCounts = CategoryRow & {
  material_count?: number;
  question_count?: number;
};

export type AttemptWithRelation = AttemptRow & {
  category?: Pick<CategoryRow, "name" | "slug" | "type"> | null;
  package?: Pick<PackageRow, "name" | "slug"> | null;
  simulation?: Pick<SimulationRow, "name" | "slug"> | null;
};

export type QuestionWithTags = QuestionRow & {
  tags?: Pick<QuestionTagRow, "name" | "slug">[];
};

// ---------------------------------------------------------------------------
// PAYLOAD YANG AMAN DIKIRIM KE CLIENT (tanpa kunci jawaban / pembahasan)
// ---------------------------------------------------------------------------

/** Soal saat sedang dikerjakan — sengaja TIDAK memuat correct_answer & explanation. */
export interface SafeQuestion {
  id: string;
  question_text: string;
  options: { letter: AnswerLetter; text: string }[];
  difficulty: Difficulty;
  access_level: AccessLevel;
  question_order: number;
  tags?: string[];
}

/** Payload pembahasan — hanya dikirim setelah soal dijawab / attempt selesai. */
export interface QuestionReview extends SafeQuestion {
  selected_answer: AnswerLetter | null;
  correct_answer: AnswerLetter;
  is_correct: boolean;
  explanation: string | null;
  quick_tip: string | null;
}

export interface AnswerInput {
  question_id: string;
  selected_answer: AnswerLetter | null;
}

export interface FinalizeResult {
  attempt_id: string;
  score: number;
  max_score: number;
  correct_answers: number;
  wrong_answers: number;
  unanswered: number;
  accuracy_percent: number;
  duration_seconds: number;
  status: AttemptStatus;
}

// ---------------------------------------------------------------------------
// STATUS PREMIUM (dihitung server-side, bukan dari flag frontend)
// ---------------------------------------------------------------------------

export type PremiumState =
  | "NONE" // belum pernah berlangganan → FREE
  | "PENDING" // menunggu verifikasi pembayaran
  | "ACTIVE" // premium aktif
  | "EXPIRING_SOON" // premium aktif, < 7 hari lagi berakhir
  | "EXPIRED" // premium sudah berakhir
  | "CANCELLED";

export interface SubscriptionInfo {
  /** Sumber kebenaran: subscriptions.status = ACTIVE DAN (expires_at IS NULL ATAU expires_at > now()) */
  is_premium: boolean;
  state: PremiumState;
  plan_name: string | null;
  plan_slug: string | null;
  started_at: string | null;
  expires_at: string | null;
  /** NULL untuk paket selamanya (lifetime) */
  days_remaining: number | null;
  subscription_id: string | null;
  pending_payment: boolean;
}

// ---------------------------------------------------------------------------
// RPC (Postgres functions) — lihat supabase/migrations/024_functions.sql
// ---------------------------------------------------------------------------

export interface DatabaseFunctions {
  is_premium_user: { Args: { p_user_id?: string }; Returns: boolean };
  can_access_content: {
    Args: { p_access_level: AccessLevel; p_user_id?: string };
    Returns: boolean;
  };
  start_practice_attempt: {
    Args: { p_category_id: string; p_limit?: number };
    Returns: { attempt_id: string; questions: SafeQuestion[]; time_limit: number }[];
  };
  start_simulation_attempt: {
    Args: { p_simulation_id: string };
    Returns: {
      attempt_id: string;
      started_at: string;
      time_limit: number;
      questions: SafeQuestion[];
    }[];
  };
  start_package_attempt: {
    Args: { p_package_id: string };
    Returns: {
      attempt_id: string;
      started_at: string;
      time_limit: number;
      max_score: number;
      questions: SafeQuestion[];
    }[];
  };
  save_attempt_answers: {
    Args: { p_attempt_id: string; p_answers: AnswerInput[] };
    Returns: number;
  };
  finalize_attempt: {
    Args: { p_attempt_id: string; p_answers?: AnswerInput[] };
    Returns: FinalizeResult[];
  };
  verify_payment_admin: {
    Args: { p_payment_id: string; p_is_valid: boolean; p_notes?: string };
    Returns: { subscription_id: string; status: SubscriptionStatus; expires_at: string | null }[];
  };
  create_pending_payment: {
    Args: { p_plan_id: string };
    Returns: { payment_id: string; lynk_url: string | null }[];
  };
  get_dashboard_stats: {
    Args: Record<string, never>;
    Returns: {
      total_attempts: number;
      total_questions_answered: number;
      average_score: number;
      materials_completed: number;
      materials_total: number;
      current_streak: number;
    }[];
  };
}
