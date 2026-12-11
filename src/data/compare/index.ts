import type { CompareCell, Comparison } from "./types";

const cell = (
  state: CompareCell["state"],
  textId: string,
  text: string,
): CompareCell => ({ state, textId, text });

const zealot = {
  deployment: cell("info", "compare.z.deployment", "Self-hosted: Docker, Kubernetes, Nomad"),
  license: cell("yes", "compare.z.license", "Open source CE; Pro is commercial"),
  platforms: cell(
    "info",
    "compare.z.platforms",
    "Android, iOS, macOS, Windows, Linux, HarmonyOS",
  ),
  channels: cell("yes", "compare.z.channels", "App → Scheme → Channel → Release"),
  install: cell("yes", "compare.z.install", "Install links, QR codes, channel passwords"),
  devices: cell("yes", "compare.z.devices", "UDID fetch and Apple Developer registration"),
  api: cell("yes", "compare.z.api", "REST v1, GraphQL v2, Channel Key"),
  ci: cell("yes", "compare.z.ci", "fastlane plugin, webhooks, REST uploads"),
  webhooks: cell(
    "yes",
    "compare.z.webhooks",
    "Upload, download and changelog events; Slack, Discord, Feishu, DingTalk, WeCom",
  ),
  sdk: cell("yes", "compare.z.sdk", "iOS and Android SDK with in-app version checks"),
  teams: cell("partly", "compare.z.teams", "Roles and guests in CE; multi-organization in Pro"),
  data: cell("yes", "compare.z.data", "Builds and database on your own infrastructure"),
  diagnostics: cell("no", "compare.z.diagnostics", "No built-in crash diagnostics"),
  teardown: cell("yes", "compare.z.teardown", "Package teardown, dSYM and ProGuard parsing"),
  limits: cell("yes", "compare.z.limits", "Unlimited users, apps and installs in CE"),
  pricing: cell("info", "compare.z.pricing", "Free self-hosted CE; optional commercial Pro"),
};

export const comparisons: Comparison[] = [
  {
    slug: "appcircle",
    name: "Appcircle",
    type: cell("info", "compare.type.appcircle", "SaaS, private cloud or self-hosted"),
    bestFor: cell(
      "info",
      "compare.bestfor.appcircle",
      "Teams that want mobile CI/CD, signing and a private store in one platform",
    ),
    taglineId: "compare.appcircle.tagline",
    tagline:
      "A mobile CI/CD platform with a private app store and signing management. Self-hosting is available on the Corporate plan.",
    shortAnswerId: "compare.appcircle.shortAnswer",
    shortAnswer:
      "Appcircle goes beyond distribution: it builds apps, manages signing identities and publishes to stores. It can also run fully self-hosted, but that option is commercial and its published free tier is capped at 20 builds and 100 distribution downloads per month. Zealot CE is free, open source and focused on distribution on six platforms.",
    values: {
      deployment: {
        zealot: zealot.deployment,
        other: cell("info", "compare.appcircle.deployment", "SaaS, private cloud or self-hosted (Corporate)"),
      },
      license: {
        zealot: zealot.license,
        other: cell("no", "compare.appcircle.license", "Proprietary commercial; no open-source license documented"),
      },
      platforms: {
        zealot: zealot.platforms,
        other: cell("partly", "compare.appcircle.platforms", "iOS, Android, React Native, Flutter; desktop targets not documented"),
      },
      channels: {
        zealot: zealot.channels,
        other: cell("yes", "compare.appcircle.channels", "Enterprise App Store with Beta and Live channels per profile"),
      },
      install: {
        zealot: zealot.install,
        other: cell("yes", "compare.appcircle.install", "Distribution link and QR code; direct store links"),
      },
      devices: {
        zealot: zealot.devices,
        other: cell("yes", "compare.appcircle.devices", "UDID collection, device registration, signing identities"),
      },
      api: {
        zealot: zealot.api,
        other: cell("yes", "compare.appcircle.api", "REST API and unified CLI; GraphQL not documented"),
      },
      ci: {
        zealot: zealot.ci,
        other: cell("yes", "compare.appcircle.ci", "fastlane step, Git triggers and hosted macOS runners"),
      },
      webhooks: {
        zealot: zealot.webhooks,
        other: cell("yes", "compare.appcircle.webhooks", "Signed webhooks, Slack, Teams and email"),
      },
      sdk: {
        zealot: zealot.sdk,
        other: cell("yes", "compare.appcircle.sdk", "In-app updates; CodePush OTA for React Native only"),
      },
      teams: {
        zealot: zealot.teams,
        other: cell("yes", "compare.appcircle.teams", "SSO, LDAP, 2FA, custom roles, sub-organizations, audit logs (Corporate)"),
      },
      data: {
        zealot: zealot.data,
        other: cell("info", "compare.appcircle.data", "Self-hosted keeps artifacts in your network; SaaS region not documented"),
      },
      diagnostics: {
        zealot: zealot.diagnostics,
        other: cell("no", "compare.appcircle.diagnostics", "No built-in crash analytics; dSYM upload step for Crashlytics"),
      },
      teardown: {
        zealot: zealot.teardown,
        other: cell("no", "compare.appcircle.teardown", "Package teardown not documented"),
      },
      limits: {
        zealot: zealot.limits,
        other: cell("info", "compare.appcircle.limits", "Starter: 20 builds/month, 100 distribution downloads/month"),
      },
      pricing: {
        zealot: zealot.pricing,
        other: cell("info", "compare.appcircle.pricing", "Starter free with limits; Corporate tailored, no published price"),
      },
    },
    chooseZealot: [
      cell("info", "compare.appcircle.z1", "You want a free, open-source distribution service with no build or download quotas."),
      cell("info", "compare.appcircle.z2", "You distribute desktop packages as well as mobile builds, including HarmonyOS."),
      cell("info", "compare.appcircle.z3", "You want package teardown, dSYM parsing and scheduled backups built in."),
    ],
    chooseOther: [
      cell("info", "compare.appcircle.o1", "You need the platform to build and sign apps, not just distribute them."),
      cell("info", "compare.appcircle.o2", "You need SSO, LDAP, custom roles and audit logs on a commercial plan."),
      cell("info", "compare.appcircle.o3", "You want React Native CodePush OTA and phased store releases."),
    ],
    faqs: [
      {
        questionId: "compare.appcircle.faq1q",
        question: "Can Appcircle be self-hosted?",
        answerId: "compare.appcircle.faq1a",
        answer: "Yes, with Docker, Podman, Kubernetes or OpenShift on the Corporate plan. Source code, signing identities and build artifacts stay in your own network.",
      },
      {
        questionId: "compare.appcircle.faq2q",
        question: "What does the free Starter plan include?",
        answerId: "compare.appcircle.faq2a",
        answer: "Unlimited apps and testers, but 20 builds per month, 30 minutes per build, one concurrent build, 100 testing-distribution downloads and 100 enterprise-store downloads per month.",
      },
      {
        questionId: "compare.appcircle.faq3q",
        question: "Does Appcircle include crash analytics?",
        answerId: "compare.appcircle.faq3a",
        answer: "No built-in crash analytics is documented. The official docs show a workflow step that uploads dSYMs to Firebase Crashlytics instead.",
      },
    ],
    sources: [
      { label: "Appcircle pricing", url: "https://appcircle.io/pricing" },
      { label: "Appcircle self-hosted", url: "https://appcircle.io/self-hosted" },
      { label: "Appcircle platforms", url: "https://appcircle.io/platforms" },
      { label: "Appcircle signing identities", url: "https://appcircle.io/signing-identities" },
      { label: "Appcircle Enterprise App Store", url: "https://docs.appcircle.io/enterprise-app-store/enterprise-app-store-profile" },
      { label: "Appcircle in-app updates", url: "https://docs.appcircle.io/enterprise-app-store/in-app-updates" },
      { label: "Appcircle CodePush", url: "https://docs.appcircle.io/code-push" },
      { label: "Appcircle API and CLI", url: "https://docs.appcircle.io/appcircle-api-and-cli" },
      { label: "Appcircle webhooks", url: "https://docs.appcircle.io/account/my-organization/notifications/webhooks" },
      { label: "Appcircle release notes", url: "https://docs.appcircle.io/release-notes" },
    ],
  },
  {
    slug: "pgyer",
    name: "Pgyer",
    type: cell("no", "compare.type.pgyer", "Hosted SaaS"),
    bestFor: cell(
      "info",
      "compare.bestfor.pgyer",
      "Teams that want managed global delivery and China-market services",
    ),
    taglineId: "compare.pgyer.tagline",
    tagline:
      "A hosted QR-code build distribution service with a large following in China. Uploading is free; storage and install-API usage are charged separately.",
    shortAnswerId: "compare.pgyer.shortAnswer",
    shortAnswer:
      "Pgyer is a managed SaaS with short URLs, styled QR codes, channel pages and CDN delivery. It has no self-host option and no open-source license. Zealot CE is self-hosted, open source and does not meter installs; Pgyer charges for extra install-API downloads and storage packages.",
    values: {
      deployment: { zealot: zealot.deployment, other: cell("no", "compare.pgyer.deployment", "SaaS only") },
      license: { zealot: zealot.license, other: cell("no", "compare.pgyer.license", "Proprietary") },
      platforms: {
        zealot: zealot.platforms,
        other: cell("partly", "compare.pgyer.platforms", "iOS IPA, Android APK, HarmonyOS HAP; desktop targets not documented"),
      },
      channels: {
        zealot: zealot.channels,
        other: cell("yes", "compare.pgyer.channels", "Distribution Channels with short URLs and a default build"),
      },
      install: {
        zealot: zealot.install,
        other: cell("yes", "compare.pgyer.install", "Short URL, styled QR and customizable install page"),
      },
      devices: {
        zealot: zealot.devices,
        other: cell("partly", "compare.pgyer.devices", "UDID collection; Apple registration and re-signing done by the developer"),
      },
      api: {
        zealot: zealot.api,
        other: cell("yes", "compare.pgyer.api", "API 2.0 and official CLI; no GraphQL"),
      },
      ci: {
        zealot: zealot.ci,
        other: cell("yes", "compare.pgyer.ci", "fastlane, Jenkins, Gradle, GitHub Action and MCP"),
      },
      webhooks: {
        zealot: zealot.webhooks,
        other: cell("yes", "compare.pgyer.webhooks", "Raw JSON, WeCom, DingTalk or Feishu bot; max 3 per app"),
      },
      sdk: {
        zealot: zealot.sdk,
        other: cell("partly", "compare.pgyer.sdk", "Legacy SDK archived; current path is API 2.0 plus update-checker examples"),
      },
      teams: {
        zealot: zealot.teams,
        other: cell("partly", "compare.pgyer.teams", "Password, question, code and member access; developer and tester roles"),
      },
      data: {
        zealot: zealot.data,
        other: cell("no", "compare.pgyer.data", "Pgyer cloud only; no self-host option"),
      },
      diagnostics: {
        zealot: zealot.diagnostics,
        other: cell("no", "compare.pgyer.diagnostics", "No built-in crash analytics in the current product"),
      },
      teardown: {
        zealot: zealot.teardown,
        other: cell("no", "compare.pgyer.teardown", "Package teardown not documented"),
      },
      limits: {
        zealot: zealot.limits,
        other: cell("info", "compare.pgyer.limits", "2 GB per installer; 200 free install-API downloads per day"),
      },
      pricing: {
        zealot: zealot.pricing,
        other: cell("info", "compare.pgyer.pricing", "Distribution free; paid plans not sold; storage and API add-ons charged"),
      },
    },
    chooseZealot: [
      cell("info", "compare.pgyer.z1", "You need builds and data to stay on infrastructure you control."),
      cell("info", "compare.pgyer.z2", "You want unlimited installs without per-download API charges."),
      cell("info", "compare.pgyer.z3", "You want GraphQL, package teardown and scheduled backups."),
    ],
    chooseOther: [
      cell("info", "compare.pgyer.o1", "You want managed CDN delivery and QR pages without running a server."),
      cell("info", "compare.pgyer.o2", "You need China-market services such as ICP filing or store-publishing help."),
      cell("info", "compare.pgyer.o3", "You want download analytics broken down by channel and version."),
    ],
    faqs: [
      {
        questionId: "compare.pgyer.faq1q",
        question: "Does Pgyer still sell paid plans?",
        answerId: "compare.pgyer.faq1a",
        answer: "No. The official pricing page says paid plans are not currently sold and distribution is free for every account. Storage packages and install-API downloads are charged separately.",
      },
      {
        questionId: "compare.pgyer.faq2q",
        question: "Is there a maintained in-app update SDK?",
        answerId: "compare.pgyer.faq2a",
        answer: "The old iOS and Android SDK is archived. The current documented path is to call API 2.0 and use the AppUpdateChecker examples.",
      },
      {
        questionId: "compare.pgyer.faq3q",
        question: "Can Pgyer collect iOS test-device UDIDs?",
        answerId: "compare.pgyer.faq3a",
        answer: "Yes. Testers use a Safari profile via link or QR, and the account can manage UDIDs manually. Registering the device with Apple Developer and re-signing the IPA remains the developer's job.",
      },
    ],
    sources: [
      { label: "Pgyer", url: "https://www.pgyer.com" },
      { label: "Pgyer pricing", url: "https://www.pgyer.com/doc/en/view/pricing" },
      { label: "Pgyer version management", url: "https://www.pgyer.com/doc/en/view/app_version_management" },
      { label: "Pgyer distribution channels", url: "https://www.pgyer.com/doc/en/view/app_channel" },
      { label: "Pgyer download and share", url: "https://www.pgyer.com/doc/en/view/download_share" },
      { label: "Pgyer webhooks", url: "https://www.pgyer.com/doc/en/view/webhook" },
      { label: "Pgyer API", url: "https://www.pgyer.com/doc/en/view/api" },
      { label: "Pgyer auto upload", url: "https://www.pgyer.com/doc/en/view/auto_upload" },
      { label: "Pgyer SDK downloads", url: "https://www.pgyer.com/doc/en/view/sdk_download" },
      { label: "Pgyer UDID management", url: "https://www.pgyer.com/doc/en/view/udid_management" },
    ],
  },
  {
    slug: "app-space",
    name: "App Space",
    type: cell("yes", "compare.type.app-space", "Self-hosted open source"),
    bestFor: cell(
      "info",
      "compare.bestfor.app-space",
      "Teams that want a small self-hosted app store with hot-update SDKs",
    ),
    taglineId: "compare.app-space.tagline",
    tagline:
      "An Apache-2.0 self-hosted app store with iOS and Android SDKs, incremental updates and a shake-to-report bug workflow. Code commits slowed in 2024.",
    shortAnswerId: "compare.app-space.shortAnswer",
    shortAnswer:
      "App Space overlaps strongly with Zealot: self-hosted, open source, install pages and QR codes, fastlane upload and mobile SDKs. The differences are breadth and maintenance. Zealot covers six platforms, has REST v1 and GraphQL v2 APIs, package teardown and scheduled backups, while App Space's last code commit was in August 2024.",
    values: {
      deployment: {
        zealot: zealot.deployment,
        other: cell("yes", "compare.app-space.deployment", "Self-hosted: Docker Compose, source or Railway demo"),
      },
      license: {
        zealot: zealot.license,
        other: cell("yes", "compare.app-space.license", "Apache-2.0"),
      },
      platforms: {
        zealot: zealot.platforms,
        other: cell("partly", "compare.app-space.platforms", "iOS and Android; Flutter and RN SDKs; no desktop targets"),
      },
      channels: {
        zealot: zealot.channels,
        other: cell("partly", "compare.app-space.channels", "Version management and upload modes; no named channel model"),
      },
      install: {
        zealot: zealot.install,
        other: cell("yes", "compare.app-space.install", "Install URL and QR code returned by the upload endpoint"),
      },
      devices: {
        zealot: zealot.devices,
        other: cell("no", "compare.app-space.devices", "Not documented"),
      },
      api: {
        zealot: zealot.api,
        other: cell("partly", "compare.app-space.api", "Upload endpoint documented; no formal API reference or CLI"),
      },
      ci: {
        zealot: zealot.ci,
        other: cell("partly", "compare.app-space.ci", "fastlane example; Jenkins mentioned without a guide"),
      },
      webhooks: {
        zealot: zealot.webhooks,
        other: cell("partly", "compare.app-space.webhooks", "DingTalk robot only; no generic webhook events"),
      },
      sdk: {
        zealot: zealot.sdk,
        other: cell("partly", "compare.app-space.sdk", "iOS, Android, Flutter and RN SDKs with incremental update docs"),
      },
      teams: {
        zealot: zealot.teams,
        other: cell("partly", "compare.app-space.teams", "Team management screen and LDAP flags; roles not documented"),
      },
      data: {
        zealot: zealot.data,
        other: cell("yes", "compare.app-space.data", "Self-hosted; data stays on your infrastructure"),
      },
      diagnostics: {
        zealot: zealot.diagnostics,
        other: cell("no", "compare.app-space.diagnostics", "No crash analytics; shake-to-screenshot bug feedback"),
      },
      teardown: {
        zealot: zealot.teardown,
        other: cell("no", "compare.app-space.teardown", "Not documented"),
      },
      limits: {
        zealot: zealot.limits,
        other: cell("info", "compare.app-space.limits", "Demo 50 MB limit; example nginx allows 208 MB; real limits not documented"),
      },
      pricing: {
        zealot: zealot.pricing,
        other: cell("yes", "compare.app-space.pricing", "Free and open source (Apache-2.0)"),
      },
    },
    chooseZealot: [
      cell("info", "compare.app-space.z1", "You want an actively maintained project; App Space's last code commit was in August 2024."),
      cell("info", "compare.app-space.z2", "You need desktop or HarmonyOS packages alongside mobile builds."),
      cell("info", "compare.app-space.z3", "You want GraphQL, broad webhook targets, package teardown and scheduled backups."),
    ],
    chooseOther: [
      cell("info", "compare.app-space.o1", "You want a built-in shake-to-report bug feedback SDK."),
      cell("info", "compare.app-space.o2", "You want incremental hot-update SDKs for Android, Flutter and React Native."),
      cell("info", "compare.app-space.o3", "You want a small self-hosted container image that is quick to try."),
    ],
    faqs: [
      {
        questionId: "compare.app-space.faq1q",
        question: "What license is App Space under?",
        answerId: "compare.app-space.faq1a",
        answer: "Its LICENSE file is Apache License 2.0. The MIT text in the README footer links to the changelog and is not the license file.",
      },
      {
        questionId: "compare.app-space.faq2q",
        question: "Is App Space still actively maintained?",
        answerId: "compare.app-space.faq2a",
        answer: "Slowly. The default develop branch last received a code commit in August 2024 and the changelog has a single undated entry. The repository is public and not archived.",
      },
      {
        questionId: "compare.app-space.faq3q",
        question: "Does App Space support crash analytics?",
        answerId: "compare.app-space.faq3a",
        answer: "Not documented. It describes bug management with a shake-to-screenshot feedback SDK, but no crash analytics, symbolication or dSYM parsing.",
      },
    ],
    sources: [
      { label: "App Space repository", url: "https://github.com/appspa/app-space" },
      { label: "App Space LICENSE", url: "https://raw.githubusercontent.com/appspa/app-space/develop/LICENSE" },
      { label: "App Space user guide", url: "https://appspa.github.io/docs/user-guide/index" },
      { label: "App Space developer guide", url: "https://appspa.github.io/docs/developer-guide/index" },
      { label: "App Space Docker deploy", url: "https://appspa.github.io/docs/developer-guide/docker-deploy" },
      { label: "App Space fastlane", url: "https://appspa.github.io/docs/developer-guide/fastlane" },
      { label: "App Space commits", url: "https://api.github.com/repos/appspa/app-space/commits?sha=develop&per_page=3" },
    ],
  },
  {
    slug: "firebase-app-distribution",
    name: "Firebase App Distribution",
    type: cell("info", "compare.type.firebase", "Hosted SaaS, no-cost"),
    bestFor: cell(
      "info",
      "compare.bestfor.firebase",
      "Teams already on Firebase that want free distribution plus Crashlytics",
    ),
    taglineId: "compare.firebase.tagline",
    tagline:
      "Google's managed beta distribution service, listed as no-cost under both Firebase plans and integrated with Crashlytics.",
    shortAnswerId: "compare.firebase.shortAnswer",
    shortAnswer:
      "Firebase App Distribution is free to use, integrates with Crashlytics and has a mature CLI, Gradle and fastlane workflow. It is SaaS only, documents iOS and Android, and caps testers at 500 per project with 150-day build retention. Zealot CE is self-hosted, open source and does not cap users or installs.",
    values: {
      deployment: {
        zealot: zealot.deployment,
        other: cell("no", "compare.firebase.deployment", "SaaS only; no self-hosted deployment documented"),
      },
      license: {
        zealot: zealot.license,
        other: cell("no", "compare.firebase.license", "Proprietary managed service"),
      },
      platforms: {
        zealot: zealot.platforms,
        other: cell("partly", "compare.firebase.platforms", "iOS and Android (IPA, APK, AAB); no desktop targets"),
      },
      channels: {
        zealot: zealot.channels,
        other: cell("partly", "compare.firebase.channels", "Releases and tester groups; 1,000 releases per app cap"),
      },
      install: {
        zealot: zealot.install,
        other: cell("partly", "compare.firebase.install", "Tester web app and direct links; QR code not documented"),
      },
      devices: {
        zealot: zealot.devices,
        other: cell("yes", "compare.firebase.devices", "UDID collection and export; developer registers in Apple Developer"),
      },
      api: {
        zealot: zealot.api,
        other: cell("yes", "compare.firebase.api", "Firebase CLI and REST API v1"),
      },
      ci: {
        zealot: zealot.ci,
        other: cell("yes", "compare.firebase.ci", "fastlane, Gradle plugin, CLI with service accounts"),
      },
      webhooks: {
        zealot: zealot.webhooks,
        other: cell("partly", "compare.firebase.webhooks", "Email alerts; generic webhooks not documented, Cloud Functions needed"),
      },
      sdk: {
        zealot: zealot.sdk,
        other: cell("partly", "compare.firebase.sdk", "iOS and Android in-app alerts in beta"),
      },
      teams: {
        zealot: zealot.teams,
        other: cell("partly", "compare.firebase.teams", "Tester groups and invite links; 500 testers/project, 200/group"),
      },
      data: {
        zealot: zealot.data,
        other: cell("no", "compare.firebase.data", "Google-hosted cloud; no region selector documented"),
      },
      diagnostics: {
        zealot: zealot.diagnostics,
        other: cell("yes", "compare.firebase.diagnostics", "Crashlytics integration with real-time crash reporting"),
      },
      teardown: {
        zealot: zealot.teardown,
        other: cell("no", "compare.firebase.teardown", "Not documented"),
      },
      limits: {
        zealot: zealot.limits,
        other: cell("partly", "compare.firebase.limits", "2 GiB per binary; builds kept 150 days; 500 testers/project"),
      },
      pricing: {
        zealot: zealot.pricing,
        other: cell("yes", "compare.firebase.pricing", "No-cost under Spark and Blaze; Blaze bills other Firebase services"),
      },
    },
    chooseZealot: [
      cell("info", "compare.firebase.z1", "You need self-hosting or an open-source service with no tester caps."),
      cell("info", "compare.firebase.z2", "You distribute macOS, Windows, Linux or HarmonyOS packages."),
      cell("info", "compare.firebase.z3", "You want QR install pages, a channel hierarchy and package teardown."),
    ],
    chooseOther: [
      cell("info", "compare.firebase.o1", "You want free hosted distribution with Crashlytics crash reporting included."),
      cell("info", "compare.firebase.o2", "You are already on Firebase and use Google Accounts for testers."),
      cell("info", "compare.firebase.o3", "You want the Gemini-powered Android App Testing agent."),
    ],
    faqs: [
      {
        questionId: "compare.firebase.faq1q",
        question: "Does Firebase App Distribution cost anything?",
        answerId: "compare.firebase.faq1a",
        answer: "The official Firebase pricing page lists App Distribution as no-cost under both Spark and Blaze. Blaze is pay-as-you-go for other Firebase services.",
      },
      {
        questionId: "compare.firebase.faq2q",
        question: "Can Firebase App Distribution be self-hosted?",
        answerId: "compare.firebase.faq2a",
        answer: "Not documented. The supported workflows are the Firebase console, CLI, REST API, fastlane and Gradle, with Google-hosted tester experiences.",
      },
      {
        questionId: "compare.firebase.faq3q",
        question: "How long do builds stay available?",
        answerId: "compare.firebase.faq3a",
        answer: "Releases appear for 150 days with a 1,000-releases-per-app cap. The oldest releases above the cap are deleted automatically.",
      },
    ],
    sources: [
      { label: "Firebase App Distribution docs", url: "https://firebase.google.com/docs/app-distribution" },
      { label: "Firebase troubleshooting and limits", url: "https://firebase.google.com/docs/app-distribution/troubleshooting" },
      { label: "Firebase CLI distribution", url: "https://firebase.google.com/docs/app-distribution/android/distribute-cli" },
      { label: "Firebase fastlane distribution", url: "https://firebase.google.com/docs/app-distribution/ios/distribute-fastlane" },
      { label: "Firebase in-app alerts", url: "https://firebase.google.com/docs/app-distribution/set-up-alerts" },
      { label: "Firebase register additional devices", url: "https://firebase.google.com/docs/app-distribution/register-additional-devices" },
      { label: "Firebase App Testing agent", url: "https://firebase.google.com/docs/app-distribution/android/app-testing-agent" },
      { label: "Firebase App Distribution REST API", url: "https://firebase.google.com/docs/reference/app-distribution/rest" },
      { label: "Firebase product page", url: "https://firebase.google.com/products/app-distribution" },
      { label: "Firebase pricing", url: "https://firebase.google.com/pricing" },
    ],
  },
  {
    slug: "deploygate",
    name: "DeployGate",
    type: cell("no", "compare.type.deploygate", "Hosted SaaS"),
    bestFor: cell(
      "info",
      "compare.bestfor.deploygate",
      "Teams that want hosted distribution with crash reports and no-account install links",
    ),
    taglineId: "compare.deploygate.tagline",
    tagline:
      "A long-running hosted iOS and Android distribution service with link-based installs, device management and built-in crash capture.",
    shortAnswerId: "compare.deploygate.shortAnswer",
    shortAnswer:
      "DeployGate is one of the closest hosted equivalents to Zealot: upload builds, share QR install pages, collect UDIDs and read crash reports. It is a proprietary SaaS with data stored in Tokyo, and its free tier is limited to a small team. Zealot CE is free, open source, self-hosted and does not cap users or installs.",
    values: {
      deployment: {
        zealot: zealot.deployment,
        other: cell("no", "compare.deploygate.deployment", "SaaS with data in Tokyo; no self-hosted server documented"),
      },
      license: {
        zealot: zealot.license,
        other: cell("no", "compare.deploygate.license", "Proprietary service; the Agent Plugin is open source"),
      },
      platforms: {
        zealot: zealot.platforms,
        other: cell("partly", "compare.deploygate.platforms", "Android and iOS; no desktop targets documented"),
      },
      channels: {
        zealot: zealot.channels,
        other: cell("partly", "compare.deploygate.channels", "Project → app → revision; one revision per link page"),
      },
      install: {
        zealot: zealot.install,
        other: cell("yes", "compare.deploygate.install", "Distribution URL and QR; no account needed for link distribution"),
      },
      devices: {
        zealot: zealot.devices,
        other: cell("yes", "compare.deploygate.devices", "UDID list; developer registers in Apple Developer"),
      },
      api: {
        zealot: zealot.api,
        other: cell("yes", "compare.deploygate.api", "REST API; the legacy dg CLI is no longer supported"),
      },
      ci: {
        zealot: zealot.ci,
        other: cell("yes", "compare.deploygate.ci", "fastlane action, Gradle plugin and GitHub Action"),
      },
      webhooks: {
        zealot: zealot.webhooks,
        other: cell("partly", "compare.deploygate.webhooks", "Slack, ChatWork and Teams; generic webhooks not documented"),
      },
      sdk: {
        zealot: zealot.sdk,
        other: cell("partly", "compare.deploygate.sdk", "Limited iOS update checks; Android SDK covers crash reports"),
      },
      teams: {
        zealot: zealot.teams,
        other: cell("yes", "compare.deploygate.teams", "Owner, Administrator, Developer and Tester roles; SAML SSO on Enterprise"),
      },
      data: {
        zealot: zealot.data,
        other: cell("no", "compare.deploygate.data", "Cloud in Tokyo; no self-host option"),
      },
      diagnostics: {
        zealot: zealot.diagnostics,
        other: cell("yes", "compare.deploygate.diagnostics", "Crash reports and Capture with screenshots and 30-second replay"),
      },
      teardown: {
        zealot: zealot.teardown,
        other: cell("no", "compare.deploygate.teardown", "Not documented"),
      },
      limits: {
        zealot: zealot.limits,
        other: cell("partly", "compare.deploygate.limits", "Free: 2 apps, 1 GB storage, 90-day revisions; 100 devices per page"),
      },
      pricing: {
        zealot: zealot.pricing,
        other: cell("info", "compare.deploygate.pricing", "Free; Flexible 150 USD per 4 members plus 20 USD per member; Enterprise quote"),
      },
    },
    chooseZealot: [
      cell("info", "compare.deploygate.z1", "You need self-hosting, open source and no limits on users or installs."),
      cell("info", "compare.deploygate.z2", "You distribute desktop or HarmonyOS packages as well as mobile builds."),
      cell("info", "compare.deploygate.z3", "You want GraphQL, a channel hierarchy, package teardown and scheduled backups."),
    ],
    chooseOther: [
      cell("info", "compare.deploygate.o1", "You want a managed service with crash reports and Capture video feedback."),
      cell("info", "compare.deploygate.o2", "You want external testers to install from a URL or QR without an account."),
      cell("info", "compare.deploygate.o3", "You need SAML SSO, audit logs and customized permissions on Enterprise."),
    ],
    faqs: [
      {
        questionId: "compare.deploygate.faq1q",
        question: "Can external testers install without a DeployGate account?",
        answerId: "compare.deploygate.faq1a",
        answer: "Yes. Link Distribution uses a distribution page URL or QR code and does not require registration. One revision is exposed per page.",
      },
      {
        questionId: "compare.deploygate.faq2q",
        question: "Is DeployGate open source or self-hosted?",
        answerId: "compare.deploygate.faq2a",
        answer: "The service is proprietary SaaS with cloud storage in Tokyo. The Agent Plugin is open source, but that is not the service.",
      },
      {
        questionId: "compare.deploygate.faq3q",
        question: "What crash and feedback tooling is included?",
        answerId: "compare.deploygate.faq3a",
        answer: "The SDK provides crash reports and remote logs. Capture adds screenshots, 30-second replay, device info and logs. Crash log retention is one week on Free and unlimited on paid plans.",
      },
    ],
    sources: [
      { label: "DeployGate distribution", url: "https://deploygate.com/en/features/distribution" },
      { label: "DeployGate pricing", url: "https://deploygate.com/pricing" },
      { label: "DeployGate enterprise", url: "https://deploygate.com/enterprises" },
      { label: "DeployGate terms", url: "https://deploygate.com/terms" },
      { label: "DeployGate two distribution methods", url: "https://docs.deploygate.com/docs/developer-guide/learning/two-ways-distribution" },
      { label: "DeployGate privacy settings", url: "https://docs.deploygate.com/docs/developer-guide/link-distribution/privacy-setting" },
      { label: "DeployGate UDID", url: "https://docs.deploygate.com/docs/developer-guide/app/add-udid" },
      { label: "DeployGate Capture", url: "https://docs.deploygate.com/docs/developer-guide/capture/about-capture" },
      { label: "DeployGate developer tools", url: "https://docs.deploygate.com/docs/developer-tools" },
      { label: "DeployGate REST API", url: "https://docs.deploygate.com/docs/api/" },
      { label: "DeployGate release notes", url: "https://docs.deploygate.com/release-notes" },
    ],
  },
  {
    slug: "app-center",
    name: "App Center",
    type: cell("info", "compare.type.app-center", "Retired Microsoft SaaS"),
    bestFor: cell(
      "info",
      "compare.bestfor.app-center",
      "Teams that want to understand what replaced App Center distribution",
    ),
    taglineId: "compare.app-center.tagline",
    tagline:
      "Microsoft retired App Center distribution in 2025. Only Analytics & Diagnostics remain until March 2027. This page compares Zealot with what App Center Distribute used to offer.",
    shortAnswerId: "compare.app-center.shortAnswer",
    shortAnswer:
      "App Center Distribute stopped working on 31 March 2025, and Microsoft points iOS testers to TestFlight and Android testers to Google Play Console. Before retirement it offered hosted distribution, automatic iOS re-signing, Azure AD groups and built-in crash diagnostics. Zealot CE is a live, self-hosted, open-source alternative with no user or install caps.",
    values: {
      deployment: {
        zealot: zealot.deployment,
        other: cell("no", "compare.app-center.deployment", "Cloud only; no self-host option documented"),
      },
      license: {
        zealot: zealot.license,
        other: cell("no", "compare.app-center.license", "Proprietary SaaS; only the SDKs were open source"),
      },
      platforms: {
        zealot: zealot.platforms,
        other: cell("partly", "compare.app-center.platforms", "Android, iOS, macOS, UWP, WPF and WinForms; no Linux target"),
      },
      channels: {
        zealot: zealot.channels,
        other: cell("partly", "compare.app-center.channels", "Private, public and shared groups; no channel hierarchy"),
      },
      install: {
        zealot: zealot.install,
        other: cell("partly", "compare.app-center.install", "Web install portal, email links and QR on some pages"),
      },
      devices: {
        zealot: zealot.devices,
        other: cell("yes", "compare.app-center.devices", "UDID collection, Apple registration and automatic re-signing of an existing IPA"),
      },
      api: {
        zealot: zealot.api,
        other: cell("yes", "compare.app-center.api", "REST API with Swagger and CLI; no GraphQL"),
      },
      ci: {
        zealot: zealot.ci,
        other: cell("yes", "compare.app-center.ci", "Hosted build, Azure DevOps task, Jenkins plugin and fastlane plugin"),
      },
      webhooks: {
        zealot: zealot.webhooks,
        other: cell("partly", "compare.app-center.webhooks", "Slack and Teams only; other targets needed an Azure Function"),
      },
      sdk: {
        zealot: zealot.sdk,
        other: cell("yes", "compare.app-center.sdk", "In-app update dialog with mandatory updates; unsupported on several platforms"),
      },
      teams: {
        zealot: zealot.teams,
        other: cell("yes", "compare.app-center.teams", "Azure AD security groups mapped directly into distribution groups"),
      },
      data: {
        zealot: zealot.data,
        other: cell("no", "compare.app-center.data", "US-only, multi-tenant shared stores; no isolated store or customer keys"),
      },
      diagnostics: {
        zealot: zealot.diagnostics,
        other: cell("yes", "compare.app-center.diagnostics", "Built-in crash and error diagnostics with dSYM and mapping.txt symbolication"),
      },
      teardown: {
        zealot: zealot.teardown,
        other: cell("partly", "compare.app-center.teardown", "dSYM and ProGuard mapping upload for symbolication, not package teardown"),
      },
      limits: {
        zealot: zealot.limits,
        other: cell("partly", "compare.app-center.limits", "30,000 members per group, 100 groups per app, 4 GB archive; service retired"),
      },
      pricing: {
        zealot: zealot.pricing,
        other: cell("info", "compare.app-center.pricing", "No standalone Distribute price documented; service retired 31 March 2025"),
      },
    },
    chooseZealot: [
      cell("info", "compare.app-center.z1", "You need a live distribution service you can self-host and own."),
      cell("info", "compare.app-center.z2", "You want builds, testers and data to stay inside your own environment."),
      cell("info", "compare.app-center.z3", "You want package teardown, backups and webhooks to any notification service."),
    ],
    chooseOther: [
      cell("info", "compare.app-center.o1", "You used automatic iOS re-signing of an already uploaded IPA."),
      cell("info", "compare.app-center.o2", "You relied on Azure AD security groups mapped into tester groups."),
      cell("info", "compare.app-center.o3", "You needed built-in crash diagnostics with symbolication."),
    ],
    chooseOtherTitle: {
      id: "compare.app-center.chooseOtherTitle",
      text: "Where App Center was better",
    },
    faqs: [
      {
        questionId: "compare.app-center.faq1q",
        question: "Is App Center Distribute still available?",
        answerId: "compare.app-center.faq1a",
        answer: "No. Visual Studio App Center was retired on 31 March 2025 and sign-in and API calls stopped. Only Analytics & Diagnostics remain, extended to the end of March 2027.",
      },
      {
        questionId: "compare.app-center.faq2q",
        question: "Could teams self-host App Center Distribute?",
        answerId: "compare.app-center.faq2a",
        answer: "No self-host option is documented. It was a first-party Azure multi-tenant service with all distribution data processed in the United States and no isolated data store.",
      },
      {
        questionId: "compare.app-center.faq3q",
        question: "What did Microsoft recommend instead?",
        answerId: "compare.app-center.faq3a",
        answer: "TestFlight for iOS test builds, Google Play Console for Android test builds, Azure Pipelines tasks for automated store distribution and Partner Center Package Flights for Microsoft Store apps.",
      },
    ],
    sources: [
      { label: "App Center retirement", url: "https://learn.microsoft.com/en-us/appcenter/retirement" },
      { label: "App Center distribution", url: "https://learn.microsoft.com/en-us/appcenter/distribution/" },
      { label: "App Center distribution groups", url: "https://learn.microsoft.com/en-us/appcenter/distribution/groups" },
      { label: "App Center automatic device provisioning", url: "https://learn.microsoft.com/en-us/appcenter/distribution/auto-provisioning" },
      { label: "App Center installation", url: "https://learn.microsoft.com/en-us/appcenter/distribution/installation" },
      { label: "App Center platform service matrix", url: "https://learn.microsoft.com/en-us/appcenter/general/platform-service-matrix" },
      { label: "App Center security and data storage", url: "https://learn.microsoft.com/en-us/appcenter/general/app-center-security" },
      { label: "App Center and Azure Active Directory", url: "https://learn.microsoft.com/en-us/appcenter/general/connecting-to-azure-active-directory" },
      { label: "App Center webhooks", url: "https://learn.microsoft.com/en-us/appcenter/dashboard/webhooks/" },
      { label: "App Center Diagnostics", url: "https://learn.microsoft.com/en-us/appcenter/diagnostics/" },
      { label: "App Center CLI", url: "https://learn.microsoft.com/en-us/appcenter/cli/" },
      { label: "App Center platform limits", url: "https://learn.microsoft.com/en-us/appcenter/general/platform-limits" },
    ],
  },
];
