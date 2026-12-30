import { translate } from "@docusaurus/Translate";
import type {
  PricingTierItem,
  PricingComparisonRow,
  PricingFaqItem,
} from "@site/src/types";

export const PricingTier: PricingTierItem[] = [
  {
    key: "community",
    name: translate({ id: "pricing.plan.community", message: "Community" }),
    subtitle: translate({
      id: "pricing.plan.community.subtitle",
      message:
        "Open-source self-hosted distribution for individuals and teams.",
    }),
    price: translate({ id: "pricing.plan.free.price", message: "Free" }),
    features: [
      translate({
        id: "pricing.plan.free.unlimited_users",
        message: "Unlimited users",
      }),
      translate({
        id: "pricing.plan.free.unlimited_apps_and_team_members",
        message: "Unlimited apps and team members",
      }),
      translate({
        id: "pricing.plan.free.unlimited_app_version_uploads",
        message: "Unlimited app version uploads",
      }),
      translate({
        id: "pricing.plan.free.unlimited_app_installations",
        message: "Unlimited app installations",
      }),
      translate({
        id: "pricing.plan.free.self_hosted_no_storage_limits",
        message: "Self-hosted, no storage limits",
      }),
      translate({
        id: "pricing.plan.free.community_support",
        message: "Community support",
      }),
      translate({
        id: "pricing.plan.free.open_source_license",
        message: "Open source license",
      }),
    ],
    button: {
      text: translate({
        id: "pricing.plan.free.button",
        message: "Get Started",
      }),
      id: "github-btn",
      href: "https://github.com/tryzealot/zealot",
      type: "link",
    },
    highlight: false,
  },
  {
    key: "pro",
    name: translate({ id: "pricing.plan.pro", message: "Pro" }),
    subtitle: translate({
      id: "pricing.plan.pro.subtitle",
      message:
        "Multi-organization workflows, faster package analysis, and priority support.",
    }),
    badge: translate({
      id: "pricing.plan.pro.badge",
      message: "Recommended",
    }),
    // Price ID and amount are not stored here: the page reads them from the
    // gateway pricing endpoint for its own environment.
    frequency: translate({
      id: "pricing.plan.pro.frequency",
      message: "year",
    }),
    features: [
      translate({
        id: "pricing.plan.pro.all_community_edition_features",
        message: "All Community Plan features",
      }),
      translate({
        id: "pricing.plan.pro.unlimited_organizations",
        message: "Unlimited organizations & role isolation",
      }),
      translate({
        id: "pricing.plan.pro.faster_package_analysis",
        message: "Much faster package analysis with the new high-performance engine",
      }),
      translate({
        id: "pricing.plan.pro.mcp_server",
        message: "Built-in MCP server for AI agents (read & write scopes)",
      }),
      translate({
        id: "pricing.plan.pro.audit_logs",
        message: "Traceable, tamper-evident audit logs",
      }),
      translate({
        id: "pricing.plan.pro.priority_support",
        message: "Priority support",
      }),
    ],
    more: {
      text: translate({
        id: "pricing.plan.pro.more_in_development",
        message: "More Pro features in active development",
      }),
      href: "/pro",
    },
    button: {
      text: translate({
        id: "pricing.plan.pro.button",
        message: "Buy Zealot Pro",
      }),
      id: "paddle-buy-btn",
      type: "paddle",
    },
    highlight: true,
  },
];

export const PricingComparisonRows: PricingComparisonRow[] = [
  {
    key: "self-hosted",
    feature: translate({
      id: "pricing.compare.selfHosted",
      message: "Self-hosted deployment (Docker, Kubernetes, Nomad)",
    }),
    community: true,
    pro: true,
  },
  {
    key: "unlimited-apps",
    feature: translate({
      id: "pricing.compare.unlimitedApps",
      message: "Unlimited users, apps, releases & installations",
    }),
    community: true,
    pro: true,
  },
  {
    key: "organizations",
    feature: translate({
      id: "pricing.compare.organizations",
      message: "Unlimited organizations & role isolation",
    }),
    community: false,
    pro: true,
  },
  {
    key: "package-analysis",
    feature: translate({
      id: "pricing.compare.packageAnalysis",
      message: "Faster package analysis with the new high-performance engine",
    }),
    community: false,
    pro: true,
  },
  {
    key: "mcp-server",
    feature: translate({
      id: "pricing.compare.mcpServer",
      message: "Built-in MCP server for AI agents (read & write scopes)",
    }),
    community: false,
    pro: true,
  },
  {
    key: "audit-logs",
    feature: translate({
      id: "pricing.compare.auditLogs",
      message: "Traceable, tamper-evident audit logs (Web, API, MCP & exports)",
    }),
    community: false,
    pro: true,
  },
  {
    key: "upcoming",
    feature: translate({
      id: "pricing.compare.upcoming",
      message: "Upcoming Pro features (in development)",
    }),
    community: false,
    pro: true,
  },
  {
    key: "support",
    feature: translate({
      id: "pricing.compare.support",
      message: "Support",
    }),
    community: translate({
      id: "pricing.compare.support.community",
      message: "Community",
    }),
    pro: translate({
      id: "pricing.compare.support.pro",
      message: "Priority email",
    }),
  },
];

export const PricingFaqs: PricingFaqItem[] = [
  {
    key: "try",
    question: translate({
      id: "pricing.faq.try.q",
      message: "Where can I try Zealot Pro?",
    }),
    answer: translate({
      id: "pricing.faq.try.a",
      message:
        "Try Zealot Pro on the hosted demo at https://tryzealot.ews.im—it runs Pro, so you can use Pro features freely. The demo is for evaluation only and its data is reset every day; do not store real data there. If you prefer to self-host, start with the free self-hosted Community Edition.",
    }),
  },
  {
    key: "activate",
    question: translate({
      id: "pricing.faq.activate.q",
      message: "How do I activate Pro on my self-hosted Zealot instance?",
    }),
    answer: translate({
      id: "pricing.faq.activate.a",
      message:
        "After checkout, you receive a License Token immediately on the confirmation page and an access link by email. Set ZEALOT_PRO_LICENSE in your environment variables and restart Zealot—it activates and refreshes automatically.",
    }),
  },
  {
    key: "orders",
    question: translate({
      id: "pricing.faq.orders.q",
      message: "How can I view my License Token or order history later?",
    }),
    answer: translate({
      id: "pricing.faq.orders.a",
      message:
        "Search your inbox for your Zealot purchase confirmation email and open the access link inside (valid for 30 days) to view your License Token, subscription status, and order history. Payment receipts are emailed directly by Paddle.",
    }),
  },
  {
    key: "expiration",
    question: translate({
      id: "pricing.faq.expiration.q",
      message:
        "What happens if my subscription expires or my server goes offline?",
    }),
    answer: translate({
      id: "pricing.faq.expiration.a",
      message:
        "Zealot Pro caches a signed offline lease and refreshes it automatically in the background. If your subscription expires, Pro falls back to Community behavior and your data is retained.",
    }),
  },
  {
    key: "migration",
    question: translate({
      id: "pricing.faq.migration.q",
      message: "Can I move my License Token to a new server?",
    }),
    answer: translate({
      id: "pricing.faq.migration.a",
      message:
        "Each Pro License Token binds to one active Zealot instance at a time. When migrating to a new server with a different instance ID, contact zealot@ews.im to unbind the previous deployment and receive a fresh token.",
    }),
  },
];
