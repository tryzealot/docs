// Guard the figure datasets and their UI strings.
//
// Figures read numbers from `src/data/figures/*.json` instead of hardcoding
// them in JSX, so a typo in a field name, a negative latency, a duplicated id
// or a missing Chinese string no longer shows up as a silently blank chart on
// the published site. This check runs on every deploy, next to the pricing
// guards.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const SRC_DIR = join(process.cwd(), "src");
const DATA_DIR = join(SRC_DIR, "data", "figures");
const CATALOGUE = join(process.cwd(), "i18n", "zh-Hans", "code.json");
const SOURCE_FILE = /\.(tsx?|jsx?)$/;
// Only the figures' own strings are audited here; other prefixes belong to
// features with their own guards.
const ID_PREFIX = "pro.benchmark.";

const problems = [];

function walk(dir, matches) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(path, matches));
    } else if (matches(entry.name)) {
      files.push(path);
    }
  }
  return files;
}

function isPositiveNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

// 1. Every dataset parses and has the shape the figures expect.
const datasets = readdirSync(DATA_DIR).filter((name) => name.endsWith(".json"));
if (!datasets.length) {
  problems.push(
    `${relative(process.cwd(), DATA_DIR)} holds no dataset; the guard scanned nothing.`,
  );
}

for (const name of datasets) {
  const path = join(DATA_DIR, name);
  const where = relative(process.cwd(), path);
  let data;

  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    problems.push(`${where} is not valid JSON: ${error.message}`);
    continue;
  }

  const generatedAt = Date.parse(data.generatedAt);
  if (Number.isNaN(generatedAt)) {
    problems.push(
      `${where} has no parseable generatedAt; the page prints it verbatim.`,
    );
  } else if (generatedAt > Date.now()) {
    problems.push(`${where} is dated in the future (${data.generatedAt}).`);
  }

  if (!Array.isArray(data.rows) || !data.rows.length) {
    problems.push(`${where} has no rows.`);
    continue;
  }

  const seen = new Set();
  data.rows.forEach((row, index) => {
    const at = `${where} rows[${index}]`;

    for (const key of ["id", "format", "size"]) {
      if (typeof row[key] !== "string" || !row[key].trim()) {
        problems.push(`${at} has no ${key}.`);
      }
    }
    if (typeof row.id === "string") {
      if (seen.has(row.id)) problems.push(`${at} reuses the id "${row.id}".`);
      seen.add(row.id);
    }
    for (const key of [
      "rubyMs",
      "nativeMs",
      "allocationsBefore",
      "allocationsAfter",
    ]) {
      if (!isPositiveNumber(row[key]))
        problems.push(`${at}.${key} must be a positive number.`);
    }
    if (
      isPositiveNumber(row.rubyMs) &&
      isPositiveNumber(row.nativeMs) &&
      row.nativeMs >= row.rubyMs
    ) {
      problems.push(
        `${at} is not faster: nativeMs (${row.nativeMs}) >= rubyMs (${row.rubyMs}).`,
      );
    }
  });
}

// 2. Every figure string in the source is translated, and no translation is
//    left behind after a string is removed.
const usedIds = new Set();
for (const file of walk(SRC_DIR, (name) => SOURCE_FILE.test(name))) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/\bid:\s*"([^"]+)"/g))
    usedIds.add(match[1]);
  for (const match of source.matchAll(/\bid="([^"]+)"/g)) usedIds.add(match[1]);
}

const catalogue = JSON.parse(readFileSync(CATALOGUE, "utf8"));
const translatedIds = Object.keys(catalogue).filter((id) =>
  id.startsWith(ID_PREFIX),
);

for (const id of usedIds) {
  if (id.startsWith(ID_PREFIX) && !catalogue[id]) {
    problems.push(`i18n/zh-Hans/code.json is missing "${id}".`);
  }
}
for (const id of translatedIds) {
  if (!usedIds.has(id)) {
    problems.push(
      `i18n/zh-Hans/code.json still translates "${id}", which no source uses.`,
    );
  }
}

if (problems.length) {
  console.error("FAIL:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `OK: ${datasets.length} figure dataset(s) valid, ${translatedIds.length} "${ID_PREFIX}*" strings translated.`,
);
