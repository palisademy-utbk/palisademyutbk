import type { PropsWithChildren } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";

import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { isDemoMode } from "@/lib/env";

import { metadata, viewport } from "./metadata";

import "@/styles/bootstrap.scss";
import "@/styles/globals.scss";

export { metadata, viewport };

/**
 * Font: Plus Jakarta Sans (Bagian 3). Dimuat lewat next/font agar self-hosted,
 * tidak menambah request eksternal, dan konsisten di semua halaman.
 */
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-inter",
});

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body>
        <a href="#konten-utama" className="pal-skip-link">
          Lompat ke konten utama
        </a>

        {isDemoMode ? <DemoModeBanner /> : null}

        {children}
      </body>
    </html>
  );
}

/**
 * Penanda mode pratinjau tanpa Supabase. Hilang otomatis setelah
 * NEXT_PUBLIC_SUPABASE_URL & anon key diisi (lihat src/lib/env.ts).
 */
function DemoModeBanner() {
  return (
    <div
      role="status"
      style={{
        background: "linear-gradient(135deg,#6C4BF4,#4F8CFF)",
        color: "#fff",
        fontSize: "0.8125rem",
        fontWeight: 600,
        textAlign: "center",
        padding: "0.5rem 1rem",
        lineHeight: 1.5,
      }}
    >
      Mode pratinjau (Supabase belum dihubungkan) — data yang tampil adalah data contoh. Isi
      <code style={{ color: "#fff" }}> .env.local </code>
      untuk memakai database sungguhan pada {APP_NAME} · {APP_TAGLINE}.
    </div>
  );
}
