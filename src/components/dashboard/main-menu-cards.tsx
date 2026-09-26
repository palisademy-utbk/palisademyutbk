import { ArrowRight, BookMarked, Brain, Package } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib/constants";

/**
 * 3 Card Menu Utama dashboard (Bagian 10.2):
 * TPS, Tes Literasi, Modul Paket Latihan.
 */

const MENU = [
  {
    href: ROUTES.tps,
    icon: Brain,
    title: "Tes Potensi Skolastik",
    description:
      "Latih kemampuan penalaran, pemahaman bahasa, dan kemampuan kuantitatif.",
    cta: "Mulai Belajar",
    tone: "purple" as const,
  },
  {
    href: ROUTES.literasi,
    icon: BookMarked,
    title: "Tes Literasi",
    description:
      "Tingkatkan kemampuan memahami teks, menarik kesimpulan, dan memecahkan masalah.",
    cta: "Mulai Belajar",
    tone: "blue" as const,
  },
  {
    href: ROUTES.modul,
    icon: Package,
    title: "Modul Paket Latihan",
    description:
      "Uji kemampuanmu melalui paket soal lengkap dengan sistem penilaian hingga 1000.",
    cta: "Lihat Paket",
    tone: "purple" as const,
  },
];

export function MainMenuCards() {
  return (
    <section aria-labelledby="judul-menu-belajar">
      <h2 id="judul-menu-belajar" className="h5 fw-bold mb-3">
        Mulai dari mana hari ini?
      </h2>
      <div className="row g-3 g-lg-4">
        {MENU.map((item, index) => (
          <div key={item.href} className="col-12 col-lg-4">
            <Link
              href={item.href}
              className={`pal-card pal-card--hover pal-card--interactive pal-animate-in pal-delay-${index + 1}`}
            >
              <span
                className={`pal-icon-badge ${item.tone === "blue" ? "pal-icon-badge--blue" : ""}`}
                aria-hidden="true"
              >
                <item.icon size={20} />
              </span>
              <h3 className="h6 fw-bold mt-3 mb-2">{item.title}</h3>
              <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
                {item.description}
              </p>
              <span className="btn btn-pal-soft btn-sm w-100">
                {item.cta}
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
