import type { MissionTutorCopy } from "../tutor";
import type {
  CloneActionId,
  CloneEvidenceId,
  PhotoClueId,
  PostAudienceId,
  PostProtectionId,
  PostTimingId,
} from "../../engine/sixthPiece";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

type ChoiceCopy = Readonly<{ label: string; body: string }>;

export type SixthPieceContent = Readonly<{
  missionTitle: string;
  difficulty: string;
  exitAction: string;
  storyTitle: string;
  storyBody: string;
  photoSampleLabel: string;
  principleTitle: string;
  principleBody: string;
  lessons: readonly Readonly<{ title: string; body: string }>[];
  startAction: string;
  progressTitle: string;
  progressComplete: string;
  progressCurrent: string;
  progressPending: string;
  steps: readonly string[];
  photoTitle: string;
  photoBody: string;
  photoInstruction: string;
  photoSelectedLabel: string;
  clueCopy: Readonly<Record<PhotoClueId, ChoiceCopy>>;
  photoAction: string;
  photoIncomplete: string;
  photoIncorrect: string;
  postTitle: string;
  postBody: string;
  postAuthor: string;
  postCaption: string;
  protectionInstruction: string;
  protectionCopy: Readonly<Record<PostProtectionId, ChoiceCopy>>;
  audienceTitle: string;
  audienceOptions: Readonly<Record<PostAudienceId, string>>;
  timingTitle: string;
  timingOptions: Readonly<Record<PostTimingId, string>>;
  postAction: string;
  postIncomplete: string;
  postUnsafe: string;
  cloneTitle: string;
  cloneBody: string;
  knownAccountTitle: string;
  suspiciousAccountTitle: string;
  handleLabel: string;
  createdLabel: string;
  historyLabel: string;
  knownAccount: Readonly<{ handle: string; created: string; history: string }>;
  suspiciousAccount: Readonly<{
    handle: string;
    created: string;
    history: string;
  }>;
  cloneEvidenceInstruction: string;
  cloneEvidenceCopy: Readonly<Record<CloneEvidenceId, ChoiceCopy>>;
  cloneActionInstruction: string;
  cloneActionCopy: Readonly<Record<CloneActionId, ChoiceCopy>>;
  cloneSubmitAction: string;
  cloneIncomplete: string;
  cloneIncorrect: string;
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

const contentByLanguage: Record<Language, SixthPieceContent> = {
  en: en as SixthPieceContent,
  es: es as SixthPieceContent,
};

export function getSixthPieceContent(language: Language): SixthPieceContent {
  return contentByLanguage[language];
}
