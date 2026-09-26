import { Compass } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { ROUTES } from "@/lib/constants";

/** Halaman 404 dengan CTA yang relevan (Bagian 10.16). */
export default function NotFound() {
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
          <div className="pal-state" style={{ maxWidth: 520, width: "100%", background: "#fff", borderStyle: "solid" }}>
            <span className="pal-state-icon mx-auto" aria-hidden="true">
              <Compass size={26} />
            </span>
            <h1 className="pal-state-title">Halaman tidak ditemukan</h1>
            <p className="pal-state-text">
              Halaman yang kamu cari tidak tersedia atau sudah dipindahkan. Coba mulai lagi dari
              dashboard atau jelajahi materi SNBT.
            </p>
            <div className="d-flex flex-wrap gap-2 justify-content-center">
              <Link href={ROUTES.dashboard} className="btn btn-pal">
                Ke Dashboard
              </Link>
              <Link href={ROUTES.home} className="btn btn-pal-outline">
                Beranda
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
