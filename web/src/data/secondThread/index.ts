import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

export type SecondThreadContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  story: string;
  principleTitle: string;
  principleBody: string;
  lessonTitle: string;
  lessonBody: string;
  lessonSteps: readonly Readonly<{ title: string; body: string }>[];
  startAction: string;
  exitAction: string;
  workspaceTitle: string;
  missionBrief: string;
  progressLabel: string;
  steps: readonly string[];
  browserAddress: string;
  pageTitle: string;
  pageHeading: string;
  pageBody: string;
  roleLabel: string;
  guestRole: string;
  adminRole: string;
  lockedLabel: string;
  inspectAction: string;
  storageTitle: string;
  storageDescription: string;
  cookieNameLabel: string;
  cookieValueLabel: string;
  cookieName: string;
  decodeAction: string;
  decodedTitle: string;
  decodedDescription: string;
  editorLabel: string;
  editorHint: string;
  saveAction: string;
  refreshAction: string;
  invalidJSON: string;
  savedMessage: string;
  deniedMessage: string;
  hintTitle: string;
  hints: readonly string[];
  assembledLabel: string;
  successTitle: string;
  successBody: string;
  successRule: string;
  successExplanation: string;
  successAction: string;
}>;

const contentByLanguage: Record<Language, SecondThreadContent> = {
  en: en as SecondThreadContent,
  es: es as SecondThreadContent,
};

export function getSecondThreadContent(
  language: Language,
): SecondThreadContent {
  return contentByLanguage[language];
}
