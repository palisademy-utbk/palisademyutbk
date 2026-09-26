"use server";

import { isLynkUrlConfigured } from "@/services/subscription-service";
import { createPendingPayment } from "@/services/subscription-service";

/**
 * Server action pembelian Premium via Lynk.id (Bagian 9).
 *
 * Yang dilakukan:
 *  1. catat pembayaran PENDING di tabel `payments`
 *  2. kembalikan lynk_url yang tersimpan di `subscription_plans`
 *
 * Yang TIDAK dilakukan (Bagian 0 poin 5 & 6):
 *  - mengaktifkan Premium (hanya setelah admin memverifikasi pembayaran)
 *  - mengarang URL bila lynk_url masih placeholder 'URL_LYNK_ID_DISINI'
 */

export interface BuyPremiumResult {
  ok: boolean;
  lynkUrl?: string | null;
  paymentId?: string | null;
  message?: string;
}

export async function buyPremiumAction(planId: string): Promise<BuyPremiumResult> {
  if (!planId) {
    return { ok: false, message: "Paket tidak valid." };
  }

  const payment = await createPendingPayment(planId);

  if (!payment.ok || !isLynkUrlConfigured(payment.lynkUrl)) {
    return {
      ok: false,
      paymentId: payment.paymentId,
      lynkUrl: null,
      message:
        payment.message ??
        "Pembayaran untuk paket ini belum dikonfigurasi. URL Lynk.id masih berupa placeholder.",
    };
  }

  return { ok: true, lynkUrl: payment.lynkUrl, paymentId: payment.paymentId };
}
