import { CheckCircle2, Clock, CircleDot, Lock } from "lucide-react";

import { PROGRESS_STATUS_LABEL } from "@/lib/constants";
import { cx } from "@/lib/utils";

/** Badge status belajar materi: Belum dipelajari / Sedang dipelajari / Selesai. */
export function ProgressStatusBadge({
  status,
  className,
}: {
  status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
  className?: string;
}) {
  const config = {
    NOT_STARTED: { icon: CircleDot, tone: "pal-badge--soft" },
    IN_PROGRESS: { icon: Clock, tone: "pal-badge--premium" },
    COMPLETED: { icon: CheckCircle2, tone: "pal-badge--free" },
  } as const;

  const { icon: Icon, tone } = config[status];

  return (
    <span className={cx("pal-badge", tone, className)}>
      <Icon size={11} aria-hidden="true" />
      {PROGRESS_STATUS_LABEL[status]}
    </span>
  );
}

/** Badge status attempt: selesai / sedang dikerjakan / ditinggalkan. */
export function AttemptStatusBadge({
  status,
  className,
}: {
  status: "IN_PROGRESS" | "COMPLETED" | "ABANDONED";
  className?: string;
}) {
  const map = {
    IN_PROGRESS: { label: "Sedang dikerjakan", tone: "pal-badge--premium" },
    COMPLETED: { label: "Selesai", tone: "pal-badge--free" },
    ABANDONED: { label: "Ditinggalkan", tone: "pal-badge--soft" },
  } as const;

  const { label, tone } = map[status];
  return <span className={cx("pal-badge", tone, className)}>{label}</span>;
}

export function LockedBadge({ className }: { className?: string }) {
  return (
    <span className={cx("pal-badge pal-badge--premium", className)}>
      <Lock size={11} aria-hidden="true" />
      Terkunci
    </span>
  );
}
