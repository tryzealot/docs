import Translate from "@docusaurus/Translate";
import useBrokenLinks from "@docusaurus/useBrokenLinks";
import { PricingComparisonRows } from "@site/src/constants/pricing-tier";
import { CheckIcon, MinusIcon } from "@site/src/components/ui/Icons";

function ComparisonCell({ value }: { value: boolean | string }): JSX.Element {
  if (typeof value === "string") {
    return (
      <span className="text-sm font-medium text-[var(--ifm-font-color-base)]">
        {value}
      </span>
    );
  }

  return value ? (
    <span className="inline-flex items-center justify-center text-[var(--ifm-color-primary)]">
      <CheckIcon className="h-4 w-4" />
    </span>
  ) : (
    <span className="inline-flex items-center justify-center text-[var(--zealot-text-muted)] opacity-50">
      <MinusIcon className="h-4 w-4" />
    </span>
  );
}

export function FeatureComparison(): JSX.Element {
  useBrokenLinks().collectAnchor("comparison");

  return (
    <section className="w-full max-w-4xl mx-auto" id="comparison">
      <div className="mb-6 text-center">
        <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
          <Translate id="pricing.compare.title">Compare Plans</Translate>
        </h2>
        <p className="m-0 mt-2 text-sm text-[var(--zealot-text-muted)]">
          <Translate id="pricing.compare.subtitle">
            Every plan is self-hosted on your own infrastructure with full
            control over your data.
          </Translate>
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--zealot-border)] bg-[var(--zealot-surface)]">
        <table className="table m-0 w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)]">
              <th className="py-3.5 pl-6 pr-4 text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)] border-0">
                <Translate id="pricing.compare.col.feature">Feature</Translate>
              </th>
              <th className="w-36 py-3.5 px-4 text-center text-xs font-semibold uppercase tracking-wider text-[var(--zealot-text-muted)] border-0">
                <Translate id="pricing.plan.community">Community</Translate>
              </th>
              <th className="w-36 py-3.5 pl-4 pr-6 text-center text-xs font-semibold uppercase tracking-wider text-[var(--ifm-color-primary)] border-0">
                <Translate id="pricing.plan.pro">Pro</Translate>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--zealot-border)]">
            {PricingComparisonRows.map((row) => (
              <tr
                key={row.key}
                className="bg-transparent hover:bg-[var(--zealot-surface-subtle)] transition-colors"
              >
                <td className="py-3.5 pl-6 pr-4 text-sm text-[var(--ifm-font-color-base)] border-0">
                  {row.feature}
                </td>
                <td className="py-3.5 px-4 text-center border-0">
                  <ComparisonCell value={row.community} />
                </td>
                <td className="py-3.5 pl-4 pr-6 text-center border-0">
                  <ComparisonCell value={row.pro} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
