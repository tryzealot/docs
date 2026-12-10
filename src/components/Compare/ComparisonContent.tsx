import type { ReactNode } from "react";
import { Fragment } from "react";
import Link from "@docusaurus/Link";
import Translate from "@docusaurus/Translate";

import {
  compareCheckedDate,
  compareDimensions,
  compareGroups,
  compareWinners,
  type CompareCell,
  type Comparison,
} from "@site/src/data/compare/types";

const REPORT_URL = "https://github.com/tryzealot/docs/issues/new";

const stateClass: Record<CompareCell["state"], string> = {
  yes: "text-[var(--ifm-color-primary)]",
  partly: "text-[var(--zealot-text-muted)]",
  no: "text-[var(--zealot-text-muted)] opacity-70",
  info: "text-[var(--ifm-font-color-base)]",
};

function Cell({ cell }: { cell: CompareCell }): ReactNode {
  return (
    <span className="flex flex-col gap-0.5 text-sm">
      <Translate id={cell.textId}>{cell.text}</Translate>
    </span>
  );
}

function State({ state }: { state: CompareCell["state"] }): ReactNode {
  return (
    <span className={`text-xs font-semibold uppercase tracking-wide ${stateClass[state]}`}>
      <Translate id={`compare.state.${state}`}>
        {state === "yes" ? "Yes" : state === "partly" ? "Partly" : state === "no" ? "No" : "Note"}
      </Translate>
    </span>
  );
}

function ValueCell({ cell, winner }: { cell: CompareCell; winner: boolean }): ReactNode {
  return (
    <td
      className={`px-4 py-3 align-top ${winner ? "bg-[var(--zealot-advantage-bg)]" : ""}`}
    >
      <State state={cell.state} />
      <Cell cell={cell} />
    </td>
  );
}

export function ComparisonContent({ comparison }: { comparison: Comparison }): ReactNode {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-4">
        <h1 className="m-0 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
          <Translate id="compare.vs" values={{ name: comparison.name }}>
            {"Zealot vs {name}"}
          </Translate>
        </h1>
        <p className="m-0 text-lg leading-relaxed text-[var(--zealot-text-muted)]">
          <Translate id={comparison.taglineId}>{comparison.tagline}</Translate>
        </p>
        <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
          <Translate
            id="compare.byline"
            values={{ date: compareCheckedDate, report: REPORT_URL }}
          >
            {"By the Zealot team · Checked {date} · "}
          </Translate>
          <a href={REPORT_URL} className="underline">
            <Translate id="compare.report">Report a mistake</Translate>
          </a>
        </p>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-2xl font-bold tracking-tight">
          <Translate id="compare.shortAnswer">The short answer</Translate>
        </h2>
        <p className="m-0 leading-relaxed">
          <Translate id={comparison.shortAnswerId}>{comparison.shortAnswer}</Translate>
        </p>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-0 text-2xl font-bold tracking-tight">
          <Translate id="compare.atGlance">At a glance</Translate>
        </h2>
        <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
          <Translate id="compare.advantage.legend">
            A highlighted cell marks the documented advantage for that fact. No highlight means the two are comparable.
          </Translate>
        </p>
        <div className="overflow-x-auto border border-[var(--zealot-border)]">
          <table className="m-0 w-full table border-collapse text-left [&_td]:border-0 [&_th]:border-0 [&_thead_tr]:border-b [&_thead_tr]:border-[var(--zealot-border)]">
            <thead className="bg-[var(--zealot-surface-subtle)]">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  <Translate id="compare.col.fact">Fact</Translate>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <Translate id="compare.col.zealot">Zealot CE</Translate>
                </th>
                <th className="px-4 py-3 font-semibold">
                  <Translate id="compare.col.other" values={{ name: comparison.name }}>
                    {"{name}"}
                  </Translate>
                </th>
              </tr>
            </thead>
            <tbody>
              {compareGroups.map((group) => (
                <Fragment key={group.key}>
                  <tr className="border-t border-[var(--zealot-border)] bg-[var(--zealot-surface-subtle)]">
                    <th colSpan={3} className="border-0 px-4 py-2 text-left text-xs font-bold uppercase tracking-wider text-[var(--zealot-text-muted)]">
                      <Translate id={group.labelId}>{group.label}</Translate>
                    </th>
                  </tr>
                  {group.dimensions.map((key) => {
                    const value = comparison.values[key];
                    const dimension = compareDimensions.find((item) => item.key === key);
                    if (!value || !dimension) return null;
                    const winner = compareWinners[comparison.slug]?.[key] ?? "tie";
                    return (
                      <tr key={key} className="border-t border-[var(--zealot-border)] align-top">
                        <th scope="row" className="border-0 px-4 py-3 text-left font-medium">
                          <Translate id={dimension.labelId}>{dimension.label}</Translate>
                        </th>
                        <ValueCell cell={value.zealot} winner={winner === "zealot"} />
                        <ValueCell cell={value.other} winner={winner === "other"} />
                      </tr>
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-0 text-2xl font-bold tracking-tight">
          <Translate id="compare.whichFits">Which one fits</Translate>
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-lg font-semibold">
              <Translate id="compare.chooseZealot">Choose Zealot CE if</Translate>
            </h3>
            <ul className="m-0 list-disc pl-5 leading-relaxed">
              {comparison.chooseZealot.map((cell, index) => (
                <li key={index}>
                  <Translate id={cell.textId}>{cell.text}</Translate>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-lg font-semibold">
              <Translate id={comparison.chooseOtherTitle?.id ?? "compare.chooseOther"} values={{ name: comparison.name }}>
                {comparison.chooseOtherTitle?.text ?? "Where {name} is better"}
              </Translate>
            </h3>
            <ul className="m-0 list-disc pl-5 leading-relaxed">
              {comparison.chooseOther.map((cell, index) => (
                <li key={index}>
                  <Translate id={cell.textId}>{cell.text}</Translate>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-2xl font-bold tracking-tight">
          <Translate id="compare.faq">Questions and answers</Translate>
        </h2>
        {comparison.faqs.map((faq) => (
          <div key={faq.questionId} className="flex flex-col gap-1">
            <h3 className="m-0 text-base font-semibold">
              <Translate id={faq.questionId}>{faq.question}</Translate>
            </h3>
            <p className="m-0 leading-relaxed text-[var(--zealot-text-muted)]">
              <Translate id={faq.answerId}>{faq.answer}</Translate>
            </p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="m-0 text-2xl font-bold tracking-tight">
          <Translate id="compare.sources">Sources</Translate>
        </h2>
        <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
          <Translate id="compare.sources.note">
            Sourced from official pages unless noted. Anything a competitor does not document is marked as not documented. Prices can change; verify on the official page.
          </Translate>
        </p>
        <ul className="m-0 list-disc pl-5 leading-relaxed text-sm">
          {comparison.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} rel="noreferrer noopener" target="_blank">
                {source.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <footer className="flex flex-wrap gap-4 text-sm">
        <Link to="/compare" className="text-[var(--ifm-color-primary)]">
          <Translate id="compare.all">All comparisons</Translate>
        </Link>
      </footer>
    </div>
  );
}
