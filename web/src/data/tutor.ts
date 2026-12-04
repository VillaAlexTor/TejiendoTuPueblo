import type { HintTutorSource } from "../api/hintTutor";

export type MissionTutorCopy = Readonly<{
  title: string;
  status: string;
  welcome: string;
  thinking: string;
  inputLabel: string;
  placeholder: string;
  sendAction: string;
  offlineAnswer: string;
  suggestionsLabel: string;
  suggestions: readonly string[];
  sources: Readonly<Record<HintTutorSource, string>>;
}>;
