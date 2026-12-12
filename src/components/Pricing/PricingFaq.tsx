import { useState } from "react";
import Translate from "@docusaurus/Translate";
import {
  PricingFaqs,
  PricingPrelaunchFaq,
} from "@site/src/constants/pricing-tier";
import { usePricingPlansContext } from "@site/src/components/Pricing/PricingPlansProvider";
import { ChevronDownIcon } from "@site/src/components/ui/Icons";

export function PricingFaq(): JSX.Element {
  // `undefined` means "nothing chosen yet", `null` means the reader closed the
  // default. That keeps the first item collapsed-on-demand instead of forcing
  // it open every time the status resolves.
  const [openKey, setOpenKey] = useState<string | null | undefined>(undefined);
  const { prelaunch } = usePricingPlansContext();

  // The trial answer describes a checkout flow that does not exist yet. Hide
  // it while prelaunch instead of publishing instructions nobody can follow.
  const items = prelaunch
    ? [PricingPrelaunchFaq, ...PricingFaqs.filter((item) => item.key !== "trial")]
    : PricingFaqs;
  const activeKey = openKey === undefined ? (items[0]?.key ?? null) : openKey;

  return (
    <section className="w-full max-w-4xl mx-auto">
      <div className="mb-6 text-center">
        <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
          <Translate id="pricing.faq.title">
            Frequently Asked Questions
          </Translate>
        </h2>
        <p className="m-0 mt-2 text-sm text-[var(--zealot-text-muted)]">
          <Translate id="pricing.faq.subtitle">
            Everything you need to know about licensing, billing, and
            self-hosted activation.
          </Translate>
        </p>
      </div>

      <div className="divide-y divide-[var(--zealot-border)] rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)] overflow-hidden">
        {items.map((item) => {
          const isOpen = activeKey === item.key;
          return (
            <div key={item.key}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenKey(isOpen ? null : item.key)}
                className="flex w-full items-center justify-between gap-4 bg-transparent px-6 py-4 text-left text-sm sm:text-base font-medium text-[var(--ifm-font-color-base)] border-0 cursor-pointer hover:bg-[var(--zealot-surface-subtle)] transition-colors"
              >
                <span>{item.question}</span>
                <ChevronDownIcon
                  className={`h-4 w-4 shrink-0 text-[var(--zealot-text-muted)] transition-transform duration-150 ${
                    isOpen ? "rotate-180 text-[var(--ifm-color-primary)]" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-0 text-sm leading-relaxed text-[var(--zealot-text-muted)]">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
