// Rules shared by the source/i18n scan and the post-build page guards.
import { join } from "node:path";

export const HOSTED_PRO_DEMO = "https://tryzealot.ews.im";
export const HOSTED_PRO_DEMO_HREF = `href="${HOSTED_PRO_DEMO}"`;

const LOCALE_DIRS = { en: "", zh: "zh-Hans" };

/** Path of a built page for one of the site's locales. */
export function builtPage(locale, segments) {
  const prefix = LOCALE_DIRS[locale] ? [LOCALE_DIRS[locale]] : [];
  return join(process.cwd(), "build", ...prefix, ...segments, "index.html");
}

/** The decoded main content of a built page, where reader-facing copy lives. */
export function readMain(html) {
  return (
    html.replaceAll("&amp;", "&").match(/<main[\s\S]*?<\/main>/)?.[0] ?? ""
  );
}

/**
 * The hosted demo FAQ must state both facts: the demo runs Pro, and its data
 * is reset daily. Kept as one rule so the two locales cannot drift apart.
 */
export const DEMO_FAQ_FACTS = {
  en: [
    { pattern: /\bruns?\s+Pro\b|\brunning\s+Pro\b|\bPro features\b/i, message: "must say the demo runs Pro" },
    { pattern: /\breset\s+(?:every\s+day|daily)\b|\bdata is reset\b/i, message: "must say demo data is reset daily" },
  ],
  zh: [
    { pattern: /运行的就是|运行\s*Pro|Pro\s*功能|专业版功能/, message: "必须说明演示站运行专业版" },
    { pattern: /数据每天清零|每天清零|每日重置/, message: "必须说明演示数据每天清零" },
  ],
};

/** Demo FAQ facts missing from a locale's answer. */
export function missingDemoFaqFacts(answer, locale) {
  return (DEMO_FAQ_FACTS[locale] ?? []).filter(
    ({ pattern }) => !pattern.test(answer),
  );
}

export const REVOKED_TRIAL_COPY = [
  {
    pattern: /\btrials?\b/i,
    message: "advertises the revoked self-hosted Pro trial",
  },
  {
    pattern: /\bfree\s+for\s+14\s+days?\b/i,
    message: "advertises the revoked 14-day Pro trial",
  },
  {
    pattern: /免费试用|开放试用|试用版|14\s*天[^。<\n]{0,12}试用/,
    message: "advertises the revoked self-hosted Pro trial",
  },
];

/** All revoked trial rules that match the supplied text. */
export function findRevokedTrialCopy(text) {
  return REVOKED_TRIAL_COPY.filter(({ pattern }) => pattern.test(text));
}
