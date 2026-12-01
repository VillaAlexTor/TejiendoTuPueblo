export const DEVTOOLS_TABS = [
  "elements",
  "console",
  "sources",
  "network",
  "application",
] as const;

export type DevToolsTab = (typeof DEVTOOLS_TABS)[number];

export function isDevToolsTab(value: unknown): value is DevToolsTab {
  return DEVTOOLS_TABS.includes(value as DevToolsTab);
}
