import { Check, Crown, Sparkles, X } from "lucide-react";

import { BuyPremiumButton } from "@/components/premium/buy-premium-button";
import { isLynkUrlConfigured } from "@/services/subscription-service";
import { cx, formatRupiah } from "@/lib/utils";
import type { SubscriptionPlanRow } from "@/types/database";

/**
 * PricingCard (Bagian 9 & 10.18).
 * Harga, durasi, dan URL Lynk.id SELALU dari database — tidak ada hardcode.
 */

interface PricingCardProps {
  plan: SubscriptionPlanRow;
  /** Paket yang sedang dipakai user (button jadi "Paket Saat Ini"). */
  isCurrent?: boolean;
  /** Ditandai sebagai paket paling hemat (Best Value). */
  featured?: boolean;
  features: { label: string; included: boolean }[];
}

export function PricingCard({ plan, isCurrent = false, featured = false, features }: PricingCardProps) {
  const isFree = plan.price === 0;
  const durationLabel = plan.duration_days
    ? `${plan.duration_days} hari`
    : isFree
      ? "selamanya"
      : "selamanya (lifetime)";

  return (
    <article className={cx("pal-pricing-card", featured && "pal-pricing-card--featured")}>
      {featured ? <span className="pal-pricing-flag">Paling Hemat · Best Value</span> : null}

      <div className="d-flex align-items-center gap-2 mb-3">
        <span
          className={cx(
            "pal-icon-badge",
            !isFree && "pal-icon-badge--gradient",
          )}
          aria-hidden="true"
        >
          {isFree ? <Sparkles size={19} /> : <Crown size={19} />}
        </span>
        <div>
          <h3 className="h6 fw-bold mb-0">{plan.name}</h3>
          <p className="small text-muted-pal mb-0">Akses {durationLabel}</p>
        </div>
      </div>

      <p className="pal-price mb-1">
        {isFree ? "Rp0" : formatRupiah(plan.price)}
      </p>
      <p className="small text-muted-pal mb-3">
        {isFree
          ? "Gratis selamanya, tanpa kartu kredit"
          : plan.duration_days
            ? `Sekali bayar untuk ${plan.duration_days} hari`
            : "Sekali bayar, akses seumur hidup tanpa perlu perpanjang"}
      </p>

      {plan.description ? (
        <p className="small text-muted-pal mb-3" style={{ lineHeight: 1.7 }}>
          {plan.description}
        </p>
      ) : null}

      <ul className="pal-feature-list mb-4">
        {features.map((feature) => (
          <li
            key={feature.label}
            className={feature.included ? undefined : "pal-feature--muted"}
          >
            {feature.included ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <X size={15} aria-hidden="true" />
            )}
            <span>{feature.label}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto">
        {isCurrent ? (
          <button type="button" className="btn btn-pal-outline w-100" disabled>
            Paket Saat Ini
          </button>
        ) : isFree ? (
          <button type="button" className="btn btn-pal-outline w-100" disabled>
            Paket Gratis
          </button>
        ) : (
          <BuyPremiumButton
            planId={plan.id}
            planName={plan.name}
            price={plan.price}
            lynkConfigured={isLynkUrlConfigured(plan.lynk_url)}
          />
        )}
      </div>
    </article>
  );
}
