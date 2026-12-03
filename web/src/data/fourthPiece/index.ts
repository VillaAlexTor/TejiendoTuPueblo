import type { MissionTutorCopy } from "../tutor";
import type {
  PassphraseWordId,
  RecoveryOption,
  VaultAccountId,
} from "../../engine/fourthPiece";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

export type FourthPieceContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  storyTitle: string;
  storyBody: string;
  principleTitle: string;
  principleBody: string;
  lessons: readonly Readonly<{ title: string; body: string }>[];
  startAction: string;
  progressTitle: string;
  progressComplete: string;
  progressCurrent: string;
  progressPending: string;
  steps: readonly string[];
  auditTitle: string;
  auditBody: string;
  fingerprintLabel: string;
  lastChangedLabel: string;
  accountLabels: Readonly<Record<VaultAccountId, string>>;
  accountDetails: Readonly<
    Record<VaultAccountId, Readonly<{ fingerprint: string; changed: string }>>
  >;
  auditInstruction: string;
  auditAction: string;
  auditIncomplete: string;
  auditIncorrect: string;
  passphraseTitle: string;
  passphraseBody: string;
  passphraseRule: string;
  wordLabels: Readonly<Record<PassphraseWordId, string>>;
  selectedWordsLabel: string;
  passphraseAction: string;
  passphraseIncomplete: string;
  passphrasePersonal: string;
  mfaTitle: string;
  mfaBody: string;
  authenticatorTitle: string;
  authenticatorAccount: string;
  authenticatorCode: string;
  codeLabel: string;
  codePlaceholder: string;
  recoveryTitle: string;
  recoveryBody: string;
  recoveryOptions: Readonly<
    Record<RecoveryOption, Readonly<{ label: string; body: string }>>
  >;
  mfaAction: string;
  mfaCodeIncorrect: string;
  recoveryRequired: string;
  recoveryUnsafe: string;
  tutor: MissionTutorCopy;
  hints: readonly string[];
  successTitle: string;
  successBody: string;
  successRule: string;
  successExplanation: string;
  rewardTitle: string;
  rewardBody: string;
  successAction: string;
}>;

const contentByLanguage: Record<Language, FourthPieceContent> = {
  en: en as FourthPieceContent,
  es: es as FourthPieceContent,
};

export function getFourthPieceContent(language: Language): FourthPieceContent {
  return contentByLanguage[language];
}
