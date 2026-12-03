import type { MissionTutorCopy } from "../tutor";
import type {
  ContainmentActionId,
  RecoveryProofId,
  SessionEvidenceId,
} from "../../engine/seventhPiece";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

type ChoiceCopy = Readonly<{ label: string; body: string }>;
type SessionCopy = Readonly<{
  device: string;
  location: string;
  time: string;
  activity: string;
}>;

export type SeventhPieceContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  storyTitle: string;
  storyBody: string;
  sampleLabel: string;
  principleTitle: string;
  principleBody: string;
  lessons: readonly Readonly<{ title: string; body: string }>[];
  startAction: string;
  progressTitle: string;
  progressComplete: string;
  progressCurrent: string;
  progressPending: string;
  steps: readonly string[];
  sessionTitle: string;
  sessionBody: string;
  knownSessionTitle: string;
  suspiciousSessionTitle: string;
  deviceLabel: string;
  locationLabel: string;
  timeLabel: string;
  activityLabel: string;
  knownSession: SessionCopy;
  suspiciousSession: SessionCopy;
  sessionInstruction: string;
  sessionEvidence: Readonly<Record<SessionEvidenceId, ChoiceCopy>>;
  sessionSelectedLabel: string;
  sessionAction: string;
  sessionIncomplete: string;
  sessionIncorrect: string;
  containTitle: string;
  containBody: string;
  accountLabel: string;
  accountName: string;
  alertLabel: string;
  alertBody: string;
  containmentInstruction: string;
  containmentActions: Readonly<Record<ContainmentActionId, ChoiceCopy>>;
  containmentSelectedLabel: string;
  containmentAction: string;
  containIncomplete: string;
  containUnsafe: string;
  verifyTitle: string;
  verifyBody: string;
  beforeTitle: string;
  afterTitle: string;
  beforeRows: readonly Readonly<{ label: string; value: string }>[];
  afterRows: readonly Readonly<{ label: string; value: string }>[];
  verificationInstruction: string;
  recoveryProof: Readonly<Record<RecoveryProofId, ChoiceCopy>>;
  verificationAction: string;
  verifyIncomplete: string;
  verifyIncorrect: string;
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

const contentByLanguage: Record<Language, SeventhPieceContent> = {
  en: en as SeventhPieceContent,
  es: es as SeventhPieceContent,
};

export function getSeventhPieceContent(language: Language): SeventhPieceContent {
  return contentByLanguage[language];
}
