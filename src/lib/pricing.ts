import type {
  GatewayPricingResponse,
  GatewayPlan,
  PricingTierItem,
  StorefrontStatus,
} from "@site/src/types";

/**
 * Plan the pricing page features. Codes are stable semantic keys, not price
 * IDs or discount claims, so this survives a repricing and a change of
 * promotion.
 */
export const FEATURED_PLAN_CODE = "pro_yearly";

/** List-price plan used only as the compare-at source. */
export const COMPARE_AT_PLAN_CODE = "pro_yearly_full";

/** The only tier with a gateway price and a checkout button. */
export function isPaidTier(tier: Pick<PricingTierItem, "key">): boolean {
  return tier.key === "pro";
}

/**
 * Resolve storefront availability from a gateway response.
 *
 * A gateway that predates the field omits `status`, and must be treated as
 * available so gateway and docs can ship in either order. `prelaunch` wins
 * over any plans the response still lists: the storefront must not sell a
 * catalog it was told is not on sale.
 */
export function storefrontStatusOf(
  response: Pick<GatewayPricingResponse, "status"> | undefined | null,
): StorefrontStatus {
  return response?.status === "prelaunch" ? "prelaunch" : "available";
}

/**
 * Currencies whose lowest denomination is the currency unit itself. Paddle
 * reports amounts in the lowest denomination, so these must not be divided by
 * 100. Source: ISO 4217 minor-unit exceptions.
 */
const ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "ISK",
  "JPY",
  "KMF",
  "KRW",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
]);

/** The plan the page displays, or `undefined` when the catalog lacks it. */
export function findFeaturedPlan(plans: GatewayPlan[]): GatewayPlan | undefined {
  return plans.find((plan) => plan.code === FEATURED_PLAN_CODE);
}

/** The list-price plan, or `undefined` when the catalog lacks it. */
export function findCompareAtPlan(
  plans: GatewayPlan[],
): GatewayPlan | undefined {
  return plans.find((plan) => plan.code === COMPARE_AT_PLAN_CODE);
}

/**
 * Derive the discount from the two gateway amounts. Never store a percentage
 * in the catalog or the copy: a repricing must change only the gateway data.
 */
export function deriveDiscountPercent(
  featured: GatewayPlan | undefined,
  compareAt: GatewayPlan | undefined,
): number | null {
  if (!featured || !compareAt) return null;
  if (
    !Number.isFinite(featured.amount) ||
    !Number.isFinite(compareAt.amount) ||
    featured.amount <= 0 ||
    compareAt.amount <= 0 ||
    featured.amount > compareAt.amount
  ) {
    return null;
  }
  return Math.round((1 - featured.amount / compareAt.amount) * 100);
}

export interface CompareAtAmount {
  text: string;
  currency?: string;
}

/** Resolve the compare-at amount with PricePreview as the primary source. */
export function resolveCompareAtAmount(options: {
  prices: Record<string, string>;
  compareAtPlan: GatewayPlan | undefined;
  locale: string;
  currencyCode?: string | null;
}): CompareAtAmount | null {
  const { prices, compareAtPlan, locale, currencyCode } = options;
  if (!compareAtPlan) return null;

  const preview = prices[compareAtPlan.paddlePriceId];
  if (preview) return { text: preview, currency: currencyCode ?? undefined };

  return {
    text: formatPlanAmount(compareAtPlan, locale),
    currency: compareAtPlan.currency,
  };
}

/** Whether a price ID belongs to this environment's gateway catalog. */
export function isCatalogPriceId(
  plans: GatewayPlan[],
  priceId: string | undefined | null,
): boolean {
  return Boolean(priceId && plans.some((plan) => plan.paddlePriceId === priceId));
}

/**
 * Format a gateway amount for display. This is the fallback when Paddle's
 * `PricePreview` has not resolved, and it is deliberately unlocalized for
 * region: only the currency and number formatting follow the site locale.
 */
export function formatPlanAmount(plan: GatewayPlan, locale: string): string {
  const divisor = ZERO_DECIMAL_CURRENCIES.has(plan.currency.toUpperCase())
    ? 1
    : 100;
  const amount = plan.amount / divisor;
  const fractionDigits = Number.isInteger(amount) ? 0 : 2;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: plan.currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}
