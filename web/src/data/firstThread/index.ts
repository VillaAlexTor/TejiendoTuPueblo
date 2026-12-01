import type { Language } from "../../i18n/translate";
import type {
  FirstThreadFileId,
  FirstThreadFragmentId,
} from "../../engine/firstThread";
import en from "./en.json";
import es from "./es.json";

export type FirstThreadSourceLine = Readonly<{
  text: string;
  fragmentId?: FirstThreadFragmentId;
  path?: FirstThreadFileId;
}>;

export type FirstThreadContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  story: string;
  principleTitle: string;
  principleBody: string;
  lessonTitle: string;
  lessonBody: string;
  requestFlow: readonly string[];
  fileRoles: readonly Readonly<{ label: string; description: string }>[];
  startAction: string;
  exitAction: string;
  workspaceTitle: string;
  missionBrief: string;
  progressLabel: string;
  inspectInstruction: string;
  inspectAction: string;
  inspectTargetLabel: string;
  devToolsPlaceholder: string;
  sourcesTreeLabel: string;
  pageRootLabel: string;
  sourceOrigin: string;
  selectFileInstruction: string;
  editorLabel: string;
  tutor: Readonly<{
    title: string;
    status: string;
    welcome: string;
    thinking: string;
    inputLabel: string;
    placeholder: string;
    sendAction: string;
    disclosure: string;
    offlineAnswer: string;
    suggestionsLabel: string;
    questionBudgetLabel: string;
    questionLimitReached: string;
    suggestions: readonly string[];
    sources: Readonly<Record<"ai" | "offline" | "cache", string>>;
  }>;
  browserAddress: string;
  page: Readonly<{
    title: string;
    heading: string;
    body: string;
    notices: readonly string[];
    footer: string;
  }>;
  files: Readonly<
    Record<
      Exclude<FirstThreadFileId, "page">,
      Readonly<{ description: string; lines: readonly FirstThreadSourceLine[] }>
    >
  >;
  fragmentLabels: Readonly<Record<FirstThreadFragmentId, string>>;
  fragmentInputLabel: string;
  fragmentPlaceholder: string;
  rememberAction: string;
  rememberedAction: string;
  fragmentError: string;
  fragmentInstructions: string;
  openPathAction: string;
  pathLabel: string;
  pathPlaceholder: string;
  pathError: string;
  hints: Readonly<Record<FirstThreadFragmentId, readonly string[]>>;
  assembledLabel: string;
  successTitle: string;
  successBody: string;
  successRule: string;
  successAction: string;
}>;

const contentByLanguage: Record<Language, FirstThreadContent> = {
  en: en as FirstThreadContent,
  es: es as FirstThreadContent,
};

export function getFirstThreadContent(language: Language): FirstThreadContent {
  return contentByLanguage[language];
}
