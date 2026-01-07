import type { FormEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Layout from "@theme/Layout";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Translate, { translate } from "@docusaurus/Translate";
import { useGateway } from "@site/src/hooks/useGateway";

// Managed mode is configured on the Turnstile widget in Cloudflare. The widget
// is rendered explicitly after hydration so Turnstile never mutates React's
// server-rendered DOM before it hydrates.
const TURNSTILE_ACTION = "zealot-docs-inquiry-submit";

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
    },
  ) => number;
  reset: (widgetId?: number) => void;
  remove: (widgetId?: number) => void;
}

function getTurnstile(): TurnstileApi | undefined {
  return (window as { turnstile?: TurnstileApi }).turnstile;
}

export default function ContactPage(): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  // docusaurus2-dotenv inlines this from .env / system vars at build time;
  // customFields is the fallback for builds that set the env before config load.
  const siteKey =
    process.env.TURNSTILE_SITE_KEY ??
    (siteConfig.customFields?.turnstileSiteKey as string | undefined) ??
    "";
  const { gateway } = useGateway();
  const formRef = useRef<HTMLFormElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | undefined>(undefined);
  const tokenRef = useRef("");
  const [state, setState] = useState<"idle" | "sending" | "success">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;

    const renderWidget = () => {
      const turnstile = getTurnstile();
      if (cancelled || !turnstile || !widgetRef.current) return;
      if (widgetIdRef.current === undefined) {
        widgetIdRef.current = turnstile.render(widgetRef.current, {
          sitekey: siteKey,
          action: TURNSTILE_ACTION,
          callback: (token) => {
            tokenRef.current = token;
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
    }

    return () => {
      cancelled = true;
      const turnstile = getTurnstile();
      if (widgetIdRef.current !== undefined) {
        turnstile?.remove(widgetIdRef.current);
        widgetIdRef.current = undefined;
      }
      tokenRef.current = "";
    };
  }, [siteKey]);

  function resetWidget() {
    const turnstile = getTurnstile();
    if (widgetIdRef.current !== undefined) {
      turnstile?.reset(widgetIdRef.current);
    }
    tokenRef.current = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gateway) {
      setError(
        translate({
          id: "contact.error.unavailable",
          message:
            "The contact service is not available. Please try again later.",
        }),
      );
      return;
    }

    const data = new FormData(event.currentTarget);
    const token = tokenRef.current;
    if (!token) {
      setError(
        translate({
          id: "contact.error.verification",
          message: "Please complete the verification before submitting.",
        }),
      );
      return;
    }

    setError(null);
    setState("sending");
    try {
      await gateway.submitInquiry({
        name: String(data.get("name") ?? ""),
        email: String(data.get("email") ?? ""),
        content: String(data.get("content") ?? ""),
        turnstileToken: token,
      });
      formRef.current?.reset();
      setState("success");
    } catch {
      setError(
        translate({
          id: "contact.error.failed",
          message: "We could not send your inquiry. Please try again.",
        }),
      );
      setState("idle");
    } finally {
      // Turnstile tokens are single use; the widget must be reset before a retry.
      resetWidget();
    }
  }

  return (
    <Layout
      title={translate({ id: "contact.seo.title", message: "Contact us" })}
      description={translate({
        id: "contact.seo.description",
        message: "Tell the Zealot team about your enterprise needs.",
      })}
    >
      <main className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        <h1 className="m-0 text-3xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
          <Translate id="contact.title">Contact us</Translate>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
          <Translate id="contact.subtitle">
            Tell us what you need and we will build an offer around your team.
          </Translate>
        </p>

        {state === "success" ? (
          <p
            role="status"
            className="mt-8 rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 text-sm text-[var(--ifm-font-color-base)]"
          >
            <Translate id="contact.success">
              Thanks, your inquiry has been received. We will be in touch.
            </Translate>
          </p>
        ) : (
          <form
            ref={formRef}
            data-sitekey={siteKey}
            onSubmit={handleSubmit}
            className="mt-8 space-y-5 rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6"
          >
            <div className="space-y-2">
              <label
                htmlFor="inquiry-name"
                className="block text-sm font-medium text-[var(--ifm-font-color-base)]"
              >
                <Translate id="contact.name">Name</Translate>
              </label>
              <input
                id="inquiry-name"
                name="name"
                type="text"
                required
                maxLength={120}
                className="w-full rounded-md border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] px-3 py-2 text-sm text-[var(--ifm-font-color-base)]"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="inquiry-email"
                className="block text-sm font-medium text-[var(--ifm-font-color-base)]"
              >
                <Translate id="contact.email">Email</Translate>
              </label>
              <input
                id="inquiry-email"
                name="email"
                type="email"
                required
                maxLength={254}
                className="w-full rounded-md border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] px-3 py-2 text-sm text-[var(--ifm-font-color-base)]"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="inquiry-content"
                className="block text-sm font-medium text-[var(--ifm-font-color-base)]"
              >
                <Translate id="contact.content">Details</Translate>
              </label>
              <textarea
                id="inquiry-content"
                name="content"
                required
                maxLength={10000}
                rows={6}
                className="w-full rounded-md border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] px-3 py-2 text-sm text-[var(--ifm-font-color-base)]"
              />
            </div>

            <div ref={widgetRef} className="inquiry-turnstile" />

            {error ? (
              <p
                role="alert"
                className="text-sm text-[var(--ifm-color-danger)]"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={state === "sending" || !siteKey}
              className="inline-flex items-center rounded-full bg-[var(--ifm-color-primary)] px-5 py-2 text-sm font-medium text-white no-underline disabled:opacity-60"
            >
              <Translate id="contact.submit">Send inquiry</Translate>
            </button>
          </form>
        )}
      </main>
    </Layout>
  );
}
