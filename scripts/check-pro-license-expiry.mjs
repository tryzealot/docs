// Guard for the Pro License expiry and downgrade guide. Run after `pnpm build`.
// The guide must describe the real entitlement contract: canceled/paused lose
// entitlement on the next daily refresh or when the offline Lease expires,
// past_due keeps entitlement until the billing period end plus 14 days, and
// data is retained through downgrade. It must not claim a blanket 14-day grace
// period after subscription expiry.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const pages = {
  en: {
    path: join(
      process.cwd(),
      "build",
      "docs",
      "next",
      "self-hosted",
      "configuration",
      "license",
      "index.html",
    ),
    forbidden: [
      {
        pattern: /14[- ]day grace period/i,
        message: "claims a blanket 14-day grace period after subscription expiry",
      },
    ],
    markers: [
      "canceled",
      "paused",
      "next successful daily license refresh",
      "up to 24 hours",
      "current 14-day Lease snapshot expires",
      "past_due",
      "billing period end plus 14 days",
      "data remain intact",
      "without a migration",
    ],
  },
  zh: {
    path: join(
      process.cwd(),
      "build",
      "zh-Hans",
      "docs",
      "next",
      "self-hosted",
      "configuration",
      "license",
      "index.html",
    ),
    forbidden: [
      {
        pattern: /14\s*天宽限期/,
        message: "claims a blanket 14-day grace period after subscription expiry",
      },
    ],
    markers: [
      "canceled",
      "paused",
      "下一次成功的每日许可证刷新",
      "最多 24 小时",
      "当前 14 天租约快照到期",
      "past_due",
      "计费周期结束后再加 14 天",
      "数据都会保留",
      "无需迁移",
    ],
  },
};

const problems = [];
for (const [locale, config] of Object.entries(pages)) {
  if (!existsSync(config.path)) {
    problems.push(
      `${locale}: missing built Pro License guide (run \`pnpm build\`).`,
    );
    continue;
  }

  const html = readFileSync(config.path, "utf8");
  for (const { pattern, message } of config.forbidden) {
    if (pattern.test(html)) {
      problems.push(`${locale}: Pro License guide ${message}.`);
    }
  }
  for (const marker of config.markers) {
    if (!html.includes(marker)) {
      problems.push(
        `${locale}: Pro License guide is missing expiry/downgrade copy "${marker}".`,
      );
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
