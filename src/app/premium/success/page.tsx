import { ArrowRight, CheckCircle2, Clock3, Info, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { AuthShell } from "@/components/layout/auth-shell";
import { PremiumStatusCard } from "@/components/dashboard/premium-status-card";
import { ROUTES } from "@/lib/constants";
import { getShellData } from "@/lib/shell-data";
import { getUserPayments } from "@/services/subscription-service";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pembayaran Sedang Diverifikasi",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Halaman kembali dari Lynk.id (Bagian 9).
 *
 * PENTING (Bagian 0 poin 5): membuka halaman ini TIDAK mengaktifkan Premium.
 * Halaman hanya menampilkan status verifikasi; aktivasi terjadi setelah admin
 * memverifikasi pembayaran (RPC verify_payment_admin).
 */
export default async function PremiumSuccessPage() {
  const shell = await getShellData(ROUTES.premiumSuccess);
  const payments = await getUserPayments(1);

  const latest = payments[0] as
    | { payment_status?: string; created_at?: string; amount?: number }
    | undefined;

  const isPaid = shell.subscription.is_premium;
  const isPending = latest?.payment_status === "PENDING" || shell.subscription.pending_payment;

  return (
    <AuthShell
      fullName={shell.profile.full_name ?? shell.user.full_name}
      email={shell.user.email}
      avatarUrl={shell.profile.avatar_url ?? shell.user.avatar_url}
      isPremium={shell.subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/premium"
    >
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="pal-card text-center pal-animate-in mb-4">
            <span
              className="pal-icon-badge pal-icon-badge--gradient mx-auto"
              style={{ width: 56, height: 56 }}
              aria-hidden="true"
            >
              {isPaid ? <CheckCircle2 size={24} /> : <Clock3 size={24} />}
            </span>

            <h1 className="h4 fw-bold mt-3 mb-2">
              {isPaid ? "Premium kamu sudah aktif 👑" : "Pembayaranmu sedang diverifikasi"}
            </h1>

            <p className="small text-muted-pal mx-auto mb-4" style={{ lineHeight: 1.75, maxWidth: "56ch" }}>
              {isPaid
                ? "Terima kasih! Seluruh materi, latihan, simulasi, dan modul paket sudah terbuka untuk akunmu."
                : "Terima kasih sudah kembali dari Lynk.id. Kami telah mencatat transaksi ini dengan status PENDING. Premium akan aktif otomatis setelah admin memverifikasi pembayaranmu — biasanya kurang dari 1×24 jam."}
            </p>

            {!isPaid ? (
              <div
                className="pal-card text-start mb-4"
                style={{ background: "var(--pal-bg-soft)", boxShadow: "none" }}
              >
                <p className="fw-bold mb-2 d-flex align-items-center gap-2">
                  <Info size={15} className="text-primary-pal" aria-hidden="true" />
                  Yang terjadi selanjutnya
                </p>
                <ol className="small text-muted-pal ps-3 mb-0" style={{ lineHeight: 1.9 }}>
                  <li>Admin mencocokkan pembayaranmu dengan data di Lynk.id.</li>
                  <li>
                    Setelah cocok, status pembayaran berubah menjadi PAID dan langganan menjadi
                    ACTIVE.
                  </li>
                  <li>
                    Masa berlaku dihitung sejak verifikasi: paket 60 hari berakhir setelah 60 hari,
                    paket selamanya tidak punya tanggal kedaluwarsa.
                  </li>
                  <li>Kamu akan menerima notifikasi di Palisademy saat Premium aktif.</li>
                </ol>
              </div>
            ) : null}

            <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
              <Link href={ROUTES.dashboard} className="btn btn-pal">
                Kembali ke Dashboard
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href={ROUTES.premium} className="btn btn-pal-outline">
                Lihat Status Paket
              </Link>
            </div>

            <p className="small text-muted-pal mt-3 mb-0 d-flex align-items-center justify-content-center gap-1">
              <ShieldCheck size={14} aria-hidden="true" />
              Halaman ini tidak mengaktifkan Premium secara otomatis — aktivasi hanya setelah
              pembayaran terverifikasi.
            </p>
          </div>

          <PremiumStatusCard subscription={shell.subscription} />

          {isPending && !isPaid ? (
            <p className="small text-muted-pal text-center mt-4 mb-0">
              Menyimpan bukti pembayaran? Kamu bisa mempercepat verifikasi dengan menyebutkan
              nomor transaksi saat menghubungi admin Palisademy.
            </p>
          ) : null}
        </div>
      </div>
    </AuthShell>
  );
}
