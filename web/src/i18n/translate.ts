import en from "./en.json";
import es from "./es.json";

export type Language = "es" | "en";
export type TranslationKey = keyof typeof es;

const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  es,
  en,
};

export function t(language: Language, key: TranslationKey): string {
  return dictionaries[language][key];
}

export function getTranslationKeys(language: Language): string[] {
  return Object.keys(dictionaries[language]).sort();
}
