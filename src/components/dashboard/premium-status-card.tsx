import { AlertTriangle, Crown, Sparkles } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/constants";
import { formatDateLong } from "@/lib/utils";
import type { SubscriptionInfo } from "@/types/database";

/**
 * Status Premium di dashboard (Bagian 8).
 * Sumber data: subscriptions di database (status ACTIVE + expires_at),
 * BUKAN flag frontend.
 */
export function PremiumStatusCard({ subscription }: { subscription: SubscriptionInfo }) {
  const { is_premium: isPremium, state, expires_at: expiresAt, days_remaining: daysRemaining } =
    subscription;

  // Premium aktif (lifetime)
  if (isPremium && expiresAt === null) {
    return (
      <Shell tone="premium" icon={Crown}>
        <div>
          <p className="fw-bold mb-1">Premium Aktif — Paket Selamanya</p>
          <p className="small text-muted-pal mb-0">
            Kamu punya akses penuh ke seluruh materi, latihan, simulasi, dan modul tanpa batas
            waktu.
          </p>
        </div>
      </Shell>
    );
  }

  // Premium hampir habis
  if (state === "EXPIRING_SOON") {
    return (
      <Shell tone="warning" icon={AlertTriangle}>
        <div className="flex-grow-1">
          <p className="fw-bold mb-1">
            Premium kamu akan berakhir dalam {daysRemaining ?? 0} hari.
          </p>
          <p className="small text-muted-pal mb-0">
            Berlaku sampai {formatDateLong(expiresAt)}. Perpanjang agar akses belajar tidak
            terputus.
          </p>
        </div>
        <Link href={ROUTES.premium} className="btn btn-pal btn-sm flex-shrink-0">
          <Crown size={15} aria-hidden="true" />
          Perpanjang Premium
        </Link>
      </Shell>
    );
  }

  // Premium aktif normal
  if (isPremium) {
    return (
      <Shell tone="premium" icon={Crown}>
        <div className="flex-grow-1">
          <p className="fw-bold mb-1">Premium Aktif</p>
          <p className="small text-muted-pal mb-0">
            Berlaku sampai: {formatDateLong(expiresAt)}
          </p>
        </div>
        <Link
          href={ROUTES.premium}
          className="btn btn-pal-soft btn-sm flex-shrink-0"
        >
          Kelola Paket
        </Link>
      </Shell>
    );
  }

  // Menunggu verifikasi pembayaran
  if (state === "PENDING") {
    return (
      <Shell tone="warning" icon={AlertTriangle}>
        <div className="flex-grow-1">
          <p className="fw-bold mb-1">Pembayaranmu sedang diverifikasi</p>
          <p className="small text-muted-pal mb-0">
            Premium akan aktif otomatis setelah admin memverifikasi pembayaranmu. Biasanya kurang
            dari 1×24 jam.
          </p>
        </div>
        <Link href={ROUTES.premium} className="btn btn-pal-outline btn-sm flex-shrink-0">
          Lihat Status
        </Link>
      </Shell>
    );
  }

  // Expired
  if (state === "EXPIRED") {
    return (
      <Shell tone="warning" icon={AlertTriangle}>
        <div className="flex-grow-1">
          <p className="fw-bold mb-1">Masa Premium kamu telah berakhir.</p>
          <p className="small text-muted-pal mb-0">
            Aktifkan kembali untuk membuka seluruh materi, simulasi, dan modul paket.
          </p>
        </div>
        <Link href={ROUTES.premium} className="btn btn-pal btn-sm flex-shrink-0">
          <Crown size={15} aria-hidden="true" />
          Aktifkan Kembali
        </Link>
      </Shell>
    );
  }

  // Free plan (default)
  return (
    <Shell tone="free" icon={Sparkles}>
      <div className="flex-grow-1">
        <p className="fw-bold mb-1">Free Plan</p>
        <p className="small text-muted-pal mb-0">
          Nikmati fitur gratis Palisademy atau upgrade untuk membuka seluruh konten.
        </p>
      </div>
      <Link href={ROUTES.premium} className="btn btn-pal btn-sm flex-shrink-0">
        <Crown size={15} aria-hidden="true" />
        Upgrade Premium
      </Link>
    </Shell>
  );
}

function Shell({
  tone,
  icon: Icon,
  children,
}: {
  tone: "premium" | "free" | "warning";
  icon: typeof Crown;
  children: React.ReactNode;
}) {
  return (
    <section
      className="pal-card d-flex flex-column flex-md-row align-items-md-center gap-3"
      aria-label="Status langganan"
      style={{
        background:
          tone === "premium"
            ? "linear-gradient(135deg, rgba(108,75,244,.08), rgba(79,140,255,.08))"
            : tone === "warning"
              ? "#fffbf2"
              : "#fff",
        borderColor:
          tone === "premium" ? "#ddd3ff" : tone === "warning" ? "#ffe3ad" : undefined,
      }}
    >
      <div className="d-flex align-items-center gap-3 flex-grow-1 w-100">
        <span
          className={`pal-icon-badge ${tone === "premium" ? "pal-icon-badge--gradient" : ""}`}
          style={
            tone === "warning"
              ? { background: "#fff6e6", color: "#a35b00" }
              : tone === "free"
                ? { background: "#F8F7FC", color: "#6B6B7A" }
                : undefined
          }
          aria-hidden="true"
        >
          <Icon size={20} />
        </span>
        {children}
      </div>
    </section>
  );
}
