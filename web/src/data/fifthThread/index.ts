import type {
  EmailClassification,
  FifthThreadEmailId,
} from "../../engine/fifthThread";
import type { Language } from "../../i18n/translate";
import type { MissionTutorCopy } from "../tutor";
import en from "./en.json";
import es from "./es.json";

export type FifthThreadEmailCopy = Readonly<{
  senderName: string;
  senderAddress: string;
  subject: string;
  received: string;
  body: readonly string[];
  attachment?: string;
  correctClassification: EmailClassification;
  explanation: string;
  tutorEvidence: Readonly<{
    senderDomain: string;
    signals: readonly string[];
  }>;
}>;

export type FifthThreadContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  storyTitle: string;
  storyBody: string;
  principleTitle: string;
  principleBody: string;
  recommendationsTitle: string;
  recommendations: readonly string[];
  startAction: string;
  inboxTitle: string;
  inboxSubtitle: string;
  mailAddress: string;
  progressLabel: string;
  messageLabel: string;
  fromLabel: string;
  subjectLabel: string;
  attachmentLabel: string;
  legitimateAction: string;
  suspiciousAction: string;
  correctTitle: string;
  incorrectTitle: string;
  nextAction: string;
  retryAction: string;
  emails: Readonly<Record<FifthThreadEmailId, FifthThreadEmailCopy>>;
  tutor: MissionTutorCopy;
  hints: readonly string[];
  successTitle: string;
  successBody: string;
  successRule: string;
  successExplanation: string;
  threadRewardTitle: string;
  threadRewardBody: string;
  successAction: string;
}>;

const contentByLanguage: Record<Language, FifthThreadContent> = {
  en: en as FifthThreadContent,
  es: es as FifthThreadContent,
};

export function getFifthThreadContent(language: Language): FifthThreadContent {
  return contentByLanguage[language];
}
