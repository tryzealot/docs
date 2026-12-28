// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";
import { parsePaddleEnvironment } from "./src/lib/paddle";

// docusaurus2-dotenv injects .env into the client bundle during webpack, which
// runs after this config is evaluated. Load it here too so build-time checks
// see local values; real environment variables (CI) keep precedence.
try {
  process.loadEnvFile(".env");
} catch {
  // No .env file (CI / deploy previews): rely on the shell environment.
}

/** @type {Array<string>} */
const versions = require("./versions.json");

/** @param {string} version */
function isPrerelease(version: string) {
  return (
    version.includes("alpha") ||
    version.includes("beta") ||
    version.includes("rc")
  );
}

function getLastVersion() {
  const firstStableVersion = versions.find((version) => !isPrerelease(version));
  return firstStableVersion ?? versions[0];
}

// This probably only makes sense for the alpha/beta/rc phase, temporary
function getNextVersionName() {
  return "Next";
}

const currentLocale = process.env.DOCUSAURUS_CURRENT_LOCALE ?? "en";

const changelogFeedMeta: Record<
  string,
  { title: string; description: string }
> = {
  en: {
    title: "Zealot Changelog",
    description: "Release notes and updates for Zealot.",
  },
  "zh-Hans": {
    title: "Zealot 变更日志",
    description: "Zealot 的版本发布说明与更新日志。",
  },
  ja: {
    title: "Zealot 変更履歴",
    description: "Zealot のリリースノートと更新履歴。",
  },
};

const activeChangelogFeedMeta =
  changelogFeedMeta[currentLocale] ?? changelogFeedMeta.en;

const changelogBlogPlugin = require.resolve("@docusaurus/plugin-content-blog", {
  paths: [require.resolve("@docusaurus/preset-classic")],
});

const config: Config = {
  title: "Zealot",
  tagline:
    "Self-hosted Beta App Distribution for Android, iOS, macOS, Windows, Linux and HarmonyOS apps.",
  url: "https://zealot.ews.im",
  baseUrl: "/",
  // Public Turnstile site key for /contact, injected at build time. The secret
  // never enters this bundle; it lives only in the gateway Worker.
  customFields: {
    turnstileSiteKey: process.env.TURNSTILE_SITE_KEY ?? "",
    // Validated at config time so a build with a missing or wrong environment
    // fails before it can ship a checkout wired to the wrong Paddle account.
    paddleEnvironment: parsePaddleEnvironment(process.env.PADDLE_ENV),
  },
  onBrokenLinks: "throw",
  favicon: "img/zealot.png",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "zh-Hans", "ja"],
  },
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: "warn",
    },
  },

  organizationName: "tryzealot",
  projectName: "docs",

  presets: [
    [
      "classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      {
        docs: {
          sidebarPath: require.resolve("./sidebars.ts"),
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl: "https://github.com/tryzealot/docs/tree/main/",
          lastVersion: getLastVersion(),
          versions: {
            current: {
              label: `${getNextVersionName()} 🚧`,
            },
            "7": {
              label: "7.1.0",
            },
          },
        },
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
        sitemap: {
          changefreq: "weekly",
          priority: 0.5,
          ignorePatterns: ["/tags/**"],
          filename: "sitemap.xml",
        },
      } satisfies Preset.Options,
    ],

    [
      require.resolve("./src/presets/redocusaurus-i18n.js"),
      {
        route: "/api/v1",
        specsByLocale: {
          en: "openapi_v1_en.json",
          "zh-Hans": "openapi_v1_zh-Hans.json",
          ja: "openapi_v1_ja.json",
        },
        theme: {
          primaryColor: "#1890ff",
        },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    {
      navbar: {
        title: "Zealot",
        logo: {
          alt: "Zealot Logo",
          src: "img/zealot.png",
          srcDark: "img/zealot-dark.png",
        },
        items: [
          {
            type: "doc",
            docId: "self-hosted/index",
            label: "Self Hosted",
            position: "left",
          },
          {
            type: "doc",
            docId: "developer-guide/index",
            position: "left",
            label: "Developer Guide",
          },
          {
            type: "doc",
            docId: "user-guide/index",
            position: "left",
            label: "User Guide",
          },
          {
            href: "/donate",
            position: "right",
            label: "Donate",
          },
          {
            type: "docsVersionDropdown",
            position: "right",
            dropdownActiveClassDisabled: true,
            dropdownItemsAfter: [
              {
                type: "html",
                value: '<hr class="dropdown-separator">',
              },
              {
                href: "https://tryzealot.github.io/docs-legacy",
                label: "Legacy docs",
              },
            ],
          },
          {
            type: "localeDropdown",
            position: "right",
          },
        ],
      },
      footer: {
        style: "dark",
        links: [
          {
            title: "Community",
            items: [
              {
                label: "Telegram",
                href: "https://t.me/+csa3Y2KOx44wMGRl",
              },
              {
                label: "Github Discussions",
                href: "https://github.com/tryzealot/zealot/discussions",
              },
              {
                label: "GitHub",
                href: "https://github.com/tryzealot/zealot",
              },
            ],
          },
          {
            title: "Product",
            items: [
              {
                label: "Pricing",
                to: "/pricing",
              },
              {
                label: "Compare",
                to: "/compare",
              },
              {
                label: "Manage License",
                to: "/claim",
              },
              {
                label: "Demo",
                href: "https://tryzealot.ews.im",
              },
            ],
          },
          {
            title: "Developers",
            items: [
              {
                label: "Developer Guide",
                to: "/docs/developer-guide",
              },
              {
                label: "MCP",
                to: "/docs/developer-guide/mcp",
              },
              {
                label: "API",
                to: "/docs/developer-guide/api",
              },
              {
                label: "Changelog",
                to: "/changelog",
              },
            ],
          },
          {
            title: "Legal",
            items: [
              {
                label: "Terms of Service",
                to: "/terms",
              },
              {
                label: "Privacy Policy",
                to: "/privacy",
              },
              {
                label: "EULA",
                to: "/eula",
              },
            ],
          },
        ],
        copyright: `Copyright © 2014 - ${new Date().getFullYear()} Zealot.`,
      },
      prism: {
        additionalLanguages: [
          "kotlin",
          "swift",
          "groovy",
          "ruby",
          "nginx",
          "toml",
          "hcl",
        ],
        magicComments: [
          {
            className: "theme-code-block-highlighted-line",
            line: "highlight-next-line",
            block: {
              start: "highlight-start",
              end: "highlight-end",
            },
          },
          {
            className: "code-block-error-line",
            line: "This will error",
          },
        ],
        theme: require("prism-react-renderer").themes.github,
        darkTheme: require("prism-react-renderer").themes.duotoneDark,
      },
      // announcementBar: {
      //   id: 'supportUS',
      //   backgroundColor: 'var(--ifm-color-primary)',
      //   textColor: 'var(--ifm-heading-color)',
      //   content: `⭐️ If you like Zealot, give it a star on <a target="_blank" rel="noopener noreferrer" href="https://github.com/tryzealot/zealot">GitHub</a> and vote on <a target="_blank" rel="noopener noreferrer" href="https://www.producthunt.com/products/zealot">ProductHunt</a>`,
      //   isCloseable: true
      // },
    },

  // Load Turnstile once for every page from the site config rather than from
  // the React tree: a script tag inside the page causes hydration mismatches
  // and duplicate loads of api.js.
  scripts: [
    {
      src: "https://challenges.cloudflare.com/turnstile/v0/api.js",
      async: true,
      defer: true,
    },
  ],
  plugins: [
    [
      changelogBlogPlugin,
      {
        id: "changelog",
        path: "changelog",
        routeBasePath: "changelog",
        archiveBasePath: null,
        blogTitle: changelogFeedMeta.en.title,
        blogDescription: changelogFeedMeta.en.description,
        blogSidebarCount: "ALL",
        blogSidebarTitle: "Changelog",
        postsPerPage: 10,
        showReadingTime: false,
        onInlineAuthors: "ignore",
        onUntruncatedBlogPosts: "ignore",
        feedOptions: {
          type: "all",
          title: activeChangelogFeedMeta.title,
          description: activeChangelogFeedMeta.description,
          copyright: `Copyright © 2014 - ${new Date().getFullYear()} Zealot.`,
        },
      },
    ],
    [
      "@docusaurus/plugin-client-redirects",
      {
        redirects: [
          {
            from: ["/docs/user-guide/changelog", "/docs/next/user-guide/changelog"],
            to: "/changelog",
          },
        ],
      },
    ],
    ["./src/plugins/tailwind-config.ts", {}],
    [
      "docusaurus2-dotenv",
      {
        systemvars: true,
      },
    ],
    [
      "@gracefullight/docusaurus-plugin-microsoft-clarity",
      {
        projectId: "mgce1iwvr4",
      },
    ],
  ],
  future: {
    v4: {
      removeLegacyPostBuildHeadAttribute: true,
    },
    faster: {
      ssgWorkerThreads: true,
    },
  },
};

export default config;
