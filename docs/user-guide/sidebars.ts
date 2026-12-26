import type { SidebarItemConfig } from "@docusaurus/plugin-content-docs";

const sidebars: SidebarItemConfig[] = [
  {
    label: "Getting Started",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: [
      "user-guide/index",
      "user-guide/interface-basics",
      "user-guide/quickstart",
      "user-guide/dashboard",
    ],
  },
  {
    label: "Organizations and Access",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: [
      "user-guide/organizations",
      "user-guide/collaborators",
      "user-guide/administrator/permissions",
      "user-guide/administrator/users",
      "user-guide/user_settings",
    ],
  },
  {
    label: "Apps",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: [
      "user-guide/apps/create",
      "user-guide/apps/schemes-channels",
      "user-guide/apps/upload",
      "user-guide/apps/supported-formats",
      "user-guide/apps/detail",
      "user-guide/apps/index",
      "user-guide/apps/archive",
    ],
  },
  {
    label: "Debug Files",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: [
      "user-guide/debug-files/index",
      "user-guide/debug-files/upload",
      "user-guide/debug-files/review",
    ],
  },
  {
    label: "Webhooks",
    type: "category",
    link: {
      type: "doc",
      id: "user-guide/webhooks",
    },
    items: [
      "user-guide/webhooks/slack",
      "user-guide/webhooks/discord",
      "user-guide/webhooks/feishu",
      "user-guide/webhooks/dingtalk",
      "user-guide/webhooks/wecom",
    ],
  },
  {
    label: "Toolkits",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: ["user-guide/toolkits/teardown", "user-guide/toolkits/fetch-udid"],
  },
  {
    label: "Administration",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: [
      "user-guide/administrator/settings",
      "user-guide/administrator/backup",
      "user-guide/administrator/apple-team",
      {
        label: "Monitoring",
        type: "category",
        link: {
          type: "generated-index",
        },
        items: [
          "user-guide/administrator/monitoring/system-info",
          "user-guide/administrator/monitoring/logging",
          "user-guide/administrator/monitoring/background-jobs",
          "user-guide/administrator/monitoring/database-analytics",
        ],
      },
    ],
  },
  {
    value: "<hr />",
    type: "html",
  },
  {
    label: "Pro",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: [
      "user-guide/pro/organizations",
      "user-guide/pro/organization-settings",
      "user-guide/pro/license",
      "user-guide/pro/native-parser",
    ],
  },
  {
    value: "<hr />",
    type: "html",
  },
  {
    label: "Reference",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: [
      "user-guide/best_practices",
      "user-guide/qa",
      "user-guide/changelog",
      "user-guide/credits",
    ],
  },
];

export default sidebars;
