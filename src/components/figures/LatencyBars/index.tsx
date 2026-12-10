import { useEffect, useRef, type CSSProperties } from "react";
import Translate from "@docusaurus/Translate";
import {
  benchmark,
  speedupOf,
  type BenchmarkRow,
} from "@site/src/data/figures/appinfo-benchmark";

import styles from "./styles.module.css";

type Props = {
  rows?: readonly BenchmarkRow[];
};

/**
 * Paired bars, one pair per package: the pure-Ruby time fills the track and the
 * native time sits under it. Each row is scaled to its own Ruby time, so the
 * bars compare within a row, never across rows.
 *
 * The first paint is the finished picture: the markup carries the real widths,
 * so the figure still reads with no JavaScript and in a static export. Only
 * after mount does the component arm the bars at zero and let them grow when
 * the figure scrolls into view. Arming and the forced reflow happen in the same
 * task, so the browser never paints the "empty" state on a first load.
 */
export default function LatencyBars({ rows = benchmark.rows }: Props) {
  const figure = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = figure.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.setAttribute("data-phase", "armed");
    void el.offsetWidth;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            el.setAttribute("data-phase", "run");
            observer.disconnect();
          }
        }
      },
      { threshold: [0, 0.3, 0.6] },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.figure} ref={figure}>
      <div className={styles.legend} aria-hidden="true">
        <span>
          <i className={styles.dotA} />
          <Translate id="pro.benchmark.figure.legend.ruby">Pure Ruby</Translate>
        </span>
        <span>
          <i className={styles.dotB} />
          <Translate id="pro.benchmark.figure.legend.native">
            Native extension
          </Translate>
        </span>
      </div>

      <ol className={styles.rows}>
        {rows.map((row, index) => {
          const ratio = (row.nativeMs / row.rubyMs) * 100;

          return (
            <li className={styles.row} key={row.id}>
              <div className={styles.label}>
                <span className={styles.name}>{row.format}</span>
                <span className={styles.size}>{row.size}</span>
              </div>

              <div className={styles.track} aria-hidden="true">
                <span
                  className={styles.barA}
                  style={
                    {
                      "--v": "100%",
                      "--d": `${index * 70}ms`,
                    } as CSSProperties
                  }
                />
                <span
                  className={styles.barB}
                  style={
                    {
                      "--v": `${ratio}%`,
                      "--d": `${index * 70 + 90}ms`,
                    } as CSSProperties
                  }
                />
              </div>

              <div className={styles.value}>
                <span className={styles.speedup}>
                  {speedupOf(row).toFixed(1)}×
                </span>
                <span className={styles.ms}>
                  {row.rubyMs.toFixed(2)} → {row.nativeMs.toFixed(2)} ms
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      <p className={styles.note}>
        <Translate id="pro.benchmark.figure.note">
          Each row is scaled to its own pure-Ruby time, so the bars compare
          within a row. Shorter is better.
        </Translate>
      </p>
    </div>
  );
}
