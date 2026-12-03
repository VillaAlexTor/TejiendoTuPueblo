import type { MissionTutorCopy } from "../tutor";
import type {
  PaymentEvidenceId,
  QrDecisionId,
  StallClueId,
} from "../../engine/seventhThread";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

type ChoiceCopy = Readonly<{ label: string; body: string }>;
type PaymentIdentity = Readonly<{
  merchant: string;
  recipient: string;
  merchantCode: string;
  amount: string;
  reason: string;
}>;

export type SeventhThreadContent = Readonly<{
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
  stallTitle: string;
  stallBody: string;
  stallInstruction: string;
  stallSelectedLabel: string;
  stallClues: Readonly<Record<StallClueId, ChoiceCopy>>;
  stallAction: string;
  stallIncomplete: string;
  stallIncorrect: string;
  paymentTitle: string;
  paymentBody: string;
  expectedTitle: string;
  scannedTitle: string;
  merchantLabel: string;
  recipientLabel: string;
  merchantCodeLabel: string;
  amountLabel: string;
  reasonLabel: string;
  expectedPayment: PaymentIdentity;
  scannedPayment: PaymentIdentity;
  paymentInstruction: string;
  paymentEvidence: Readonly<Record<PaymentEvidenceId, ChoiceCopy>>;
  paymentAction: string;
  paymentIncomplete: string;
  paymentIncorrect: string;
  decisionTitle: string;
  decisionBody: string;
  decisionInstruction: string;
  decisions: Readonly<Record<QrDecisionId, ChoiceCopy>>;
  decisionAction: string;
  decisionRequired: string;
  decisionUnsafe: string;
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

const contentByLanguage: Record<Language, SeventhThreadContent> = {
  en: en as SeventhThreadContent,
  es: es as SeventhThreadContent,
};

export function getSeventhThreadContent(language: Language): SeventhThreadContent {
  return contentByLanguage[language];
}
