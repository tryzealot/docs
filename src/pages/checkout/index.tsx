import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import BrowserOnly from "@docusaurus/BrowserOnly";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import { useHistory } from "@docusaurus/router";
import Translate, { translate } from "@docusaurus/Translate";
import { usePaddleClient } from "@site/src/hooks/usePaddlePrices";
import { usePricingPlans } from "@site/src/hooks/usePricingPlans";
import {
  buildCheckoutSettings,
  checkoutFailure,
  checkoutIdentity,
} from "@site/src/lib/paddle";
import {
  findPlanByPriceId,
  isCatalogPriceId,
  resolveCheckoutDiscountCode,
} from "@site/src/lib/pricing";
import {
  OutlineButton,
  PrimaryButton,
  buttonClasses,
} from "@site/src/components/ui/Button";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  InfoCircleIcon,
} from "@site/src/components/ui/Icons";
import type {
  PaddleCheckoutOpenOptions,
  PaddleCheckoutOptions,
  PaddleEvent,
} from "@site/src/types";

function getActiveColorMode(): "dark" | "light" {
  if (typeof document === "undefined") {
    return "light";
  }
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function CheckoutClient(): ReactNode {
  const { i18n } = useDocusaurusContext();
  const history = useHistory();
  const checkoutOpenedRef = useRef(false);
  const [closed, setClosed] = useState(false);

  const urlParams = useMemo(
    () =>
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null,
    [],
  );

  const priceId = urlParams?.get("id")?.trim() || "";
  const urlDiscountCode = urlParams?.get("code")?.trim() || "";
  const identity = useMemo(
    () => (urlParams ? checkoutIdentity(urlParams) : {}),
    [urlParams],
  );
  const quantity = Math.max(
    1,
    parseInt(urlParams?.get("quantity") || "1", 10) || 1,
  );

  const basePath = i18n.currentLocale !== "en" ? `/${i18n.currentLocale}` : "";
  const successUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${basePath}/checkout/success`
      : `${basePath}/checkout/success`;

  const checkoutOptions: PaddleCheckoutOptions = {
    checkout: {
      settings: buildCheckoutSettings({
        locale: i18n.currentLocale,
        theme: getActiveColorMode(),
        successUrl,
      }),
    },
    eventCallback: (data: PaddleEvent) => {
      switch (data.name) {
        case "checkout.completed": {
          const transactionData = {
            transactionId: data.data?.transaction_id || "",
            checkoutId: data.data?.id || "",
            customerEmail: data.data?.customer?.email || "",
            priceId: data.data?.items?.[0]?.price_id || priceId,
            amount: data.data?.totals?.total,
          };
          sessionStorage.setItem(
            "paddleTransaction",
            JSON.stringify(transactionData),
          );
          history.push(`${basePath}/checkout/success`);
          break;
        }

        case "checkout.payment.failed":
        case "checkout.error":
        case "checkout.payment.error": {
          sessionStorage.setItem(
            "paddleError",
            JSON.stringify(checkoutFailure(data, priceId)),
          );
          history.push(`${basePath}/checkout/failed`);
          break;
        }

        case "checkout.closed":
          setClosed(true);
          break;

        default:
          break;
      }
    },
  };

  const {
    plans,
    loading: catalogLoading,
    failed: catalogFailed,
    prelaunch,
  } = usePricingPlans();
  const catalogReady = !catalogLoading && !catalogFailed;
  const matchedPlan = findPlanByPriceId(plans, priceId);
  const validPriceId =
    catalogReady && !prelaunch && isCatalogPriceId(plans, priceId);
  const effectiveDiscountCode = resolveCheckoutDiscountCode(
    matchedPlan,
    urlDiscountCode,
  );
  // Do not load Paddle for a catalog that is still unknown, failed, or not on
  // sale: there is no checkout to open in any of those states.
  const paddleEnabled = catalogReady && !prelaunch;

  const { paddle, error: initError } = usePaddleClient(
    checkoutOptions,
    paddleEnabled,
  );

  const openCheckout = useCallback(() => {
    if (!paddle?.Initialized || !validPriceId) {
      return;
    }

    setClosed(false);
    const options: PaddleCheckoutOpenOptions = {
      discountCode: effectiveDiscountCode,
      items: [{ priceId, quantity }],
      ...(identity.email && { customer: { email: identity.email } }),
      customData: {
        priceId,
        ...(identity.userId && { userId: identity.userId }),
      },
      settings: buildCheckoutSettings({
        locale: i18n.currentLocale,
        theme: getActiveColorMode(),
        successUrl,
      }),
    };

    paddle.Checkout.open(options);
  }, [
    paddle,
    validPriceId,
    priceId,
    effectiveDiscountCode,
    quantity,
    identity,
    i18n.currentLocale,
    successUrl,
  ]);

  useEffect(() => {
    if (!paddle?.Initialized || !validPriceId || checkoutOpenedRef.current) {
      return;
    }
    checkoutOpenedRef.current = true;
    openCheckout();
  }, [paddle, validPriceId, openCheckout]);

  // A failed catalog read is an outage, not a launch state: keep it on its own
  // message instead of telling the visitor the product is not on sale.
  if (!catalogLoading && catalogFailed) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(var(--ifm-color-danger-rgb),0.12)] text-[var(--ifm-color-danger)]">
            <AlertTriangleIcon className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.catalogError.title">
              Checkout is unavailable
            </Translate>
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="checkout.catalogError.desc">
              We could not load the plan catalog. Please refresh the page or try
              again shortly.
            </Translate>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <PrimaryButton type="button" onClick={() => window.location.reload()}>
              <Translate id="checkout.initError.retry">Try Again</Translate>
            </PrimaryButton>
            <OutlineButton
              type="button"
              onClick={() => history.push(`${basePath}/pricing`)}
            >
              <Translate id="checkout.failed.backToPricing">
                Back to Pricing
              </Translate>
            </OutlineButton>
          </div>
        </div>
      </main>
    );
  }

  // Availability is only known once the catalog resolves. Checking it after
  // the loading state avoids showing "not on sale" for every page load, and
  // before the invalid-link branch avoids calling a genuine direct link
  // invalid when the truth is "not yet purchasable".
  if (!catalogLoading && prelaunch) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]">
            <InfoCircleIcon className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.prelaunch.title">
              Pro is not on sale yet
            </Translate>
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="checkout.prelaunch.desc">
              Zealot Pro is still in development. Pricing and availability will
              be announced on the pricing page.
            </Translate>
          </p>
          <div className="pt-2">
            <Link
              to="/pricing"
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              <Translate id="checkout.error.goBack">View Pricing</Translate>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!priceId || (!catalogLoading && !validPriceId)) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(var(--ifm-color-danger-rgb),0.12)] text-[var(--ifm-color-danger)]">
            <AlertTriangleIcon className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.error.invalidCheckout">
              Invalid checkout link
            </Translate>
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            {priceId ? (
              <Translate id="checkout.error.unknownPlan">
                This plan is not available in this store. Please choose a plan
                on the pricing page.
              </Translate>
            ) : (
              <Translate id="checkout.error.invalidCheckoutDesc">
                No plan was specified for this checkout session. Please choose a
                plan on the pricing page.
              </Translate>
            )}
          </p>
          <div className="pt-2">
            <Link
              to="/pricing"
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              <Translate id="checkout.error.goBack">View Pricing</Translate>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (initError) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(var(--ifm-color-danger-rgb),0.12)] text-[var(--ifm-color-danger)]">
            <AlertTriangleIcon className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.initError.title">
              Checkout could not start
            </Translate>
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            {initError === "configuration" ? (
              <Translate id="checkout.initError.configuration">
                The payment provider is not configured for this store. Please
                try again later.
              </Translate>
            ) : initError === "network" ? (
              <Translate id="checkout.initError.network">
                We could not connect to the payment provider. Check your
                connection and try again.
              </Translate>
            ) : (
              <Translate id="checkout.initError.unknown">
                Something went wrong while starting checkout. Please refresh and
                try again.
              </Translate>
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <PrimaryButton type="button" onClick={() => window.location.reload()}>
              <Translate id="checkout.initError.retry">Try Again</Translate>
            </PrimaryButton>
            <OutlineButton
              type="button"
              onClick={() => history.push(`${basePath}/pricing`)}
            >
              <Translate id="checkout.failed.backToPricing">
                Back to Pricing
              </Translate>
            </OutlineButton>
          </div>
        </div>
      </main>
    );
  }

  if (closed) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]">
            <InfoCircleIcon className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.closed.title">Checkout closed</Translate>
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="checkout.closed.desc">
              No payment was processed. You can reopen checkout or return to the
              pricing page anytime.
            </Translate>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <PrimaryButton type="button" onClick={openCheckout}>
              <Translate id="checkout.closed.reopen">Reopen Checkout</Translate>
            </PrimaryButton>
            <OutlineButton
              type="button"
              onClick={() => history.push(`${basePath}/pricing`)}
            >
              <Translate id="checkout.failed.backToPricing">
                Back to Pricing
              </Translate>
            </OutlineButton>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
      <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
        <div className="mx-auto h-10 w-10 rounded-full border-3 border-[var(--ifm-color-primary)] border-t-transparent animate-spin" />
        <h1 className="m-0 text-xl font-semibold text-[var(--ifm-font-color-base)]">
          <Translate id="checkout.loading.preparing">
            Preparing checkout...
          </Translate>
        </h1>
        <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
          <Translate id="checkout.loading.hint">
            Opening the secure Paddle checkout window.
          </Translate>
        </p>
      </div>
    </main>
  );
}

export default function CheckoutPage(): ReactNode {
  return (
    <Layout title={translate({ id: "checkout.title", message: "Checkout" })}>
      <BrowserOnly
        fallback={
          <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
            <p className="text-sm text-[var(--zealot-text-muted)]">
              {translate({
                id: "checkout.loading.preparing",
                message: "Preparing checkout...",
              })}
            </p>
          </main>
        }
      >
        {() => <CheckoutClient />}
      </BrowserOnly>
    </Layout>
  );
}
