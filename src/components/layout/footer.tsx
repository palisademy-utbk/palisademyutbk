import { Instagram, Music2, Youtube } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { APP_DESCRIPTION, APP_NAME, APP_TAGLINE_ALT } from "@/lib/constants";

/**
 * Footer publik (Bagian 10.1): brand, navigasi, legal, social placeholder.
 * Social link memakai href="#" sebagai placeholder — diisi pemilik project.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="pal-footer">
      <div className="pal-container">
        <div className="row g-4 g-lg-5">
          <div className="col-12 col-lg-4">
            <Brand tone="light" />
            <p className="pal-footer-desc">{APP_DESCRIPTION}</p>
            <p className="pal-footer-desc fw-semibold" style={{ color: "#fff" }}>
              {APP_TAGLINE_ALT}
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h2 className="pal-footer-title">Navigasi</h2>
            <ul className="list-unstyled d-grid gap-2 mb-0">
              <li><Link href="/#beranda">Beranda</Link></li>
              <li><Link href="/#fitur">Fitur</Link></li>
              <li><Link href="/#tentang">Tentang</Link></li>
              <li><Link href="/#bantuan">Bantuan</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h2 className="pal-footer-title">Belajar</h2>
            <ul className="list-unstyled d-grid gap-2 mb-0">
              <li><Link href="/tps">Tes Potensi Skolastik</Link></li>
              <li><Link href="/literasi">Tes Literasi</Link></li>
              <li><Link href="/modul">Modul Paket</Link></li>
              <li><Link href="/premium">Premium</Link></li>
            </ul>
          </div>

          <div className="col-12 col-lg-4">
            <h2 className="pal-footer-title">Legal & Sosial</h2>
            <ul className="list-unstyled d-grid gap-2 mb-3">
              <li><Link href="/privacy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms of Service</Link></li>
            </ul>
            <div className="d-flex gap-2">
              <a className="pal-social-link" href="#" aria-label="Instagram Palisademy">
                <Instagram size={17} aria-hidden="true" />
              </a>
              <a className="pal-social-link" href="#" aria-label="TikTok Palisademy">
                {/* Ikon musik mewakili TikTok (Lucide tidak menyediakan logo brand TikTok) */}
                <Music2 size={17} aria-hidden="true" />
              </a>
              <a className="pal-social-link" href="#" aria-label="YouTube Palisademy">
                <Youtube size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="pal-footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2">
          <span>© {year} {APP_NAME}. All rights reserved.</span>
          <span>Platform Latihan &amp; Persiapan SNBT</span>
        </div>
      </div>
    </footer>
  );
}
