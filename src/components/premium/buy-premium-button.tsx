"use client";

import { AlertTriangle, ArrowUpRight, Crown, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buyPremiumAction } from "@/app/premium/actions";
import { ROUTES } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";

/**
 * Tombol "Beli Sekarang" (Bagian 9).
 *
 * - URL tujuan diambil dari database (subscription_plans.lynk_url).
 * - Pembayaran dicatat PENDING lebih dulu, lalu user diarahkan ke Lynk.id.
 * - Bila lynk_url masih placeholder, tampilkan pesan bahwa pembayaran belum
 *   dikonfigurasi — TIDAK membuat URL palsu dan TIDAK mengaktifkan Premium.
 */
export function BuyPremiumButton({
  planId,
  planName,
  price,
  lynkConfigured,
  size = "md",
}: {
  planId: string;
  planName: string;
  price: number;
  lynkConfigured: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const sizeClass = size === "lg" ? "btn-lg" : size === "sm" ? "btn-sm" : "";

  async function handleBuy() {
    if (!lynkConfigured) {
      setMessage(
        "Pembayaran untuk paket ini belum dikonfigurasi pemilik Palisademy. URL Lynk.id masih kosong/placeholder, jadi kami tidak bisa mengarahkanmu ke halaman pembayaran.",
      );
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const result = await buyPremiumAction(planId);

      if (result.ok && result.lynkUrl) {
        // Catat bahwa user sedang menuju halaman sukses untuk verifikasi.
        sessionStorage.setItem("palisademy:pending-plan", planName);
        window.location.href = result.lynkUrl;
        return;
      }

      setMessage(result.message ?? "Gagal menyiapkan pembayaran. Silakan coba lagi.");
    } catch {
      setMessage("Terjadi kesalahan saat menyiapkan pembayaran. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="d-grid gap-2">
      <button
        type="button"
        className={`btn btn-pal w-100 ${sizeClass}`}
        onClick={handleBuy}
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? (
          <Loader2 size={16} className="btn-spinner pal-spin" aria-hidden="true" />
        ) : (
          <Crown size={16} aria-hidden="true" />
        )}
        {loading ? "Menyiapkan pembayaran..." : `Beli Sekarang · ${formatRupiah(price)}`}
      </button>

      {lynkConfigured ? (
        <p className="small text-muted-pal text-center mb-0">
          Kamu akan diarahkan ke Lynk.id untuk menyelesaikan pembayaran.
          <ArrowUpRight size={12} aria-hidden="true" />
        </p>
      ) : (
        <p className="small text-center mb-0" style={{ color: "#a35b00" }}>
          URL pembayaran belum diisi pada paket ini.
        </p>
      )}

      {message ? (
        <div
          className="alert d-flex align-items-start gap-2 py-2 px-3 mb-0"
          role="alert"
          style={{
            background: "#fff6e6",
            border: "1px solid #ffe3ad",
            color: "#a35b00",
            borderRadius: 12,
            fontSize: "0.8125rem",
            lineHeight: 1.6,
          }}
        >
          <AlertTriangle size={15} className="mt-1 flex-shrink-0" aria-hidden="true" />
          <span>
            {message}{" "}
            <button
              type="button"
              className="btn btn-link btn-sm p-0 align-baseline"
              style={{ fontSize: "0.8125rem", fontWeight: 600 }}
              onClick={() => router.refresh()}
            >
              Muat ulang status
            </button>{" "}
            ·{" "}
            <a href={ROUTES.dashboard} className="fw-semibold">
              kembali ke dashboard
            </a>
          </span>
        </div>
      ) : null}
    </div>
  );
}
