import type { ReactNode } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";

import HomepageHeader from "@site/src/components/HomepageHeader";
import FeatureSection from "@site/src/components/FeatureSection";
import DeveloperSection from "@site/src/components/DeveloperSection";
import CoverageGraph from "@site/src/components/figures/CoverageGraph";
import ReleaseFlow from "@site/src/components/figures/ReleaseFlow";

export default function Home(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "homepage.seo.title",
        message:
          "Self-hosted app distribution for Android, iOS, macOS, Windows, Linux and HarmonyOS.",
      })}
      description={translate({
        id: "homepage.seo.description",
        message:
          "Self-hosted app distribution for Android, iOS, macOS, Windows, Linux and HarmonyOS.",
      })}
    >
      <HomepageHeader />

      <main>
        <section className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
          <CoverageGraph />
        </section>

        <FeatureSection />

        <section className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
          <ReleaseFlow />
        </section>

        <DeveloperSection />

        <section className="border-t border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] py-14 lg:py-20">
          <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-3">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fig-b)]">
                <Translate id="homepage.editions.kicker">
                  Two ways to run it
                </Translate>
              </span>
              <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)] sm:text-3xl">
                <Translate id="homepage.editions.title">
                  Start with Community. Add Pro when you need it.
                </Translate>
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] p-6">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--zealot-text-muted)]">
                  <Translate id="homepage.editions.community">
                    Community
                  </Translate>
                </span>
                <h3 className="m-0 text-xl font-semibold text-[var(--ifm-font-color-base)]">
                  <Translate id="pricing.plan.community.subtitle">
                    Open-source self-hosted distribution for individuals and
                    teams.
                  </Translate>
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-[var(--zealot-text-muted)]">
                  <li>
                    <Translate id="pricing.compare.selfHosted">
                      Self-hosted deployment (Docker, Kubernetes, Nomad)
                    </Translate>
                  </li>
                  <li>
                    <Translate id="pricing.compare.unlimitedApps">
                      Unlimited users, apps, releases &amp; installations
                    </Translate>
                  </li>
                  <li>
                    <Translate id="pricing.plan.free.open_source_license">
                      Open source license
                    </Translate>
                  </li>
                </ul>
                <Link
                  to="/docs/user-guide/"
                  className="mt-2 text-sm font-semibold text-[var(--ifm-color-primary)] no-underline hover:underline"
                >
                  <Translate id="homepage.editions.communityLink">
                    Read the getting-started guide →
                  </Translate>
                </Link>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-[var(--fig-b)] bg-[var(--zealot-surface)] p-6">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--fig-b)]">
                  <Translate id="homepage.editions.pro">Pro</Translate>
                </span>
                <h3 className="m-0 text-xl font-semibold text-[var(--ifm-font-color-base)]">
                  <Translate id="pricing.plan.pro.subtitle">
                    Multiple organizations, faster package analysis and priority
                    support.
                  </Translate>
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-[var(--zealot-text-muted)]">
                  <li>
                    <Translate id="pricing.compare.organizations">
                      Unlimited organizations &amp; role isolation
                    </Translate>
                  </li>
                  <li>
                    <Translate id="pricing.compare.packageAnalysis">
                      Much faster package analysis with the AppInfo engine
                    </Translate>
                  </li>
                  <li>
                    <Translate id="pricing.plan.pro.priority_support">
                      Priority support
                    </Translate>
                  </li>
                </ul>
                <Link
                  to="/pro"
                  className="mt-2 text-sm font-semibold text-[var(--fig-b)] no-underline hover:underline"
                >
                  <Translate id="homepage.editions.proLink">
                    Explore Zealot Pro →
                  </Translate>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] py-14 lg:py-20">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-5 px-4 sm:px-6">
            <h2 className="m-0 text-3xl font-bold tracking-tight text-[var(--ifm-font-color-base)] sm:text-4xl">
              <Translate id="homepage.cta.title">
                Your releases belong on your own infrastructure.
              </Translate>
            </h2>
            <p className="m-0 max-w-2xl text-base leading-relaxed text-[var(--zealot-text-muted)]">
              <Translate id="homepage.cta.body">
                Bring your builds, channels and testers together in one
                self-hosted service. No account required to get started.
              </Translate>
            </p>
            <Link
              className="button button--primary button--lg"
              to="/docs/user-guide/"
            >
              <Translate id="homepage.button.getStarted">Get Started</Translate>
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  );
}
