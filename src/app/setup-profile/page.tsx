import { Sparkles } from "lucide-react";
import { redirect } from "next/navigation";

import { Brand } from "@/components/layout/brand";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireSession } from "@/lib/auth-guard";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { isDemoMode } from "@/lib/env";

import { submitProfileAction } from "./actions";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lengkapi Profilmu",
  description: `Lengkapi nama, asal sekolah, dan provinsi untuk memulai belajar di ${APP_NAME}.`,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Setup Profile — "Lengkapi Profilmu" (Bagian 5).
 * Hanya muncul SEKALI setelah login pertama. Middleware juga mengarahkan
 * user yang profilnya sudah lengkap ke /dashboard.
 */
export default async function SetupProfilePage() {
  if (isDemoMode) {
    // Pada mode pratinjau tanpa Supabase, profil demo sudah lengkap.
    redirect(ROUTES.dashboard);
  }

  const { user, profile } = await requireSession();

  if (profile?.is_complete) {
    redirect(ROUTES.dashboard);
  }

  const steps = [
    "Simpan progress materi dan latihan",
    "Rekam riwayat serta skor simulasi",
    "Tampilkan statistik perkembangan belajar",
  ];

  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="pal-navbar">
        <div className="pal-container">
          <div className="pal-navbar-inner">
            <Brand href={ROUTES.dashboard} />
            <span className="pal-eyebrow d-none d-sm-inline-flex">
              <Sparkles size={13} aria-hidden="true" />
              Langkah 1 dari 1
            </span>
          </div>
        </div>
      </header>

      <main
        id="konten-utama"
        className="flex-grow-1 d-flex align-items-center pal-section"
        style={{ background: "linear-gradient(180deg,#F8F7FC 0%,#FFFFFF 100%)" }}
      >
        <div className="pal-container">
          <div className="row justify-content-center g-4 g-lg-5 align-items-center">
            <div className="col-12 col-lg-5">
              <span className="pal-eyebrow">Selamat datang 👋</span>
              <h1 className="pal-section-title mt-3">Lengkapi Profilmu</h1>
              <p className="pal-section-subtitle">
                Kami hanya menanyakan ini sekali. Data berikut dipakai untuk menyesuaikan
                pengalaman belajarmu di {APP_NAME}.
              </p>

              <ul className="list-unstyled d-grid gap-2 mt-4">
                {steps.map((step) => (
                  <li key={step} className="d-flex align-items-start gap-2 small">
                    <span
                      aria-hidden="true"
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 999,
                        background: "var(--pal-primary-soft)",
                        color: "var(--pal-primary-dark)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        fontSize: "0.6875rem",
                        flex: "0 0 auto",
                        marginTop: 1,
                      }}
                    >
                      ✓
                    </span>
                    <span className="text-muted-pal">{step}</span>
                  </li>
                ))}
              </ul>

              <div className="pal-card mt-4" style={{ background: "var(--pal-bg-soft)" }}>
                <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
                  Masuk sebagai{" "}
                  <strong className="text-body-pal">{user.email ?? "akun Google kamu"}</strong>.
                  Nama dan foto profil diambil otomatis dari Google dan bisa kamu ubah kapan saja
                  di Pengaturan.
                </p>
              </div>
            </div>

            <div className="col-12 col-lg-6 col-xl-5">
              <div className="pal-auth-card pal-animate-in" style={{ maxWidth: "100%" }}>
                <h2 className="h5 fw-bold mb-1">Data Diri</h2>
                <p className="small text-muted-pal mb-4">
                  Semua field wajib diisi agar dashboard-mu siap digunakan.
                </p>

                <ProfileForm
                  action={submitProfileAction}
                  submitLabel="Simpan & Mulai Belajar"
                  submittingLabel="Menyimpan profil..."
                  defaultValues={{
                    fullName: profile?.full_name ?? user.full_name ?? "",
                    school: profile?.school ?? "",
                    province: profile?.province ?? "",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
