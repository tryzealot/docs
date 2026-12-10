import raw from "./appinfo-benchmark.json";

export type BenchmarkRow = {
  id: string;
  format: string;
  size: string;
  rubyMs: number;
  nativeMs: number;
  allocationsBefore: number;
  allocationsAfter: number;
};

export type BenchmarkDataset = {
  generatedAt: string;
  ruby: string;
  iterations: { warmup: number; measured: number };
  rows: BenchmarkRow[];
};

/**
 * One machine, one point in time. Figures read this file instead of hardcoding
 * numbers in JSX, so the "tested on" line and the table can never disagree with
 * the chart. `scripts/check-figures.mjs` validates the shape at build time.
 */
export const benchmark = raw as BenchmarkDataset;

/** How many times faster the native extension is on one row. */
export function speedupOf(row: BenchmarkRow): number {
  return row.rubyMs / row.nativeMs;
}

/** `2026-12-01T02:41:00Z` -> `2026-12-01 02:41 UTC`, locale-independent. */
export function testedAt(iso: string): string {
  return `${iso.slice(0, 16).replace("T", " ")} UTC`;
}
