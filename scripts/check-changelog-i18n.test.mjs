import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { checkChangelogI18n } from "./check-changelog-i18n.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");

const LOCALE_DIRS = {
  en: "changelog",
  "zh-Hans": join("i18n", "zh-Hans", "docusaurus-plugin-content-blog-changelog"),
  ja: join("i18n", "ja", "docusaurus-plugin-content-blog-changelog"),
};

function createFixture(filesByLocale) {
  const root = mkdtempSync(join(tmpdir(), "changelog-i18n-test-"));
  for (const [locale, relDir] of Object.entries(LOCALE_DIRS)) {
    const dir = join(root, relDir);
    mkdirSync(dir, { recursive: true });
    const entries = filesByLocale[locale] ?? {};
    for (const [filename, content] of Object.entries(entries)) {
      writeFileSync(join(dir, filename), content, "utf8");
    }
  }
  return root;
}

function validEntry(slug = "/7.0.0", date = "2026-12-26") {
  return [
    "---",
    `slug: ${slug}`,
    'title: "7.0.0"',
    ...(date ? [`date: ${date}`] : []),
    "---",
    "",
    "### Added",
    "",
    "- Initial release.",
    "",
  ].join("\n");
}

test("passes when all three locales have matching entries, slugs, and valid dates", (t) => {
  const root = createFixture({
    en: { "2026-12-26-7.0.0.md": validEntry() },
    "zh-Hans": {
      "2026-12-26-7.0.0.md": validEntry(),
      "options.json": '{"blogTitle":"更新日志"}',
    },
    ja: {
      "2026-12-26-7.0.0.md": validEntry(),
      "options.json": '{"blogTitle":"変更履歴"}',
    },
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = checkChangelogI18n(root);
  assert.equal(result.problems.length, 0);
  assert.equal(result.checkedCount, 1);
});

test("fails when a release file is missing in one locale", (t) => {
  const root = createFixture({
    en: { "2026-12-26-7.0.0.md": validEntry() },
    "zh-Hans": { "2026-12-26-7.0.0.md": validEntry() },
    ja: {},
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = checkChangelogI18n(root);
  assert.ok(result.problems.length > 0);
  assert.match(result.problems.join("\n"), /ja.*2026-12-26-7\.0\.0\.md/);
});

test("fails when slug frontmatter mismatches across locales", (t) => {
  const root = createFixture({
    en: { "2026-12-26-7.0.0.md": validEntry("/7.0.0") },
    "zh-Hans": { "2026-12-26-7.0.0.md": validEntry("/7.0.0") },
    ja: { "2026-12-26-7.0.0.md": validEntry("/v7.0.0") },
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = checkChangelogI18n(root);
  assert.ok(result.problems.length > 0);
  assert.match(result.problems.join("\n"), /slug/i);
});

test("fails when release date is missing or invalid", (t) => {
  const root = createFixture({
    en: { "7.0.0.md": validEntry("/7.0.0", null) },
    "zh-Hans": { "7.0.0.md": validEntry("/7.0.0", "2026-02-30") },
    ja: { "7.0.0.md": validEntry("/7.0.0", null) },
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = checkChangelogI18n(root);
  assert.ok(result.problems.length >= 3);
  assert.match(result.problems.join("\n"), /date/i);
});

test("passes when date is omitted from frontmatter but valid YYYY-MM-DD- filename prefix exists", (t) => {
  const root = createFixture({
    en: { "2026-12-26-7.0.0.md": validEntry("/7.0.0", null) },
    "zh-Hans": { "2026-12-26-7.0.0.md": validEntry("/7.0.0", null) },
    ja: { "2026-12-26-7.0.0.md": validEntry("/7.0.0", null) },
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = checkChangelogI18n(root);
  assert.equal(result.problems.length, 0);
});

test("fails when an Unreleased entry is present", (t) => {
  const unreleasedBody = [
    "---",
    "slug: /7.0.0",
    'title: "7.0.0"',
    "date: 2026-12-26",
    "---",
    "",
    "## Unreleased",
    "",
    "- WIP item.",
    "",
  ].join("\n");

  const root = createFixture({
    en: { "2026-12-26-7.0.0.md": unreleasedBody },
    "zh-Hans": { "2026-12-26-7.0.0.md": validEntry() },
    ja: { "2026-12-26-7.0.0.md": validEntry() },
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = checkChangelogI18n(root);
  assert.ok(result.problems.length > 0);
  assert.match(result.problems.join("\n"), /unreleased/i);
});

test("CLI exits 0 on current repo and exits non-zero on invalid fixture", (t) => {
  const scriptPath = join(HERE, "check-changelog-i18n.mjs");

  const okRun = spawnSync(process.execPath, [scriptPath], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  assert.equal(okRun.status, 0, okRun.stderr);
  assert.match(okRun.stdout, /OK:/);

  const badRoot = createFixture({
    en: { "2026-12-26-7.0.0.md": validEntry() },
    "zh-Hans": {},
    ja: {},
  });
  t.after(() => rmSync(badRoot, { recursive: true, force: true }));

  const failRun = spawnSync(process.execPath, [scriptPath], {
    cwd: badRoot,
    encoding: "utf8",
  });
  assert.notEqual(failRun.status, 0);
  assert.match(failRun.stderr, /FAIL:/);
});
