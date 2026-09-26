import type { LucideIcon } from "lucide-react";

import { cx } from "@/lib/utils";

/** Kartu statistik dashboard (Bagian 10.2 & 10.18 StatCard). */
export function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  hint,
  tone = "purple",
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  suffix?: string;
  hint?: string;
  tone?: "purple" | "blue" | "soft";
  className?: string;
}) {
  return (
    <div className={cx("pal-card pal-card--hover", className)}>
      <div className="d-flex align-items-start gap-3">
        <span
          className={cx(
            "pal-icon-badge",
            tone === "blue" && "pal-icon-badge--blue",
            tone === "soft" && "",
          )}
          aria-hidden="true"
        >
          <Icon size={20} />
        </span>
        <div className="flex-grow-1">
          <div className="small fw-semibold text-muted-pal">{label}</div>
          <div className="d-flex align-items-baseline gap-1">
            <span className="fs-4 fw-bold pal-tabular">{value}</span>
            {suffix ? <span className="small fw-semibold text-muted-pal">{suffix}</span> : null}
          </div>
          {hint ? <div className="small text-muted-pal mt-1">{hint}</div> : null}
        </div>
      </div>
    </div>
  );
}
