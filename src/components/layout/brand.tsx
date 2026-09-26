import Link from "next/link";

import { APP_NAME } from "@/lib/constants";
import { cx } from "@/lib/utils";

/**
 * Logo + nama produk. Dipakai navbar publik, navbar user, dan footer
 * agar identitas brand konsisten.
 */
export function Brand({
  href = "/",
  tone = "dark",
  className,
  showWordmark = true,
}: {
  href?: string;
  tone?: "dark" | "light";
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cx("pal-brand", className)}
      style={tone === "light" ? { color: "#fff" } : undefined}
      aria-label={`${APP_NAME} — beranda`}
    >
      <span className="pal-brand-mark" aria-hidden="true">
        P
      </span>
      {showWordmark ? <span>{APP_NAME}</span> : null}
    </Link>
  );
}
