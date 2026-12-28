import React, { type ReactNode } from "react";
import Link from "@docusaurus/Link";
import Translate from "@docusaurus/Translate";
import { useLocation } from "@docusaurus/router";
import useBaseUrl from "@docusaurus/useBaseUrl";
import BlogPostItems from "@theme-original/BlogPostItems";
import type { Props } from "@theme/BlogPostItems";

function RssIcon(): ReactNode {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 11a9 9 0 0 1 9 9" />
      <path d="M4 4a16 16 0 0 1 16 16" />
      <circle cx="5" cy="19" r="1" fill="currentColor" />
    </svg>
  );
}

function ChangelogHeader(): ReactNode {
  const rssUrl = useBaseUrl("/changelog/rss.xml");
  const atomUrl = useBaseUrl("/changelog/atom.xml");

  return (
    <header className="mb-8 border-b border-[var(--zealot-border)] pb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold tracking-tight">
            <Translate id="changelog.header.title">Zealot Changelog</Translate>
          </h1>
          <p className="mb-0 text-base text-[var(--zealot-text-muted)]">
            <Translate id="changelog.header.description">
              Release notes and updates for Zealot.
            </Translate>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={rssUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zealot-border-strong)] bg-[var(--zealot-surface-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--ifm-font-color-base)] no-underline transition-colors hover:border-[var(--ifm-color-primary)] hover:text-[var(--ifm-color-primary)] hover:no-underline"
          >
            <RssIcon />
            <Translate id="changelog.header.rss">RSS</Translate>
          </a>
          <a
            href={atomUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--zealot-border-strong)] bg-[var(--zealot-surface-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--ifm-font-color-base)] no-underline transition-colors hover:border-[var(--ifm-color-primary)] hover:text-[var(--ifm-color-primary)] hover:no-underline"
          >
            <RssIcon />
            <Translate id="changelog.header.atom">Atom</Translate>
          </a>
        </div>
      </div>
      <p className="mb-0 mt-4 text-sm text-[var(--zealot-text-muted)]">
        <Translate
          id="changelog.header.archivePrompt"
          values={{
            link: (
              <Link to="/docs/6/user-guide/changelog">
                <Translate id="changelog.header.archiveLink">
                  6.x Changelog
                </Translate>
              </Link>
            ),
          }}
        >
          {"Looking for 6.x or earlier release notes? See the {link}."}
        </Translate>
      </p>
    </header>
  );
}

export default function BlogPostItemsWrapper(props: Props): ReactNode {
  const { pathname } = useLocation();
  const changelogBaseUrl = useBaseUrl("/changelog").replace(/\/+$/, "");
  const isChangelogList = pathname.replace(/\/+$/, "") === changelogBaseUrl;

  return (
    <>
      {isChangelogList && <ChangelogHeader />}
      <BlogPostItems {...props} />
    </>
  );
}
