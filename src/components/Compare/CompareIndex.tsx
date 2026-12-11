import type { ReactNode } from "react";
import Link from "@docusaurus/Link";
import Translate from "@docusaurus/Translate";

import { compareCheckedDate, type Comparison } from "@site/src/data/compare/types";

export function CompareIndex({ comparisons }: { comparisons: Comparison[] }): ReactNode {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-4">
        <h1 className="m-0 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
          <Translate id="compare.index.title">Compare Zealot with alternatives</Translate>
        </h1>
        <p className="m-0 text-lg leading-relaxed text-[var(--zealot-text-muted)]">
          <Translate id="compare.index.intro">
            Self-hosted, open-source app distribution versus hosted services and
            platform-built-in beta channels. Facts come from each product's
            official pages, with a checked date on every comparison.
          </Translate>
        </p>
        <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
          <Translate id="compare.index.checked" values={{ date: compareCheckedDate }}>
            {"Checked {date}."}
          </Translate>
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <div className="overflow-x-auto border border-[var(--zealot-border)]">
          <table className="m-0 w-full table border-collapse text-left [&_td]:border-0 [&_th]:border-0 [&_thead_tr]:border-b [&_thead_tr]:border-[var(--zealot-border)]">
            <thead className="bg-[var(--zealot-surface-subtle)]">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <Translate id="compare.index.col.comparison">Comparison</Translate>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <Translate id="compare.index.col.type">Type</Translate>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <Translate id="compare.index.col.bestFor">Best for</Translate>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--zealot-border)]">
              {comparisons.map((comparison) => (
                <tr key={comparison.slug} className="align-top">
                  <td className="px-4 py-3">
                    <Link
                      to={`/compare/${comparison.slug}`}
                      className="font-semibold text-[var(--ifm-color-primary)]"
                    >
                      <Translate id="compare.vs" values={{ name: comparison.name }}>
                        {"Zealot vs {name}"}
                      </Translate>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <Translate id={comparison.type.textId}>{comparison.type.text}</Translate>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <Translate id={comparison.bestFor.textId}>{comparison.bestFor.text}</Translate>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-2xl font-bold tracking-tight">
          <Translate id="compare.index.method.title">How these pages are written</Translate>
        </h2>
        <p className="m-0 leading-relaxed">
          <Translate id="compare.index.method.body">
            Zealot Community Edition is the baseline, with Pro-only features
            marked separately. Facts come from official product pages; anything
            a competitor does not document is marked as not documented. Prices
            can change, so verify on the official page before deciding.
          </Translate>
        </p>
      </section>
    </div>
  );
}
