import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import Head from "@docusaurus/Head";
import Layout from "@theme/Layout";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Translate, { translate } from "@docusaurus/Translate";
import DocsViewer from "@site/src/components/pro-docs/DocsViewer";
import SignInCard, {
  type AuthNotice,
} from "@site/src/components/pro-docs/SignInCard";
import {
  clearProDocsSession,
  normalizeProDocsLocale,
  readLastProDocSlug,
  readProDocsSession,
  writeLastProDocSlug,
  writeProDocsSession,
  type ProDocsSession,
} from "@site/src/components/pro-docs/session";
import { useGateway } from "@site/src/hooks/useGateway";
import { GatewayError } from "@site/src/lib/gateway";
import type { ProDocDetail, ProDocSummary } from "@site/src/types";

function readQueryParam(name: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return new URLSearchParams(window.location.search).get(name);
}

function updateQueryParams(updater: (params: URLSearchParams) => void): void {
  if (typeof window === "undefined") {
    return;
  }
  const url = new URL(window.location.href);
  updater(url.searchParams);
  const next = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState(null, "", next);
}

export default function ProDocsPage(): ReactNode {
  const { siteConfig, i18n } = useDocusaurusContext();
  const locale = normalizeProDocsLocale(i18n.currentLocale);
  const siteKey =
    process.env.TURNSTILE_SITE_KEY ??
    (siteConfig.customFields?.turnstileSiteKey as string | undefined) ??
    "";
  const { gateway, error: gatewayInitError } = useGateway();

  const [authState, setAuthState] = useState<
    "initializing" | "exchanging" | "unauthenticated" | "authenticated"
  >("initializing");
  const [session, setSession] = useState<ProDocsSession | null>(null);
  const [notice, setNotice] = useState<AuthNotice | null>(null);

  const [docs, setDocs] = useState<ProDocSummary[]>([]);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<ProDocDetail | null>(null);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [docError, setDocError] = useState<"not_found" | "error" | null>(null);
  const [pendingMagicToken, setPendingMagicToken] = useState<string | null>(
    null,
  );
  const magicExchangeStartedRef = useRef(false);

  const handleAuthFailure = useCallback((err: unknown) => {
    if (err instanceof GatewayError) {
      if (err.status === 401) {
        clearProDocsSession();
        setSession(null);
        setDocs([]);
        setActiveSlug(null);
        setActiveDoc(null);
        setNotice({ kind: "expired" });
        setAuthState("unauthenticated");
        return true;
      }
      if (err.status === 403) {
        clearProDocsSession();
        setSession(null);
        setDocs([]);
        setActiveSlug(null);
        setActiveDoc(null);
        setNotice({ kind: "unentitled" });
        setAuthState("unauthenticated");
        return true;
      }
    }
    return false;
  }, []);

  // Initialize once on mount: detect one-time Magic Link token OR immediately
  // restore an existing local session (e.g. after switching site locales).
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const urlToken = readQueryParam("token");
    if (urlToken) {
      // Strip the one-time token from the address bar and history immediately
      // before making any network request.
      updateQueryParams((params) => {
        params.delete("token");
      });
      setPendingMagicToken(urlToken);
      setAuthState("exchanging");
      return;
    }

    const stored = readProDocsSession();
    if (stored) {
      const initialSlug = readQueryParam("doc") ?? readLastProDocSlug();
      if (initialSlug) {
        setActiveSlug(initialSlug);
        setLoadingDoc(true);
      }
      setLoadingList(true);
      setSession(stored);
      setAuthState("authenticated");
    } else {
      setAuthState("unauthenticated");
    }
  }, []);

  // Exchange a one-time Magic Link token only when one was present in the URL.
  useEffect(() => {
    if (!pendingMagicToken || magicExchangeStartedRef.current) {
      return;
    }

    if (gatewayInitError) {
      setPendingMagicToken(null);
      setNotice({
        kind: "error",
        message: translate({
          id: "proDocs.signIn.error.unavailable",
          message:
            "The documentation service is currently unavailable. Please try again later.",
        }),
      });
      setAuthState("unauthenticated");
      return;
    }

    if (!gateway) {
      return;
    }

    magicExchangeStartedRef.current = true;
    let cancelled = false;
    setAuthState("exchanging");
    setNotice(null);

    gateway
      .exchangeProDocsToken(pendingMagicToken)
      .then((result) => {
        if (cancelled) {
          return;
        }
        const nextSession: ProDocsSession = {
          token: result.token,
          expiresAt: result.expiresAt,
          email: result.email,
        };
        writeProDocsSession(nextSession);
        setPendingMagicToken(null);
        setSession(nextSession);
        setAuthState("authenticated");
      })
      .catch((err) => {
        if (cancelled) {
          return;
        }
        clearProDocsSession();
        setPendingMagicToken(null);
        setSession(null);
        if (err instanceof GatewayError && err.status === 403) {
          setNotice({ kind: "unentitled" });
        } else {
          setNotice({ kind: "invalidLink" });
        }
        setAuthState("unauthenticated");
      });

    return () => {
      cancelled = true;
    };
  }, [pendingMagicToken, gateway, gatewayInitError]);

  // Fetch document index when authenticated or when locale changes.
  useEffect(() => {
    if (authState !== "authenticated" || !session || !gateway) {
      return;
    }

    let cancelled = false;
    setLoadingList(true);
    setDocError(null);

    gateway
      .listProDocs(session.token, locale)
      .then((res) => {
        if (cancelled) {
          return;
        }
        setDocs(res.docs);
        const requestedSlug = readQueryParam("doc") ?? readLastProDocSlug();
        const matched = requestedSlug
          ? res.docs.find((d) => d.slug === requestedSlug)
          : undefined;
        const nextSlug = matched?.slug ?? res.docs[0]?.slug ?? null;
        setActiveSlug((prev) => (prev === nextSlug ? prev : nextSlug));
        if (nextSlug) {
          writeLastProDocSlug(nextSlug);
          if (readQueryParam("doc") !== nextSlug) {
            updateQueryParams((params) => {
              params.set("doc", nextSlug);
            });
          }
        }
      })
      .catch((err) => {
        if (cancelled) {
          return;
        }
        if (!handleAuthFailure(err)) {
          setDocError("error");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingList(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authState, session, gateway, locale, handleAuthFailure]);

  // Fetch selected document content.
  useEffect(() => {
    if (authState !== "authenticated" || !session || !gateway || !activeSlug) {
      setActiveDoc(null);
      return;
    }

    let cancelled = false;
    setLoadingDoc(true);
    setDocError(null);

    gateway
      .getProDoc(session.token, activeSlug, locale)
      .then((doc) => {
        if (cancelled) {
          return;
        }
        setActiveDoc(doc);
      })
      .catch((err) => {
        if (cancelled) {
          return;
        }
        if (handleAuthFailure(err)) {
          return;
        }
        if (err instanceof GatewayError && err.status === 404) {
          setDocError("not_found");
        } else {
          setDocError("error");
        }
        setActiveDoc(null);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingDoc(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authState, session, gateway, activeSlug, locale, handleAuthFailure]);

  function handleSelectDoc(slug: string) {
    setActiveSlug(slug);
    writeLastProDocSlug(slug);
    updateQueryParams((params) => {
      params.set("doc", slug);
    });
  }

  function handleSignOut() {
    clearProDocsSession();
    setSession(null);
    setDocs([]);
    setActiveSlug(null);
    setActiveDoc(null);
    setNotice(null);
    updateQueryParams((params) => {
      params.delete("doc");
    });
    setAuthState("unauthenticated");
  }

  return (
    <Layout
      title={translate({
        id: "proDocs.seo.title",
        message: "Zealot Pro Customer Documentation",
      })}
      description={translate({
        id: "proDocs.seo.description",
        message:
          "Sign in with your Zealot Pro purchase email to access customer-only deployment and operational documentation.",
      })}
    >
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      {authState === "authenticated" && session ? (
        <DocsViewer
          email={session.email}
          docs={docs}
          activeSlug={activeSlug}
          activeDoc={activeDoc}
          loadingList={loadingList}
          loadingDoc={loadingDoc}
          docError={docError}
          onSelectDoc={handleSelectDoc}
          onSignOut={handleSignOut}
        />
      ) : (
        <main className="mx-auto w-full px-4 py-10 sm:px-6 lg:py-14">
          {authState === "exchanging" || authState === "initializing" ? (
            <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-10 text-center">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--ifm-color-primary)] border-t-transparent" />
              <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
                {authState === "exchanging" ? (
                  <Translate id="proDocs.state.verifying">
                    Verifying your sign-in link...
                  </Translate>
                ) : (
                  <Translate id="proDocs.state.loading">
                    Loading customer documentation...
                  </Translate>
                )}
              </p>
            </div>
          ) : (
            <SignInCard
              gateway={gateway}
              siteKey={siteKey}
              locale={locale}
              notice={notice}
              onClearNotice={() => setNotice(null)}
            />
          )}
        </main>
      )}
    </Layout>
  );
}
