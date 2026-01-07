import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import BrowserOnly from "@docusaurus/BrowserOnly";
import Translate, { translate } from "@docusaurus/Translate";
import { useGateway } from "@site/src/hooks/useGateway";
import { PrimaryButton, buttonClasses } from "@site/src/components/ui/Button";
import {
  ActivationStepsCard,
  LicenseTokenBox,
  StatusBadge,
} from "@site/src/components/ui/CommercialBlocks";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  InfoCircleIcon,
  KeyIcon,
  MailIcon,
} from "@site/src/components/ui/Icons";
import type { LicenseResponse, TransactionData } from "@site/src/types";

function SuccessClient(): ReactNode {
  const { gateway } = useGateway();
  const [isLoading, setIsLoading] = useState(true);
  const [missingSession, setMissingSession] = useState(false);
  const [license, setLicense] = useState<LicenseResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [transactionInfo, setTransactionInfo] =
    useState<TransactionData | null>(null);

  useEffect(() => {
    const storedData = sessionStorage.getItem("paddleTransaction");
    if (storedData) {
      try {
        const transactionData: TransactionData = JSON.parse(storedData);
        setTransactionInfo(transactionData);
      } catch {
        setMissingSession(true);
        setIsLoading(false);
      }
    } else {
      setMissingSession(true);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (gateway && transactionInfo && !license && !error && isLoading) {
      const data = {
        transactionId: transactionInfo.transactionId,
        checkoutId: transactionInfo.checkoutId,
        customerEmail: transactionInfo.customerEmail,
        priceId: transactionInfo.priceId,
      };

      gateway
        .generateLicense(data)
        .then((result) => {
          if (result.success) {
            setLicense(result);
          } else {
            setError(result.message || "Failed to generate License Token");
          }
          setIsLoading(false);
        })
        .catch((err: Error) => {
          console.error("Failed to generate license:", err);
          setError(err.message || "Failed to generate License Token");
          setIsLoading(false);
        });
    }
  }, [gateway, transactionInfo, license, error, isLoading]);

  if (isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
        <div className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto h-10 w-10 rounded-full border-3 border-[var(--ifm-color-primary)] border-t-transparent animate-spin" />
          <h1 className="m-0 text-xl font-semibold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.success.processing">
              Issuing your License Token...
            </Translate>
          </h1>
          <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
            <Translate id="checkout.success.processingDesc">
              Please wait a moment while we finalize your order and generate
              your License Token.
            </Translate>
          </p>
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
              This confirmation view is only available right after checkout in
              the same browser session. If you already completed a purchase,
              open the link in your purchase confirmation email to view your
              License Token and order history.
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

  if (error) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[rgba(var(--ifm-color-warning-rgb),0.4)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(var(--ifm-color-warning-rgb),0.15)] text-[var(--ifm-color-warning-darkest)] dark:text-[var(--ifm-color-warning-light)]">
            <AlertTriangleIcon className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-xl font-bold text-[var(--ifm-font-color-base)]">
            <Translate id="checkout.success.failed.title">
              Unable to Display License Token
            </Translate>
          </h1>
          <p className="m-0 text-sm text-[var(--ifm-color-danger-dark)] dark:text-[var(--ifm-color-danger-light)]">
            {error}
          </p>
          <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="checkout.success.failed.desc">
              Your payment succeeded. You can retry loading your License Token
              below, check your purchase confirmation email, or contact support
              with your Order reference.
            </Translate>
          </p>

          {transactionInfo?.transactionId && (
            <div className="rounded-lg border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] p-3 text-left">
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

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <PrimaryButton
              type="button"
              onClick={() => window.location.reload()}
            >
              <Translate id="checkout.success.failed.tryAgain">
                Try Again
              </Translate>
            </PrimaryButton>
            <Link
              to="/contact"
              className={buttonClasses({ variant: "outline", size: "md" })}
            >
              <MailIcon className="h-4 w-4" />
              <Translate id="checkout.contactSupport">
                Contact Support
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
          <Translate id="checkout.success.successDesc">
            Thank you for choosing Zealot Pro. Your License Token is ready
            below, and a confirmation email has been sent to you for future
            access.
          </Translate>
        </p>
      </header>

      {license && (
        <>
          <section className="w-full rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyIcon className="h-4 w-4 text-[var(--ifm-color-primary)]" />
                <h2 className="m-0 text-base font-semibold text-[var(--ifm-font-color-base)]">
                  <Translate id="checkout.success.license.title">
                    Your License Token
                  </Translate>
                </h2>
              </div>
              <StatusBadge
                tone={license.license?.active ? "success" : "danger"}
              >
                {license.license?.active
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

            {license.license?.key && (
              <LicenseTokenBox token={license.license.key} />
            )}

            <dl className="m-0 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 border-t border-[var(--zealot-border)] pt-4 text-sm">
              <div className="flex items-center justify-between sm:flex-col sm:items-start gap-1">
                <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                  <Translate id="checkout.success.order.id">Order ID</Translate>
                </dt>
                <dd className="m-0 font-mono text-xs text-[var(--ifm-font-color-base)]">
                  {license.order?.id || "-"}
                </dd>
              </div>
              <div className="flex items-center justify-between sm:flex-col sm:items-start gap-1">
                <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                  <Translate id="checkout.success.order.email">Email</Translate>
                </dt>
                <dd className="m-0 text-sm text-[var(--ifm-font-color-base)]">
                  {license.customer?.email || "-"}
                </dd>
              </div>
              <div className="flex items-center justify-between sm:flex-col sm:items-start gap-1">
                <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                  <Translate id="checkout.success.order.amount">
                    Amount
                  </Translate>
                </dt>
                <dd className="m-0 font-medium text-[var(--ifm-font-color-base)]">
                  {license.order
                    ? `${(license.order.totalAmount / 100).toFixed(2)} ${license.order.currency}`
                    : "-"}
                </dd>
              </div>
              <div className="flex items-center justify-between sm:flex-col sm:items-start gap-1">
                <dt className="text-xs font-medium text-[var(--zealot-text-muted)]">
                  <Translate id="checkout.success.order.expires">
                    Current Period Ends
                  </Translate>
                </dt>
                <dd className="m-0 text-sm text-[var(--ifm-font-color-base)]">
                  {license.license?.expiredAt
                    ? new Date(license.license.expiredAt).toLocaleDateString()
                    : "-"}
                </dd>
              </div>
            </dl>
          </section>

          <ActivationStepsCard />
        </>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/docs/self-hosted/configuration/license"
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          <Translate id="checkout.success.configureNow">
            Configure Zealot Pro
          </Translate>
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <Link
          to="/"
          className={buttonClasses({ variant: "outline", size: "md" })}
        >
          <Translate id="checkout.success.returnHome">Return Home</Translate>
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
