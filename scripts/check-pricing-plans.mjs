// Behaviour check for the pricing helpers used by the pricing page.
//
// Importing the TypeScript module directly works because Node strips the type
// annotations and the only import in `src/lib/pricing.ts` is a type-only one.
// This proves plan selection and amount formatting instead of only asserting
// that no literal is committed.
import {
  COMPARE_AT_PLAN_CODE,
  FEATURED_PLAN_CODE,
  deriveDiscountPercent,
  findCompareAtPlan,
  findFeaturedPlan,
  formatPlanAmount,
  resolveCompareAtAmount,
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
  plan("pro_yearly_full", 69900),
  plan("pro_yearly", 39900),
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

// Compare-at data is derived from the two active plans, never stored as a
// discount claim or a hardcoded price.
expect(
  COMPARE_AT_PLAN_CODE === "pro_yearly_full",
  `compare-at plan code is pinned by the contract, got ${COMPARE_AT_PLAN_CODE}`,
);
expect(
  findCompareAtPlan(catalog)?.code === "pro_yearly_full",
  "selects the list-price plan by code",
);
expect(
  findCompareAtPlan([plan("pro_yearly", 39900)]) === undefined,
  "returns undefined when the list-price plan is absent",
);
expect(
  deriveDiscountPercent(plan("pro_yearly", 39900), plan("pro_yearly_full", 69900)) === 43,
  "derives the percentage from the two gateway amounts",
);
expect(
  deriveDiscountPercent(plan("pro_yearly", 39900), undefined) === null,
  "fails closed when the list-price plan is absent",
);
expect(
  deriveDiscountPercent(plan("pro_yearly", 0), plan("pro_yearly_full", 69900)) === null,
  "fails closed when the featured amount is invalid",
);
expect(
  deriveDiscountPercent(plan("pro_yearly", 80000), plan("pro_yearly_full", 69900)) === null,
  "fails closed when the discount would be negative",
);
const previewCompareAt = resolveCompareAtAmount({
  prices: { "price-for-pro_yearly_full": "€699.00" },
  compareAtPlan: plan("pro_yearly_full", 69900, "EUR"),
  locale: "de",
  currencyCode: "EUR",
});
expect(
  previewCompareAt?.text === "€699.00" && previewCompareAt.currency === "EUR",
  "uses Paddle's formatted compare-at total verbatim",
);
const fallbackCompareAt = resolveCompareAtAmount({
  prices: {},
  compareAtPlan: plan("pro_yearly_full", 69900, "EUR"),
  locale: "de",
});
expect(
  fallbackCompareAt?.text.includes("699") && fallbackCompareAt.currency === "EUR",
  "falls back to the same localized formatter used for the price",
);
expect(
  resolveCompareAtAmount({
    prices: {},
    compareAtPlan: undefined,
    locale: "en",
  }) === null,
  "shows no compare-at amount when the list-price plan is absent",
);
for (const locale of ["en", "zh-Hans"]) {
  const localizedCompareAt = resolveCompareAtAmount({
    prices: {},
    compareAtPlan: plan("pro_yearly_full", 69900, "EUR"),
    locale,
  });
  expect(
    localizedCompareAt?.text.includes("699"),
    `${locale} shows the localized compare-at amount`,
  );
}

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
