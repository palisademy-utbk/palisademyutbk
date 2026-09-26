import { AlarmClock } from "lucide-react";

import { cx, formatTimer } from "@/lib/utils";
import { TIMER_WARNING_SECONDS } from "@/lib/constants";

/**
 * Timer simulasi/paket (Bagian 10.9 & 10.10).
 * Sisa waktu dihitung dari started_at + time_limit milik SERVER, sehingga
 * refresh browser tidak mereset waktu. Komponen ini hanya menampilkan nilai.
 */
export function Timer({
  remainingSeconds,
  totalSeconds,
  label = "Sisa waktu",
  stickyOnMobile = true,
}: {
  remainingSeconds: number;
  totalSeconds: number;
  label?: string;
  stickyOnMobile?: boolean;
}) {
  const safe = Math.max(0, Math.floor(remainingSeconds));
  const danger = safe <= TIMER_WARNING_SECONDS;
  const warning = !danger && totalSeconds > 0 && safe <= Math.min(300, totalSeconds * 0.2);
  const percent = totalSeconds > 0 ? Math.max(0, Math.min(100, (safe / totalSeconds) * 100)) : 0;

  return (
    <div
      className={cx("pal-timer", warning && "pal-timer--warning", danger && "pal-timer--danger", stickyOnMobile && "d-inline-flex")}
      role="timer"
      aria-live={danger ? "assertive" : "off"}
      aria-atomic="true"
      aria-label={`${label}: ${formatTimer(safe)}`}
    >
      <AlarmClock size={16} aria-hidden="true" />
      <span className="pal-tabular">{formatTimer(safe)}</span>
      <span
        aria-hidden="true"
        style={{
          width: 44,
          height: 4,
          borderRadius: 999,
          background: "rgba(23,21,42,.1)",
          overflow: "hidden",
          display: "inline-block",
        }}
      >
        <span
          style={{
            display: "block",
            height: "100%",
            width: `${percent}%`,
            background: danger ? "#d33b57" : warning ? "#e0902a" : "var(--pal-primary)",
            transition: "width 900ms linear",
          }}
        />
      </span>
    </div>
  );
}
