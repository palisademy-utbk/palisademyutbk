/**
 * Visual hero landing page (Bagian 10.1).
 * Mockup dashboard + contoh soal, dibuat murni dengan HTML/CSS (tanpa gambar
 * eksternal) supaya cepat, tajam di semua layar, dan tidak menambah request.
 */

import { CheckCircle2, Clock, Crown, Flame, TrendingUp } from "lucide-react";

export function HeroMockup() {
  return (
    <div className="pal-hero-visual pal-animate-in pal-delay-2" aria-hidden="true">
      {/* Baris statistik */}
      <div className="pal-mock-row">
        <div className="pal-mock-card">
          <div className="pal-mock-title d-flex align-items-center gap-1">
            <TrendingUp size={12} /> Perkembangan Skor
          </div>
          <div className="pal-mock-value">782</div>
          <svg viewBox="0 0 120 34" className="pal-chart mt-2" style={{ height: 34 }}>
            <defs>
              <linearGradient id="heroLine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#6C4BF4" />
                <stop offset="100%" stopColor="#4F8CFF" />
              </linearGradient>
            </defs>
            <path
              d="M2 28 L22 22 L42 24 L62 14 L82 12 L102 6 L118 4"
              fill="none"
              stroke="url(#heroLine)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="118" cy="4" r="3" fill="#fff" stroke="#6C4BF4" strokeWidth="2" />
          </svg>
        </div>

        <div className="pal-mock-card">
          <div className="pal-mock-title d-flex align-items-center gap-1">
            <Clock size={12} /> Sisa Waktu
          </div>
          <div className="pal-mock-value pal-tabular">29:45</div>
          <div className="pal-progress mt-3" style={{ height: 6 }}>
            <div className="pal-progress-bar" style={{ width: "62%" }} />
          </div>
          <div className="pal-mock-title mt-2">Soal 18 dari 30</div>
        </div>
      </div>

      {/* Contoh soal */}
      <div className="pal-mock-question">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <span className="pal-mock-title">Penalaran Umum · Soal 18</span>
          <span className="pal-badge pal-badge--premium">
            <Crown size={10} /> Premium
          </span>
        </div>
        <p
          className="mb-0 fw-semibold"
          style={{ fontSize: "0.875rem", lineHeight: 1.6 }}
        >
          Jika hujan turun, maka jalanan basah. Hari ini jalanan tidak basah.
          Kesimpulan yang valid adalah ...
        </p>

        <div className="pal-mock-option">
          <span className="pal-mock-letter">A</span> Hari ini hujan
        </div>
        <div className="pal-mock-option pal-mock-option--active">
          <span className="pal-mock-letter">B</span> Hari ini tidak hujan
        </div>
        <div className="pal-mock-option">
          <span className="pal-mock-letter">C</span> Jalanan mungkin basah
        </div>
      </div>

      {/* Baris bawah: progress + streak */}
      <div className="pal-mock-row mt-3">
        <div className="pal-mock-card">
          <div className="pal-mock-title d-flex align-items-center gap-1">
            <CheckCircle2 size={12} /> Progress Belajar
          </div>
          <div className="pal-mock-value">35%</div>
          <div className="pal-progress mt-2" style={{ height: 6 }}>
            <div className="pal-progress-bar" style={{ width: "35%" }} />
          </div>
        </div>
        <div className="pal-mock-card">
          <div className="pal-mock-title d-flex align-items-center gap-1">
            <Flame size={12} /> Streak
          </div>
          <div className="pal-mock-value">7 hari</div>
          <div className="d-flex gap-1 mt-2">
            {[1, 1, 1, 1, 1, 1, 1].map((_, index) => (
              <span
                key={index}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 999,
                  background: index < 7 ? "linear-gradient(90deg,#6C4BF4,#4F8CFF)" : "#E8E5F0",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Kartu mengambang */}
      <div className="pal-floating-card d-none d-md-flex" style={{ top: -18, right: -12 }}>
        <span className="pal-icon-badge" style={{ width: 28, height: 28, borderRadius: 9 }}>
          <CheckCircle2 size={15} />
        </span>
        Jawaban tersimpan
      </div>
      <div className="pal-floating-card d-none d-lg-flex" style={{ bottom: 26, left: -22 }}>
        <span
          className="pal-icon-badge pal-icon-badge--gradient"
          style={{ width: 28, height: 28, borderRadius: 9 }}
        >
          <Crown size={15} />
        </span>
        Skor 845 / 1000
      </div>
    </div>
  );
}
