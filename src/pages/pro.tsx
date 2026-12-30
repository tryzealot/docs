import type { ReactNode } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import { buttonClasses } from "@site/src/components/ui/Button";
import { ArrowRightIcon } from "@site/src/components/ui/Icons";

const PRICING_CAMPAIGN =
  "?utm_source=zealot-ce&utm_medium=in-app&utm_campaign=pro-upsell";
const PRICING_HREF = `/pricing${PRICING_CAMPAIGN}`;
const PRICING_COMPARE_HREF = `${PRICING_HREF}#comparison`;
const LICENSE_GUIDE = "/docs/self-hosted/configuration/license";

function PricingCta(): JSX.Element {
  return (
    <Link
      to={PRICING_HREF}
      className={buttonClasses({
        variant: "primary",
        size: "md",
        className: "gap-2",
      })}
    >
      <Translate id="pro.cta.pricing">See pricing</Translate>
      <ArrowRightIcon className="h-4 w-4" />
    </Link>
  );
}

export default function ProPage(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "pro.seo.title",
        message: "Zealot Pro: a workspace for every team",
      })}
      description={translate({
        id: "pro.seo.description",
        message:
          "Give each team or client an isolated organization on the same self-hosted Zealot instance.",
      })}
    >
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-14 px-4 py-12 sm:px-6 lg:py-16">
        <header className="flex flex-col gap-5">
          <h1 className="m-0 text-4xl sm:text-5xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.hero.title">
              Every team gets its own workspace.
            </Translate>
          </h1>
          <p className="m-0 max-w-2xl text-lg leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="pro.hero.subtitle">
              Community Edition keeps everyone in the single implicit Default
              organization. Pro gives each team or client its own isolated
              organization on the same instance.
            </Translate>
          </p>
          <p className="m-0 max-w-2xl text-sm font-medium text-[var(--zealot-text-muted)]">
            <Translate id="pro.version">
              Pro runs on Zealot 7.0 and later.
            </Translate>
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <PricingCta />
            <Link
              to={PRICING_COMPARE_HREF}
              className="text-sm font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              <Translate id="pro.hero.compare">
                Compare Community and Pro
              </Translate>
            </Link>
          </div>
        </header>

        <section className="flex flex-col gap-5 border-t border-[var(--zealot-border)] pt-10">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.contrast.title">
              The same instance, a different shape
            </Translate>
          </h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <h3 className="m-0 text-lg font-semibold text-[var(--ifm-font-color-base)]">
                <Translate id="pro.contrast.ce.title">
                  On Community Edition
                </Translate>
              </h3>
              <p className="m-0 text-base leading-relaxed text-[var(--zealot-text-muted)]">
                <Translate id="pro.contrast.ce.description">
                  Every app, channel and member lives in the single Default
                  organization.
                </Translate>
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="m-0 text-lg font-semibold text-[var(--ifm-font-color-base)]">
                <Translate id="pro.contrast.pro.title">On Pro</Translate>
              </h3>
              <p className="m-0 text-base leading-relaxed text-[var(--zealot-text-muted)]">
                <Translate id="pro.contrast.pro.description">
                  Each team or client gets an isolated organization with its own
                  apps, channels, roles and members. Scoped roles keep every
                  workspace separate.
                </Translate>
              </p>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3 border-t border-[var(--zealot-border)] pt-10">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.performance.title">
              Faster parsing, lighter footprint
            </Translate>
          </h2>
          <p className="m-0 text-base leading-relaxed text-[var(--ifm-font-color-base)]">
            <Translate id="pro.performance.description">
              Zealot's new high-performance parsing engine makes package analysis
              much faster. In the Ruby 4.0 snapshot it was up to 139.2× faster
              and 26.8× faster on average; object allocations fell by 98.3% on
              average, so real uploads use far less memory.
            </Translate>
          </p>
          <p className="m-0 text-base">
            <Link
              to="/pro/appinfo-benchmark"
              className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              <Translate id="pro.performance.details">
                See the benchmark data
              </Translate>
            </Link>
          </p>
        </section>

        <section className="flex flex-col gap-3 border-t border-[var(--zealot-border)] pt-10">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.mcp.title">
              Built-in MCP server for AI agents
            </Translate>
          </h2>
          <p className="m-0 text-base leading-relaxed text-[var(--ifm-font-color-base)]">
            <Translate id="pro.mcp.description">
              Connect Claude Code, Cursor, Codex, OpenCode, Zed, Antigravity,
              and other MCP clients directly to your instance at POST /mcp.
              Agents can search releases, changelogs, crash symbols (dSYM /
              ProGuard), and package teardowns across your organizations through
              read-only Tools, zealot:// Resources, and workflow Prompts—while
              enforcing existing roles and tenant isolation.
            </Translate>
          </p>
          <p className="m-0 text-base">
            <Link
              to="/docs/developer-guide/mcp"
              className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              <Translate id="pro.mcp.details">
                Read the MCP setup guide
              </Translate>
            </Link>
          </p>
        </section>

        <section className="flex flex-col gap-3 border-t border-[var(--zealot-border)] pt-10">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.auditLogs.title">
              Tamper-evident audit logs
            </Translate>
          </h2>
          <p className="m-0 text-base leading-relaxed text-[var(--ifm-font-color-base)]">
            <Translate id="pro.auditLogs.description">
              Track organization governance, permission changes, Personal Access
              Tokens, release pipeline mutations, and API/MCP read operations in
              an append-only ledger with immutable snapshots, credential
              redaction, retention pruning, and CSV/JSON exports.
            </Translate>
          </p>
          <p className="m-0 text-base">
            <Link
              to="/docs/next/user-guide/audit-logs"
              className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              <Translate id="pro.auditLogs.details">
                Read the audit logs guide
              </Translate>
            </Link>
          </p>
        </section>

        <section className="flex flex-col gap-3 border-t border-[var(--zealot-border)] pt-10">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.future.title">
              More benefits on the way
            </Translate>
          </h2>
          <p className="m-0 text-base leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="pro.future">
              More benefits are on the way at no extra cost.
            </Translate>
          </p>
        </section>

        <section className="flex flex-col gap-3 border-t border-[var(--zealot-border)] pt-10">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.stay.title">
              Stay on Community Edition if any of these apply
            </Translate>
          </h2>
          <ul className="m-0 flex list-disc flex-col gap-2 pl-6 text-base leading-relaxed text-[var(--zealot-text-muted)]">
            <li>
              <Translate id="pro.stay.oneTeam">
                One team owns every app and everyone can see them.
              </Translate>
            </li>
            <li>
              <Translate id="pro.stay.spaces">
                You do not need separate spaces for clients or departments.
              </Translate>
            </li>
            <li>
              <Translate id="pro.stay.support">
                Community support is enough for your setup.
              </Translate>
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-3 border-t border-[var(--zealot-border)] pt-10">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.assurance.title">What does not change</Translate>
          </h2>
          <p className="m-0 text-base leading-relaxed text-[var(--ifm-font-color-base)]">
            <Translate id="pro.continuity">
              Your applications, releases and data stay where they are.
            </Translate>
          </p>
          <p className="m-0 text-base leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="pro.activation">
              You activate Pro by setting one environment variable on the same
              deployment.
            </Translate>{" "}
            <Link
              to={LICENSE_GUIDE}
              className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              <Translate id="pro.activation.link">
                License configuration guide
              </Translate>
            </Link>
            {" · "}
            <Link
              to="/pro/docs"
              className="font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
            >
              <Translate id="pro.activation.customerDocs">
                Customer documentation
              </Translate>
            </Link>
          </p>
        </section>

        <footer className="flex justify-center border-t border-[var(--zealot-border)] pt-10">
          <PricingCta />
        </footer>
      </main>
    </Layout>
  );
}
