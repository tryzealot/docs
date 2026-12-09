// Behaviour checks for the pure Paddle helpers used by pricing and checkout.
// Imports are type-stripped by Node; the helpers have no runtime dependencies.
import {
  buildPricePreviewRequest,
  checkoutFailure,
  checkoutIdentity,
  extractPricePreview,
  parsePaddleEnvironment,
} from "../src/lib/paddle.ts";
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
