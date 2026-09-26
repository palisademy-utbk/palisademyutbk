"use server";

import { getAttemptReview } from "@/services/attempt-service";
import type { QuestionReview } from "@/types/database";

/**
 * Server action pembahasan riwayat (Bagian 10.13).
 * Dibungkus sebagai Server Action karena tombol "Lihat Pembahasan" adalah
 * komponen klien; kunci jawaban & pembahasan TIDAK dikirim ke browser sebelum
 * user benar-benar membukanya, dan RPC `get_attempt_review` memverifikasi
 * kepemilikan attempt di sisi server.
 */
export async function getAttemptReviewAction(
  attemptId: string,
): Promise<{ ok: boolean; questions?: QuestionReview[]; message?: string }> {
  if (!attemptId) return { ok: false, message: "Sesi latihan tidak valid." };

  const review = await getAttemptReview(attemptId);

  if (!review) {
    return { ok: false, message: "Pembahasan untuk sesi ini tidak tersedia." };
  }

  return { ok: true, questions: review.questions };
}
