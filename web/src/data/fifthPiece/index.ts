import type { MissionTutorCopy } from "../tutor";
import type {
  CertificateEvidenceId,
  ConnectionOptionId,
  DowngradeActionId,
  RelayFixId,
} from "../../engine/fifthPiece";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

export type FifthPieceContent = Readonly<{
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
  addressTitle: string;
  addressBody: string;
  addressInstruction: string;
  addressOptions: Readonly<
    Record<
      ConnectionOptionId,
      Readonly<{
        label: string;
        address: string;
        transport: string;
        identity: string;
      }>
    >
  >;
  transportLabel: string;
  identityLabel: string;
  addressAction: string;
  addressRequired: string;
  addressUnsafe: string;
  certificateTitle: string;
  certificateBody: string;
  certificatePanelTitle: string;
  certificateSubjectLabel: string;
  certificateSubject: string;
  certificateIssuerLabel: string;
  certificateIssuer: string;
  certificateValidityLabel: string;
  certificateValidity: string;
  certificateInstruction: string;
  certificateEvidence: Readonly<
    Record<CertificateEvidenceId, Readonly<{ label: string; body: string }>>
  >;
  certificateAction: string;
  certificateIncomplete: string;
  certificateIncorrect: string;
  downgradeTitle: string;
  downgradeBody: string;
  traceTitle: string;
  pageRequestLabel: string;
  pageRequest: string;
  formRequestLabel: string;
  formRequest: string;
  payloadLabel: string;
  payloadValue: string;
  downgradeInstruction: string;
  downgradeActions: Readonly<
    Record<DowngradeActionId, Readonly<{ label: string; body: string }>>
  >;
  downgradeAction: string;
  downgradeRequired: string;
  downgradeUnsafe: string;
  repairTitle: string;
  repairBody: string;
  repairInstruction: string;
  relayFixes: Readonly<
    Record<RelayFixId, Readonly<{ label: string; body: string }>>
  >;
  repairAction: string;
  repairIncomplete: string;
  repairIncorrect: string;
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

const contentByLanguage: Record<Language, FifthPieceContent> = {
  en: en as FifthPieceContent,
  es: es as FifthPieceContent,
};

export function getFifthPieceContent(language: Language): FifthPieceContent {
  return contentByLanguage[language];
}
