import { useCallback, useMemo, useState } from "react";
import Link from "@docusaurus/Link";
import { useHistory } from "@docusaurus/router";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Translate, { translate } from "@docusaurus/Translate";
import {
  usePaddleClient,
  usePaddlePrices,
} from "@site/src/hooks/usePaddlePrices";
import { usePricingPlansContext } from "@site/src/components/Pricing/PricingPlansProvider";
import { buildCheckoutSettings, checkoutFailure } from "@site/src/lib/paddle";
import {
  computeDiscountedAmount,
  deriveDiscountPercent,
  formatAmount,
  formatPlanAmount,
  isFirstPeriodOnlyDiscount,
  isPaidTier,
  resolveCheckoutDiscount,
  type CompareAtAmount,
} from "@site/src/lib/pricing";
import { PricingTier } from "@site/src/constants/pricing-tier";
import {
  Button,
  buttonClasses,
} from "@site/src/components/ui/Button";
import { Skeleton } from "@site/src/components/ui/Skeleton";
import { StatusBadge } from "@site/src/components/ui/CommercialBlocks";
import {
  ArrowRightIcon,
  CheckIcon,
  CodeIcon,
  ExternalLinkIcon,
  SparklesIcon,
} from "@site/src/components/ui/Icons";
import type {
  PaddleCheckoutOptions,
  PaddleEvent,
  PricingTierItem,
} from "@site/src/types";

/**
 * What the card should show for its price. Community has no gateway price, so
 * it carries static copy instead of pretending to be a resolved price.
 */
type CardPrice =
  | { state: "static"; text: string | undefined }
  | { state: "loading" }
  | { state: "unavailable" }
  | { state: "prelaunch" }
  | { state: "amount"; text: string | null; currency?: string | null };

interface PriceCardProps {
  tier: PricingTierItem;
  priceId?: string;
  price: CardPrice;
  compareAt?: CompareAtAmount | null;
  save?: string;
  renewalNotice?: string;
  onCheckout: (priceId: string) => void;
  onRetry: () => void;
}

function PriceCard({
  tier,
  priceId,
  price,
  compareAt,
  save,
  renewalNotice,
  onCheckout,
  onRetry,
}: PriceCardProps): JSX.Element {
  const highlighted = tier.highlight;

  return (
    <div
      className={`relative flex flex-col rounded-2xl border bg-[var(--zealot-surface)] p-7 sm:p-8 transition-colors duration-150 ${
        highlighted
          ? "border-[var(--ifm-color-primary)] shadow-sm ring-1 ring-[var(--zealot-primary-border)]"
          : "border-[var(--zealot-border)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
              highlighted
                ? "border-[var(--zealot-primary-border)] bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]"
                : "border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] text-[var(--zealot-text-muted)]"
            }`}
          >
            {highlighted ? (
              <SparklesIcon className="h-5 w-5" />
            ) : (
              <CodeIcon className="h-5 w-5" />
            )}
          </div>
          <h2 className="m-0 text-xl font-semibold text-[var(--ifm-font-color-base)]">
            {tier.name}
          </h2>
        </div>

        {tier.badge && <StatusBadge tone="primary">{tier.badge}</StatusBadge>}
      </div>

      <p className="m-0 mb-6 min-h-[2.75rem] text-sm leading-relaxed text-[var(--zealot-text-muted)]">
        {tier.subtitle}
      </p>

      <div className="mb-6 pb-6 border-b border-[var(--zealot-border)]">
        <div className="flex flex-wrap items-baseline gap-2 min-h-[2.75rem]">
          {price.state === "loading" && <Skeleton className="h-9 w-36" />}

          {price.state === "prelaunch" && (
            <span className="text-2xl font-semibold tracking-tight text-[var(--ifm-font-color-base)]">
              <Translate id="pricing.plan.pro.comingSoon">
                Coming soon
              </Translate>
            </span>
          )}

          {price.state === "unavailable" && (
            <span className="flex flex-wrap items-baseline gap-2">
              {/* A static placeholder, not the animated skeleton: retrying is a
                  user action, so a permanent pulse would claim progress that
                  is not happening. */}
              <span
                aria-hidden="true"
                className="inline-block h-9 w-24 rounded bg-[var(--ifm-color-emphasis-200)] opacity-60"
              />
              <span className="text-sm text-[var(--zealot-text-muted)]">
                <Translate id="pricing.plan.pro.priceUnavailable">
                  Price unavailable right now.
                </Translate>
              </span>
              <button
                type="button"
                onClick={onRetry}
                className="m-0 cursor-pointer border-0 bg-transparent p-0 text-sm font-medium text-[var(--ifm-color-primary)] underline underline-offset-2"
              >
                <Translate id="pricing.plan.pro.priceRetry">Retry</Translate>
              </button>
            </span>
          )}

          {(price.state === "amount" || price.state === "static") && (
            <>
              {price.state === "amount" && compareAt && (
                <span className="text-base text-[var(--zealot-text-muted)] line-through">
                  {compareAt.text}
                </span>
              )}
              {price.state === "amount" && price.currency && (
                <span className="text-sm font-semibold tracking-wider text-[var(--zealot-text-muted)]">
                  {price.currency}
                </span>
              )}
              <span className="text-4xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
                {price.text ?? tier.price}
              </span>
              {tier.frequency && (
                <span className="text-sm text-[var(--zealot-text-muted)]">
                  / {tier.frequency}
                </span>
              )}
            </>
          )}

          {price.state === "amount" && save && (
            <StatusBadge tone="success" className="ml-1">
              {save}
            </StatusBadge>
          )}
        </div>
        <p className="m-0 mt-2 min-h-[1.25rem] text-xs text-[var(--zealot-text-muted)]">
          {price.state === "prelaunch" ? (
            <Translate id="pricing.plan.pro.availableAtLaunch">
              Available at launch
            </Translate>
          ) : !isPaidTier(tier) ? (
            <Translate id="pricing.plan.community.foreverFree">
              Free forever under open-source license
            </Translate>
          ) : price.state === "amount" && renewalNotice ? (
            renewalNotice
          ) : null}
        </p>
      </div>

      <ul className="m-0 mb-8 flex-1 list-none space-y-3 p-0 text-sm text-[var(--ifm-font-color-base)]">
        {tier.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ifm-color-primary)]" />
            <span>{feature}</span>
          </li>
        ))}
        {tier.more && (
          <li className="flex items-start gap-2.5">
            <ArrowRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ifm-color-primary)]" />
            <Link
              id={`${tier.key}-more-link`}
              to={tier.more.href}
              className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              {tier.more.text}
            </Link>
          </li>
        )}
      </ul>

      {tier.button.type === "link" ? (
        <Link
          id={tier.button.id}
          to={tier.button.href || "https://github.com/tryzealot/zealot"}
          className={buttonClasses({
            variant: "outline",
            size: "lg",
            fullWidth: true,
          })}
        >
          <span>{tier.button.text}</span>
          <ExternalLinkIcon className="h-4 w-4" />
        </Link>
      ) : (
        <Button
          id={tier.button.id}
          type="button"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!priceId || price.state !== "amount"}
          onClick={() => priceId && onCheckout(priceId)}
        >
          <span>
            {price.state === "prelaunch" ? (
              <Translate id="pricing.plan.pro.buttonComingSoon">
                Coming soon
              </Translate>
            ) : (
              tier.button.text
            )}
          </span>
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

function getActiveColorMode(): "dark" | "light" {
  if (typeof document === "undefined") {
    return "light";
  }
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

export function PriceCards(): JSX.Element {
  const { i18n } = useDocusaurusContext();
  const history = useHistory();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const {
    plan,
    prelaunch,
    loading: plansLoading,
    failed: plansFailed,
    retry,
  } = usePricingPlansContext();
  // Paddle is only useful when there is a price to preview and a plan to buy.
  // Loading it during prelaunch would send a client token to a page that sells
  // nothing.
  const paddleEnabled = !plansLoading && !plansFailed && !prelaunch;
  const priceId = plan?.paddlePriceId;

  const basePath = i18n.currentLocale !== "en" ? `/${i18n.currentLocale}` : "";
  const successUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${basePath}/checkout/success`
      : `${basePath}/checkout/success`;

  const items = useMemo(
    () => (priceId ? [{ priceId, quantity: 1 }] : []),
    [priceId],
  );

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
            priceId: data.data?.items?.[0]?.price_id || "",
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
        default:
          break;
      }
    },
  };

  const { paddle, unavailable } = usePaddleClient(
    checkoutOptions,
    paddleEnabled,
  );
  const {
    prices,
    subtotals,
    currencyCode,
    error: previewError,
  } = usePaddlePrices(paddle, items, unavailable, plan?.discount?.id);

  // Paddle's preview is country-localized, so it is the primary display path.
  // Passing `discountId` returns localized compare-at `subtotal` and
  // discounted `total` in the visitor's currency.
  const previewPrice = priceId ? prices[priceId] : undefined;
  const previewSubtotal = priceId ? subtotals[priceId] : undefined;
  const discountedAmount = computeDiscountedAmount(plan);
  const discountPercent = deriveDiscountPercent(plan);
  const compareAt: CompareAtAmount | null =
    plan && discountedAmount !== null
      ? {
          text:
            previewSubtotal ?? formatPlanAmount(plan, i18n.currentLocale),
          currency: previewSubtotal
            ? (currencyCode ?? undefined)
            : plan.currency,
        }
      : null;
  const save =
    discountPercent === null
      ? undefined
      : translate(
          { id: "pricing.plan.pro.save", message: "Save {percent}%" },
          { percent: discountPercent },
        );
  const renewalNotice =
    compareAt && isFirstPeriodOnlyDiscount(plan?.discount)
      ? translate(
          {
            id: "pricing.plan.pro.renewalNotice",
            message: "First period discounted, renews at {price}",
          },
          { price: compareAt.text },
        )
      : undefined;
  const displayPrice = previewPrice
    ? previewPrice
    : plan && discountedAmount !== null
      ? formatAmount(discountedAmount, plan.currency, i18n.currentLocale)
      : plan
        ? formatPlanAmount(plan, i18n.currentLocale)
        : null;
  const displayCurrency = previewPrice
    ? currencyCode
    : (plan?.currency ?? null);

  // Prelaunch wins over the loading state on purpose: the initial status is
  // prelaunch, so the server-rendered card and the first paint never advertise
  // a plan that the gateway has not confirmed is on sale. A failed read is
  // not prelaunch: that keeps the outage on the "unavailable + retry" path.
  const proPrice: CardPrice = plansFailed
    ? { state: "unavailable" }
    : prelaunch
      ? { state: "prelaunch" }
      : plansLoading
        ? { state: "loading" }
        : !plan || !priceId || previewError
          ? { state: "unavailable" }
          : previewPrice
            ? { state: "amount", text: displayPrice, currency: displayCurrency }
            : { state: "loading" };

  const handleCheckout = useCallback(
    (priceId: string) => {
      setCheckoutError(null);
      if (!paddle?.Initialized) {
        setCheckoutError(
          translate({
            id: "pricing.checkout.unavailable",
            message:
              "Checkout is currently unavailable. Please refresh the page or try again shortly.",
          }),
        );
        return;
      }

      paddle.Checkout.open({
        ...resolveCheckoutDiscount(plan),
        items: [{ priceId, quantity: 1 }],
        customData: { priceId },
        settings: buildCheckoutSettings({
          locale: i18n.currentLocale,
          theme: getActiveColorMode(),
          successUrl,
        }),
      });
    },
    [paddle, plan, i18n.currentLocale, successUrl],
  );

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {checkoutError && (
        <div
          role="alert"
          className="rounded-lg border border-[rgba(var(--ifm-color-danger-rgb),0.4)] bg-[rgba(var(--ifm-color-danger-rgb),0.1)] px-4 py-3 text-sm text-[var(--ifm-color-danger-dark)] dark:text-[var(--ifm-color-danger-light)]"
        >
          {checkoutError}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {PricingTier.map((tier) => {
          // Only the paid tier has a gateway price; Community shows static copy.
          const priced = isPaidTier(tier);
          return (
            <PriceCard
              key={tier.key}
              tier={tier}
              priceId={priced ? priceId : undefined}
              price={priced ? proPrice : { state: "static", text: tier.price }}
              compareAt={priced ? compareAt : undefined}
              save={priced ? save : undefined}
              renewalNotice={priced ? renewalNotice : undefined}
              onCheckout={handleCheckout}
              onRetry={retry}
            />
          );
        })}
      </div>
    </div>
  );
}
