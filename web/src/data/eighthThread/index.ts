import type { MissionTutorCopy } from "../tutor";
import type {
  BackupId,
  IncidentActionId,
  RansomEvidenceId,
} from "../../engine/eighthThread";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

type ChoiceCopy = Readonly<{ label: string; body: string }>;
type BackupCopy = Readonly<{
  name: string;
  date: string;
  location: string;
  connection: string;
  verification: string;
}>;

export type EighthThreadContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  storyTitle: string;
  storyBody: string;
  sampleLabel: string;
  principleTitle: string;
  principleBody: string;
  lessonPoints: readonly string[];
  startAction: string;
  progressTitle: string;
  progressComplete: string;
  progressCurrent: string;
  progressPending: string;
  steps: readonly string[];
  evidenceTitle: string;
  evidenceBody: string;
  evidenceInstruction: string;
  incidentFiles: readonly string[];
  evidenceSelectedLabel: string;
  evidence: Readonly<Record<RansomEvidenceId, ChoiceCopy>>;
  evidenceAction: string;
  evidenceIncomplete: string;
  evidenceIncorrect: string;
  responseTitle: string;
  responseBody: string;
  responseInstruction: string;
  responseQueueTitle: string;
  responseQueueEmpty: string;
  responseRemoveAction: string;
  responseClearAction: string;
  responseActions: Readonly<Record<IncidentActionId, ChoiceCopy>>;
  responseAction: string;
  responseIncomplete: string;
  responseIncorrect: string;
  restoreTitle: string;
  restoreBody: string;
  restoreInstruction: string;
  backupDateLabel: string;
  backupLocationLabel: string;
  backupConnectionLabel: string;
  backupVerificationLabel: string;
  backups: Readonly<Record<BackupId, BackupCopy>>;
  restoreAction: string;
  backupRequired: string;
  backupUnsafe: string;
  tutor: MissionTutorCopy;
  hints: readonly string[];
  successTitle: string;
  successBody: string;
  successRule: string;
  successExplanation: string;
  rewardTitle: string;
  rewardBody: string;
  celebrationLabel: string;
  successAction: string;
}>;

const contentByLanguage: Record<Language, EighthThreadContent> = {
  en: en as EighthThreadContent,
  es: es as EighthThreadContent,
};

export function getEighthThreadContent(language: Language): EighthThreadContent {
  return contentByLanguage[language];
}
