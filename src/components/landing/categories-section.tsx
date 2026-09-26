import { ArrowRight, BookMarked, Brain, Package } from "lucide-react";
import Link from "next/link";

import { PremiumBadge } from "@/components/ui/premium-badge";
import { ROUTES } from "@/lib/constants";

/**
 * Kategori utama (Bagian 10.1): TPS, Tes Literasi, Modul Paket Latihan.
 * Isi subkategori ditampilkan agar calon user langsung melihat cakupannya.
 */

const GROUPS = [
  {
    icon: Brain,
    title: "Tes Potensi Skolastik",
    description:
      "Menguji kemampuan bernalar secara induktif, deduktif, dan kuantitatif.",
    href: ROUTES.tps,
    cta: "Jelajahi TPS",
    items: [
      "Penalaran Umum",
      "Pengetahuan dan Pemahaman Umum",
      "Pemahaman Bacaan dan Menulis",
      "Pengetahuan Kuantitatif",
    ],
  },
  {
    icon: BookMarked,
    title: "Tes Literasi",
    description:
      "Menguji kemampuan memahami teks, menarik kesimpulan, dan memecahkan masalah.",
    href: ROUTES.literasi,
    cta: "Jelajahi Tes Literasi",
    items: [
      "Literasi Bahasa Indonesia",
      "Literasi Bahasa Inggris",
      "Penalaran Matematika",
    ],
  },
  {
    icon: Package,
    title: "Modul Paket Latihan",
    description:
      "Uji kemampuanmu melalui paket soal lengkap dengan sistem penilaian hingga 1000.",
    href: ROUTES.modul,
    cta: "Lihat Paket",
    items: ["Paket 1 — Pemanasan", "Paket 2 — Pemantapan", "Paket 3 — Uji Kemampuan"],
    premiumFrom: 1,
  },
];

export function CategoriesSection() {
  return (
    <section id="tentang" className="pal-section pal-section--soft">
      <div className="pal-container">
        <div className="text-center mb-5">
          <span className="pal-eyebrow">Cakupan Belajar</span>
          <h2 className="pal-section-title mt-3">Tiga jalur latihan yang saling melengkapi</h2>
          <p className="pal-section-subtitle mx-auto">
            Mulai dari memahami konsep, melatih kecepatan, hingga mengukur kesiapan lewat paket
            soal berskor 1000.
          </p>
        </div>

        <div className="row g-3 g-lg-4">
          {GROUPS.map((group, index) => (
            <div key={group.title} className="col-12 col-lg-4">
              <article className={`pal-card pal-card--hover h-100 d-flex flex-column pal-animate-in pal-delay-${index + 1}`}>
                <div className="d-flex align-items-start justify-content-between gap-2">
                  <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true">
                    <group.icon size={20} />
                  </span>
                  {group.premiumFrom !== undefined ? <PremiumBadge label="Paket 2+" /> : null}
                </div>

                <h3 className="h5 fw-bold mt-3 mb-2">{group.title}</h3>
                <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
                  {group.description}
                </p>

                <ul className="list-unstyled d-grid gap-2 mb-4">
                  {group.items.map((item) => (
                    <li key={item} className="d-flex align-items-center gap-2 small">
                      <span
                        aria-hidden="true"
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 999,
                          background: "#6C4BF4",
                          flex: "0 0 auto",
                        }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link
                  href={group.href}
                  className="btn btn-pal-soft w-100 mt-auto"
                >
                  {group.cta}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
