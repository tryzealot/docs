// Guard for the Enterprise section and the Inquiry form. Run after `pnpm build`.
// The CTA must lead to the in-site /contact form, never to a mailto link, and
// the built form must expose the three contact fields and the Turnstile widget.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const pages = {
  en: {
    pricing: join(process.cwd(), "build", "pricing", "index.html"),
    contact: join(process.cwd(), "build", "contact", "index.html"),
    custom: "custom development",
    compare: "Compare Plans",
  },
  zh: {
    pricing: join(process.cwd(), "build", "zh-Hans", "pricing", "index.html"),
    contact: join(process.cwd(), "build", "zh-Hans", "contact", "index.html"),
    custom: "定制化开发",
    compare: "方案对比",
  },
};

const problems = [];
for (const [locale, config] of Object.entries(pages)) {
  let html;
  try {
    html = readFileSync(config.pricing, "utf8");
  } catch {
    problems.push(`${locale}: missing built pricing page (run \`pnpm build\`).`);
    continue;
  }

  const marker = html.indexOf('id="enterprise"');
  if (marker < 0) {
    problems.push(`${locale}: Enterprise section is missing from /pricing.`);
    continue;
  }
  const compareIndex = html.indexOf(config.compare);
  if (compareIndex >= 0 && compareIndex < marker) {
    problems.push(`${locale}: Enterprise section must stay before Compare Plans.`);
  }
  const section = html.slice(marker, marker + 3000);
  if (!section.toLowerCase().includes(config.custom.toLowerCase())) {
    problems.push(`${locale}: Enterprise section does not mention custom development.`);
  }
  if (section.includes("mailto:zealot@ews.im")) {
    problems.push(`${locale}: Enterprise CTA still opens a mail client.`);
  }
  const ctaHref = section.match(/href="(\/[^"]*contact)"/);
  if (!ctaHref) {
    problems.push(`${locale}: Enterprise CTA must link to the /contact form.`);
  }

  let contactHtml;
  try {
    contactHtml = readFileSync(config.contact, "utf8");
  } catch {
    problems.push(`${locale}: missing built /contact page (run \`pnpm build\`).`);
    continue;
  }
  for (const field of ["name", "email", "content"]) {
    if (!contactHtml.includes(`name="${field}"`)) {
      problems.push(`${locale}: /contact form is missing the ${field} field.`);
    }
  }
  if (!contactHtml.includes("inquiry-turnstile")) {
    problems.push(`${locale}: /contact form is missing the Turnstile widget.`);
  }
  const siteKey = contactHtml.match(/data-sitekey="([^"]*)"/);
  if (!siteKey || !siteKey[1].trim()) {
    problems.push(
      `${locale}: /contact has no Turnstile site key (set TURNSTILE_SITE_KEY at build time).`,
    );
  }
  if (!contactHtml.includes("challenges.cloudflare.com/turnstile/v0/api.js")) {
    problems.push(`${locale}: /contact page is missing the Turnstile script.`);
  }
}

if (problems.length) {
  console.error("FAIL:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("OK: Enterprise CTA leads to a localized, Turnstile-protected Inquiry form.");
