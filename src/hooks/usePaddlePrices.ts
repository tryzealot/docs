import { useEffect, useRef, useState } from "react";
import { initializePaddle } from "@paddle/paddle-js";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import {
  buildPricePreviewRequest,
  extractPricePreview,
  parsePaddleEnvironment,
} from "@site/src/lib/paddle";
import type {
  PaddleCheckoutOptions,
  PaddleInstance,
  PaddlePricePreviewResponse,
  PaddleCheckoutItem,
} from "@site/src/types";

export interface PaddlePricesState {
  prices: Record<string, string>;
  /** Localized transaction currency, shown so ¥ cannot be confused across CNY/JPY. */
  currencyCode: string | null;
  loading: boolean;
  /** Set when Paddle cannot produce a localized price; never fall back silently. */
  error: string | null;
}

export interface PaddleClientState {
  paddle: PaddleInstance | undefined;
  /** True once we know Paddle cannot price anything (no token or init failed). */
  unavailable: boolean;
}

export function usePaddleClient(
  options: PaddleCheckoutOptions
): PaddleClientState {
  const [paddle, setPaddle] = useState<PaddleInstance | undefined>(undefined);
  const [unavailable, setUnavailable] = useState(false);
  const { siteConfig } = useDocusaurusContext();
  // Callers create the options object inline, so keeping it in a ref avoids
  // re-initialising Paddle on every render.
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const token = process.env.PADDLE_CLIENT_TOKEN;
    const environment = parsePaddleEnvironment(
      (siteConfig.customFields as Record<string, unknown>)
        .paddleEnvironment as string | undefined,
    );

    if (!token) {
      console.warn("Paddle is not configured: PADDLE_CLIENT_TOKEN is required");
      setUnavailable(true);
      return;
    }

    setUnavailable(false);
    initializePaddle({
      token,
      environment,
      ...optionsRef.current,
    })
      .then((instance) => {
        if (instance) {
          setPaddle(instance as unknown as PaddleInstance);
        } else {
          setUnavailable(true);
        }
      })
      .catch((error) => {
        console.error("Failed to initialize Paddle:", error);
        setUnavailable(true);
      });
  }, [siteConfig]);

  return { paddle, unavailable };
}

export function usePaddlePrices(
  paddle: PaddleInstance | undefined,
  items: PaddleCheckoutItem[],
  unavailable = false,
): PaddlePricesState {
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [currencyCode, setCurrencyCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (unavailable) {
      // Fail closed: an unconfigured client must not silently show the
      // unlocalized gateway amount as if it were a Paddle-localized price.
      setPrices({});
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
      .PricePreview(buildPricePreviewRequest(items))
      .then((response) => {
        const preview = extractPricePreview(
          response as PaddlePricePreviewResponse,
        );
        setPrices(preview.amounts);
        setCurrencyCode(preview.currencyCode ?? null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        console.error("Paddle PricePreview error:", cause);
        setPrices({});
        setCurrencyCode(null);
        setError(
          cause instanceof Error
            ? cause.message
            : "Paddle could not price this plan for your region",
        );
        setLoading(false);
      });
  }, [paddle, items, unavailable]);

  return { prices, currencyCode, loading, error };
}
