import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeDiscountedAmount,
  deriveDiscountPercent,
  findPlanByPriceId,
  formatAmount,
  isFirstPeriodOnlyDiscount,
  resolveCheckoutDiscount,
  resolveCheckoutDiscountCode,
} from "../src/lib/pricing.ts";

const basePlan = (overrides = {}) => ({
  code: "pro_yearly",
  paddlePriceId: "price-for-pro_yearly",
  amount: 49900,
  currency: "USD",
  billingCycle: "yearly",
  ...overrides,
});

const discount = (overrides = {}) => ({
  code: "LAUNCH20",
  type: "percentage",
  amount: 20,
  currencyCode: null,
  recur: true,
  maximumRecurringIntervals: 1,
  expiresAt: null,
  ...overrides,
});

describe("plan.discount pricing helpers", () => {
  it("computes discounted amount and percent for percentage discount", () => {
    const plan = basePlan({ discount: discount({ type: "percentage", amount: 20 }) });
    assert.equal(computeDiscountedAmount(plan), 39920);
    assert.equal(deriveDiscountPercent(plan), 20);
  });

  it("computes discounted amount and percent for flat discount", () => {
    const plan = basePlan({
      amount: 50000,
      discount: discount({ type: "flat", amount: 10000, currencyCode: "USD" }),
    });
    assert.equal(computeDiscountedAmount(plan), 40000);
    assert.equal(deriveDiscountPercent(plan), 20);
  });

  it("computes discounted amount and percent for flat_per_seat discount", () => {
    const plan = basePlan({
      amount: 50000,
      discount: discount({
        type: "flat_per_seat",
        amount: 15000,
        currencyCode: "usd",
      }),
    });
    assert.equal(computeDiscountedAmount(plan), 35000);
    assert.equal(deriveDiscountPercent(plan), 30);
  });

  it("formats zero-decimal currency amounts without dividing by 100", () => {
    const plan = basePlan({
      amount: 50000,
      currency: "JPY",
      discount: discount({ type: "flat", amount: 10000, currencyCode: "JPY" }),
    });
    const discounted = computeDiscountedAmount(plan);
    assert.equal(discounted, 40000);
    assert.match(formatAmount(discounted, plan.currency, "en"), /40,000/);
  });

  it("fails closed when flat discount currency mismatches plan currency", () => {
    const plan = basePlan({
      currency: "USD",
      discount: discount({ type: "flat", amount: 10000, currencyCode: "EUR" }),
    });
    assert.equal(computeDiscountedAmount(plan), null);
    assert.equal(deriveDiscountPercent(plan), null);
  });

  it("fails closed when discount is absent or invalid", () => {
    assert.equal(computeDiscountedAmount(basePlan()), null);
    assert.equal(deriveDiscountPercent(basePlan()), null);
    assert.equal(
      computeDiscountedAmount(
        basePlan({ discount: discount({ type: "percentage", amount: 0 }) }),
      ),
      null,
    );
    assert.equal(
      computeDiscountedAmount(
        basePlan({ discount: discount({ type: "percentage", amount: 120 }) }),
      ),
      null,
    );
    assert.equal(
      computeDiscountedAmount(
        basePlan({ discount: discount({ type: "flat", amount: -500, currencyCode: "USD" }) }),
      ),
      null,
    );
  });
});

describe("isFirstPeriodOnlyDiscount", () => {
  it("returns true only when recur is true and maximumRecurringIntervals is 1", () => {
    assert.equal(
      isFirstPeriodOnlyDiscount(
        discount({ recur: true, maximumRecurringIntervals: 1 }),
      ),
      true,
    );
    assert.equal(
      isFirstPeriodOnlyDiscount(
        discount({ recur: true, maximumRecurringIntervals: 2 }),
      ),
      false,
    );
    assert.equal(
      isFirstPeriodOnlyDiscount(
        discount({ recur: true, maximumRecurringIntervals: null }),
      ),
      false,
    );
    assert.equal(
      isFirstPeriodOnlyDiscount(
        discount({ recur: false, maximumRecurringIntervals: 1 }),
      ),
      false,
    );
    assert.equal(isFirstPeriodOnlyDiscount(undefined), false);
    assert.equal(isFirstPeriodOnlyDiscount(null), false);
  });
});

describe("checkout discountCode resolution", () => {
  it("finds a plan by paddlePriceId", () => {
    const plan = basePlan();
    assert.equal(findPlanByPriceId([plan], "price-for-pro_yearly"), plan);
    assert.equal(findPlanByPriceId([plan], "other"), undefined);
    assert.equal(findPlanByPriceId([plan], ""), undefined);
  });

  it("auto-applies plan.discount.code when URL code is absent", () => {
    const plan = basePlan({ discount: discount({ code: "LAUNCH20" }) });
    assert.equal(resolveCheckoutDiscountCode(plan, undefined), "LAUNCH20");
    assert.equal(resolveCheckoutDiscountCode(plan, "  "), "LAUNCH20");
  });

  it("overrides plan.discount.code when URL ?code= is provided", () => {
    const plan = basePlan({ discount: discount({ code: "LAUNCH20" }) });
    assert.equal(resolveCheckoutDiscountCode(plan, "VIP50"), "VIP50");
    assert.equal(resolveCheckoutDiscountCode(plan, " VIP50 "), "VIP50");
  });

  it("returns undefined when neither URL code nor plan.discount.code is present", () => {
    assert.equal(resolveCheckoutDiscountCode(basePlan(), undefined), undefined);
    assert.equal(resolveCheckoutDiscountCode(undefined, undefined), undefined);
  });

  it("falls back to discountId when plan.discount has id and code is null", () => {
    const plan = basePlan({
      discount: discount({ id: "dsc_auto_1", code: null }),
    });
    assert.deepEqual(resolveCheckoutDiscount(plan, undefined), {
      discountId: "dsc_auto_1",
    });
    assert.deepEqual(resolveCheckoutDiscount(plan, "VIP50"), {
      discountCode: "VIP50",
    });
  });
});
