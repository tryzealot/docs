import type { ReactNode } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import { PriceCards } from "@site/src/components/Pricing/PriceCards";
import {
  PricingPlansProvider,
  usePricingPlansContext,
} from "@site/src/components/Pricing/PricingPlansProvider";
import { EnterpriseContact } from "@site/src/components/Pricing/EnterpriseContact";
import { FeatureComparison } from "@site/src/components/Pricing/FeatureComparison";
import { PricingFaq } from "@site/src/components/Pricing/PricingFaq";
import { ArrowRightIcon, KeyIcon } from "@site/src/components/ui/Icons";

/**
 * Hero copy depends on availability. It starts from the prelaunch wording
 * (the provider's initial state) and switches only after the gateway confirms
 * the store is on sale, so a static render never advertises a trial that does
 * not exist yet.
 */
function PricingHeader(): ReactNode {
  const { prelaunch } = usePricingPlansContext();

  return (
    <header className="mx-auto flex max-w-2xl flex-col items-center text-center gap-4">
      <h1 className="m-0 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
        <Translate id="pricing.hero.title">
          Simple, transparent self-hosted pricing
        </Translate>
      </h1>
      <p className="m-0 text-base sm:text-lg leading-relaxed text-[var(--zealot-text-muted)]">
        {prelaunch ? (
          <Translate id="pricing.hero.subtitleComingSoon">
            Start with the open-source Community edition. Zealot Pro is coming
            soon.
          </Translate>
        ) : (
          <Translate id="pricing.hero.subtitle">
            Unlimited users and app uploads on every plan. Start with the
            open-source Community edition or try Zealot Pro free for 14 days.
          </Translate>
        )}
      </p>
      <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
        <Translate id="pricing.hero.version">
          Pro runs on Zealot 7.0 and later.
        </Translate>
      </p>
    </header>
  );
}

export default function PricingPage(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "pricing.seo.title",
        message: "Pricing",
      })}
      description={translate({
        id: "pricing.seo.description",
        message:
          "Affordable pricing plans for beta app distribution on Android, iOS, macOS, Windows, Linux and HarmonyOS.",
      })}
    >
      <PricingPlansProvider>
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-4 py-12 sm:px-6 lg:py-16">
          <PricingHeader />

          <section className="flex flex-col gap-6">
            <PriceCards />
          </section>

          <EnterpriseContact />

          <FeatureComparison />

          <PricingFaq />

          <footer className="flex justify-center pt-2">
            <Link
              to="/claim"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)] px-5 py-2 text-sm font-medium text-[var(--ifm-font-color-base)] no-underline hover:no-underline hover:border-[var(--ifm-color-primary)] hover:text-[var(--ifm-color-primary)] transition-colors"
            >
              <KeyIcon className="h-4 w-4 text-[var(--ifm-color-primary)]" />
              <Translate id="pricing.hero.manageLicense">
                Already purchased? View your License Token & Orders
              </Translate>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </footer>
        </main>
      </PricingPlansProvider>
    </Layout>
  );
}
