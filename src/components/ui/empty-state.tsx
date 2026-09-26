import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import Link from "next/link";

/**
 * Empty state (Bagian 10.16): pesan + CTA yang relevan, bukan halaman kosong.
 */

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  actionHref?: string;
  actionOnClick?: () => void;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  actionLabel,
  actionHref,
  actionOnClick,
  secondaryLabel,
  secondaryHref,
}: EmptyStateProps) {
  return (
    <div className="pal-state pal-animate-fade">
      <span className="pal-state-icon" aria-hidden="true">
        <Icon size={26} />
      </span>
      <h2 className="pal-state-title">{title}</h2>
      {description ? <p className="pal-state-text">{description}</p> : null}
      {actionLabel ? (
        <div className="d-flex flex-wrap gap-2 justify-content-center">
          {actionHref ? (
            <Link href={actionHref} className="btn btn-pal">
              {actionLabel}
            </Link>
          ) : (
            <button type="button" className="btn btn-pal" onClick={actionOnClick}>
              {actionLabel}
            </button>
          )}
          {secondaryLabel && secondaryHref ? (
            <Link href={secondaryHref} className="btn btn-pal-outline">
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
