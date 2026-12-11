// Guard against the production-only layout regression caused by wrapping
// Tailwind utilities in a CSS layer. Run after `pnpm build`.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "build", "assets", "css");
const file = readdirSync(dir).find((name) => /^styles\..*\.css$/.test(name));

if (!file) {
  console.error("No compiled CSS found. Run `pnpm build` first.");
  process.exit(1);
}

const css = readFileSync(join(dir, file), "utf8");
const problems = [];

if (css.includes("@layer utilities{")) {
  problems.push(
    "Tailwind utilities are wrapped in @layer utilities; responsive variants " +
      "are emitted outside it and lose to base !important utilities.",
  );
}
if (!css.includes(".md\\:grid-cols-2{")) {
  problems.push(".md:grid-cols-2 missing from the compiled CSS.");
}
if (!css.includes(".pointer-events-none{")) {
  problems.push(
    ".pointer-events-none was dropped by the CSS minifier (disabled buttons " +
      "would stay clickable).",
  );
}

if (problems.length) {
  console.error(`FAIL (${file}):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(`OK (${file}): responsive grid utilities and disabled-button CSS intact.`);
