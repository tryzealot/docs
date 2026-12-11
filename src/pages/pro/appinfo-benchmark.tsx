import type { ReactNode } from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";

import LatencyBars from "@site/src/components/figures/LatencyBars";
import { benchmark, testedAt } from "@site/src/data/figures/appinfo-benchmark";

const { rows } = benchmark;

export default function AppinfoBenchmarkPage(): ReactNode {
  return (
    <Layout
      title={translate({
        id: "pro.benchmark.seo.title",
        message: "Package parsing benchmark | Zealot Pro",
      })}
      description={translate({
        id: "pro.benchmark.seo.description",
        message:
          "Ruby 4.0 benchmark data comparing pure Ruby app_info with the Ruby Native Extension.",
      })}
    >
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-12 px-4 py-12 sm:px-6 lg:py-16">
        <header className="flex flex-col gap-4">
          <h1 className="m-0 text-4xl sm:text-5xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.benchmark.title">
              Package parsing benchmark
            </Translate>
          </h1>
          <p className="m-0 w-full text-lg leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="pro.benchmark.intro">
              Pure Ruby vs Ruby Native Extension on Ruby 4.0.10. Same Ruby API,
              same fixtures, measured side by side.
            </Translate>
          </p>
          <p className="m-0 w-full text-base leading-relaxed text-[var(--ifm-font-color-base)]">
            <Translate id="pro.benchmark.headline">
              On this machine a 4 MB Android APK went from about 1.6 seconds to
              about 10 milliseconds. Object allocations fell from millions to
              dozens.
            </Translate>
          </p>
        </header>

        <section className="flex flex-col gap-4">
          <div className="border border-[var(--zealot-border)] p-4 sm:p-6">
            <LatencyBars rows={rows} />
          </div>

          <div className="overflow-x-auto border border-[var(--zealot-border)]">
            <table className="m-0 w-full table border-collapse text-left text-sm [&_td]:border-0 [&_th]:border-0 [&_thead_tr]:border-t-0 [&_thead_tr]:border-b [&_thead_tr]:border-[var(--zealot-border)]">
              <thead className="bg-[var(--zealot-surface-subtle)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">
                    <Translate id="pro.benchmark.table.package">
                      Package
                    </Translate>
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    <Translate id="pro.benchmark.table.ruby">
                      Pure Ruby ms
                    </Translate>
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    <Translate id="pro.benchmark.table.native">
                      Native extension ms
                    </Translate>
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    <Translate id="pro.benchmark.table.speedup">
                      Speedup
                    </Translate>
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    <Translate id="pro.benchmark.table.allocations">
                      Object allocations
                    </Translate>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-[var(--zealot-border)]"
                  >
                    <td className="px-4 py-3">
                      {row.format} · {row.size}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.rubyMs.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {row.nativeMs.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {(row.rubyMs / row.nativeMs).toFixed(1)}×
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.allocationsBefore.toLocaleString("en-US")} →{" "}
                      {row.allocationsAfter}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
            <Translate id="pro.benchmark.table.note">
              Latency is the median per package. Object allocations are per
              parse call, before and after.
            </Translate>
          </p>
        </section>

        <section className="flex flex-col gap-2 border-t border-[var(--zealot-border)] pt-8">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.benchmark.method.title">
              How the numbers were measured
            </Translate>
          </h2>
          <p className="m-0 text-base leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="pro.benchmark.method.body">
              A Ruby 4.0.10 snapshot with 5 warmup and 30 measured iterations
              per fixture. The Ruby Native Extension keeps the same Ruby API as
              the pure-Ruby gem, so no application changes are needed. The
              native extension was up to 154.6× and 26.3× on average across all
              12 fixtures.
            </Translate>
          </p>
        </section>

        <section className="flex flex-col gap-2 border-t border-[var(--zealot-border)] pt-8">
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[var(--ifm-font-color-base)]">
            <Translate id="pro.benchmark.caveat.title">
              Read these numbers carefully
            </Translate>
          </h2>
          <p className="m-0 text-base leading-relaxed text-[var(--zealot-text-muted)]">
            <Translate id="pro.benchmark.caveat.body">
              This is one machine and one point in time, not a guarantee. Peak
              memory is a process-level high-water mark and is not uniformly
              lower; large synthetic Android bundles used more peak memory with
              the native extension. Gains also vary by format, as the macOS ZIP
              row shows.
            </Translate>
          </p>
        </section>

        <footer className="flex flex-col gap-3 border-t border-[var(--zealot-border)] pt-8">
          <p className="m-0 text-sm text-[var(--zealot-text-muted)]">
            <Translate
              id="pro.benchmark.tested"
              values={{ date: testedAt(benchmark.generatedAt) }}
            >
              {"Tested on {date}."}
            </Translate>
          </p>
          <Link
            to="/pro"
            className="text-sm font-medium text-[var(--ifm-color-primary)] no-underline hover:underline"
          >
            <Translate id="pro.benchmark.back">Back to Zealot Pro</Translate>
          </Link>
        </footer>
      </main>
    </Layout>
  );
}
