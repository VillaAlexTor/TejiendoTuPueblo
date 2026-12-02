import type {
  CiaPillar,
  FourthThreadIncidentId,
  FourthThreadQueryOption,
  FourthThreadValueOption,
} from "../../engine/fourthThread";
import type { Language } from "../../i18n/translate";
import type { MissionTutorCopy } from "../tutor";
import en from "./en.json";
import es from "./es.json";

type IncidentCopy = Readonly<{ title: string; evidence: string }>;
type RepairChoiceCopy = Readonly<{ label: string; body: string }>;

export type FourthThreadContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  archivistName: string;
  storyTitle: string;
  storyBody: string;
  witnessQuote: string;
  principleTitle: string;
  principleBody: string;
  pillars: Readonly<
    Record<CiaPillar, Readonly<{ label: string; body: string }>>
  >;
  lessonTitle: string;
  lessonBody: string;
  lessonSteps: readonly Readonly<{ title: string; body: string }>[];
  startAction: string;
  triageTitle: string;
  triageIntro: string;
  incidents: Readonly<Record<FourthThreadIncidentId, IncidentCopy>>;
  triageLegend: string;
  triageAction: string;
  classifyEveryIncidentError: string;
  incorrectClassificationError: string;
  repairTitle: string;
  repairIntro: string;
  vulnerableTitle: string;
  vulnerableCode: string;
  queryLegend: string;
  queryHelp: string;
  queryOptions: Readonly<Record<FourthThreadQueryOption, RepairChoiceCopy>>;
  valueLegend: string;
  valueHelp: string;
  valueOptions: Readonly<Record<FourthThreadValueOption, RepairChoiceCopy>>;
  runTestsAction: string;
  chooseQueryError: string;
  chooseValuesError: string;
  repairIncompleteError: string;
  verificationTitle: string;
  verificationIntro: string;
  verificationTests: Readonly<{
    validLogin: string;
    untrustedInputIsData: string;
    wrongPasswordRejected: string;
  }>;
  passedLabel: string;
  failedLabel: string;
  verificationRule: string;
  sealAction: string;
  tutor: MissionTutorCopy;
  hints: readonly string[];
  successTitle: string;
  successBody: string;
  successRule: string;
  successExplanation: string;
  threadRewardTitle: string;
  threadRewardBody: string;
  puzzleRewardTitle: string;
  puzzleRewardBody: string;
  successAction: string;
}>;

const contentByLanguage: Record<Language, FourthThreadContent> = {
  en: en as FourthThreadContent,
  es: es as FourthThreadContent,
};

export function getFourthThreadContent(
  language: Language,
): FourthThreadContent {
  return contentByLanguage[language];
}
