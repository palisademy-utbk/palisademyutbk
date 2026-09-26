import { cx } from "@/lib/utils";

/**
 * Progress bar modern dengan animasi (Bagian 10.2).
 * `value` 0–100. Animasi handled by CSS transition di .pal-progress-bar.
 */
export function ProgressBar({
  value,
  label,
  variant = "primary",
  showValue = true,
  className,
  size = "md",
}: {
  value: number;
  label?: string;
  variant?: "primary" | "blue";
  showValue?: boolean;
  className?: string;
  size?: "sm" | "md";
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value || 0)));

  return (
    <div className={cx("w-100", className)}>
      {label || showValue ? (
        <div className="d-flex justify-content-between align-items-center mb-2">
          {label ? (
            <span className="small fw-semibold text-muted-pal">{label}</span>
          ) : (
            <span />
          )}
          {showValue ? (
            <span className="small fw-bold pal-tabular">{safe}%</span>
          ) : null}
        </div>
      ) : null}
      <div
        className="pal-progress"
        style={size === "sm" ? { height: 6 } : undefined}
        role="progressbar"
        aria-valuenow={safe}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress belajar"}
      >
        <div
          className={cx(
            "pal-progress-bar",
            variant === "blue" && "pal-progress-bar--blue",
          )}
          style={{ width: `${safe}%` }}
        />
      </div>
    </div>
  );
}
