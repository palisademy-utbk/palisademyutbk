import {
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  BookOpenText,
  CheckCircle2,
  Crown,
  Info,
  Layers,
  Lightbulb,
  Timer,
} from "lucide-react";
import Link from "next/link";

import { AuthShell } from "@/components/layout/auth-shell";
import { PricingCard } from "@/components/premium/pricing-card";
import { PageHeader } from "@/components/ui/page-header";
import { PremiumStatusCard } from "@/components/dashboard/premium-status-card";
import { ROUTES } from "@/lib/constants";
import { getShellData } from "@/lib/shell-data";
import { formatDateLong } from "@/lib/utils";
import { getSubscriptionPlans, getUserPayments } from "@/services/subscription-service";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Upgrade ke Premium",
  description:
    "Buka akses ke seluruh materi, latihan, simulasi, dan modul persiapan SNBT dengan Palisademy Premium.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Halaman /premium (Bagian 9).
 * Harga & URL Lynk.id dari database. Pembayaran dicatat PENDING; Premium hanya
 * aktif setelah admin memverifikasi pembayaran.
 */
export default async function PremiumPage() {
  const shell = await getShellData("/premium");
  const [plans, payments] = await Promise.all([
    getSubscriptionPlans(),
    getUserPayments(3),
  ]);

  const { subscription } = shell;

  const freePlan = plans.find((plan) => plan.price === 0);
  const paidPlans = plans.filter((plan) => plan.price > 0);
  const lifetimePlan = paidPlans.find((plan) => plan.duration_days === null);
  const featuredId = (lifetimePlan ?? paidPlans[paidPlans.length - 1])?.id;

  const commonFeatures = [
    { label: "Seluruh materi & cara cepat", included: true },
    { label: "Semua latihan soal tanpa batas plan", included: true },
    { label: "Seluruh tes simulasi", included: true },
    { label: "Modul Paket 2 & Paket 3", included: true },
    { label: "Statistik lengkap & analisis performa", included: true },
    { label: "Riwayat latihan tanpa batas", included: true },
  ];

  const freeFeatures = [
    { label: "Materi gratis pilihan", included: true },
    { label: "Latihan soal gratis (10 soal per sesi)", included: true },
    { label: "Modul Paket 1", included: true },
    { label: "Statistik dasar", included: true },
    { label: "Seluruh materi premium & cara cepat", included: false },
    { label: "Modul Paket 2 & 3", included: false },
  ];

  return (
    <AuthShell
      fullName={shell.profile.full_name ?? shell.user.full_name}
      email={shell.user.email}
      avatarUrl={shell.profile.avatar_url ?? shell.user.avatar_url}
      isPremium={subscription.is_premium}
      notifications={shell.notifications}
      currentPath="/premium"
    >
      <PageHeader
        eyebrow={
          <span className="pal-eyebrow">
            <Crown size={13} aria-hidden="true" />
            Palisademy Premium
          </span>
        }
        title="Upgrade ke Palisademy Premium"
        description="Buka akses ke seluruh materi, latihan, simulasi, dan modul persiapan SNBT."
        crumbs={[{ label: "Dashboard", href: ROUTES.dashboard }, { label: "Premium" }]}
      />

      <div className="d-grid gap-4 mb-4">
        <PremiumStatusCard subscription={subscription} />

        {payments.some((payment) => (payment as { payment_status?: string }).payment_status === "PENDING") ? (
          <div
            className="pal-card d-flex align-items-start gap-3"
            style={{ background: "#fff6e6", borderColor: "#ffe3ad" }}
            role="status"
          >
            <span className="pal-icon-badge" style={{ background: "#fff", color: "#a35b00" }} aria-hidden="true">
              <AlertTriangle size={18} />
            </span>
            <div>
              <p className="fw-bold mb-1">Ada pembayaran yang sedang diverifikasi</p>
              <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
                Premium akan aktif otomatis setelah admin memverifikasi pembayaranmu. Kamu tidak
                perlu melakukan apa pun lagi — kembali ke halaman ini untuk melihat statusnya.
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* Pricing cards */}
      {plans.length === 0 ? (
        <div className="pal-card" role="status">
          <p className="fw-bold mb-1">Paket langganan belum tersedia</p>
          <p className="small text-muted-pal mb-0">
            Data paket diambil dari tabel <code>subscription_plans</code>. Jalankan seed data
            Supabase untuk menampilkan paket Free, Premium 60 Hari, dan Premium Selamanya.
          </p>
        </div>
      ) : (
        <div className="row g-3 g-lg-4 align-items-stretch">
          {freePlan ? (
            <div className="col-12 col-lg-4">
              <PricingCard
                plan={freePlan}
                isCurrent={!subscription.is_premium}
                features={freeFeatures}
              />
            </div>
          ) : null}

          {paidPlans.map((plan) => (
            <div key={plan.id} className="col-12 col-lg-4">
              <PricingCard
                plan={plan}
                featured={plan.id === featuredId}
                isCurrent={subscription.is_premium && subscription.plan_slug === plan.slug}
                features={commonFeatures}
              />
            </div>
          ))}
        </div>
      )}

      {/* Cara kerja pembayaran */}
      <section className="pal-card mt-4 mt-lg-5" aria-labelledby="judul-cara-bayar">
        <h2 id="judul-cara-bayar" className="h5 fw-bold mb-1">
          Cara pembelian Premium
        </h2>
        <p className="small text-muted-pal mb-4" style={{ lineHeight: 1.7 }}>
          Pembayaran diproses di luar Palisademy melalui Lynk.id. Kami hanya mencatat,
          memverifikasi, dan memberi akses — sehingga tidak ada data kartu yang disimpan di sini.
        </p>

        <ol className="list-unstyled d-grid gap-3 mb-0">
          {[
            {
              icon: Crown,
              title: "Pilih paket & klik Beli Sekarang",
              description: "Harga dan tautan pembayaran diambil langsung dari database Palisademy.",
            },
            {
              icon: BadgeCheck,
              title: "Selesaikan pembayaran di Lynk.id",
              description: "Kamu diarahkan ke halaman Lynk.id. Simpan bukti transfer/nomor transaksi.",
            },
            {
              icon: Info,
              title: "Pembayaran diverifikasi admin",
              description:
                "Status pembayaran tercatat PENDING lebih dulu. Premium aktif setelah verifikasi selesai.",
            },
            {
              icon: CheckCircle2,
              title: "Premium aktif otomatis",
              description:
                "Masa berlaku dihitung sejak verifikasi: paket 60 hari berakhir setelah 60 hari, paket selamanya tanpa batas.",
            },
          ].map((step, index) => (
            <li key={step.title} className="d-flex align-items-start gap-3">
              <span className="pal-material-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex-grow-1">
                <p className="fw-bold mb-1 d-flex align-items-center gap-2">
                  <step.icon size={15} className="text-primary-pal" aria-hidden="true" />
                  {step.title}
                </p>
                <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Yang didapatkan */}
      <section className="mt-4 mt-lg-5" aria-labelledby="judul-manfaat">
        <h2 id="judul-manfaat" className="h5 fw-bold mb-3">
          Yang kamu dapatkan dengan Premium
        </h2>
        <div className="row g-3">
          {[
            { icon: BookOpenText, title: "Seluruh materi", text: "Termasuk materi premium dan bagian cara cepat di tiap topik." },
            { icon: Lightbulb, title: "Cara cepat & tips", text: "Strategi praktis untuk memangkas waktu pengerjaan soal." },
            { icon: Layers, title: "Semua modul paket", text: "Paket 2 dan Paket 3 dengan kumpulan soal tersendiri." },
            { icon: Timer, title: "Semua tes simulasi", text: "Simulasi tambahan dengan timer dan skor hingga 1000." },
            { icon: BarChart3, title: "Statistik lengkap", text: "Analisis performa, riwayat skor, dan grafik perkembangan." },
            { icon: Crown, title: "Akses tanpa batas", text: "Paket selamanya tidak perlu diperpanjang lagi." },
          ].map((benefit) => (
            <div key={benefit.title} className="col-12 col-sm-6 col-xl-4">
              <div className="pal-card pal-card--hover h-100">
                <span className="pal-icon-badge" aria-hidden="true">
                  <benefit.icon size={18} />
                </span>
                <h3 className="h6 fw-bold mt-3 mb-2">{benefit.title}</h3>
                <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
                  {benefit.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {subscription.is_premium && subscription.expires_at ? (
        <p className="small text-muted-pal mt-4 mb-0">
          Premium kamu berlaku sampai {formatDateLong(subscription.expires_at)}.
        </p>
      ) : null}

      <p className="small text-muted-pal mt-4 mb-0">
        Sudah membayar tapi Premium belum aktif? Pembayaran diverifikasi manual oleh tim
        Palisademy.{" "}
        <Link href={ROUTES.dashboard} className="fw-semibold">
          Kembali ke dashboard
        </Link>{" "}
        untuk melihat status terkini.
      </p>
    </AuthShell>
  );
}
