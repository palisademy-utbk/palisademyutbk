import { AlertTriangle, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/lib/constants";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gagal Masuk",
  robots: { index: false, follow: false },
};

/** Halaman error autentikasi dengan pesan ramah (Bagian 10.16). */
export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;

  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="pal-navbar">
        <div className="pal-container">
          <div className="pal-navbar-inner">
            <Brand href={ROUTES.home} />
          </div>
        </div>
      </header>

      <main
        id="konten-utama"
        className="flex-grow-1 d-flex align-items-center justify-content-center pal-section"
        style={{ background: "var(--pal-bg-soft)" }}
      >
        <div className="pal-container d-flex justify-content-center">
          <div className="pal-auth-card text-center pal-animate-in" style={{ maxWidth: 460 }}>
            <span
              className="pal-state-icon mx-auto"
              style={{ color: "#d33b57" }}
              aria-hidden="true"
            >
              <AlertTriangle size={26} />
            </span>
            <h1 className="h4 fw-bold mt-3 mb-2">Proses masuk belum berhasil</h1>
            <p className="small text-muted-pal mb-4" style={{ lineHeight: 1.7 }}>
              {message ??
                "Terjadi kesalahan saat masuk dengan Google. Silakan coba lagi dalam beberapa saat."}
            </p>
            <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
              <Link href={ROUTES.login} className="btn btn-pal">
                Coba Masuk Lagi
              </Link>
              <Link href={ROUTES.home} className="btn btn-pal-outline">
                <ArrowLeft size={16} aria-hidden="true" />
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
