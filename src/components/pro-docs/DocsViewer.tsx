import type { ReactNode } from "react";
import { useMemo } from "react";
import Link from "@docusaurus/Link";
import Translate from "@docusaurus/Translate";
import TOC from "@theme/TOC";
import TOCCollapsible from "@theme/TOCCollapsible";
import ProBadge from "@site/src/components/ProBadge";
import MarkdownRenderer, {
  extractToc,
} from "@site/src/components/pro-docs/MarkdownRenderer";
import { Button } from "@site/src/components/ui/Button";
import {
  AlertTriangleIcon,
  BookOpenIcon,
  InfoCircleIcon,
} from "@site/src/components/ui/Icons";
import type { ProDocDetail, ProDocSummary } from "@site/src/types";

interface DocsViewerProps {
  email: string;
  docs: ProDocSummary[];
  activeSlug: string | null;
  activeDoc: ProDocDetail | null;
  loadingList: boolean;
  loadingDoc: boolean;
  docError: "not_found" | "error" | null;
  onSelectDoc: (slug: string) => void;
  onSignOut: () => void;
}

export default function DocsViewer({
  email,
  docs,
  activeSlug,
  activeDoc,
  loadingList,
  loadingDoc,
  docError,
  onSelectDoc,
  onSignOut,
}: DocsViewerProps): ReactNode {
  const toc = useMemo(
    () => (activeDoc ? extractToc(activeDoc.content) : []),
    [activeDoc],
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      {/* Authenticated session header */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <ProBadge size="md" />
          <span className="text-sm font-semibold text-[var(--ifm-font-color-base)]">
            <Translate id="proDocs.viewer.headerTitle">
              Customer Documentation
            </Translate>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[var(--zealot-text-muted)]">
            <Translate id="proDocs.viewer.signedInAs">Signed in as</Translate>{" "}
            <strong className="font-medium text-[var(--ifm-font-color-base)]">
              {email}
            </strong>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSignOut}
          >
            <Translate id="proDocs.viewer.signOut">Sign out</Translate>
          </Button>
        </div>
      </header>

      {/* Main layout: sidebar guides + Docusaurus markdown article + right TOC */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_220px]">
        <aside className="rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-4 lg:sticky lg:top-20 lg:self-start">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)]">
            <BookOpenIcon className="h-3.5 w-3.5" />
            <Translate id="proDocs.viewer.tocTitle">Guides</Translate>
          </div>

          {loadingList && docs.length === 0 ? (
            <div className="space-y-2.5">
              <div className="h-10 animate-pulse rounded-lg bg-[var(--zealot-surface-subtle)]" />
              <div className="h-10 animate-pulse rounded-lg bg-[var(--zealot-surface-subtle)]" />
            </div>
          ) : docs.length === 0 ? (
            <p className="m-0 text-xs text-[var(--zealot-text-muted)]">
              <Translate id="proDocs.viewer.emptyList">
                No customer documents are available yet.
              </Translate>
            </p>
          ) : (
            <nav aria-label="Pro documentation navigation">
              <ul className="m-0 list-none space-y-1.5 p-0">
                {docs.map((item) => {
                  const isActive = item.slug === activeSlug;
                  return (
                    <li key={item.slug}>
                      <button
                        type="button"
                        onClick={() => onSelectDoc(item.slug)}
                        aria-current={isActive ? "page" : undefined}
                        className={`w-full cursor-pointer rounded-lg border px-3 py-2.5 text-left transition-colors ${
                          isActive
                            ? "border-[var(--zealot-primary-border)] bg-[var(--zealot-primary-soft)] text-[var(--ifm-color-primary)]"
                            : "border-transparent bg-transparent text-[var(--ifm-font-color-base)] hover:bg-[var(--zealot-surface-subtle)]"
                        }`}
                      >
                        <div className="text-sm font-semibold leading-snug">
                          {item.title}
                        </div>
                        {item.summary ? (
                          <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--zealot-text-muted)]">
                            {item.summary}
                          </div>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          <div className="mt-5 border-t border-[var(--zealot-border)] pt-4">
            <Link
              to="/docs/user-guide/organizations"
              className="text-xs font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              <Translate id="proDocs.viewer.publicGuidesLink">
                Public Pro feature guides →
              </Translate>
            </Link>
          </div>
        </aside>

        <article className="min-w-0 rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6 sm:p-8">
          {loadingDoc || (loadingList && !activeDoc) ? (
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
              <div className="h-32 w-full animate-pulse rounded-lg bg-[var(--zealot-surface-subtle)]" />
            </div>
          ) : docError === "not_found" ? (
            <div className="flex items-start gap-3 rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] p-5 text-sm">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ifm-color-warning)]" />
              <p className="m-0 text-[var(--ifm-font-color-base)]">
                <Translate id="proDocs.viewer.notFound">
                  The requested document could not be found. Select another
                  guide from the sidebar.
                </Translate>
              </p>
            </div>
          ) : docError === "error" ? (
            <div className="flex items-start gap-3 rounded-xl border border-[rgba(var(--ifm-color-danger-rgb),0.3)] bg-[rgba(var(--ifm-color-danger-rgb),0.08)] p-5 text-sm">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ifm-color-danger)]" />
              <p className="m-0 text-[var(--ifm-font-color-base)]">
                <Translate id="proDocs.viewer.loadError">
                  Could not load this document right now. Please refresh and try
                  again.
                </Translate>
              </p>
            </div>
          ) : activeDoc ? (
            <div className="space-y-5">
              {toc.length > 0 ? (
                <div className="xl:hidden">
                  <TOCCollapsible toc={toc} />
                </div>
              ) : null}

              {activeDoc.fallback ? (
                <div
                  role="note"
                  className="flex items-start gap-2.5 rounded-lg border border-[var(--zealot-primary-border)] bg-[var(--zealot-primary-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--ifm-font-color-base)]"
                >
                  <InfoCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ifm-color-primary)]" />
                  <span>
                    <Translate id="proDocs.viewer.fallbackNotice">
                      This guide is not yet translated into your current
                      language. Displaying the English version.
                    </Translate>
                  </span>
                </div>
              ) : null}

              <MarkdownRenderer content={activeDoc.content} />
            </div>
          ) : (
            <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
              <Translate id="proDocs.viewer.selectPrompt">
                Select a guide from the sidebar to start reading.
              </Translate>
            </p>
          )}
        </article>

        {toc.length > 0 ? (
          <aside className="hidden xl:block">
            <TOC toc={toc} />
          </aside>
        ) : null}
      </div>
    </div>
  );
}
