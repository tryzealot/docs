import type {
  GatewayPricingResponse,
  GatewayPlan,
  GatewayPlanDiscount,
  PricingTierItem,
  StorefrontStatus,
} from "@site/src/types";

/**
 * Plan the pricing page features. Codes are stable semantic keys, not price
 * IDs or discount claims, so this survives a repricing and a change of
 * promotion.
 */
export const FEATURED_PLAN_CODE = "pro_yearly";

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

/** Look up a plan in the catalog by its Paddle price ID. */
export function findPlanByPriceId(
  plans: GatewayPlan[],
  priceId: string | undefined | null,
): GatewayPlan | undefined {
  if (!priceId) return undefined;
  return plans.find((plan) => plan.paddlePriceId === priceId);
}

/**
 * Compute the discounted amount (in the lowest currency denomination) from
 * `plan.amount` and `plan.discount`. Returns `null` when no valid discount
 * applies.
 */
export function computeDiscountedAmount(
  plan: Pick<GatewayPlan, "amount" | "currency" | "discount"> | undefined | null,
): number | null {
  const discount = plan?.discount;
  if (!plan || !discount) return null;
  if (
    !Number.isFinite(plan.amount) ||
    plan.amount <= 0 ||
    !Number.isFinite(discount.amount) ||
    discount.amount <= 0
  ) {
    return null;
  }

  switch (discount.type) {
    case "percentage": {
      if (discount.amount > 100) return null;
      return Math.max(0, Math.round(plan.amount * (1 - discount.amount / 100)));
    }
    case "flat":
    case "flat_per_seat": {
      if (
        discount.currencyCode &&
        discount.currencyCode.toUpperCase() !== plan.currency.toUpperCase()
      ) {
        return null;
      }
      return Math.max(0, Math.round(plan.amount - discount.amount));
    }
    default:
      return null;
  }
}

/**
 * Derive the whole-number discount percentage from `plan.amount` and
 * `plan.discount`. Returns `null` when no valid discount applies.
 */
export function deriveDiscountPercent(
  plan: Pick<GatewayPlan, "amount" | "currency" | "discount"> | undefined | null,
): number | null {
  const discounted = computeDiscountedAmount(plan);
  if (discounted === null || !plan || plan.amount <= 0) return null;

  const percent = Math.round((1 - discounted / plan.amount) * 100);
  return percent > 0 ? percent : null;
}

/**
 * Whether the discount applies only to the first billing period and renews at
 * the regular full price.
 */
export function isFirstPeriodOnlyDiscount(
  discount: Pick<GatewayPlanDiscount, "recur" | "maximumRecurringIntervals"> | undefined | null,
): boolean {
  return Boolean(discount?.recur && discount.maximumRecurringIntervals === 1);
}

/**
 * Resolve the discount code to pass to `Paddle.Checkout.open`. An explicit
 * URL `?code=` overrides `plan.discount.code`.
 */
export function resolveCheckoutDiscountCode(
  plan: Pick<GatewayPlan, "discount"> | undefined | null,
  urlDiscountCode?: string | null,
): string | undefined {
  const explicit = urlDiscountCode?.trim();
  if (explicit) return explicit;
  const planCode = plan?.discount?.code?.trim();
  return planCode || undefined;
}

export function resolveCheckoutDiscount(
  plan: Pick<GatewayPlan, "discount"> | undefined | null,
  urlDiscountCode?: string | null,
): { discountCode?: string; discountId?: string } {
  const discountCode = resolveCheckoutDiscountCode(plan, urlDiscountCode);
  if (discountCode) {
    return { discountCode };
  }
  const discountId = plan?.discount?.id?.trim();
  return discountId ? { discountId } : {};
}

export interface CompareAtAmount {
  text: string;
  currency?: string;
}

/** Whether a price ID belongs to this environment's gateway catalog. */
export function isCatalogPriceId(
  plans: GatewayPlan[],
  priceId: string | undefined | null,
): boolean {
  return Boolean(findPlanByPriceId(plans, priceId));
}

/**
 * Format an amount in the lowest currency denomination for display.
 */
export function formatAmount(
  amountInLowestUnit: number,
  currency: string,
  locale: string,
): string {
  const divisor = ZERO_DECIMAL_CURRENCIES.has(currency.toUpperCase())
    ? 1
    : 100;
  const amount = amountInLowestUnit / divisor;
  const fractionDigits = Number.isInteger(amount) ? 0 : 2;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(amount);
}

/**
 * Format a gateway amount for display. This is the fallback when Paddle's
 * `PricePreview` has not resolved, and it is deliberately unlocalized for
 * region: only the currency and number formatting follow the site locale.
 */
export function formatPlanAmount(
  plan: Pick<GatewayPlan, "amount" | "currency">,
  locale: string,
): string {
  return formatAmount(plan.amount, plan.currency, locale);
}
