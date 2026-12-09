/**
 * Pure helpers for Paddle requests. They intentionally avoid Docusaurus and
 * React imports so the pricing guard can exercise them with plain Node.
 */
import type {
  PaddleEvent,
  PaddlePricePreviewResponse,
} from "@site/src/types";

export interface PricePreviewItem {
  priceId: string;
  quantity?: number;
}

export interface PricePreviewRequest {
  items: PricePreviewItem[];
  address?: { countryCode: string; postalCode?: string };
}

/**
 * Build the request accepted by Paddle.js `PricePreview()`. Paddle infers the
 * country from the visitor's IP when no address is supplied; it does not
 * accept a top-level `country` field.
 */
export function buildPricePreviewRequest(
  items: PricePreviewItem[],
  countryCode?: string,
): PricePreviewRequest {
  return {
    items,
    ...(countryCode ? { address: { countryCode } } : {}),
  };
}

export interface PricePreviewResult {
  amounts: Record<string, string>;
  /** Localized transaction currency from Paddle, when present. */
  currencyCode?: string;
}

/** Read formatted display amounts exactly as Paddle returned them. */
export function extractPricePreview(
  response: PaddlePricePreviewResponse,
): PricePreviewResult {
  const data = response?.data;
  const lineItems = data?.details?.lineItems;
  if (!Array.isArray(lineItems)) {
    throw new Error("Invalid PricePreview response");
  }

  const amounts = lineItems.reduce<Record<string, string>>((prices, item) => {
    const priceId = item?.price?.id;
    const total = item?.formattedTotals?.total;
    if (!priceId || typeof total !== "string") {
      throw new Error("Invalid PricePreview line item");
    }
    prices[priceId] = total;
    return prices;
  }, {});

  const rawCurrency = data?.currencyCode;
  const currencyCode =
    typeof rawCurrency === "string" && /^[A-Z]{3}$/.test(rawCurrency)
      ? rawCurrency
      : undefined;

  return { amounts, currencyCode };
}

/** Validate the build-time Paddle environment instead of trusting a cast. */
export function parsePaddleEnvironment(
  raw: string | undefined,
): "sandbox" | "production" {
  if (raw === "sandbox" || raw === "production") return raw;
  throw new Error("PADDLE_ENV must be sandbox or production");
}

/**
 * Normalize Paddle's three checkout failure event shapes.
 *
 * `checkout.error` and `checkout.payment.error` have no `data`: their fields
 * are top-level. `checkout.payment.failed` has transaction `data` but no error
 * object, so we deliberately leave the message undefined and let the failed
 * page show its generic, safe copy.
 */
export function checkoutFailure(
  event: PaddleEvent,
  fallbackPriceId?: string,
): { errorCode: string; errorMessage?: string; priceId?: string } {
  const priceId = event?.data?.items?.[0]?.price_id || fallbackPriceId;
  switch (event?.name) {
    case "checkout.error":
    case "checkout.payment.error":
      return {
        errorCode: event.code || "unknown",
        errorMessage: event.detail,
        priceId,
      };
    case "checkout.payment.failed":
      return { errorCode: "payment_failed", priceId };
    default:
      return { errorCode: "unknown", priceId };
  }
}

/** Optional checkout identity passed by a pre-filled checkout link. */
export function checkoutIdentity(params: URLSearchParams): {
  email?: string;
  userId?: string;
} {
  const email = params.get("email")?.trim() || undefined;
  const userId = params.get("userId")?.trim() || undefined;
  return { ...(email && { email }), ...(userId && { userId }) };
}
