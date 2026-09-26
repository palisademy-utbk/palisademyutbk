import { ArrowRight, PlayCircle, Sparkles } from "lucide-react";
import Link from "next/link";

import { HeroMockup } from "@/components/landing/hero-mockup";
import { ROUTES } from "@/lib/constants";

/**
 * Hero landing page (Bagian 10.1).
 * CTA utama: Mulai Belajar Gratis → /login (Google OAuth bila belum login).
 * CTA kedua: Lihat Fitur → #fitur.
 */
export function HeroSection() {
  return (
    <section id="beranda" className="pal-hero">
      <div className="pal-container pal-hero-inner">
        <div className="row align-items-center g-5">
          <div className="col-12 col-lg-6">
            <span className="pal-eyebrow pal-animate-in">
              <Sparkles size={14} aria-hidden="true" />
              Platform Latihan &amp; Persiapan SNBT
            </span>

            <h1 className="pal-hero-title mt-3 pal-animate-in pal-delay-1">
              Persiapkan SNBT dengan{" "}
              <span className="pal-text-gradient">Cara yang Lebih Cerdas.</span>
            </h1>

            <p className="pal-hero-subtitle pal-animate-in pal-delay-2">
              Pelajari materi, kuasai strategi mengerjakan soal, dan uji kemampuanmu melalui
              latihan serta simulasi SNBT di Palisademy.
            </p>

            <div className="pal-hero-cta pal-animate-in pal-delay-3">
              <Link href={ROUTES.login} className="btn btn-pal btn-lg">
                Mulai Belajar Gratis
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="#fitur" className="btn btn-pal-outline btn-lg">
                <PlayCircle size={18} aria-hidden="true" />
                Lihat Fitur
              </Link>
            </div>

            <div className="pal-hero-stats pal-animate-in pal-delay-4">
              <div>
                <div className="pal-hero-stat-value">7</div>
                <div className="pal-hero-stat-label">Subtes SNBT lengkap</div>
              </div>
              <div>
                <div className="pal-hero-stat-value">1000</div>
                <div className="pal-hero-stat-label">Skor maksimum paket</div>
              </div>
              <div>
                <div className="pal-hero-stat-value">GRATIS</div>
                <div className="pal-hero-stat-label">Mulai tanpa kartu kredit</div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <HeroMockup />
          </div>
        </div>
      </div>
    </section>
  );
}
