/**
 * Pure helpers for Paddle requests. They intentionally avoid Docusaurus and
 * React imports so the pricing guard can exercise them with plain Node.
 */
import type {
  PaddleCheckoutSettings,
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
  discountId?: string;
}

/**
 * Build the request accepted by Paddle.js `PricePreview()`. Paddle infers the
 * country from the visitor's IP when no address is supplied; it does not
 * accept a top-level `country` field.
 */
export function buildPricePreviewRequest(
  items: PricePreviewItem[],
  countryCode?: string,
  discountId?: string,
): PricePreviewRequest {
  return {
    items,
    ...(countryCode ? { address: { countryCode } } : {}),
    ...(discountId ? { discountId } : {}),
  };
}

export interface PricePreviewResult {
  amounts: Record<string, string>;
  subtotals: Record<string, string>;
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

  const subtotals: Record<string, string> = {};
  const amounts = lineItems.reduce<Record<string, string>>((prices, item) => {
    const priceId = item?.price?.id;
    const total = item?.formattedTotals?.total;
    if (!priceId || typeof total !== "string") {
      throw new Error("Invalid PricePreview line item");
    }
    prices[priceId] = total;
    if (typeof item.formattedTotals?.subtotal === "string") {
      subtotals[priceId] = item.formattedTotals.subtotal;
    }
    return prices;
  }, {});

  const rawCurrency = data?.currencyCode;
  const currencyCode =
    typeof rawCurrency === "string" && /^[A-Z]{3}$/.test(rawCurrency)
      ? rawCurrency
      : undefined;

  return { amounts, subtotals, currencyCode };
}

/**
 * Paddle Checkout accepts `zh-Hans` for Simplified Chinese (and `zh-TW` for
 * Traditional Chinese); `zh` is not a supported locale. Docusaurus already
 * uses `zh-Hans`, so this helper makes the contract explicit and keeps every
 * other locale unchanged. See Paddle's Checkout settings locale enum.
 */
export function toPaddleLocale(locale: string): string {
  return locale === "zh-Hans" ? "zh-Hans" : locale;
}

export interface CheckoutSettingsInput {
  locale: string;
  theme: "dark" | "light";
  successUrl: string;
}

/**
 * The single source of truth for checkout settings. Both Paddle.initialize()
 * defaults and Paddle.Checkout.open() overrides must use this helper so a
 * locale or theme fix cannot be applied to only one of them.
 */
export function buildCheckoutSettings({
  locale,
  theme,
  successUrl,
}: CheckoutSettingsInput): PaddleCheckoutSettings {
  return {
    variant: "multi-page",
    displayMode: "overlay",
    locale: toPaddleLocale(locale),
    theme,
    allowLogout: false,
    showAddTaxId: false,
    successUrl,
  };
}

export interface PortalLinkRequest {
  url: string;
  body: string;
}

/**
 * Build the gateway request that emails a signed one-time portal link.
 * The gateway always answers the same way, so the caller cannot infer whether
 * an account exists; the URL is derived only from the configured base URL.
 */
export function buildPortalLinkRequest(
  gatewayBaseUrl: string,
  email: string | undefined,
): PortalLinkRequest | null {
  const base = gatewayBaseUrl?.trim().replace(/\/+$/, "");
  const normalizedEmail = email?.trim();
  if (!base || !normalizedEmail) return null;

  return {
    url: `${base}/payments/portal-link`,
    body: JSON.stringify({ email: normalizedEmail }),
  };
}

/** Stable, safe reasons for a Paddle initialization failure. */
export type PaddleInitErrorKind = "configuration" | "network" | "unknown";

/**
 * Classify a Paddle initialization failure without ever exposing raw error
 * text. The returned value is a message key the UI maps to localized copy, so
 * tokens, URLs, or internal hostnames in the original error cannot leak.
 */
export function resolvePaddleInitError(error: unknown): PaddleInitErrorKind {
  if (!(error instanceof Error)) return "unknown";
  const message = error.message.toLowerCase();
  if (/token|not configured|configuration|unauthori[sz]ed/.test(message)) {
    return "configuration";
  }
  if (/network|fetch|offline|timeout|timed out|unavailable/.test(message)) {
    return "network";
  }
  return "unknown";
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
