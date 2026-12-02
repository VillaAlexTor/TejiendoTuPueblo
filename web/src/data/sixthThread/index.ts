import type { Language } from "../../i18n/translate";
import type { MissionTutorCopy } from "../tutor";
import en from "./en.json";
import es from "./es.json";

export type SixthThreadContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  storyTitle: string;
  storyBody: string;
  principleTitle: string;
  principleBody: string;
  lessonTitle: string;
  lessonPoints: readonly string[];
  startAction: string;
  chatTitle: string;
  chatStatus: string;
  senderName: string;
  senderRole: string;
  message: string;
  messageTime: string;
  requestTitle: string;
  amountLabel: string;
  amountValue: string;
  sourceLabel: string;
  sourceValue: string;
  inspectContactAction: string;
  inspectPaymentAction: string;
  contactDetailTitle: string;
  contactDetailBody: string;
  paymentDetailTitle: string;
  paymentDetailBody: string;
  sendAction: string;
  verifyAction: string;
  wrongTitle: string;
  wrongBody: string;
  retryAction: string;
  verificationTitle: string;
  verificationBody: string;
  verificationReply: string;
  protectAction: string;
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

const contentByLanguage: Record<Language, SixthThreadContent> = {
  en: en as SixthThreadContent,
  es: es as SixthThreadContent,
};

export function getSixthThreadContent(language: Language): SixthThreadContent {
  return contentByLanguage[language];
}
