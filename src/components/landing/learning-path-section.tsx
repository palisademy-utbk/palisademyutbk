import { BarChart3, BookOpenText, ListChecks, Timer } from "lucide-react";

/**
 * Cara Belajar (Bagian 10.1 menu "Cara Belajar"):
 * Materi → Cara Cepat/Tips → Latihan Soal → Tes Simulasi → Paket Latihan →
 * Sistem Skor → Riwayat → Progress Belajar.
 */

const STEPS = [
  {
    icon: BookOpenText,
    step: "01",
    title: "Pelajari Materinya",
    description:
      "Baca materi terstruktur per subtes, dari konsep dasar sampai contoh soal dan pembahasannya.",
  },
  {
    icon: ListChecks,
    step: "02",
    title: "Latih dengan Soal",
    description:
      "Kerjakan latihan soal satu per satu. Setiap jawaban langsung disertai pembahasan dan cara cepat.",
  },
  {
    icon: Timer,
    step: "03",
    title: "Uji lewat Simulasi",
    description:
      "Ikuti tes simulasi dengan timer berjalan dan navigasi nomor soal, persis seperti ujian sebenarnya.",
  },
  {
    icon: BarChart3,
    step: "04",
    title: "Pantau Perkembangan",
    description:
      "Lihat skor hingga 1000, riwayat latihan, dan grafik perkembangan untuk tahu bagian yang perlu dilatih lagi.",
  },
];

export function LearningPathSection() {
  return (
    <section id="cara-belajar" className="pal-section">
      <div className="pal-container">
        <div className="row g-5 align-items-center">
          <div className="col-12 col-lg-4">
            <span className="pal-eyebrow">Cara Belajar</span>
            <h2 className="pal-section-title mt-3">
              Alur belajar yang runtut, tidak bikin bingung mulai dari mana
            </h2>
            <p className="pal-section-subtitle">
              Palisademy menyusun persiapanmu menjadi empat langkah jelas. Ikuti urutannya, lalu
              ulangi pada bagian yang masih lemah sampai skormu stabil naik.
            </p>
          </div>

          <div className="col-12 col-lg-8">
            <ol className="list-unstyled d-grid gap-3 mb-0">
              {STEPS.map((item, index) => (
                <li key={item.step}>
                  <div className={`pal-card pal-card--hover d-flex gap-3 pal-animate-in pal-delay-${index + 1}`}>
                    <span className="pal-material-number" aria-hidden="true">
                      {item.step}
                    </span>
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <item.icon size={17} className="text-primary-pal" aria-hidden="true" />
                        <h3 className="h6 fw-bold mb-0">{item.title}</h3>
                      </div>
                      <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
