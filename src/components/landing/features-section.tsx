import { BookOpenText, Lightbulb, ListChecks, Timer } from "lucide-react";

/**
 * Fitur utama (Bagian 10.1): Materi Terstruktur, Latihan Soal, Cara Cepat,
 * Simulasi Tes.
 */

const FEATURES = [
  {
    icon: BookOpenText,
    title: "Materi Terstruktur",
    description:
      "Pelajari setiap subtes SNBT secara bertahap, mulai dari konsep dasar hingga strategi lanjutan.",
    tone: "purple" as const,
  },
  {
    icon: ListChecks,
    title: "Latihan Soal",
    description:
      "Latih kemampuanmu dengan bank soal yang terus bertambah, lengkap dengan pembahasan setiap nomor.",
    tone: "blue" as const,
  },
  {
    icon: Lightbulb,
    title: "Cara Cepat",
    description:
      "Kuasai trik dan strategi praktis untuk mengerjakan soal lebih cepat tanpa mengorbankan ketelitian.",
    tone: "purple" as const,
  },
  {
    icon: Timer,
    title: "Simulasi Tes",
    description:
      "Rasakan suasana ujian sesungguhnya dengan timer berjalan, navigasi nomor soal, dan skor hingga 1000.",
    tone: "blue" as const,
  },
];

export function FeaturesSection() {
  return (
    <section id="fitur" className="pal-section">
      <div className="pal-container">
        <div className="text-center mb-5">
          <span className="pal-eyebrow">Fitur Palisademy</span>
          <h2 className="pal-section-title mt-3">
            Semua yang kamu butuhkan untuk siap menghadapi SNBT
          </h2>
          <p className="pal-section-subtitle mx-auto">
            Alur belajar yang jelas: pahami materinya, kuasai caranya, lalu uji kemampuanmu
            dengan simulasi yang terasa seperti ujian sungguhan.
          </p>
        </div>

        <div className="row g-3 g-lg-4">
          {FEATURES.map((feature, index) => (
            <div key={feature.title} className="col-12 col-sm-6 col-xl-3">
              <article className={`pal-card pal-card--hover pal-animate-in pal-delay-${index + 1}`}>
                <span
                  className={`pal-icon-badge ${feature.tone === "blue" ? "pal-icon-badge--blue" : ""}`}
                  aria-hidden="true"
                >
                  <feature.icon size={20} />
                </span>
                <h3 className="h6 fw-bold mt-3 mb-2">{feature.title}</h3>
                <p className="small text-muted-pal mb-0" style={{ lineHeight: 1.7 }}>
                  {feature.description}
                </p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
