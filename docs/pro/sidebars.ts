import type { SidebarItemConfig } from "@docusaurus/plugin-content-docs";

const sidebars: SidebarItemConfig[] = [
  {
    label: "Zealot Pro",
    type: "category",
    collapsible: false,
    link: {
      type: "generated-index",
    },
    items: [
      "pro/organizations",
      "pro/organization-settings",
      "pro/organization-api",
      "pro/license-and-parser",
    ],
  },
];

export default sidebars;
