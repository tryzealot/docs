// Guard for the Pro License expiry and downgrade guidance. Run after `pnpm build`.
// The guide must describe the real entitlement contract: canceled/paused lose
// entitlement on the next daily refresh or when the offline Lease expires,
// past_due keeps entitlement until the billing period end plus 14 days, data is
// retained through downgrade, and re-activation restores it. It must not claim
// a blanket 14-day grace period after subscription expiry.
import { existsSync, readFileSync } from "node:fs";
import { builtPage, readMain } from "./pricing-guards.mjs";

const blanketGrace = [
  {
    pattern: /14[- ]days?(?:\s+of)?\s+grace/i,
    message: "claims a blanket 14-day grace period after subscription expiry",
  },
  {
    pattern: /14\s*天[^。<]{0,8}宽限/,
    message: "claims a blanket 14-day grace period after subscription expiry",
  },
];

const guides = {
  en: {
    path: builtPage("en", [
      "docs",
      "next",
      "self-hosted",
      "configuration",
      "license",
    ]),
    markers: [
      "canceled",
      "paused",
      "next successful daily license refresh",
      "up to 24 hours",
      "current 14-day Lease snapshot expires",
      "past_due",
      "billing period end plus 14 days",
    ],
    patterns: [
      {
        pattern: /remain intact/i,
        message: "does not say data is retained after downgrade",
      },
      {
        pattern: /re-?activation restores/i,
        message: "does not say re-activation restores organization access",
      },
    ],
  },
  zh: {
    path: builtPage("zh", [
      "docs",
      "next",
      "self-hosted",
      "configuration",
      "license",
    ]),
    markers: [
      "canceled",
      "paused",
      "下一次成功的每日许可证刷新",
      "最多 24 小时",
      "当前 14 天租约快照到期",
      "past_due",
      "计费周期结束后再加 14 天",
    ],
    patterns: [
      {
        pattern: /数据都会保留/,
        message: "does not say data is retained after downgrade",
      },
      {
        pattern: /重新激活后.*恢复/,
        message: "does not say re-activation restores organization access",
      },
    ],
  },
};

const problems = [];

for (const [locale, config] of Object.entries(guides)) {
  if (!existsSync(config.path)) {
    problems.push(
      `${locale}: missing built Pro License guide (run \`pnpm build\`).`,
    );
    continue;
  }

  const main = readMain(readFileSync(config.path, "utf8"));
  for (const { pattern, message } of blanketGrace) {
    if (pattern.test(main)) {
      problems.push(`${locale}: Pro License guide ${message}.`);
    }
  }
  for (const marker of config.markers) {
    if (!main.includes(marker)) {
      problems.push(
        `${locale}: Pro License guide is missing expiry/downgrade copy "${marker}".`,
      );
    }
  }
  for (const { pattern, message } of config.patterns) {
    if (!pattern.test(main)) {
      problems.push(`${locale}: Pro License guide ${message}.`);
    }
  }
}

if (problems.length) {
  console.error("FAIL:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(
  "OK: built Pro License guides distinguish canceled/paused, past_due and offline Lease expiry.",
);
