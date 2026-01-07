import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import BrowserOnly from "@docusaurus/BrowserOnly";
import Translate, { translate } from "@docusaurus/Translate";
import { buttonClasses } from "@site/src/components/ui/Button";
import {
  AlertTriangleIcon,
  MailIcon,
  RefreshIcon,
} from "@site/src/components/ui/Icons";
import type { ErrorData } from "@site/src/types";

function FailedClient(): ReactNode {
  const [error, setError] = useState<ErrorData | null>(null);

  useEffect(() => {
    const storedError = sessionStorage.getItem("paddleError");
    if (storedError) {
      try {
        setError(JSON.parse(storedError));
      } catch {
        // Ignore malformed payloads and fall back to the generic message.
      }
    }
  }, []);

  const retryTo = error?.priceId
    ? `/checkout?id=${encodeURIComponent(error.priceId)}`
    : "/pricing";

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16">
      <div className="w-full rounded-2xl border border-[rgba(var(--ifm-color-danger-rgb),0.35)] bg-[var(--zealot-surface)] p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[rgba(var(--ifm-color-danger-rgb),0.12)] text-[var(--ifm-color-danger)]">
          <AlertTriangleIcon className="h-6 w-6" />
        </div>
        <h1 className="m-0 text-2xl font-bold text-[var(--ifm-font-color-base)]">
          <Translate id="checkout.failed.title">Payment Failed</Translate>
        </h1>
        <p className="m-0 text-sm text-[var(--ifm-font-color-base)]">
          {error?.errorMessage ??
            translate({
              id: "checkout.failed.desc",
              message:
                "We were unable to complete your payment. No charge has been made.",
            })}
        </p>
        <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
          <Translate id="checkout.failed.retryHint">
            Please try again, or contact support if the problem persists.
          </Translate>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to={retryTo}
            className={buttonClasses({ variant: "primary", size: "md" })}
          >
            <RefreshIcon className="h-4 w-4" />
            <Translate id="checkout.failed.tryAgain">Try Again</Translate>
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

        <div className="pt-2 border-t border-[var(--zealot-border)]">
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--zealot-text-muted)] hover:text-[var(--ifm-color-primary)]"
          >
            <MailIcon className="h-3.5 w-3.5" />
            <Translate id="checkout.contactSupport">Contact Support</Translate>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CheckoutFailedPage(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "checkout.failed.pageTitle",
        message: "Payment Failed",
      })}
    >
      <BrowserOnly
        fallback={
          <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20">
            <p className="text-sm text-[var(--zealot-text-muted)]">
              {translate({
                id: "checkout.failed.loading",
                message: "Loading...",
              })}
            </p>
          </main>
        }
      >
        {() => <FailedClient />}
      </BrowserOnly>
    </Layout>
  );
}
