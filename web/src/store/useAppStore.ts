import { create } from "zustand";
import {
  AUDIO_PREFERENCE_STORAGE_KEY,
  parseAudioPreference,
  serializeAudioPreference,
} from "../engine/audioPreference";
import type { Language } from "../i18n/translate";

interface AppStore {
  language: Language;
  muted: boolean;
  started: boolean;
  setLanguage: (language: Language) => void;
  toggleMuted: () => void;
  startGame: () => void;
  returnHome: () => void;
}

function readInitialMutedState(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return parseAudioPreference(
      window.localStorage.getItem(AUDIO_PREFERENCE_STORAGE_KEY),
    ).muted;
  } catch {
    return false;
  }
}

function persistMutedState(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      AUDIO_PREFERENCE_STORAGE_KEY,
      serializeAudioPreference({ muted }),
    );
  } catch {
    // Muting still applies to the current session when storage is unavailable.
  }
}

export const useAppStore = create<AppStore>((set) => ({
  language: "en",
  muted: readInitialMutedState(),
  started: false,
  setLanguage: (language) => {
    document.documentElement.lang = language;
    set({ language });
  },
  toggleMuted: () =>
    set((state) => {
      const muted = !state.muted;
      persistMutedState(muted);
      return { muted };
    }),
  startGame: () => set({ started: true }),
  returnHome: () => set({ started: false }),
}));
