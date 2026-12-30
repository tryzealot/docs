// Behaviour checks for the pure Paddle helpers used by pricing and checkout.
// Imports are type-stripped by Node; the helpers have no runtime dependencies.
import {
  buildCheckoutSettings,
  buildPortalLinkRequest,
  buildPricePreviewRequest,
  checkoutFailure,
  checkoutIdentity,
  extractPricePreview,
  parsePaddleEnvironment,
  resolvePaddleInitError,
  toPaddleLocale,
} from "../src/lib/paddle.ts";
import { readFileSync } from "node:fs";
import { isCatalogPriceId } from "../src/lib/pricing.ts";

const problems = [];
const expect = (condition, message) => {
  if (!condition) problems.push(message);
};
const throws = (fn, message) => {
  try {
    fn();
    problems.push(message);
  } catch {
    // expected
  }
};

const items = [{ priceId: "price-for-pro_yearly", quantity: 1 }];

const noCountry = buildPricePreviewRequest(items);
expect(
  !("country" in noCountry) && !("address" in noCountry),
  "PricePreview omits country and address when the visitor's country is unknown",
);

const withCountry = buildPricePreviewRequest(items, "DE");
expect(
  withCountry.address?.countryCode === "DE" && !("country" in withCountry),
  "PricePreview uses address.countryCode instead of the unsupported country field",
);

expect(parsePaddleEnvironment("sandbox") === "sandbox", "sandbox is accepted");
expect(parsePaddleEnvironment("production") === "production", "production is accepted");
throws(() => parsePaddleEnvironment(undefined), "missing PADDLE_ENV must fail");
throws(() => parsePaddleEnvironment("staging"), "unknown PADDLE_ENV must fail");

// Paddle Checkout documents `zh-Hans` for Simplified Chinese; Docusaurus uses
// the same code, so the helper makes that contract explicit instead of
// silently passing an unsupported locale such as `zh`.
expect(
  toPaddleLocale("zh-Hans") === "zh-Hans",
  "Docusaurus zh-Hans stays Paddle's accepted Simplified Chinese locale",
);
expect(toPaddleLocale("en") === "en", "English locale passes through unchanged");
expect(toPaddleLocale("fr") === "fr", "other locales pass through unchanged");

// Initialization failures must map to stable, safe message keys. Raw error
// text (which can contain tokens or internal URLs) must never be returned.
expect(
  resolvePaddleInitError(new Error("Paddle client token is missing")) ===
    "configuration",
  "missing configuration maps to the configuration message",
);
expect(
  resolvePaddleInitError(new Error("Failed to fetch Paddle.js")) === "network",
  "network failures map to the network message",
);
expect(
  resolvePaddleInitError(new Error("unexpected failure")) === "unknown",
  "unclassified failures map to the generic message",
);
expect(
  resolvePaddleInitError("some arbitrary text") === "unknown",
  "non-Error values never leak raw content",
);
expect(
  !JSON.stringify(resolvePaddleInitError(new Error("token abc123"))).includes(
    "abc123",
  ),
  "the returned key cannot contain error details",
);

const clientHookSource = readFileSync(
  new URL("../src/hooks/usePaddlePrices.ts", import.meta.url),
  "utf8",
);
expect(
  clientHookSource.includes("error: PaddleInitErrorKind | null"),
  "usePaddleClient exposes an initialization error reason",
);
const checkoutPageSource = readFileSync(
  new URL("../src/pages/checkout/index.tsx", import.meta.url),
  "utf8",
);
expect(
  checkoutPageSource.includes("resolvePaddleInitError") ||
    /initError/.test(checkoutPageSource),
  "the checkout page surfaces an initialization failure instead of looping on preparing",
);

// Checkout settings must be declared in exactly one pure helper and reused by
// both the initializer options and every Checkout.open() call.
const settings = buildCheckoutSettings({
  locale: "zh-Hans",
  theme: "dark",
  successUrl: "https://example.com/checkout/success",
});
expect(
  settings.locale === "zh-Hans" &&
    settings.theme === "dark" &&
    settings.variant === "multi-page" &&
    settings.displayMode === "overlay" &&
    settings.allowLogout === false &&
    settings.showAddTaxId === false &&
    settings.successUrl === "https://example.com/checkout/success",
  "buildCheckoutSettings returns the complete, normalized settings object",
);
const priceCardsSource = readFileSync(
  new URL("../src/components/Pricing/PriceCards.tsx", import.meta.url),
  "utf8",
);
const paddleLibSource = readFileSync(
  new URL("../src/lib/paddle.ts", import.meta.url),
  "utf8",
);
for (const [name, source] of [
  ["paddle lib", paddleLibSource],
  ["checkout page", checkoutPageSource],
  ["price cards", priceCardsSource],
]) {
  const count = (source.match(/variant:\s*["']multi-page["']/g) || []).length;
  expect(
    count === (name === "paddle lib" ? 1 : 0),
    `${name} has the expected number of inline settings definitions`,
  );
}
expect(
  checkoutPageSource.includes("buildCheckoutSettings") &&
    priceCardsSource.includes("buildCheckoutSettings"),
  "both checkout entry points use buildCheckoutSettings",
);
expect(
  checkoutPageSource.includes("resolveCheckoutDiscountCode") &&
    checkoutPageSource.includes("findPlanByPriceId") &&
    priceCardsSource.includes("resolveCheckoutDiscountCode"),
  "both checkout entry points forward plan.discount.code via resolveCheckoutDiscountCode",
);
expect(
  priceCardsSource.includes("isFirstPeriodOnlyDiscount") &&
    priceCardsSource.includes("pricing.plan.pro.renewalNotice"),
  "PriceCards renders a localized renewal notice for first-period-only discounts",
);

// The customer portal flow posts an email to the gateway, which emails a
// signed one-time link. No hostname or price/token value is hardcoded.
const portalRequest = buildPortalLinkRequest(
  "https://gateway.example/api/",
  " buyer@example.com ",
);
expect(
  portalRequest?.url === "https://gateway.example/api/payments/portal-link",
  "portal request uses the configured gateway base URL",
);
expect(
  portalRequest?.body === JSON.stringify({ email: "buyer@example.com" }),
  "portal request body carries the trimmed purchase email only",
);
expect(
  buildPortalLinkRequest("https://gateway.example/api", "") === null,
  "a missing email cannot produce a portal request",
);
expect(
  buildPortalLinkRequest("", "buyer@example.com") === null,
  "a missing gateway URL cannot produce a portal request",
);
const successPageSource = readFileSync(
  new URL("../src/pages/checkout/success.tsx", import.meta.url),
  "utf8",
);
expect(
  !/"payments\/portal-link"/.test(successPageSource) &&
    /getGatewayURL\(\)/.test(successPageSource) &&
    successPageSource.includes("buildPortalLinkRequest"),
  "the success page builds the portal request through the pure helper and gateway URL resolver",
);
expect(
  (paddleLibSource.match(/\/payments\/portal-link/g) || []).length === 1,
  "the portal path is declared once in the pure helper",
);

const preview = {
  data: {
    currencyCode: "EUR",
    details: {
      lineItems: [
        {
          price: { id: "price-for-pro_yearly" },
          formattedTotals: { total: "€399.00" },
        },
      ],
    },
  },
};
expect(
  extractPricePreview(preview).amounts["price-for-pro_yearly"] === "€399.00",
  "formatted totals are returned verbatim, including trailing decimals",
);
expect(
  extractPricePreview(preview).currencyCode === "EUR",
  "the localized currency code is exposed alongside the formatted totals",
);
expect(
  extractPricePreview({ data: { details: { lineItems: [] } } }).currencyCode ===
    undefined,
  "a preview without a currency code omits the label instead of guessing",
);
throws(() => extractPricePreview({}), "a malformed preview is an error, not an empty price map");

const catalog = [
  { code: "pro_yearly", paddlePriceId: "price-for-pro_yearly", amount: 39900, currency: "USD", billingCycle: "yearly" },
];
expect(isCatalogPriceId(catalog, "price-for-pro_yearly"), "a catalog price is accepted");
expect(!isCatalogPriceId(catalog, "price-from-another-environment"), "a price outside the catalog is rejected");
expect(!isCatalogPriceId(catalog, ""), "an empty price id is rejected");

const identity = checkoutIdentity(
  new URLSearchParams("email=buyer%40example.com&userId=user-123"),
);
expect(identity.email === "buyer@example.com", "checkout email is prefilled from the link");
expect(identity.userId === "user-123", "customData.userId is populated from the link");
expect(
  checkoutIdentity(new URLSearchParams()).email === undefined,
  "checkout identity is omitted when the link has none",
);

const errorEvent = checkoutFailure(
  {
    name: "checkout.error",
    code: "no_payment_methods_available",
    detail: "No payment methods available",
  },
  "price-for-pro_yearly",
);
expect(
  errorEvent.errorCode === "no_payment_methods_available" &&
    errorEvent.errorMessage === "No payment methods available" &&
    errorEvent.priceId === "price-for-pro_yearly",
  "checkout.error reads top-level code and detail and keeps the fallback price",
);

const paymentError = checkoutFailure({
  name: "checkout.payment.error",
  code: "card_declined",
  detail: "Card declined",
});
expect(
  paymentError.errorCode === "card_declined" && paymentError.errorMessage === "Card declined",
  "checkout.payment.error is handled with the same top-level shape",
);

const failedPayment = checkoutFailure(
  {
    name: "checkout.payment.failed",
    data: { items: [{ price_id: "price-from-event" }], status: "canceled" },
  },
  "price-for-pro_yearly",
);
expect(
  failedPayment.errorCode === "payment_failed" &&
    failedPayment.errorMessage === undefined &&
    failedPayment.priceId === "price-from-event",
  "checkout.payment.failed never reads a nonexistent data.error object",
);

if (problems.length) {
  console.error("FAIL:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log("OK: Paddle preview, environment, catalog and checkout identity helpers behave as specified.");
