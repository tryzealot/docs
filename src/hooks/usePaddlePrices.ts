import { useEffect, useRef, useState } from "react";
import { initializePaddle } from "@paddle/paddle-js";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import type { PaddleInitErrorKind } from "@site/src/lib/paddle";
import {
  buildPricePreviewRequest,
  extractPricePreview,
  parsePaddleEnvironment,
  resolvePaddleInitError,
} from "@site/src/lib/paddle";
import type {
  PaddleCheckoutOptions,
  PaddleInstance,
  PaddlePricePreviewResponse,
  PaddleCheckoutItem,
} from "@site/src/types";

export interface PaddlePricesState {
  prices: Record<string, string>;
  subtotals: Record<string, string>;
  /** Localized transaction currency, shown so ¥ cannot be confused across CNY/JPY. */
  currencyCode: string | null;
  loading: boolean;
  /** Set when Paddle cannot produce a localized price; never fall back silently. */
  error: string | null;
}

export interface PaddleClientState {
  paddle?: PaddleInstance;
  unavailable: boolean;
  /** Stable reason from `resolvePaddleInitError`, null while healthy. */
  error: PaddleInitErrorKind | null;
}

export function usePaddleClient(
  options: PaddleCheckoutOptions,
  enabled = true,
): PaddleClientState {
  const [paddle, setPaddle] = useState<PaddleInstance | undefined>(undefined);
  const [unavailable, setUnavailable] = useState(false);
  const [error, setError] = useState<PaddleInitErrorKind | null>(null);
  const { siteConfig } = useDocusaurusContext();
  // Callers create the options object inline, so keeping it in a ref avoids
  // re-initialising Paddle on every render.
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    let active = true;
    setError(null);

    // A prelaunch storefront has no price to preview and no checkout to open.
    // Skipping initialization keeps Paddle.js and its client token off a page
    // that sells nothing.
    if (!enabled) {
      setPaddle(undefined);
      setUnavailable(false);
      return () => {
        active = false;
      };
    }

    const token = process.env.PADDLE_CLIENT_TOKEN;
    const environment = parsePaddleEnvironment(
      (siteConfig.customFields as Record<string, unknown>)
        .paddleEnvironment as string | undefined,
    );

    if (!token) {
      console.warn("Paddle is not configured: PADDLE_CLIENT_TOKEN is required");
      setUnavailable(true);
      setPaddle(undefined);
      setError(resolvePaddleInitError(new Error("Paddle client token is missing")));
      return () => {
        active = false;
      };
    }

    setUnavailable(false);
    initializePaddle({
      token,
      environment,
      ...optionsRef.current,
    })
      .then((instance) => {
        if (!active) return;
        if (instance) {
          setPaddle(instance as unknown as PaddleInstance);
          setError(null);
          setUnavailable(false);
        } else {
          setPaddle(undefined);
          setUnavailable(true);
          setError(
            resolvePaddleInitError(
              new Error("Paddle initialization returned no instance"),
            ),
          );
        }
      })
      .catch((cause: unknown) => {
        if (!active) return;
        console.error("Failed to initialize Paddle:", cause);
        setPaddle(undefined);
        setUnavailable(true);
        setError(resolvePaddleInitError(cause));
      });

    return () => {
      active = false;
    };
  }, [siteConfig, enabled]);

  return { paddle, unavailable, error };
}

export function usePaddlePrices(
  paddle: PaddleInstance | undefined,
  items: PaddleCheckoutItem[],
  unavailable = false,
  discountId?: string,
): PaddlePricesState {
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [subtotals, setSubtotals] = useState<Record<string, string>>({});
  const [currencyCode, setCurrencyCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (unavailable) {
      // Fail closed: an unconfigured client must not silently show the
      // unlocalized gateway amount as if it were a Paddle-localized price.
      setPrices({});
      setSubtotals({});
      setCurrencyCode(null);
      setError("Localized pricing is unavailable");
      setLoading(false);
      return;
    }

    if (!paddle || !items || items.length === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    paddle
      .PricePreview(buildPricePreviewRequest(items, undefined, discountId))
      .then((response) => {
        const preview = extractPricePreview(
          response as PaddlePricePreviewResponse,
        );
        setPrices(preview.amounts);
        setSubtotals(preview.subtotals);
        setCurrencyCode(preview.currencyCode ?? null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        console.error("Paddle PricePreview error:", cause);
        setPrices({});
        setSubtotals({});
        setCurrencyCode(null);
        setError(
          cause instanceof Error
            ? cause.message
            : "Paddle could not price this plan for your region",
        );
        setLoading(false);
      });
  }, [paddle, items, unavailable, discountId]);

  return { prices, subtotals, currencyCode, loading, error };
}
