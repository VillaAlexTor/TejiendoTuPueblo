import type { HammerPieceId } from "../../engine/hammerPuzzle";
import type { Language } from "../../i18n/translate";
import en from "./en.json";
import es from "./es.json";

export type HammerPuzzleContent = Readonly<{
  title: string;
  exitAction: string;
  instructionTitle: string;
  instructionBody: string;
  workbenchLabel: string;
  trayTitle: string;
  trayBody: string;
  progressLabel: string;
  selectedLabel: string;
  noSelection: string;
  slotNames: Readonly<Record<HammerPieceId, string>>;
  pieceNames: Readonly<Record<HammerPieceId, string>>;
  placeAction: string;
  removeAction: string;
  resetAction: string;
  selectError: string;
  wrongSlotError: string;
  successTitle: string;
  successBody: string;
  hammerName: string;
  hammerPurpose: string;
  successAction: string;
}>;

const contentByLanguage: Record<Language, HammerPuzzleContent> = {
  en: en as HammerPuzzleContent,
  es: es as HammerPuzzleContent,
};

export function getHammerPuzzleContent(language: Language): HammerPuzzleContent {
  return contentByLanguage[language];
}
