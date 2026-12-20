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
