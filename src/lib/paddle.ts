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

/** Read formatted display amounts exactly as Paddle returned them. */
export function extractPriceAmounts(
  response: PaddlePricePreviewResponse,
): Record<string, string> {
  const lineItems = response?.data?.details?.lineItems;
  if (!Array.isArray(lineItems)) {
    throw new Error("Invalid PricePreview response");
  }

  return lineItems.reduce<Record<string, string>>((amounts, item) => {
    const priceId = item?.price?.id;
    const total = item?.formattedTotals?.total;
    if (!priceId || typeof total !== "string") {
      throw new Error("Invalid PricePreview line item");
    }
    amounts[priceId] = total;
    return amounts;
  }, {});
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
