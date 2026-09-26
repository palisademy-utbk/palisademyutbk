import { CheckCircle2, CircleSlash, HelpCircle, PartyPopper, TimerReset } from "lucide-react";

import { formatDuration, formatScore } from "@/lib/utils";
import type { FinalizeResult } from "@/types/database";

/**
 * ScoreCard (Bagian 10.11, 10.13, 10.18): skor besar "845 / 1000" +
 * breakdown Benar / Salah / Tidak dijawab / Waktu.
 */
export function ScoreCard({
  result,
  title = "Tes Selesai 🎉",
  subtitle,
}: {
  result: FinalizeResult;
  title?: string;
  subtitle?: string;
}) {
  const items = [
    { label: "Benar", value: result.correct_answers, icon: CheckCircle2, color: "#2f7d3a", bg: "#f0faf3", border: "#d8ecdb" },
    { label: "Salah", value: result.wrong_answers, icon: CircleSlash, color: "#d33b57", bg: "#fff4f6", border: "#ffd6dd" },
    { label: "Tidak dijawab", value: result.unanswered, icon: HelpCircle, color: "#a35b00", bg: "#fff6e6", border: "#ffe3ad" },
  ];

  return (
    <section className="pal-card pal-animate-pop" aria-labelledby="judul-hasil">
      <div className="text-center mb-4">
        <span className="pal-icon-badge pal-icon-badge--gradient mx-auto" style={{ width: 56, height: 56 }} aria-hidden="true">
          <PartyPopper size={24} />
        </span>
        <h2 id="judul-hasil" className="h4 fw-bold mt-3 mb-1">
          {title}
        </h2>
        {subtitle ? <p className="small text-muted-pal mb-0">{subtitle}</p> : null}
      </div>

      <div
        className="text-center p-4 mb-4"
        style={{
          background: "linear-gradient(135deg, rgba(108,75,244,.08), rgba(79,140,255,.08))",
          border: "1px solid #ddd3ff",
          borderRadius: 16,
        }}
      >
        <p className="small fw-semibold text-muted-pal mb-1">Skor Kamu</p>
        <p className="mb-0 fw-bold pal-tabular" style={{ fontSize: "clamp(2.5rem, 8vw, 3.5rem)", lineHeight: 1, letterSpacing: "-0.03em" }}>
          {formatScore(result.score, result.max_score)}
        </p>
        <p className="small fw-semibold mt-2 mb-0" style={{ color: "var(--pal-primary-dark)" }}>
          Akurasi {result.accuracy_percent}%
        </p>
      </div>

      <div className="row g-3">
        {items.map((item) => (
          <div key={item.label} className="col-4">
            <div
              className="text-center p-3 h-100"
              style={{ background: item.bg, border: `1px solid ${item.border}`, borderRadius: 12 }}
            >
              <item.icon size={17} style={{ color: item.color }} aria-hidden="true" />
              <p className="fw-bold pal-tabular mb-0 mt-1" style={{ fontSize: "1.25rem", color: item.color }}>
                {item.value}
              </p>
              <p className="small text-muted-pal mb-0" style={{ fontSize: "0.75rem" }}>
                {item.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex align-items-center justify-content-center gap-2 mt-4 small text-muted-pal">
        <TimerReset size={15} aria-hidden="true" />
        Waktu pengerjaan: {formatDuration(result.duration_seconds)}
      </div>
    </section>
  );
}
