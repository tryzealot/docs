import type { FormEvent, ReactNode } from "react";
import { useMemo, useState } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import BrowserOnly from "@docusaurus/BrowserOnly";
import { useLocation } from "@docusaurus/router";
import Translate, { translate } from "@docusaurus/Translate";
import { useGateway } from "@site/src/hooks/useGateway";
import { GatewayError } from "@site/src/lib/gateway";
import { useCustomerOrders } from "@site/src/lib/query";
import { parseDeliveryTokenEmail } from "@site/src/lib/delivery-token";
import {
  OutlineButton,
  PrimaryButton,
  buttonClasses,
} from "@site/src/components/ui/Button";
import {
  LicenseTokenBox,
  StatusBadge,
  type BadgeTone,
} from "@site/src/components/ui/CommercialBlocks";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  InfoCircleIcon,
  KeyIcon,
  MailIcon,
  RefreshIcon,
} from "@site/src/components/ui/Icons";
import type { Order, Subscription } from "@site/src/types";

interface ClaimStatusCardProps {
  title: ReactNode;
  description: ReactNode;
  tone?: "danger" | "neutral";
  onRetry?: () => void;
}

function ClaimStatusCard({
  title,
  description,
  tone = "danger",
  onRetry,
}: ClaimStatusCardProps): ReactNode {
  const isDanger = tone === "danger";

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
      <div
        className={`w-full rounded-2xl border bg-[var(--zealot-surface)] p-8 text-center space-y-4 ${
          isDanger
            ? "border-[rgba(var(--ifm-color-danger-rgb),0.35)]"
            : "border-[var(--zealot-border)]"
        }`}
      >
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
            isDanger
              ? "bg-[rgba(var(--ifm-color-danger-rgb),0.12)] text-[var(--ifm-color-danger)]"
              : "bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]"
          }`}
        >
          {isDanger ? (
            <AlertTriangleIcon className="h-6 w-6" />
          ) : (
            <InfoCircleIcon className="h-6 w-6" />
          )}
        </div>
        <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
          {title}
        </h1>
        <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
          {description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {onRetry && (
            <PrimaryButton type="button" onClick={onRetry}>
              <RefreshIcon className="h-4 w-4" />
              <Translate id="claim.error.tryAgain">Try Again</Translate>
            </PrimaryButton>
          )}
          <Link
            to="/contact"
            className={buttonClasses({
              variant: onRetry ? "outline" : "primary",
              size: "md",
            })}
          >
            <MailIcon className="h-4 w-4" />
            <Translate id="claim.contactSupportShort">
              Contact Support
            </Translate>
          </Link>
          <Link
            to="/pricing"
            className={buttonClasses({ variant: "outline", size: "md" })}
          >
            <Translate id="claim.backToPricing">Back to Pricing</Translate>
          </Link>
        </div>
      </div>
    </main>
  );
}

function resolveQueryErrorState(error: Error | null): {
  title: ReactNode;
  description: ReactNode;
  tone: "danger" | "neutral";
  canRetry: boolean;
} {
  const status = error instanceof GatewayError ? error.status : undefined;

  if (status === 403) {
    return {
      title: (
        <Translate id="claim.error.forbidden.title">
          Link Invalid or Expired
        </Translate>
      ),
      description: (
        <Translate id="claim.error.forbidden.desc">
          This access link is invalid or has expired (links remain valid for 30
          days). Please open the latest link from your purchase confirmation
          email, or contact support to receive a new one.
        </Translate>
      ),
      tone: "danger",
      canRetry: false,
    };
  }

  if (status === 404) {
    return {
      title: (
        <Translate id="claim.error.notFound.title">License Not Found</Translate>
      ),
      description: (
        <Translate id="claim.error.notFound.desc">
          We could not find a License Token for this email address.
        </Translate>
      ),
      tone: "neutral",
      canRetry: false,
    };
  }

  return {
    title: (
      <Translate id="claim.error.generic.title">
        Unable to Retrieve License
      </Translate>
    ),
    description: (
      <Translate id="claim.error.generic.desc">
        Something went wrong while loading your License Token. Please try again.
      </Translate>
    ),
    tone: "danger",
    canRetry: true,
  };
}

function getOrderStatusBadge(status: Order["status"]): {
  tone: BadgeTone;
  label: string;
} {
  switch (status) {
    case "completed":
      return {
        tone: "success",
        label: translate({
          id: "claim.order.status.completed",
          message: "Completed",
        }),
      };
    case "failed":
      return {
        tone: "danger",
        label: translate({
          id: "claim.order.status.failed",
          message: "Failed",
        }),
      };
    default:
      return {
        tone: "warning",
        label: translate({
          id: "claim.order.status.pending",
          message: "Pending",
        }),
      };
  }
}

function getSubscriptionStatusBadge(status: Subscription["status"]): {
  tone: BadgeTone;
  label: string;
} {
  switch (status) {
    case "active":
      return {
        tone: "success",
        label: translate({
          id: "claim.subscription.status.active",
          message: "Active",
        }),
      };
    case "trialing":
      return {
        tone: "primary",
        label: translate({
          id: "claim.subscription.status.trialing",
          message: "Trialing",
        }),
      };
    case "paused":
      return {
        tone: "warning",
        label: translate({
          id: "claim.subscription.status.paused",
          message: "Paused",
        }),
      };
    case "cancelled":
      return {
        tone: "danger",
        label: translate({
          id: "claim.subscription.status.cancelled",
          message: "Cancelled",
        }),
      };
    default:
      return {
        tone: "neutral",
        label: status,
      };
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ClaimLandingView(): ReactNode {
  const { gateway } = useGateway();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setError(
        translate({
          id: "claim.landing.invalidEmail",
          message: "Please enter a valid email address.",
        }),
      );
      return;
    }

    setError(null);
    setStatus("sending");

    try {
      if (!gateway) {
        throw new Error("Gateway is not available");
      }
      await gateway.requestDeliveryLink(trimmed);
      setStatus("sent");
    } catch (err) {
      console.error("Failed to request a delivery link:", err);
      setError(
        translate({
          id: "claim.landing.sendError",
          message:
            "We couldn't send the access link right now. Please try again or contact support.",
        }),
      );
      setStatus("idle");
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-12 sm:px-6 lg:py-16">
      <header className="flex flex-col items-center text-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--zealot-primary-border)] bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]">
          <MailIcon className="h-6 w-6" />
        </div>
        <h1 className="m-0 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
          <Translate id="claim.landing.title">
            View Your License & Orders
          </Translate>
        </h1>
        <p className="m-0 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--zealot-text-muted)]">
          <Translate id="claim.landing.subtitle">
            Enter the email you used at checkout and we'll send you an access
            link to your License Token and orders.
          </Translate>
        </p>
      </header>

      <section className="rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 sm:p-8">
        {status === "sent" ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]">
              <MailIcon className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h2 className="m-0 text-lg font-semibold text-[var(--ifm-font-color-base)]">
                <Translate id="claim.landing.sentTitle">
                  Check your inbox
                </Translate>
              </h2>
              <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
                <Translate id="claim.landing.sentDesc">
                  If this email has a Zealot Pro purchase, we've sent a fresh
                  access link. It can take a minute to arrive; check your Spam
                  or Promotions folder too.
                </Translate>
              </p>
            </div>
            <OutlineButton
              type="button"
              onClick={() => {
                setStatus("idle");
                setError(null);
              }}
            >
              <Translate id="claim.landing.sendAnother">
                Send to a different email
              </Translate>
            </OutlineButton>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div className="space-y-2">
              <label
                htmlFor="claim-email"
                className="block text-sm font-medium text-[var(--ifm-font-color-base)]"
              >
                <Translate id="claim.landing.emailLabel">
                  Purchase email
                </Translate>
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="claim-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={translate({
                    id: "claim.landing.emailPlaceholder",
                    message: "you@example.com",
                  })}
                  className="w-full flex-1 rounded-lg border border-[var(--zealot-border-strong)] bg-[var(--ifm-background-color)] px-3.5 py-2.5 text-sm text-[var(--ifm-font-color-base)] placeholder:text-[var(--zealot-text-muted)] focus:border-[var(--ifm-color-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ifm-color-primary)]"
                />
                <PrimaryButton
                  type="submit"
                  className="shrink-0"
                  isLoading={status === "sending"}
                >
                  <MailIcon className="h-4 w-4" />
                  {status === "sending" ? (
                    <Translate id="claim.landing.sending">Sending...</Translate>
                  ) : (
                    <Translate id="claim.landing.send">
                      Send access link
                    </Translate>
                  )}
                </PrimaryButton>
              </div>
              <p className="m-0 text-xs leading-relaxed text-[var(--zealot-text-muted)]">
                <Translate id="claim.landing.formHint">
                  If this email has a Zealot Pro purchase, we'll email an access
                  link to it.
                </Translate>
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[rgba(var(--ifm-color-danger-rgb),0.4)] bg-[rgba(var(--ifm-color-danger-rgb),0.1)] px-4 py-3 text-sm text-[var(--ifm-color-danger-dark)] dark:text-[var(--ifm-color-danger-light)]"
              >
                {error}
              </div>
            )}
          </form>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 sm:p-8 space-y-5">
        <div className="space-y-3">
          <h2 className="m-0 text-base font-semibold text-[var(--ifm-font-color-base)]">
            <Translate id="claim.landing.helpTitle">
              How to find your confirmation email
            </Translate>
          </h2>
          <ol className="m-0 list-none space-y-3 p-0 text-sm text-[var(--zealot-text-muted)]">
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-xs font-semibold text-[var(--ifm-color-primary)]">
                1
              </span>
              <p className="m-0 leading-relaxed">
                <Translate id="claim.landing.helpTip1">
                  Open the inbox you used at checkout and search for “Zealot”
                  (also check your Spam or Promotions folder).
                </Translate>
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-xs font-semibold text-[var(--ifm-color-primary)]">
                2
              </span>
              <p className="m-0 leading-relaxed">
                <Translate id="claim.landing.helpTip2">
                  Click the access link inside the Zealot confirmation email to
                  view your License Token, subscription period, and order
                  records.
                </Translate>
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-xs font-semibold text-[var(--ifm-color-primary)]">
                3
              </span>
              <p className="m-0 leading-relaxed">
                <Translate id="claim.landing.helpTip3">
                  Access links are valid for 30 days. Still nothing after a few
                  minutes? Contact support from your purchase email address.
                </Translate>
              </p>
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--zealot-border)] pt-5">
          <Link
            to="/contact"
            className={buttonClasses({ variant: "primary", size: "md" })}
          >
            <MailIcon className="h-4 w-4" />
            <Translate id="claim.contactSupportShort">
              Contact Support
            </Translate>
          </Link>
          <Link
            to="/pricing"
            className={buttonClasses({ variant: "outline", size: "md" })}
          >
            <Translate id="claim.backToPricing">Back to Pricing</Translate>
          </Link>
        </div>
      </section>
    </main>
  );
}

function ClaimClient(): ReactNode {
  const location = useLocation();

  const token = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("token")?.trim() ?? "";
  }, [location.search]);

  const tokenEmail = useMemo(
    () => (token ? parseDeliveryTokenEmail(token) : null),
    [token],
  );

  const { gateway, error: gatewayError } = useGateway();
  const query = useCustomerOrders(
    gateway,
    tokenEmail ?? "",
    token,
    Boolean(token && tokenEmail),
  );

  if (!token) {
    return <ClaimLandingView />;
  }

  if (!tokenEmail) {
    return (
      <ClaimStatusCard
        title={
          <Translate id="claim.error.invalidToken.title">
            Invalid Access Link
          </Translate>
        }
        description={
          <Translate id="claim.error.invalidToken.desc">
            This access link is invalid or incomplete. Please open the link
            directly from your Zealot purchase confirmation email.
          </Translate>
        }
      />
    );
  }

  if (gatewayError) {
    return (
      <ClaimStatusCard
        title={
          <Translate id="claim.error.generic.title">
            Unable to Retrieve License
          </Translate>
        }
        description={
          <Translate id="claim.error.generic.desc">
            Something went wrong while loading your License Token. Please try
            again.
          </Translate>
        }
      />
    );
  }

  if (query.isError) {
    const errorState = resolveQueryErrorState(query.error);
    return (
      <ClaimStatusCard
        title={errorState.title}
        description={errorState.description}
        tone={errorState.tone}
        onRetry={errorState.canRetry ? () => query.refetch() : undefined}
      />
    );
  }

  if (query.isLoading || !query.data) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto h-10 w-10 rounded-full border-3 border-[var(--ifm-color-primary)] border-t-transparent animate-spin" />
          <p className="m-0 text-base font-medium text-[var(--ifm-font-color-base)]">
            <Translate id="claim.loading.text">
              Retrieving your License Token & orders...
            </Translate>
          </p>
        </div>
      </main>
    );
  }

  const licenseKey = query.data.license?.key;
  if (!licenseKey) {
    return (
      <ClaimStatusCard
        title={
          <Translate id="claim.error.notFound.title">
            License Not Found
          </Translate>
        }
        description={
          <Translate id="claim.error.notFound.desc">
            We could not find a License Token for this email address.
          </Translate>
        }
        tone="neutral"
      />
    );
  }

  const subscriptionBadge = query.data.subscription
    ? getSubscriptionStatusBadge(query.data.subscription.status)
    : null;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6 lg:py-12">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="m-0 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="claim.license.heading">License & Orders</Translate>
          </h1>
          <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
            {query.data.customer?.email || tokenEmail}
          </p>
        </div>
        <OutlineButton
          type="button"
          size="sm"
          onClick={() => query.refetch()}
          disabled={query.isFetching}
        >
          <RefreshIcon
            className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`}
          />
          {query.isFetching
            ? translate({
                id: "claim.refreshing",
                message: "Refreshing...",
              })
            : translate({
                id: "claim.refresh",
                message: "Refresh",
              })}
        </OutlineButton>
      </header>

      {/* Layer 1: Primary License Token Card */}
      <section className="rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyIcon className="h-4 w-4 text-[var(--ifm-color-primary)]" />
            <h2 className="m-0 text-base font-semibold text-[var(--ifm-font-color-base)]">
              <Translate id="claim.license.tokenLabel">License Token</Translate>
            </h2>
          </div>
          <StatusBadge
            tone={query.data.license?.active ? "success" : "danger"}
          >
            {query.data.license?.active
              ? translate({
                  id: "claim.license.status.active",
                  message: "Active",
                })
              : translate({
                  id: "claim.license.status.inactive",
                  message: "Inactive",
                })}
          </StatusBadge>
        </div>

        <LicenseTokenBox token={licenseKey} />
      </section>

      {/* Layer 2: Subscription & Customer Overview */}
      {(query.data.subscription || query.data.customer) && (
        <section className="rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 text-base font-semibold text-[var(--ifm-font-color-base)]">
              <Translate id="claim.subscription.overview">
                Subscription & Account
              </Translate>
            </h2>
            {subscriptionBadge && (
              <StatusBadge tone={subscriptionBadge.tone}>
                {subscriptionBadge.label}
              </StatusBadge>
            )}
          </div>

          <dl className="m-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            {query.data.customer && (
              <>
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                    <Translate id="claim.customer.email">Email</Translate>
                  </dt>
                  <dd className="m-0 font-medium text-[var(--ifm-font-color-base)] break-all">
                    {query.data.customer.email}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                    <Translate id="claim.customer.id">Customer ID</Translate>
                  </dt>
                  <dd className="m-0 font-mono text-xs text-[var(--zealot-text-muted)] break-all">
                    {query.data.customer.id}
                  </dd>
                </div>
              </>
            )}

            {query.data.subscription && (
              <>
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                    <Translate id="claim.subscription.activeAt">
                      Current Period Start
                    </Translate>
                  </dt>
                  <dd className="m-0 text-[var(--ifm-font-color-base)]">
                    {new Date(
                      query.data.subscription.currentPeriodStart,
                    ).toLocaleDateString()}
                  </dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                    <Translate id="claim.subscription.expiresAt">
                      Current Period End
                    </Translate>
                  </dt>
                  <dd className="m-0 text-[var(--ifm-font-color-base)]">
                    {new Date(
                      query.data.subscription.currentPeriodEnd,
                    ).toLocaleDateString()}
                  </dd>
                </div>
              </>
            )}
          </dl>

          {query.data.subscription?.cancelAtPeriodEnd && (
            <div className="rounded-lg border border-[rgba(var(--ifm-color-warning-rgb),0.4)] bg-[rgba(var(--ifm-color-warning-rgb),0.12)] px-4 py-2.5 text-sm text-[var(--ifm-color-warning-darkest)] dark:text-[var(--ifm-color-warning-light)]">
              <Translate id="claim.subscription.cancelWarning">
                This subscription is set to cancel at the end of the current
                billing period.
              </Translate>
            </div>
          )}
        </section>
      )}

      {/* Layer 3: Orders Table */}
      <section className="rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] overflow-hidden">
        <div className="border-b border-[var(--zealot-border)] px-6 py-4">
          <h2 className="m-0 text-base font-semibold text-[var(--ifm-font-color-base)]">
            <Translate id="claim.orders.title">Order History</Translate>
          </h2>
        </div>

        {query.data.orders.length === 0 ? (
          <div className="px-6 py-8 text-center text-sm text-[var(--zealot-text-muted)]">
            <Translate id="claim.orders.empty">
              No order records found for this account yet.
            </Translate>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table m-0 w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)]">
                  <th className="py-3 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)] border-0">
                    <Translate id="claim.order.id">Order ID</Translate>
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)] border-0">
                    <Translate id="claim.order.created">Created</Translate>
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)] border-0">
                    <Translate id="claim.order.paidAt">Paid At</Translate>
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)] border-0">
                    <Translate id="claim.order.amount">Amount</Translate>
                  </th>
                  <th className="py-3 pl-4 pr-6 text-right text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)] border-0">
                    <Translate id="claim.order.status">Status</Translate>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--zealot-border)]">
                {query.data.orders.map((order: Order) => {
                  const statusBadge = getOrderStatusBadge(order.status);
                  return (
                    <tr
                      key={order.id}
                      className="bg-transparent hover:bg-[var(--zealot-surface-subtle)] transition-colors"
                    >
                      <td className="py-3.5 pl-6 pr-4 font-mono text-xs text-[var(--ifm-font-color-base)] border-0">
                        {order.id}
                      </td>
                      <td className="py-3.5 px-4 text-sm text-[var(--zealot-text-muted)] border-0">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-sm text-[var(--zealot-text-muted)] border-0">
                        {order.paidAt
                          ? new Date(order.paidAt).toLocaleDateString()
                          : "-"}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-semibold text-[var(--ifm-font-color-base)] border-0">
                        {(order.totalAmount / 100).toFixed(2)} {order.currency}
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-right border-0">
                        <StatusBadge tone={statusBadge.tone}>
                          {statusBadge.label}
                        </StatusBadge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Link
          to="/docs/self-hosted/configuration/license"
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          <Translate id="claim.configureGuide">Configure Zealot Pro</Translate>
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <Link
          to="/pricing"
          className={buttonClasses({ variant: "outline", size: "md" })}
        >
          <Translate id="claim.backToPricing">Back to Pricing</Translate>
        </Link>
      </footer>
    </main>
  );
}

export default function ClaimPage(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "claim.title",
        message: "License & Orders",
      })}
    >
      <BrowserOnly
        fallback={
          <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
            <p className="text-sm text-[var(--zealot-text-muted)]">
              {translate({
                id: "claim.loading",
                message: "Loading...",
              })}
            </p>
          </main>
        }
      >
        {() => <ClaimClient />}
      </BrowserOnly>
    </Layout>
  );
}
