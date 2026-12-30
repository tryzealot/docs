// Guard against a hardcoded Paddle price creeping back into the docs source.
//
// The pricing page reads the current price ID and amount from its environment's
// gateway pricing endpoint, because sandbox and production are separate Paddle
// accounts and a committed copy is stale in at least one of them. This check
// fails on a `pri_...` literal or a hardcoded price amount in the site source
// and in the UI string catalogues.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import {
  findRevokedTrialCopy,
  HOSTED_PRO_DEMO,
  missingDemoFaqFacts,
} from "./pricing-guards.mjs";

const SOURCE_DIR = join(process.cwd(), "src");
const I18N_DIR = join(process.cwd(), "i18n");
const FAQ_TRY_ID = "pricing.faq.try.a";
const SOURCE_FILE = /\.(tsx?|jsx?)$/;
const PRICE_ID = /\bpri_[a-z0-9]{10,}\b/i;
const PRICE_AMOUNT = /\$\s?\d|[¥€£]\s?\d/;
const DISCOUNT_CLAIM = /\b(?:Save|节省)\s*\d+\s?%/i;
const REQUIRED_ZH_HANS_PRICING_KEYS = [
  "pricing.hero.subtitle",
  "pricing.plan.pro.button",
  "pricing.plan.pro.availableAtLaunch",
  "pricing.faq.try.q",
  "pricing.faq.try.a",
];
const FORBIDDEN_PATTERNS = [
  { pattern: /\bcountry\s*:/, message: "uses the unsupported PricePreview country field" },
  { pattern: /getCountryCodeFromLocale/, message: "maps locale to country instead of letting Paddle detect it" },
  { pattern: /\bdata\.data\?\.error\b/, message: "reads a nonexistent error object from checkout.payment.failed" },
  { pattern: /as\s+"sandbox"\s*\|\s*"production"/, message: "casts PADDLE_ENV instead of validating it" },
  {
    pattern: /14[- ]days?(?:\s+of)?\s+grace/i,
    message: "claims a blanket 14-day grace after subscription expiry",
  },
  {
    pattern: /14\s*天[^。<]{0,8}宽限/,
    message: "claims a blanket 14-day grace after subscription expiry",
  },
];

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

// UI string catalogues only: the translated docs pages are full of shell
// snippets where `$1` is a positional argument, not a price.
const sourceFiles = walk(SOURCE_DIR, (name) => SOURCE_FILE.test(name));
const uiCatalogues = walk(I18N_DIR, (name) => name === "code.json");
const files = [...sourceFiles, ...uiCatalogues];

// The in-sale FAQ answer lives in the English source and in the localized
// catalogue. Both seams must keep pointing at the hosted demo.
function englishFaqTryAnswer() {
  const pattern =
    /id:\s*["']pricing\.faq\.try\.a["'][\s\S]{0,400}?message:\s*["']([^"']+)["']/;
  for (const file of sourceFiles) {
    const match = readFileSync(file, "utf8").match(pattern);
    if (match) return { file, message: match[1] };
  }
  return undefined;
}

const problems = [];
for (const file of files) {
  const source = readFileSync(file, "utf8");
  source.split("\n").forEach((line, index) => {
    const where = `${relative(process.cwd(), file)}:${index + 1}`;
    if (PRICE_ID.test(line)) {
      problems.push(`${where} hardcodes a Paddle price ID; read it from /pricing.`);
    }
    if (PRICE_AMOUNT.test(line)) {
      problems.push(`${where} hardcodes a price amount; read it from /pricing.`);
    }
    if (DISCOUNT_CLAIM.test(line)) {
      problems.push(`${where} hardcodes a discount number; derive it from /pricing.`);
    }
    if (
      /\d+\s?%/.test(line) &&
      /pricing|price|discount|percent|save|节省|折扣/i.test(line) &&
      !line.includes("{percent}")
    ) {
      problems.push(`${where} hardcodes a discount number; derive it from /pricing.`);
    }
    if (line.includes('.replace(/\\.00$/')) {
      problems.push(`${where} rewrites Paddle's formatted total; display it verbatim.`);
    }
    for (const { message } of findRevokedTrialCopy(line)) {
      problems.push(`${where} ${message}.`);
    }
    for (const { pattern, message } of FORBIDDEN_PATTERNS) {
      if (pattern.test(line)) problems.push(`${where} ${message}.`);
    }
  });
}

for (const catalogue of uiCatalogues) {
  const cataloguePath = relative(process.cwd(), catalogue);
  let messages;
  try {
    messages = JSON.parse(readFileSync(catalogue, "utf8"));
  } catch {
    problems.push(`${cataloguePath} is not valid JSON.`);
    continue;
  }
  const saveMessage = messages?.["pricing.plan.pro.save"]?.message;
  if (saveMessage === undefined) {
    problems.push(
      `${cataloguePath} is missing pricing.plan.pro.save.`,
    );
  } else if (!saveMessage.includes("{percent}")) {
    problems.push(
      `${cataloguePath} pricing.plan.pro.save is not parameterized with {percent}.`,
    );
  }
  const renewalMessage = messages?.["pricing.plan.pro.renewalNotice"]?.message;
  if (renewalMessage === undefined) {
    problems.push(
      `${cataloguePath} is missing pricing.plan.pro.renewalNotice.`,
    );
  } else if (!renewalMessage.includes("{price}")) {
    problems.push(
      `${cataloguePath} pricing.plan.pro.renewalNotice is not parameterized with {price}.`,
    );
  }
  if (cataloguePath.includes("zh-Hans")) {
    for (const key of REQUIRED_ZH_HANS_PRICING_KEYS) {
      const message = messages?.[key]?.message;
      if (typeof message !== "string" || !message.trim()) {
        problems.push(
          `${cataloguePath} is missing the Simplified Chinese ${key} message.`,
        );
      }
    }
    const tryAnswer = messages?.[FAQ_TRY_ID]?.message;
    if (typeof tryAnswer === "string") {
      if (!tryAnswer.includes(HOSTED_PRO_DEMO)) {
        problems.push(
          `${cataloguePath} ${FAQ_TRY_ID} must point to the hosted Pro demo.`,
        );
      }
      for (const { message } of missingDemoFaqFacts(tryAnswer, "zh")) {
        problems.push(`${cataloguePath} ${FAQ_TRY_ID} ${message}.`);
      }
    }
  }

  for (const [key, entry] of Object.entries(messages ?? {})) {
    const message =
      entry && typeof entry === "object" && "message" in entry
        ? entry.message
        : undefined;
    if (typeof message !== "string") continue;
    const pricingCopy =
      key.startsWith("pricing.") ||
      /save|discount|percent|节省|折扣/i.test(`${key} ${message}`);
    if (
      pricingCopy &&
      /\d+\s?%/.test(message) &&
      !message.includes("{percent}")
    ) {
      problems.push(
        `${cataloguePath} ${key} hardcodes a discount number.`,
      );
    }
  }
}

if (!uiCatalogues.length) {
  problems.push("no i18n/*/code.json catalogue found; the guard scanned nothing.");
}

const enFaq = englishFaqTryAnswer();
if (!enFaq) {
  problems.push(`src is missing the ${FAQ_TRY_ID} answer.`);
} else {
  if (!enFaq.message.includes(HOSTED_PRO_DEMO)) {
    problems.push(
      `${relative(process.cwd(), enFaq.file)} ${FAQ_TRY_ID} must point to the hosted Pro demo.`,
    );
  }
  for (const { message } of missingDemoFaqFacts(enFaq.message, "en")) {
    problems.push(
      `${relative(process.cwd(), enFaq.file)} ${FAQ_TRY_ID} ${message}.`,
    );
  }
}

if (problems.length) {
  console.error("FAIL:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `OK: no hardcoded Paddle price, revoked trial claim, or missing localization in ${files.length} source and catalogue files.`,
);
