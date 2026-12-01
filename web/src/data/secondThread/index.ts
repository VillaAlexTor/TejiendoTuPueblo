import type { Language } from "../../i18n/translate";
import type { MissionTutorCopy } from "../tutor";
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
  tutor: MissionTutorCopy;
  browserAddress: string;
  pageTitle: string;
  pageHeading: string;
  pageBody: string;
  roleLabel: string;
  guestRole: string;
  adminRole: string;
  lockedLabel: string;
  inspectInstruction: string;
  inspectAction: string;
  devToolsPlaceholder: string;
  storageRootLabel: string;
  localStorageLabel: string;
  sessionStorageLabel: string;
  cookiesLabel: string;
  cookieOrigin: string;
  storageTitle: string;
  storageDescription: string;
  cookieTableLabel: string;
  selectCookieInstruction: string;
  cookieNameLabel: string;
  cookieValueLabel: string;
  cookieDomainLabel: string;
  cookiePathLabel: string;
  cookieExpiresLabel: string;
  cookieSizeLabel: string;
  cookieHttpOnlyLabel: string;
  cookieSecureLabel: string;
  cookieSameSiteLabel: string;
  cookiePriorityLabel: string;
  cookieName: string;
  cookieDomain: string;
  cookiePath: string;
  cookieExpires: string;
  cookieHttpOnly: string;
  cookieSecure: string;
  cookieSameSite: string;
  cookiePriority: string;
  copyCookieAction: string;
  copiedMessage: string;
  openDecoderAction: string;
  decoderAddress: string;
  decoderPageTitle: string;
  decoderHeading: string;
  decoderBody: string;
  decoderInputLabel: string;
  decoderInputPlaceholder: string;
  decodeAction: string;
  invalidBase64: string;
  decodedTitle: string;
  decodedDescription: string;
  editorLabel: string;
  editorHint: string;
  encodeAction: string;
  encodedLabel: string;
  copyEncodedAction: string;
  copiedEncodedMessage: string;
  returnToPantryAction: string;
  cookieDraftLabel: string;
  cookieDraftHint: string;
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
