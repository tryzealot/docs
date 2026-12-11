export type CompareState = "yes" | "partly" | "no" | "info";

export interface CompareCell {
  state: CompareState;
  textId: string;
  text: string;
}

export interface CompareDimension {
  key: string;
  labelId: string;
  label: string;
}

export interface CompareValue {
  zealot: CompareCell;
  other: CompareCell;
}

export interface CompareFaq {
  questionId: string;
  question: string;
  answerId: string;
  answer: string;
}

export interface CompareSource {
  label: string;
  url: string;
}

export interface Comparison {
  slug: string;
  name: string;
  type: CompareCell;
  bestFor: CompareCell;
  taglineId: string;
  tagline: string;
  shortAnswerId: string;
  shortAnswer: string;
  values: Record<string, CompareValue>;
  chooseZealot: CompareCell[];
  chooseOther: CompareCell[];
  chooseOtherTitle?: { id: string; text: string };
  faqs: CompareFaq[];
  sources: CompareSource[];
}

export const compareCheckedDate = "2026-12-10";

export const compareDimensions: CompareDimension[] = [
  { key: "deployment", labelId: "compare.dimension.deployment", label: "Deployment" },
  { key: "license", labelId: "compare.dimension.license", label: "License" },
  { key: "platforms", labelId: "compare.dimension.platforms", label: "Platforms" },
  { key: "channels", labelId: "compare.dimension.channels", label: "Channels & versions" },
  { key: "install", labelId: "compare.dimension.install", label: "Install page & QR" },
  { key: "devices", labelId: "compare.dimension.devices", label: "iOS UDID & devices" },
  { key: "api", labelId: "compare.dimension.api", label: "REST API & CLI" },
  { key: "ci", labelId: "compare.dimension.ci", label: "fastlane & CI" },
  { key: "webhooks", labelId: "compare.dimension.webhooks", label: "Webhook notifications" },
  { key: "sdk", labelId: "compare.dimension.sdk", label: "In-app update SDK" },
  { key: "teams", labelId: "compare.dimension.teams", label: "Teams & access control" },
  { key: "data", labelId: "compare.dimension.data", label: "Where builds are stored" },
  { key: "diagnostics", labelId: "compare.dimension.diagnostics", label: "Crash diagnostics" },
  { key: "teardown", labelId: "compare.dimension.teardown", label: "Package analysis" },
  { key: "limits", labelId: "compare.dimension.limits", label: "Tester & storage limits" },
  { key: "pricing", labelId: "compare.dimension.pricing", label: "Pricing model" },
];

export interface CompareGroup {
  key: string;
  labelId: string;
  label: string;
  dimensions: string[];
}

export const compareGroups: CompareGroup[] = [
  {
    key: "setup",
    labelId: "compare.group.setup",
    label: "Deployment & license",
    dimensions: ["deployment", "license", "data", "pricing"],
  },
  {
    key: "distribution",
    labelId: "compare.group.distribution",
    label: "Distribution",
    dimensions: ["platforms", "channels", "install", "devices", "limits"],
  },
  {
    key: "developer",
    labelId: "compare.group.developer",
    label: "Developer integration",
    dimensions: ["api", "ci", "webhooks", "sdk", "teardown"],
  },
  {
    key: "operations",
    labelId: "compare.group.operations",
    label: "Teams & diagnostics",
    dimensions: ["teams", "diagnostics"],
  },
];

export type CompareWinner = "zealot" | "other" | "tie";

export const compareWinners: Record<string, Record<string, CompareWinner>> = {
  appcircle: {
    deployment: "zealot", license: "zealot", data: "zealot", pricing: "zealot",
    platforms: "zealot", channels: "zealot", install: "tie", devices: "other", limits: "zealot",
    api: "zealot", ci: "other", webhooks: "tie", sdk: "other", teardown: "zealot",
    teams: "other", diagnostics: "tie",
  },
  pgyer: {
    deployment: "zealot", license: "zealot", data: "zealot", pricing: "zealot",
    platforms: "zealot", channels: "zealot", install: "other", devices: "zealot", limits: "zealot",
    api: "zealot", ci: "tie", webhooks: "zealot", sdk: "zealot", teardown: "zealot",
    teams: "tie", diagnostics: "tie",
  },
  "app-space": {
    deployment: "tie", license: "tie", data: "tie", pricing: "tie",
    platforms: "zealot", channels: "zealot", install: "tie", devices: "zealot", limits: "zealot",
    api: "zealot", ci: "zealot", webhooks: "zealot", sdk: "other", teardown: "zealot",
    teams: "zealot", diagnostics: "other",
  },
  "firebase-app-distribution": {
    deployment: "zealot", license: "zealot", data: "zealot", pricing: "tie",
    platforms: "zealot", channels: "zealot", install: "zealot", devices: "tie", limits: "zealot",
    api: "tie", ci: "tie", webhooks: "zealot", sdk: "tie", teardown: "zealot",
    teams: "zealot", diagnostics: "other",
  },
  deploygate: {
    deployment: "zealot", license: "zealot", data: "zealot", pricing: "zealot",
    platforms: "zealot", channels: "zealot", install: "tie", devices: "tie", limits: "zealot",
    api: "zealot", ci: "tie", webhooks: "zealot", sdk: "zealot", teardown: "zealot",
    teams: "other", diagnostics: "other",
  },
  "app-center": {
    deployment: "zealot", license: "zealot", data: "zealot", pricing: "tie",
    platforms: "zealot", channels: "zealot", install: "zealot", devices: "other", limits: "zealot",
    api: "tie", ci: "other", webhooks: "zealot", sdk: "tie", teardown: "zealot",
    teams: "other", diagnostics: "other",
  },
};
