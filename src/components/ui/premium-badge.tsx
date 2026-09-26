import { Crown } from "lucide-react";

/**
 * Badge PREMIUM (Bagian 8): ikon crown pada konten premium,
 * contoh "Pengetahuan Kuantitatif [PREMIUM]", "Modul Paket 2 [PREMIUM]".
 */
export function PremiumBadge({
  label = "Premium",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span className={`pal-badge pal-badge--premium ${className ?? ""}`}>
      <Crown size={11} aria-hidden="true" />
      {label}
    </span>
  );
}

export function FreeBadge({ className }: { className?: string }) {
  return <span className={`pal-badge pal-badge--free ${className ?? ""}`}>Gratis</span>;
}

export function AccessBadge({
  accessLevel,
  className,
}: {
  accessLevel: "FREE" | "PREMIUM";
  className?: string;
}) {
  return accessLevel === "PREMIUM" ? (
    <PremiumBadge className={className} />
  ) : (
    <FreeBadge className={className} />
  );
}
