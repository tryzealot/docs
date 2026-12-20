// Guard for the localized upgrade landing page. Run after `pnpm build`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const pages = {
  en: {
    path: join(process.cwd(), "build", "pro", "index.html"),
    pricing: "/pricing",
    cta: "See pricing",
    headline: "Every team gets its own workspace.",
    hero: "single implicit Default organization",
    version: "Pro runs on Zealot 7.0 and later.",
    contrastTitle: "The same instance, a different shape",
    contrast:
      "isolated organization with its own apps, channels, roles and members",
    scope: "Scoped roles keep every workspace separate.",
    performanceTitle: "Faster parsing, lighter footprint",
    performance: "AppInfo parsing engine",
    maxSpeedup: "up to 154.6× faster",
    avgSpeedup: "26.3× faster on average",
    allocReduction: "98.2% on average",
    resources: "use far less memory",
    futureTitle: "More benefits on the way",
    future: "More benefits are on the way at no extra cost.",
    stay: "Stay on Community Edition if any of these apply",
    continuity: "Your applications, releases and data stay where they are.",
    activation: "License configuration guide",
    compare: "Compare Plans",
  },
  zh: {
    path: join(process.cwd(), "build", "zh-Hans", "pro", "index.html"),
    pricing: "/zh-Hans/pricing",
    cta: "查看价格",
    headline: "每个团队都有自己的空间",
    hero: "社区版都在同一个组织里",
    version: "专业版运行于 Zealot 7.0 及更新版本。",
    contrastTitle: "同一个实例，不同的组织方式",
    contrast: "应用、通道、角色和成员互不混用",
    scope: "角色权限限定在各自的工作空间内",
    performanceTitle: "解析更快，占用更低",
    performance: "全新构造的应用解析引擎 AppInfo",
    maxSpeedup: "最高提升 154.6 倍",
    avgSpeedup: "平均 26.3 倍",
    allocReduction: "平均减少 98.2%",
    resources: "内存占用和对象分配也明显下降",
    futureTitle: "更多权益正在准备中",
    future: "未来还有更多免费的权益在准备中",
    stay: "以下情况留在社区版就好",
    continuity: "你的应用、发布版本和数据不会移动。",
    activation: "许可证配置指南",
    compare: "方案对比",
  },
};

// The page prints the test date from the dataset, so the guard reads it from
// the same file instead of pinning a copy that drifts.
const benchmarkData = JSON.parse(
  readFileSync(
    join(process.cwd(), "src", "data", "figures", "appinfo-benchmark.json"),
    "utf8",
  ),
);
const testedAt = `${benchmarkData.generatedAt.slice(0, 16).replace("T", " ")} UTC`;

const benchmarks = {
  en: {
    path: join(
      process.cwd(),
      "build",
      "pro",
      "appinfo-benchmark",
      "index.html",
    ),
    markers: [
      "Package parsing benchmark",
      "Pure Ruby vs Ruby Native Extension",
      "about 1.6 seconds to about 10 milliseconds",
      "Object allocations",
      "up to 154.6× and 26.3× on average across all 12 fixtures",
      "Ruby 4.0.10",
      "5 warmup and 30 measured iterations",
      "not uniformly lower",
      `Tested on ${testedAt}`,
    ],
  },
  zh: {
    path: join(
      process.cwd(),
      "build",
      "zh-Hans",
      "pro",
      "appinfo-benchmark",
      "index.html",
    ),
    markers: [
      "安装包解析基准",
      "纯 Ruby 与 Ruby 原生扩展",
      "约 1.6 秒降到约 10 毫秒",
      "对象分配",
      "12 个样本中最高 154.6 倍、平均 26.3 倍",
      "Ruby 4.0.10",
      "5 次预热、30 次测量",
      "并非总是更低",
      `测试时间 ${testedAt}`,
    ],
  },
};

const pricingPages = {
  en: {
    path: join(process.cwd(), "build", "pricing", "index.html"),
    href: 'href="/pro"',
    entry: "More Pro features in active development",
    engine: "with the AppInfo engine",
    legacy: "package analysis (Linux)",
    version: "Pro runs on Zealot 7.0 and later.",
    prelaunch: [
      "Coming soon",
      "Available at launch",
      "Zealot Pro is coming soon",
    ],
    demo: "https://tryzealot.ews.im",
    purchaseButton: 'id="paddle-buy-btn"',
  },
  zh: {
    path: join(process.cwd(), "build", "zh-Hans", "pricing", "index.html"),
    href: 'href="/zh-Hans/pro"',
    entry: "更多专业版功能正在开发中",
    engine: "AppInfo 引擎让安装包解析",
    legacy: "解析（Linux）",
    version: "专业版运行于 Zealot 7.0 及更新版本。",
    prelaunch: [
      "即将开售",
      "开售后可购买",
      "Zealot 专业版即将上线",
    ],
    demo: "https://tryzealot.ews.im",
    purchaseButton: 'id="paddle-buy-btn"',
  },
};

const revokedTrialCopy = [
  { pattern: /\btrial\b/i, label: "trial wording" },
  { pattern: /\bfree\s+for\s+14\s+days?\b/i, label: "14-day free offer" },
  {
    pattern: /免费试用|开放试用|14\s*天[^<。]{0,12}试用/,
    label: "revoked trial wording",
  },
];

const campaign = [
  "utm_source=zealot-ce",
  "utm_medium=in-app",
  "utm_campaign=pro-upsell",
];

const problems = [];
for (const [locale, config] of Object.entries(pages)) {
  if (!existsSync(config.path)) {
    problems.push(`${locale}: missing built /pro page (run \`pnpm build\`).`);
    continue;
  }

  const html = readFileSync(config.path, "utf8");
  const decoded = html.replaceAll("&amp;", "&");
  const main = decoded.match(/<main[\s\S]*?<\/main>/)?.[0] ?? "";
  const pricingHrefs = main.match(/href="[^"]*pricing(?:\?[^"]*)?"/g) ?? [];
  if (pricingHrefs.length < 2) {
    problems.push(
      `${locale}: /pro must repeat the campaign CTA in hero and footer.`,
    );
  }
  for (const href of pricingHrefs) {
    for (const parameter of campaign) {
      if (!href.includes(parameter)) {
        problems.push(
          `${locale}: a /pro pricing link is missing ${parameter}.`,
        );
      }
    }
  }
  if (!pricingHrefs.some((href) => href.includes("#comparison"))) {
    problems.push(
      `${locale}: /pro "Compare Community and Pro" must jump to the comparison table.`,
    );
  }
  if (main.includes("takes a few minutes") || main.includes("几分钟就能读完")) {
    problems.push(`${locale}: /pro claims an unverified setup effort.`);
  }
  if (main.includes("Linux")) {
    problems.push(`${locale}: /pro should not mention Linux.`);
  }
  if (!html.includes(config.cta)) {
    problems.push(`${locale}: /pro pricing CTA is not localized.`);
  }
  for (const key of [
    "headline",
    "hero",
    "version",
    "contrastTitle",
    "contrast",
    "scope",
    "performanceTitle",
    "performance",
    "maxSpeedup",
    "avgSpeedup",
    "allocReduction",
    "resources",
    "futureTitle",
    "future",
    "stay",
    "continuity",
    "activation",
  ]) {
    if (!html.includes(config[key])) {
      problems.push(
        `${locale}: /pro is missing ${key} copy ("${config[key]}").`,
      );
    }
  }
  if (html.includes(config.compare) || html.includes("<table")) {
    problems.push(`${locale}: /pro duplicates the plan comparison table.`);
  }
}

for (const [locale, config] of Object.entries(benchmarks)) {
  if (!existsSync(config.path)) {
    problems.push(`${locale}: missing built /pro/appinfo-benchmark page.`);
    continue;
  }
  const html = readFileSync(config.path, "utf8");
  for (const marker of config.markers) {
    if (!html.includes(marker)) {
      problems.push(`${locale}: benchmark page is missing "${marker}".`);
    }
  }
  if (!html.includes("<table")) {
    problems.push(`${locale}: benchmark page has no comparison table.`);
  }
  if (html.includes("github.com/tryzealot/appinfo-rs")) {
    problems.push(`${locale}: benchmark page links to a private repository.`);
  }
}

for (const [locale, config] of Object.entries(pricingPages)) {
  if (!existsSync(config.path)) {
    problems.push(`${locale}: missing built /pricing page.`);
    continue;
  }
  const html = readFileSync(config.path, "utf8");
  const decoded = html.replaceAll("&amp;", "&");
  const main = decoded.match(/<main[\s\S]*?<\/main>/)?.[0] ?? "";
  if (!main) {
    problems.push(`${locale}: /pricing is missing its main content.`);
  }
  if (!html.includes('id="comparison"')) {
    problems.push(
      `${locale}: /pricing comparison table is missing the "comparison" anchor.`,
    );
  }
  if (!html.includes(config.href)) {
    problems.push(`${locale}: /pricing has no entry point to /pro.`);
  }
  if (!html.includes(config.entry)) {
    problems.push(`${locale}: /pricing Pro entry point is not localized.`);
  }
  if (!html.includes(config.engine)) {
    problems.push(
      `${locale}: /pricing still describes the old package parser.`,
    );
  }
  if (html.includes(config.legacy)) {
    problems.push(
      `${locale}: /pricing still scopes package analysis to Linux.`,
    );
  }
  if (!html.includes(config.version)) {
    problems.push(
      `${locale}: /pricing does not state which Zealot version has Pro.`,
    );
  }
  // The static build has no gateway to ask, so it must render the fail-safe
  // prelaunch state. If this ever flips, a visitor without JavaScript sees an
  // on-sale claim for a store that may not be open yet.
  for (const marker of config.prelaunch) {
    if (!html.includes(marker)) {
      problems.push(
        `${locale}: /pricing static build is missing prelaunch copy "${marker}".`,
      );
    }
  }
  if (!main.includes(config.purchaseButton)) {
    problems.push(`${locale}: /pricing is missing the Pro purchase entry.`);
  }
  if (!main.includes(config.demo)) {
    problems.push(
      `${locale}: /pricing is missing the hosted Pro demo pointer (${config.demo}).`,
    );
  }
  for (const { pattern, label } of revokedTrialCopy) {
    if (pattern.test(main)) {
      problems.push(
        `${locale}: /pricing advertises the revoked trial (${label}).`,
      );
    }
  }
}

// The Pro License guide is the reader's path from evaluating Pro to buying it.
// Both locales must point to the hosted Pro demo and the free self-hosted
// Community Edition, and must not drift back into advertising a self-hosted
// trial that is no longer offered.
const licenseGuides = {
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
    demo: 'href="https://tryzealot.ews.im"',
    community: "Community Edition",
    trial: /\btrial(?:s|ing)?\b/i,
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
    demo: 'href="https://tryzealot.ews.im"',
    community: "社区版",
    trial: /试用/,
  },
};

for (const [locale, config] of Object.entries(licenseGuides)) {
  if (!existsSync(config.path)) {
    problems.push(`${locale}: missing built Pro License guide.`);
    continue;
  }
  const html = readFileSync(config.path, "utf8");
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? "";
  if (!main.includes(config.demo)) {
    problems.push(
      `${locale}: Pro License guide is missing the hosted Pro demo pointer.`,
    );
  }
  if (!main.includes(config.community)) {
    problems.push(
      `${locale}: Pro License guide is missing the Community Edition pointer.`,
    );
  }
  const visible = main.replace(/<[^>]+>/g, " ");
  if (config.trial.test(visible)) {
    problems.push(`${locale}: Pro License guide advertises a trial again.`);
  }
}

const eulaPages = {
  en: {
    path: join(process.cwd(), "build", "eula", "index.html"),
    forbidden: ["Trial Version"],
  },
  zh: {
    path: join(process.cwd(), "build", "zh-Hans", "eula", "index.html"),
    forbidden: ["试用版"],
  },
};

for (const [locale, config] of Object.entries(eulaPages)) {
  if (!existsSync(config.path)) {
    problems.push(`${locale}: missing built /eula page.`);
    continue;
  }
  const html = readFileSync(config.path, "utf8");
  for (const marker of config.forbidden) {
    if (html.includes(marker)) {
      problems.push(
        `${locale}: /eula still contains the retired trial section ("${marker}").`,
      );
    }
  }
}

if (problems.length) {
  console.error("FAIL:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("OK: localized /pro page is built, persuasive and attributable.");
