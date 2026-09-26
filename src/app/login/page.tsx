import { ArrowLeft, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { Footer } from "@/components/layout/footer";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { redirectIfAuthenticated } from "@/lib/auth-guard";
import { APP_NAME, APP_TAGLINE_ALT, ROUTES } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/env";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk",
  description: `Masuk ke ${APP_NAME} dengan akun Google untuk mulai latihan soal SNBT.`,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Halaman masuk (Bagian 5). Autentikasi HANYA Google OAuth via Supabase Auth —
 * tidak ada email/password, Facebook, atau GitHub (Bagian 0 poin 9).
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reason?: string; error?: string }>;
}) {
  await redirectIfAuthenticated();

  const params = await searchParams;
  const next = params.next && params.next.startsWith("/") ? params.next : null;
  const errorMessage =
    params.error === "oauth"
      ? "Gagal masuk dengan Google. Silakan coba lagi."
      : params.error === "config"
        ? "Konfigurasi Supabase belum lengkap. Periksa NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY pada .env.local."
        : null;

  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="pal-navbar">
        <div className="pal-container">
          <div className="pal-navbar-inner">
            <Brand href={ROUTES.home} />
            <Link href={ROUTES.home} className="btn btn-pal-outline btn-sm">
              <ArrowLeft size={15} aria-hidden="true" />
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </header>

      <main
        id="konten-utama"
        className="flex-grow-1 d-flex align-items-center justify-content-center pal-section"
        style={{ background: "linear-gradient(180deg,#F8F7FC 0%,#FFFFFF 100%)" }}
      >
        <div className="pal-container d-flex justify-content-center">
          <div className="pal-auth-card pal-animate-in">
            <div className="text-center mb-4">
              <span className="pal-icon-badge pal-icon-badge--gradient mx-auto" aria-hidden="true">
                <ShieldCheck size={20} />
              </span>
              <h1 className="h4 fw-bold mt-3 mb-2">Masuk ke {APP_NAME}</h1>
              <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
                Gunakan akun Google-mu untuk menyimpan progress belajar, riwayat latihan, dan
                skor simulasi.
              </p>
            </div>

            {errorMessage ? (
              <div
                className="alert alert-danger d-flex align-items-start gap-2 py-2 px-3"
                role="alert"
                style={{ borderRadius: 12, fontSize: "0.875rem" }}
              >
                <Loader2 size={16} className="mt-1 flex-shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            {params.reason === "auth" ? (
              <div
                className="alert d-flex align-items-start gap-2 py-2 px-3 mb-3"
                role="status"
                style={{
                  borderRadius: 12,
                  fontSize: "0.875rem",
                  background: "#F1EDFF",
                  color: "#4C2FD9",
                  border: "1px solid #ddd3ff",
                }}
              >
                <ShieldCheck size={16} className="mt-1 flex-shrink-0" aria-hidden="true" />
                <span>Kamu perlu masuk terlebih dahulu untuk membuka halaman itu.</span>
              </div>
            ) : null}

            <GoogleSignInButton next={next} disabled={!isSupabaseConfigured} />

            {!isSupabaseConfigured ? (
              <p className="small text-muted-pal mt-3 mb-0 text-center">
                Login Google belum aktif karena kredensial Supabase belum diisi pada{" "}
                <code>.env.local</code>.
              </p>
            ) : null}

            <hr className="pal-divider" />

            <ul className="list-unstyled d-grid gap-2 mb-0">
              {[
                "Masuk cepat, tanpa kata sandi untuk diingat",
                "Profil cukup dilengkapi sekali saat pertama masuk",
                "Data belajarmu tersimpan aman dan privat",
              ].map((item) => (
                <li key={item} className="d-flex align-items-start gap-2 small text-muted-pal">
                  <CheckCircle2
                    size={15}
                    className="text-primary-pal mt-1 flex-shrink-0"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <p className="small text-muted-pal text-center mt-4 mb-0">
              {APP_TAGLINE_ALT}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
