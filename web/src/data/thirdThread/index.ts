import type { ThirdThreadDefenseId } from "../../engine/thirdThread";
import type { Language } from "../../i18n/translate";
import type { MissionTutorCopy } from "../tutor";
import en from "./en.json";
import es from "./es.json";

export type ThirdThreadContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  elderName: string;
  storyTitle: string;
  storyBody: string;
  witnessQuote: string;
  principleTitle: string;
  principleBody: string;
  lessonTitle: string;
  lessonBody: string;
  lessonSteps: readonly Readonly<{ title: string; body: string }>[];
  startAction: string;
  workbenchTitle: string;
  workbenchIntro: string;
  accountLabel: string;
  accountValue: string;
  saltLabel: string;
  formatLabel: string;
  formatValue: string;
  hashLabel: string;
  clueTitle: string;
  clueBody: string;
  candidateLabel: string;
  candidatePlaceholder: string;
  candidateHint: string;
  compareAction: string;
  attemptsLabel: string;
  noAttempts: string;
  attemptedHashLabel: string;
  chooseCandidateError: string;
  hashUnavailableError: string;
  mismatchError: string;
  defenseTitle: string;
  defenseIntro: string;
  defenseMatchedLabel: string;
  defenseLegend: string;
  defenses: Readonly<Record<ThirdThreadDefenseId, string>>;
  defenseAction: string;
  chooseTwoDefensesError: string;
  wrongDefenseError: string;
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

const contentByLanguage: Record<Language, ThirdThreadContent> = {
  en: en as ThirdThreadContent,
  es: es as ThirdThreadContent,
};

export function getThirdThreadContent(language: Language): ThirdThreadContent {
  return contentByLanguage[language];
}
