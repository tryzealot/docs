import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import BrowserOnly from "@docusaurus/BrowserOnly";
import Translate, { translate } from "@docusaurus/Translate";
import {
  OutlineButton,
  PrimaryButton,
  buttonClasses,
} from "@site/src/components/ui/Button";
import { buildPortalLinkRequest } from "@site/src/lib/paddle";
import { getGatewayURL } from "@site/src/lib/config";
import { ActivationStepsCard } from "@site/src/components/ui/CommercialBlocks";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  InfoCircleIcon,
  KeyIcon,
} from "@site/src/components/ui/Icons";
import type { TransactionData } from "@site/src/types";

type PortalState = "idle" | "sending" | "sent" | "error";

function SuccessClient(): ReactNode {
  const [isLoading, setIsLoading] = useState(true);
  const [missingSession, setMissingSession] = useState(false);
  const [portalState, setPortalState] = useState<PortalState>("idle");
  const [transactionInfo, setTransactionInfo] =
    useState<TransactionData | null>(null);

  const requestPortalLink = async () => {
    setPortalState("sending");
    try {
      const request = buildPortalLinkRequest(
        getGatewayURL(),
        transactionInfo?.customerEmail,
      );
      if (!request) {
        setPortalState("error");
        return;
      }

      const response = await fetch(request.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: request.body,
      });
      const payload = (await response.json().catch(() => null)) as {
        status?: string;
      } | null;
      setPortalState(
        response.ok && payload?.status === "accepted" ? "sent" : "error",
      );
    } catch (error) {
      console.error("Failed to request a customer portal link", error);
      setPortalState("error");
    }
  };

  useEffect(() => {
    const storedData = sessionStorage.getItem("paddleTransaction");
    if (!storedData) {
      setMissingSession(true);
      setIsLoading(false);
      return;
    }
    try {
      setTransactionInfo(JSON.parse(storedData) as TransactionData);
    } catch {
      setMissingSession(true);
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto h-10 w-10 rounded-full border-3 border-[var(--ifm-color-primary)] border-t-transparent animate-spin" />
          <h1 className="m-0 text-xl font-semibold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.success.loadingTitle">
              Confirming your payment...
            </Translate>
          </h1>
        </div>
      </main>
    );
  }

  if (missingSession) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]">
            <InfoCircleIcon className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.success.noSession.title">
              Looking for your License Token?
            </Translate>
          </h1>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="checkout.success.noSession.desc">
              The confirmation view is only available right after checkout in
              the same browser session. Your delivery link is in the purchase
              confirmation email and works from any browser.
            </Translate>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/claim"
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              <KeyIcon className="h-4 w-4" />
              <Translate id="checkout.success.noSession.manageLicense">
                View License & Orders
              </Translate>
            </Link>
            <Link
              to="/pricing"
              className={buttonClasses({ variant: "outline", size: "md" })}
            >
              <Translate id="checkout.failed.backToPricing">
                Back to Pricing
              </Translate>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 sm:px-6">
      <header className="flex flex-col items-center text-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(var(--ifm-color-success-rgb),0.15)] text-[var(--ifm-color-success-dark)] dark:text-[var(--ifm-color-success-light)]">
          <CheckCircleIcon className="h-6 w-6" />
        </div>
        <h1 className="m-0 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
          <Translate id="checkout.success.successTitle">
            Payment Successful
          </Translate>
        </h1>
        <p className="m-0 max-w-xl text-sm sm:text-base text-[var(--zealot-text-muted)]">
          <Translate id="checkout.success.emailOnly">
            Your payment succeeded. Your License Token and delivery link have
            been emailed to you and are ready to use.
          </Translate>
        </p>
      </header>

      {transactionInfo?.transactionId && (
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-4 text-left">
          <p className="m-0 mb-1 text-xs text-[var(--zealot-text-muted)]">
            <Translate id="checkout.success.transactionId">
              Reference ID
            </Translate>
          </p>
          <code className="block break-all font-mono text-xs text-[var(--ifm-font-color-base)] bg-transparent border-0 p-0">
            {transactionInfo.transactionId}
          </code>
        </div>
      )}

      <ActivationStepsCard />

      {portalState === "sent" && (
        <div
          role="status"
          className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-5 text-left space-y-2"
        >
          <h2 className="m-0 flex items-center gap-2 text-base font-semibold text-[var(--ifm-font-color-base)]">
            <InfoCircleIcon className="h-5 w-5 text-[var(--ifm-color-primary)]" />
            <Translate id="checkout.success.portal.sent.title">
              Check your email
            </Translate>
          </h2>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="checkout.success.portal.sent.desc">
              If a subscription exists for your purchase email, a secure
              one-time sign-in link is on its way. Check your inbox and spam
              folder.
            </Translate>
          </p>
          <OutlineButton type="button" onClick={() => setPortalState("idle")}>
            <Translate id="checkout.success.portal.done">Done</Translate>
          </OutlineButton>
        </div>
      )}

      {portalState === "error" && (
        <div
          role="alert"
          className="w-full rounded-2xl border border-[rgba(var(--ifm-color-danger-rgb),0.4)] bg-[rgba(var(--ifm-color-danger-rgb),0.08)] p-5 text-left space-y-2"
        >
          <p className="m-0 flex items-center gap-2 text-sm text-[var(--ifm-color-danger-dark)] dark:text-[var(--ifm-color-danger-light)]">
            <AlertTriangleIcon className="h-5 w-5" />
            <Translate id="checkout.success.portal.error">
              We could not request the sign-in link. Please try again.
            </Translate>
          </p>
          <PrimaryButton type="button" onClick={requestPortalLink}>
            <Translate id="checkout.success.portal.retry">Retry</Translate>
          </PrimaryButton>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/claim"
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          <KeyIcon className="h-4 w-4" />
          <Translate id="checkout.success.noSession.manageLicense">
            View License & Orders
          </Translate>
        </Link>
        <OutlineButton
          type="button"
          onClick={requestPortalLink}
          isLoading={portalState === "sending"}
        >
          <Translate id="checkout.success.manageSubscription">
            Manage subscription
          </Translate>
        </OutlineButton>
        <Link
          to="/docs/self-hosted/configuration/license"
          className={buttonClasses({ variant: "outline", size: "md" })}
        >
          <Translate id="checkout.success.configureNow">
            Configure Zealot Pro
          </Translate>
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "checkout.success.title",
        message: "Checkout Success",
      })}
    >
      <BrowserOnly
        fallback={
          <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
            <p className="text-sm text-[var(--zealot-text-muted)]">
              {translate({
                id: "checkout.success.loading",
                message: "Loading...",
              })}
            </p>
          </main>
        }
      >
        {() => <SuccessClient />}
      </BrowserOnly>
    </Layout>
  );
}
