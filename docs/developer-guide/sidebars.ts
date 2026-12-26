import type { SidebarItemConfig } from "@docusaurus/plugin-content-docs";

const sidebars: SidebarItemConfig[] = [
  {
    label: "Getting Started",
    type: "doc",
    id: "developer-guide/index",
  },
  {
    collapsible: false,
    label: "SDKs",
    type: "category",
    link: {
      type: "generated-index",
    },
    items: ["developer-guide/sdk/ios", "developer-guide/sdk/android"],
  },
  {
    collapsible: false,
    label: "fastlane plugins",
    type: "category",
    link: {
      type: "doc",
      id: "developer-guide/fastlane",
    },
    items: [
      "developer-guide/fastlane/zealot",
      "developer-guide/fastlane/zealot_version_check",
      "developer-guide/fastlane/zealot_debug_file"
    ],
  },
  {
    label: "API",
    type: "doc",
    id: "developer-guide/api",
  },
  {
    label: "MCP",
    type: "doc",
    id: "developer-guide/mcp",
  },
  {
    collapsible: true,
    label: "Contributing",
    type: "category",
    link: {
      type: "doc",
      id: "developer-guide/contributing",
    },
    items: [
      {
        collapsible: false,
        label: "Local Development",
        type: "category",
        link: {
          type: "generated-index",
        },
        items: [
          "developer-guide/local-development/devcontainer",
          "developer-guide/local-development/source-code",
        ],
      },
    ],
  },
];

export default sidebars;
