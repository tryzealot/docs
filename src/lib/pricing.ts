import type { GatewayPlan } from "@site/src/types";

/**
 * Plan the pricing page features. Codes are stable semantic keys, not price
 * IDs or discount claims, so this survives a repricing and a change of
 * promotion.
 */
export const FEATURED_PLAN_CODE = "pro_yearly";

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
