import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

/**
 * Header halaman + breadcrumb (Bagian 10.18). Konsisten di seluruh halaman
 * login agar hierarki informasi jelas.
 */
export interface Crumb {
  label: string;
  href?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  crumbs,
  actions,
}: {
  eyebrow?: ReactNode;
  title: string;
  description?: string;
  crumbs?: Crumb[];
  actions?: ReactNode;
}) {
  return (
    <header className="pal-page-header">
      {crumbs && crumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="mb-2">
          <ol className="d-flex flex-wrap align-items-center gap-1 list-unstyled mb-0 small text-muted-pal">
            {crumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="d-flex align-items-center gap-1">
                {crumb.href ? (
                  <Link href={crumb.href} className="text-muted-pal fw-medium">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="fw-semibold text-body-pal">{crumb.label}</span>
                )}
                {index < crumbs.length - 1 ? <ChevronRight size={13} aria-hidden="true" /> : null}
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      {eyebrow ? <div className="mb-2">{eyebrow}</div> : null}

      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
        <div>
          <h1 className="h3 fw-bold mb-2">{title}</h1>
          {description ? (
            <p className="pal-section-subtitle mb-0">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="pal-page-header-actions d-flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
