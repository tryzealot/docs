import type { ReactNode } from "react";
import { useMemo } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import Admonition from "@theme/Admonition";
import BackToTopButton from "@theme/BackToTopButton";
import TOC from "@theme/TOC";
import TOCCollapsible from "@theme/TOCCollapsible";
import ProBadge from "@site/src/components/ProBadge";
import MarkdownRenderer, {
  extractToc,
} from "@site/src/components/pro-docs/MarkdownRenderer";
import type { ProDocDetail, ProDocSummary } from "@site/src/types";
import styles from "./DocsViewer.module.css";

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

  const activeIndex = useMemo(
    () => (activeSlug ? docs.findIndex((d) => d.slug === activeSlug) : -1),
    [docs, activeSlug],
  );
  const previousDoc = activeIndex > 0 ? docs[activeIndex - 1] : null;
  const nextDoc =
    activeIndex >= 0 && activeIndex < docs.length - 1
      ? docs[activeIndex + 1]
      : null;

  const activeSummary = activeIndex >= 0 ? docs[activeIndex] : null;
  const currentTitle = activeDoc?.title ?? activeSummary?.title ?? null;

  return (
    <div className={styles.docsWrapper}>
      <BackToTopButton />

      <div className={styles.docRoot}>
        {/* Desktop left sidebar — matches Docusaurus DocRootLayoutSidebar */}
        <aside className={clsx("theme-doc-sidebar-container", styles.docSidebarContainer)}>
          <div className={styles.sidebarViewport}>
            <div className={styles.sidebarInner}>
              <nav
                aria-label={translate({
                  id: "proDocs.viewer.navAriaLabel",
                  message: "Pro documentation sidebar",
                })}
                className={clsx("menu thin-scrollbar", styles.sidebarMenu)}
              >
                <ul className="theme-doc-sidebar-menu menu__list">
                  {loadingList && docs.length === 0 ? (
                    <>
                      <li className="menu__list-item">
                        <div className="mx-3 my-2 h-5 animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
                      </li>
                      <li className="menu__list-item">
                        <div className="mx-3 my-2 h-5 animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
                      </li>
                    </>
                  ) : docs.length === 0 ? (
                    <li className="menu__list-item">
                      <span className="menu__link">
                        <Translate id="proDocs.viewer.emptyList">
                          No customer documents are available yet.
                        </Translate>
                      </span>
                    </li>
                  ) : (
                    docs.map((item) => {
                      const isActive = item.slug === activeSlug;
                      return (
                        <li
                          key={item.slug}
                          className="theme-doc-sidebar-item-link theme-doc-sidebar-item-link-level-1 menu__list-item"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectDoc(item.slug)}
                            aria-current={isActive ? "page" : undefined}
                            className={clsx(
                              "menu__link",
                              styles.menuButton,
                              isActive && "menu__link--active",
                            )}
                          >
                            {item.title}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </nav>

              {/* Account footer anchored at bottom of sidebar */}
              <div className={styles.sidebarFooter}>
                <div className={styles.sidebarFooterRow}>
                  <ProBadge size="sm" />
                  <button
                    type="button"
                    onClick={onSignOut}
                    className={styles.signOutLink}
                  >
                    <Translate id="proDocs.viewer.signOut">Sign out</Translate>
                  </button>
                </div>
                <div className={styles.sidebarEmail} title={email}>
                  {email}
                </div>
                <Link
                  to="/docs/user-guide/organizations"
                  className="text-xs font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
                >
                  <Translate id="proDocs.viewer.publicGuidesLink">
                    Public Pro feature guides →
                  </Translate>
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Main area — matches Docusaurus DocRootLayoutMain + DocItemLayout */}
        <main className={styles.docMainContainer}>
          <div className="w-full">
            {/* Mobile compact bar: guide selector + account sign-out */}
            <div className={styles.mobileNavBar}>
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <ProBadge size="sm" />
                {docs.length > 1 ? (
                  <select
                    aria-label={translate({
                      id: "proDocs.viewer.tocTitle",
                      message: "Guides",
                    })}
                    value={activeSlug ?? ""}
                    onChange={(e) => onSelectDoc(e.target.value)}
                    className="min-w-0 flex-1 rounded border border-[var(--ifm-toc-border-color)] bg-transparent px-2 py-1 text-xs text-[var(--ifm-font-color-base)]"
                  >
                    {docs.map((item) => (
                      <option key={item.slug} value={item.slug}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className={styles.sidebarEmail}>{email}</span>
                )}
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className={styles.signOutLink}
              >
                <Translate id="proDocs.viewer.signOut">Sign out</Translate>
              </button>
            </div>

            <div className="container padding-top--md padding-bottom--lg">
              <div className="row">
                <div
                  className={clsx(
                    "col",
                    toc.length > 0 && styles.docItemCol,
                  )}
                >
                  <div className={styles.docItemContainer}>
                    <article>
                      {/* Breadcrumbs — matches DocBreadcrumbs */}
                      <nav
                        className={clsx(
                          "theme-doc-breadcrumbs",
                          styles.breadcrumbsNav,
                        )}
                        aria-label={translate({
                          id: "theme.docs.breadcrumbs.navAriaLabel",
                          message: "Breadcrumbs",
                        })}
                      >
                        <ul className="breadcrumbs">
                          <li className="breadcrumbs__item">
                            <Link to="/pro" className="breadcrumbs__link">
                              Pro
                            </Link>
                          </li>
                          <li className="breadcrumbs__item">
                            <span className="breadcrumbs__link">
                              <Translate id="proDocs.viewer.headerTitle">
                                Customer Documentation
                              </Translate>
                            </span>
                          </li>
                          {currentTitle ? (
                            <li className="breadcrumbs__item breadcrumbs__item--active">
                              <span className="breadcrumbs__link">
                                {currentTitle}
                              </span>
                            </li>
                          ) : null}
                        </ul>
                      </nav>

                      {/* Mobile collapsible TOC */}
                      {toc.length > 0 ? (
                        <div className={styles.tocMobile}>
                          <TOCCollapsible toc={toc} />
                        </div>
                      ) : null}

                      {loadingDoc || (loadingList && !activeDoc) ? (
                        <div className="space-y-4 py-4">
                          <div className="h-9 w-2/3 animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
                          <div className="h-4 w-full animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
                          <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--zealot-surface-subtle)]" />
                          <div className="h-32 w-full animate-pulse rounded-lg bg-[var(--zealot-surface-subtle)]" />
                        </div>
                      ) : docError === "not_found" ? (
                        <Admonition type="warning">
                          <p className="m-0">
                            <Translate id="proDocs.viewer.notFound">
                              The requested document could not be found. Select
                              another guide from the sidebar.
                            </Translate>
                          </p>
                        </Admonition>
                      ) : docError === "error" ? (
                        <Admonition type="danger">
                          <p className="m-0">
                            <Translate id="proDocs.viewer.loadError">
                              Could not load this document right now. Please
                              refresh and try again.
                            </Translate>
                          </p>
                        </Admonition>
                      ) : activeDoc ? (
                        <>
                          {activeDoc.fallback ? (
                            <div className={styles.fallbackBanner}>
                              <Admonition type="info">
                                <p className="m-0">
                                  <Translate id="proDocs.viewer.fallbackNotice">
                                    This guide is not yet translated into your
                                    current language. Displaying the English
                                    version.
                                  </Translate>
                                </p>
                              </Admonition>
                            </div>
                          ) : null}

                          <MarkdownRenderer content={activeDoc.content} />
                        </>
                      ) : (
                        <p className="text-sm text-[var(--zealot-text-muted)]">
                          <Translate id="proDocs.viewer.selectPrompt">
                            Select a guide from the sidebar to start reading.
                          </Translate>
                        </p>
                      )}
                    </article>

                    {/* Previous / Next paginator — matches Docusaurus DocPaginator */}
                    {previousDoc || nextDoc ? (
                      <nav
                        className="pagination-nav docusaurus-mt-lg"
                        aria-label={translate({
                          id: "theme.docs.paginator.navAriaLabel",
                          message: "Docs pages",
                        })}
                      >
                        {previousDoc ? (
                          <button
                            type="button"
                            onClick={() => onSelectDoc(previousDoc.slug)}
                            className="pagination-nav__link pagination-nav__link--prev cursor-pointer bg-transparent text-left"
                          >
                            <div className="pagination-nav__sublabel">
                              <Translate id="theme.docs.paginator.previous">
                                Previous
                              </Translate>
                            </div>
                            <div className="pagination-nav__label">
                              {previousDoc.title}
                            </div>
                          </button>
                        ) : null}
                        {nextDoc ? (
                          <button
                            type="button"
                            onClick={() => onSelectDoc(nextDoc.slug)}
                            className="pagination-nav__link pagination-nav__link--next cursor-pointer bg-transparent text-right"
                          >
                            <div className="pagination-nav__sublabel">
                              <Translate id="theme.docs.paginator.next">
                                Next
                              </Translate>
                            </div>
                            <div className="pagination-nav__label">
                              {nextDoc.title}
                            </div>
                          </button>
                        ) : null}
                      </nav>
                    ) : null}
                  </div>
                </div>

                {/* Desktop right TOC — matches DocItemLayout */}
                {toc.length > 0 ? (
                  <div className="col col--3">
                    <TOC toc={toc} />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
