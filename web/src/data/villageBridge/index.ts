import type { VillageBridgePhase } from "../../engine/villageBridge";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

export type VillageBridgeContent = Readonly<{
  title: string;
  exitAction: string;
  workbenchLabel: string;
  progressLabel: string;
  stepLabel: string;
  stages: Readonly<Record<Exclude<VillageBridgePhase, "complete">, Readonly<{
    title: string;
    body: string;
    action: string;
    targetLabel: string;
  }>>>;
  stageNames: readonly string[];
  anchorNames: readonly string[];
  threadNames: readonly string[];
  plankNames: readonly string[];
  completedLabel: string;
  hammerMaterialLabel: string;
  threadMaterialLabel: string;
  plankMaterialLabel: string;
  successTitle: string;
  successBody: string;
  successCallout: string;
  successAction: string;
  resetAction: string;
}>;

const contentByLanguage: Record<Language, VillageBridgeContent> = {
  en: en as VillageBridgeContent,
  es: es as VillageBridgeContent,
};

export function getVillageBridgeContent(language: Language): VillageBridgeContent {
  return contentByLanguage[language];
}
