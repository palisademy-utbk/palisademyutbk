import { DEMO_PLANS } from "@/lib/demo-data";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AccessLevel, SubscriptionInfo, SubscriptionPlanRow } from "@/types/database";

/**
 * Service layer Premium & pembayaran Lynk.id (Bagian 7, 8, 9).
 *
 * SUMBER KEBENARAN STATUS PREMIUM HANYA DATABASE:
 *   subscriptions.status = 'ACTIVE' DAN (expires_at IS NULL ATAU expires_at > now())
 * Tidak ada localStorage, tidak ada flag frontend, tidak ada aktivasi lewat
 * halaman /premium/success.
 */

const EMPTY_SUBSCRIPTION: SubscriptionInfo = {
  is_premium: false,
  state: "NONE",
  plan_name: null,
  plan_slug: null,
  started_at: null,
  expires_at: null,
  days_remaining: null,
  subscription_id: null,
  pending_payment: false,
};

/**
 * Toggle demo (HANYA pratinjau tanpa Supabase) untuk melihat tampilan Premium.
 *
 * Disimpan sebagai cookie, bukan variabel memori: pada dev server Next.js tiap
 * rute/server action punya module graph sendiri, sehingga state memori tidak
 * terlihat konsisten antar halaman. Cookie dibaca lewat `cookies()` dan hanya
 * dihormati bila isDemoMode — saat Supabase terkonfigurasi nilainya diabaikan
 * total, jadi status Premium sungguhan tetap hanya berasal dari database.
 */
export const DEMO_PREMIUM_COOKIE = "palisademy_demo_premium";

/** Membaca toggle demo dari cookie request saat ini (false bila tidak ada). */
export async function getDemoPremiumOverride(): Promise<boolean> {
  if (!isDemoMode) return false;
  try {
    const { cookies } = await import("next/headers");
    const store = await cookies();
    return store.get(DEMO_PREMIUM_COOKIE)?.value === "1";
  } catch {
    // Di luar konteks request (mis. build) tidak ada cookie.
    return false;
  }
}

/** getUserSubscription(userId) — Bagian 8 */
export async function getUserSubscription(userId?: string): Promise<SubscriptionInfo> {
  if (isDemoMode) {
    if (await getDemoPremiumOverride()) {
      return {
        is_premium: true,
        state: "ACTIVE",
        plan_name: "Premium Selamanya",
        plan_slug: "premium-selamanya",
        started_at: new Date().toISOString(),
        expires_at: null, // lifetime
        days_remaining: null,
        subscription_id: "demo-subscription",
        pending_payment: false,
      };
    }
    return EMPTY_SUBSCRIPTION;
  }

  if (!isSupabaseConfigured) return EMPTY_SUBSCRIPTION;

  const supabase = await createSupabaseServerClient();
  const uid = userId ?? (await supabase.auth.getUser()).data.user?.id;
  if (!uid) return EMPTY_SUBSCRIPTION;

  const { data, error } = await supabase.rpc("get_user_subscription", { p_user_id: uid });

  if (error) {
    console.error("[subscription-service] get_user_subscription gagal:", error.message);
    return EMPTY_SUBSCRIPTION;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return EMPTY_SUBSCRIPTION;

  return {
    is_premium: Boolean(row.is_premium),
    state: row.state,
    plan_name: row.plan_name ?? null,
    plan_slug: row.plan_slug ?? null,
    started_at: row.started_at ?? null,
    expires_at: row.expires_at ?? null,
    days_remaining: row.days_remaining ?? null,
    subscription_id: row.subscription_id ?? null,
    pending_payment: Boolean(row.pending_payment),
  };
}

/** isPremiumUser(userId) — Bagian 8 */
export async function isPremiumUser(userId?: string): Promise<boolean> {
  if (isDemoMode) return getDemoPremiumOverride();
  if (!isSupabaseConfigured) return false;

  const supabase = await createSupabaseServerClient();
  const uid = userId ?? (await supabase.auth.getUser()).data.user?.id;
  if (!uid) return false;

  const { data, error } = await supabase.rpc("is_premium_user", { p_user_id: uid });
  if (error) {
    console.error("[subscription-service] is_premium_user gagal:", error.message);
    return false;
  }
  return Boolean(data);
}

/**
 * canAccessContent(userId, accessLevel) — Bagian 8
 * FREE selalu boleh; PREMIUM butuh langganan ACTIVE & belum kedaluwarsa.
 */
export async function canAccessContent(
  accessLevel: AccessLevel,
  userId?: string,
): Promise<boolean> {
  if (accessLevel === "FREE") return true;
  if (isDemoMode) return getDemoPremiumOverride();
  if (!isSupabaseConfigured) return false;

  const supabase = await createSupabaseServerClient();
  const uid = userId ?? (await supabase.auth.getUser()).data.user?.id;
  if (!uid) return false;

  const { data, error } = await supabase.rpc("can_access_content", {
    p_access_level: accessLevel,
    p_user_id: uid,
  });
  if (error) {
    console.error("[subscription-service] can_access_content gagal:", error.message);
    return false;
  }
  return Boolean(data);
}

/** Katalog paket (harga & lynk_url dari database — bukan hardcode). */
export async function getSubscriptionPlans(): Promise<SubscriptionPlanRow[]> {
  if (isDemoMode) return DEMO_PLANS as unknown as SubscriptionPlanRow[];
  if (!isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("is_active", true)
    .order("order_number", { ascending: true });

  if (error) {
    console.error("[subscription-service] getSubscriptionPlans gagal:", error.message);
    return [];
  }
  return (data as SubscriptionPlanRow[]) ?? [];
}

export const LYNK_URL_PLACEHOLDER = "URL_LYNK_ID_DISINI";

/** true bila URL Lynk.id sudah diisi pemilik project (bukan placeholder). */
export function isLynkUrlConfigured(lynkUrl: string | null | undefined): boolean {
  if (!lynkUrl) return false;
  const trimmed = lynkUrl.trim();
  return trimmed.length > 0 && trimmed !== LYNK_URL_PLACEHOLDER && trimmed.startsWith("http");
}

export interface PendingPaymentResult {
  ok: boolean;
  paymentId: string | null;
  lynkUrl: string | null;
  configured: boolean;
  message: string | null;
}

/**
 * Mencatat pembayaran PENDING lalu mengembalikan lynk_url dari database.
 *
 * Bagian 0 poin 5 & 6: fungsi ini TIDAK mengaktifkan Premium dan TIDAK
 * mengarang URL. Premium baru aktif setelah admin memverifikasi pembayaran.
 */
export async function createPendingPayment(planId: string): Promise<PendingPaymentResult> {
  if (isDemoMode || !isSupabaseConfigured) {
    return {
      ok: false,
      paymentId: null,
      lynkUrl: LYNK_URL_PLACEHOLDER,
      configured: false,
      message:
        "Pembayaran belum dikonfigurasi. Hubungkan Supabase lalu isi lynk_url pada tabel subscription_plans.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("create_pending_payment", { p_plan_id: planId });

  if (error) {
    console.error("[subscription-service] create_pending_payment gagal:", error.message);
    return {
      ok: false,
      paymentId: null,
      lynkUrl: null,
      configured: false,
      message: "Gagal menyiapkan pembayaran. Silakan coba lagi.",
    };
  }

  const row = Array.isArray(data) ? data[0] : data;
  const lynkUrl: string | null = row?.lynk_url ?? null;
  const configured = Boolean(row?.is_configured) && isLynkUrlConfigured(lynkUrl);

  return {
    ok: configured,
    paymentId: row?.payment_id ?? null,
    lynkUrl,
    configured,
    message: configured
      ? null
      : "Pembayaran untuk paket ini belum dikonfigurasi pemilik Palisademy. Silakan coba lagi nanti.",
  };
}

/** Pembayaran milik user (untuk halaman status /premium). */
export async function getUserPayments(limit = 5) {
  if (isDemoMode || !isSupabaseConfigured) return [];

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("payments")
    .select("*, subscription_plans(name, slug, price, duration_days)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[subscription-service] getUserPayments gagal:", error.message);
    return [];
  }
  return data ?? [];
}
