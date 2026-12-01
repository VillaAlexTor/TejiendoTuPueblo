import type { Language } from "../../i18n/translate";
import type { DevToolsTab } from "../../engine/devTools";
import en from "./en.json";
import es from "./es.json";

export type DevToolsContent = Readonly<{
  title: string;
  closeAction: string;
  tabs: Readonly<Record<DevToolsTab, string>>;
  inactivePanel: string;
}>;

const contentByLanguage: Record<Language, DevToolsContent> = {
  en: en as DevToolsContent,
  es: es as DevToolsContent,
};

export function getDevToolsContent(language: Language): DevToolsContent {
  return contentByLanguage[language];
}
