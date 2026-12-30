// Behaviour check for the pricing helpers used by the pricing page.
//
// Importing the TypeScript module directly works because Node strips the type
// annotations and the only import in `src/lib/pricing.ts` is a type-only one.
// This proves plan selection and amount formatting instead of only asserting
// that no literal is committed.
import {
  FEATURED_PLAN_CODE,
  deriveDiscountPercent,
  findFeaturedPlan,
  formatPlanAmount,
  storefrontStatusOf,
} from "../src/lib/pricing.ts";

const problems = [];
const expect = (condition, message) => {
  if (!condition) problems.push(message);
};

const plan = (code, amount, currency = "USD") => ({
  code,
  paddlePriceId: `price-for-${code}`,
  amount,
  currency,
  billingCycle: "yearly",
});

// Storefront availability fails closed at the consumer: a missing field means
// an older gateway and is available, but an explicit prelaunch wins over any
// plans the response still carries.
expect(
  storefrontStatusOf({ status: "available" }) === "available",
  "an explicit available storefront stays available",
);
expect(
  storefrontStatusOf({}) === "available",
  "a gateway without a status field is treated as available",
);
expect(
  storefrontStatusOf(undefined) === "available",
  "no response at all is treated as available, leaving failure to the caller",
);
expect(
  storefrontStatusOf({ status: "prelaunch", plans: [plan("pro_yearly", 39900)] }) ===
    "prelaunch",
  "prelaunch wins over plans it still lists",
);

// The display contract pins the featured code, so assert the literal rather
// than comparing the constant to itself.
expect(
  FEATURED_PLAN_CODE === "pro_yearly",
  `featured plan code is pinned by the contract, got ${FEATURED_PLAN_CODE}`,
);

// Selection is by code, so catalog order and other plans must not matter.
const catalog = [
  plan("lifetime", 9900),
  plan("pro_yearly", 49900),
];
expect(
  findFeaturedPlan(catalog)?.code === "pro_yearly",
  "selects the featured plan by code, not by position",
);
expect(
  findFeaturedPlan([...catalog].reverse())?.code === "pro_yearly",
  "selection does not depend on catalog order",
);
expect(
  findFeaturedPlan(catalog)?.paddlePriceId === "price-for-pro_yearly",
  "returns the price ID of the featured plan",
);
expect(
  findFeaturedPlan([plan("lifetime", 9900)]) === undefined,
  "returns undefined when the featured plan is absent",
);
expect(findFeaturedPlan([]) === undefined, "returns undefined for an empty catalog");

// Discount percentage is derived from plan.amount + plan.discount, never
// hardcoded in the catalog or copy.
expect(
  deriveDiscountPercent({
    ...plan("pro_yearly", 49900),
    discount: {
      code: "LAUNCH20",
      type: "percentage",
      amount: 20,
      currencyCode: null,
      recur: true,
      maximumRecurringIntervals: 1,
      expiresAt: null,
    },
  }) === 20,
  "derives the percentage from plan.discount",
);
expect(
  deriveDiscountPercent(plan("pro_yearly", 49900)) === null,
  "fails closed when plan.discount is absent",
);
expect(
  deriveDiscountPercent({
    ...plan("pro_yearly", 0),
    discount: {
      code: "LAUNCH20",
      type: "percentage",
      amount: 20,
      currencyCode: null,
      recur: true,
      maximumRecurringIntervals: 1,
      expiresAt: null,
    },
  }) === null,
  "fails closed when the plan amount is invalid",
);

// Amounts arrive in the lowest denomination; zero-decimal currencies must not
// be divided by 100.
const usd = formatPlanAmount(plan("pro_yearly", 39900), "en");
expect(usd.includes("399") && !usd.includes("39900"), `USD 39900 formats as ${usd}`);
expect(!usd.includes(".00"), `USD whole amount has no trailing decimals: ${usd}`);

const usdCents = formatPlanAmount(plan("pro_yearly", 1234), "en");
expect(usdCents.includes("12.34"), `USD 1234 keeps its cents: ${usdCents}`);

const jpy = formatPlanAmount(plan("pro_yearly", 39900, "JPY"), "en");
expect(jpy.includes("39,900"), `JPY 39900 is a whole-yen amount: ${jpy}`);

const localized = formatPlanAmount(plan("pro_yearly", 39900), "zh-Hans");
expect(localized.includes("399"), `zh-Hans amount stays readable: ${localized}`);

if (problems.length) {
  console.error("FAIL:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log("OK: featured plan selection and amount formatting behave as specified.");
