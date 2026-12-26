import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import ProBadge from "@site/src/components/ProBadge";
import { Button } from "@site/src/components/ui/Button";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  MailIcon,
} from "@site/src/components/ui/Icons";
import type { GatewayClient, ProDocsLocale } from "@site/src/types";

const TURNSTILE_ACTION = "zealot-pro-docs-request-link";

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => number;
  reset: (widgetId?: number) => void;
  remove: (widgetId?: number) => void;
}

function getTurnstile(): TurnstileApi | undefined {
  return (window as { turnstile?: TurnstileApi }).turnstile;
}

export type AuthNotice =
  | { kind: "expired" }
  | { kind: "invalidLink" }
  | { kind: "unentitled" }
  | { kind: "error"; message: string };

interface SignInCardProps {
  gateway: GatewayClient | undefined;
  siteKey: string;
  locale: ProDocsLocale;
  notice: AuthNotice | null;
  onClearNotice: () => void;
}

export default function SignInCard({
  gateway,
  siteKey,
  locale,
  notice,
  onClearNotice,
}: SignInCardProps): JSX.Element {
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | undefined>(undefined);
  const tokenRef = useRef("");

  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!siteKey || state === "sent") {
      return;
    }

    let cancelled = false;

    const renderWidget = () => {
      const turnstile = getTurnstile();
      if (cancelled || !turnstile || !widgetRef.current) {
        return;
      }
      if (widgetIdRef.current === undefined) {
        widgetIdRef.current = turnstile.render(widgetRef.current, {
          sitekey: siteKey,
          action: TURNSTILE_ACTION,
          callback: (token) => {
            tokenRef.current = token;
          },
          "expired-callback": () => {
            tokenRef.current = "";
          },
          "error-callback": () => {
            tokenRef.current = "";
          },
        });
      }
    };

    const turnstile = getTurnstile();
    if (turnstile) {
      renderWidget();
    } else {
      const script = document.querySelector<HTMLScriptElement>(
        'script[src*="turnstile/v0/api.js"]',
      );
      script?.addEventListener("load", renderWidget);
      return () => {
        cancelled = true;
        script?.removeEventListener("load", renderWidget);
        const api = getTurnstile();
        if (widgetIdRef.current !== undefined) {
          api?.remove(widgetIdRef.current);
          widgetIdRef.current = undefined;
        }
        tokenRef.current = "";
      };
    }

    return () => {
      cancelled = true;
      const api = getTurnstile();
      if (widgetIdRef.current !== undefined) {
        api?.remove(widgetIdRef.current);
        widgetIdRef.current = undefined;
      }
      tokenRef.current = "";
    };
  }, [siteKey, state]);

  function resetWidget() {
    const turnstile = getTurnstile();
    if (widgetIdRef.current !== undefined) {
      turnstile?.reset(widgetIdRef.current);
    }
    tokenRef.current = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onClearNotice();

    if (!gateway) {
      setFormError(
        translate({
          id: "proDocs.signIn.error.unavailable",
          message:
            "The documentation service is currently unavailable. Please try again later.",
        }),
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError(
        translate({
          id: "proDocs.signIn.error.emailRequired",
          message: "Please enter the email address used for your Pro license.",
        }),
      );
      return;
    }

    const turnstileToken = tokenRef.current;
    if (!turnstileToken) {
      setFormError(
        translate({
          id: "proDocs.signIn.error.verification",
          message: "Please complete the verification before requesting a link.",
        }),
      );
      return;
    }

    setFormError(null);
    setState("sending");
    try {
      await gateway.requestProDocsLink({
        email: trimmedEmail,
        turnstileToken,
        locale,
      });
      setState("sent");
    } catch {
      setFormError(
        translate({
          id: "proDocs.signIn.error.failed",
          message:
            "We could not process your request right now. Please try again.",
        }),
      );
      setState("idle");
      resetWidget();
    }
  }

  function handleSendAnother() {
    setFormError(null);
    setState("idle");
  }

  return (
    <div className="mx-auto w-full max-w-xl space-y-6">
      <div className="rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2.5">
          <ProBadge size="md" />
          <span className="text-xs font-medium text-[var(--zealot-text-muted)]">
            <Translate id="proDocs.signIn.eyebrow">
              Customer Documentation
            </Translate>
          </span>
        </div>

        <h1 className="mt-4 mb-2 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)] sm:text-3xl">
          <Translate id="proDocs.signIn.title">
            Sign in to Zealot Pro docs
          </Translate>
        </h1>
        <p className="m-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
          <Translate id="proDocs.signIn.description">
            Customer-only deployment and operational guides require an active
            Zealot Pro subscription. Enter your purchase email and we will send
            you a one-time sign-in link.
          </Translate>
        </p>

        {notice ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 rounded-xl border border-[rgba(var(--ifm-color-warning-rgb),0.35)] bg-[rgba(var(--ifm-color-warning-rgb),0.1)] p-4 text-sm text-[var(--ifm-font-color-base)]"
          >
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ifm-color-warning-dark)] dark:text-[var(--ifm-color-warning-light)]" />
            <div className="space-y-1.5">
              {notice.kind === "expired" && (
                <p className="m-0">
                  <Translate id="proDocs.notice.expired">
                    Your documentation session has expired. Request a new
                    sign-in link below to continue reading.
                  </Translate>
                </p>
              )}
              {notice.kind === "invalidLink" && (
                <p className="m-0">
                  <Translate id="proDocs.notice.invalidLink">
                    This sign-in link is invalid or has expired. Please request
                    a fresh link below.
                  </Translate>
                </p>
              )}
              {notice.kind === "unentitled" && (
                <>
                  <p className="m-0 font-medium">
                    <Translate id="proDocs.notice.unentitled.title">
                      Active Pro subscription required
                    </Translate>
                  </p>
                  <p className="m-0 text-[var(--zealot-text-muted)]">
                    <Translate id="proDocs.notice.unentitled.body">
                      Your Pro license is no longer active or has passed its
                      renewal grace period. Renew your subscription to restore
                      access to customer documentation.
                    </Translate>
                  </p>
                  <p className="m-0 pt-1">
                    <Link
                      to="/pricing"
                      className="inline-flex items-center gap-1 font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
                    >
                      <Translate id="proDocs.notice.unentitled.cta">
                        View pricing and renew
                      </Translate>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  </p>
                </>
              )}
              {notice.kind === "error" && (
                <p className="m-0">{notice.message}</p>
              )}
            </div>
          </div>
        ) : null}

        {state === "sent" ? (
          <div
            role="status"
            className="mt-6 space-y-4 rounded-xl border border-[rgba(var(--ifm-color-success-rgb),0.3)] bg-[rgba(var(--ifm-color-success-rgb),0.08)] p-5"
          >
            <div className="flex items-start gap-3">
              <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ifm-color-success)]" />
              <div className="space-y-1.5">
                <h2 className="m-0 text-base font-semibold text-[var(--ifm-font-color-base)]">
                  <Translate id="proDocs.signIn.sent.title">
                    Check your inbox
                  </Translate>
                </h2>
                <p className="m-0 text-sm leading-relaxed text-[var(--ifm-font-color-base)]">
                  <Translate id="proDocs.signIn.sent.body">
                    If this email has an active Pro license, we have sent a
                    sign-in link. Open the link within 30 minutes to access
                    customer-only Pro documentation.
                  </Translate>
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleSendAnother}
              >
                <Translate id="proDocs.signIn.sent.another">
                  Use another email
                </Translate>
              </Button>
            </div>
          </div>
        ) : (
          <form
            data-sitekey={siteKey}
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="pro-docs-email"
                className="block text-sm font-medium text-[var(--ifm-font-color-base)]"
              >
                <Translate id="proDocs.signIn.emailLabel">
                  Purchase email
                </Translate>
              </label>
              <div className="relative">
                <MailIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--zealot-text-muted)]" />
                <input
                  id="pro-docs-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={translate({
                    id: "proDocs.signIn.emailPlaceholder",
                    message: "you@company.com",
                  })}
                  className="w-full rounded-lg border border-[var(--zealot-border-strong)] bg-[var(--zealot-surface-subtle)] py-2.5 pr-3 pl-9 text-sm text-[var(--ifm-font-color-base)] focus:border-[var(--ifm-color-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div ref={widgetRef} className="pro-docs-turnstile min-h-[65px]" />

            {!siteKey ? (
              <p
                role="alert"
                className="m-0 text-xs text-[var(--ifm-color-danger)]"
              >
                <Translate id="proDocs.signIn.error.missingSiteKey">
                  Verification is not configured for this environment.
                </Translate>
              </p>
            ) : null}

            {formError ? (
              <p
                role="alert"
                className="m-0 text-sm text-[var(--ifm-color-danger)]"
              >
                {formError}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              isLoading={state === "sending"}
              disabled={!siteKey}
            >
              <Translate id="proDocs.signIn.submit">
                Send sign-in link
              </Translate>
            </Button>
          </form>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[var(--zealot-text-muted)]">
        <Link
          to="/docs/user-guide/pro/organizations"
          className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
        >
          <Translate id="proDocs.signIn.publicGuidesLink">
            Browse public Pro feature guides
          </Translate>
        </Link>
        <Link
          to="/pricing"
          className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
        >
          <Translate id="proDocs.signIn.pricingLink">
            Need a Pro license? See pricing
          </Translate>
        </Link>
      </div>
    </div>
  );
}
