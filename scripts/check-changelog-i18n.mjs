// Guard multi-locale changelog parity across en, zh-Hans, and ja.
//
// Every published release entry must exist in all three locales with matching
// `slug` frontmatter, a valid release date (in frontmatter `date` or a
// `YYYY-MM-DD-` filename prefix), and no `Unreleased` entries.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const LOCALES = ["en", "zh-Hans", "ja"];

const LOCALE_DIRS = {
  en: ["changelog"],
  "zh-Hans": ["i18n", "zh-Hans", "docusaurus-plugin-content-blog-changelog"],
  ja: ["i18n", "ja", "docusaurus-plugin-content-blog-changelog"],
};

const RELEASE_FILE = /\.mdx?$/i;
const FILENAME_DATE_PREFIX = /^(\d{4}-\d{2}-\d{2})-/;
const UNRELEASED_HEADING =
  /^#{1,6}\s+(?:\[?\s*unreleased\s*\]?|未发布|未リリース)(?:\s|$)/im;

function unquote(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return { hasFrontmatter: false, frontmatter: {}, body: content };
  }

  const frontmatter = {};
  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const sep = line.indexOf(":");
    if (sep <= 0) continue;
    const key = line.slice(0, sep).trim();
    const value = unquote(line.slice(sep + 1));
    frontmatter[key] = value;
  }

  return {
    hasFrontmatter: true,
    frontmatter,
    body: content.slice(match[0].length),
  };
}

function isValidCalendarDate(raw) {
  const datePartMatch = String(raw).trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/);
  if (!datePartMatch) return false;

  const year = Number(datePartMatch[1]);
  const month = Number(datePartMatch[2]);
  const day = Number(datePartMatch[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function validateReleaseDate(filename, frontmatter) {
  if (frontmatter.date !== undefined && frontmatter.date !== "") {
    if (!isValidCalendarDate(frontmatter.date)) {
      return `has invalid frontmatter date "${frontmatter.date}"`;
    }
    return null;
  }

  const prefixMatch = filename.match(FILENAME_DATE_PREFIX);
  if (!prefixMatch) {
    return "is missing a release date (add `date: YYYY-MM-DD` frontmatter or a `YYYY-MM-DD-` filename prefix)";
  }
  if (!isValidCalendarDate(prefixMatch[1])) {
    return `has invalid filename date prefix "${prefixMatch[1]}"`;
  }
  return null;
}

function findUnreleasedReason(filename, frontmatter, body) {
  if (/\bunreleased\b/i.test(filename)) {
    return "filename references Unreleased";
  }
  if (
    /\bunreleased\b/i.test(frontmatter.slug ?? "") ||
    /\bunreleased\b/i.test(frontmatter.title ?? "") ||
    frontmatter.unreleased === "true"
  ) {
    return "frontmatter marks an Unreleased entry";
  }
  if (UNRELEASED_HEADING.test(body)) {
    return "body contains an Unreleased section heading";
  }
  return null;
}

export function checkChangelogI18n(rootDir = process.cwd()) {
  const problems = [];
  const filesByLocale = new Map();
  const allFiles = new Set();

  for (const locale of LOCALES) {
    const dir = join(rootDir, ...LOCALE_DIRS[locale]);
    if (!existsSync(dir)) {
      problems.push(
        `${locale}: missing changelog directory (${relative(rootDir, dir) || "."}).`,
      );
      filesByLocale.set(locale, new Set());
      continue;
    }

    const entries = readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && RELEASE_FILE.test(entry.name))
      .map((entry) => entry.name)
      .sort();

    filesByLocale.set(locale, new Set(entries));
    for (const file of entries) allFiles.add(file);
  }

  if (allFiles.size === 0) {
    problems.push("No changelog release entries found; the guard scanned nothing.");
    return { problems, checkedCount: 0 };
  }

  for (const filename of [...allFiles].sort()) {
    const slugs = new Map();

    for (const locale of LOCALES) {
      const localeFiles = filesByLocale.get(locale);
      if (!localeFiles.has(filename)) {
        problems.push(
          `${locale}: missing release entry "${filename}" in ${LOCALE_DIRS[locale].join("/")}.`,
        );
        continue;
      }

      const filePath = join(rootDir, ...LOCALE_DIRS[locale], filename);
      const where = relative(rootDir, filePath);
      const content = readFileSync(filePath, "utf8");
      const { hasFrontmatter, frontmatter, body } = parseFrontmatter(content);

      if (!hasFrontmatter) {
        problems.push(`${where} is missing YAML frontmatter.`);
        continue;
      }

      const slug = frontmatter.slug ?? "";
      if (!slug) {
        problems.push(`${where} is missing a \`slug\` frontmatter field.`);
      } else {
        slugs.set(locale, slug);
      }

      const dateProblem = validateReleaseDate(filename, frontmatter);
      if (dateProblem) {
        problems.push(`${where} ${dateProblem}.`);
      }

      const unreleasedReason = findUnreleasedReason(filename, frontmatter, body);
      if (unreleasedReason) {
        problems.push(`${where} ${unreleasedReason}; Unreleased entries are not allowed.`);
      }
    }

    const baselineSlug = slugs.get("en") ?? slugs.values().next().value;
    if (baselineSlug) {
      for (const [locale, slug] of slugs.entries()) {
        if (slug !== baselineSlug) {
          problems.push(
            `${filename}: ${locale} slug "${slug}" does not match expected "${baselineSlug}".`,
          );
        }
      }
    }
  }

  return { problems, checkedCount: allFiles.size };
}

function main() {
  const { problems, checkedCount } = checkChangelogI18n(process.cwd());
  if (problems.length) {
    console.error("FAIL:");
    for (const problem of problems) {
      console.error(`  - ${problem}`);
    }
    process.exit(1);
  }
  console.log(
    `OK: ${checkedCount} changelog release(s) verified across ${LOCALES.join(", ")}.`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
