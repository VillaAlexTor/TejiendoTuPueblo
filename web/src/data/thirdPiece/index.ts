import type {
  DeviceLockChoice,
  DevicePermission,
} from "../../engine/thirdPiece";
import type { Language } from "../../i18n/translate";
import type { MissionTutorCopy } from "../tutor";
import en from "./en.json";
import es from "./es.json";

export type ThirdPieceContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  storyTitle: string;
  storyBody: string;
  principleTitle: string;
  principleBody: string;
  lessons: readonly Readonly<{ title: string; body: string }>[];
  startAction: string;
  tabletTitle: string;
  tabletSubtitle: string;
  checklistTitle: string;
  completeLabel: string;
  pendingLabel: string;
  updateTitle: string;
  updateBody: string;
  updateVersion: string;
  updateAction: string;
  updatedLabel: string;
  lockTitle: string;
  lockBody: string;
  lockOptions: Readonly<
    Record<DeviceLockChoice, Readonly<{ label: string; body: string }>>
  >;
  permissionsTitle: string;
  permissionsBody: string;
  appName: string;
  permissionLabels: Readonly<Record<DevicePermission, string>>;
  permissionAllowed: string;
  permissionBlocked: string;
  backupTitle: string;
  backupBody: string;
  backupToggle: string;
  reviewAction: string;
  needsReviewError: string;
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

const contentByLanguage: Record<Language, ThirdPieceContent> = {
  en: en as ThirdPieceContent,
  es: es as ThirdPieceContent,
};

export function getThirdPieceContent(language: Language): ThirdPieceContent {
  return contentByLanguage[language];
}
