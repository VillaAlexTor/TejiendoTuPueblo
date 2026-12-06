import { create } from "zustand";
import {
  AUDIO_PREFERENCE_STORAGE_KEY,
  parseAudioPreference,
  serializeAudioPreference,
} from "../engine/audioPreference";
import {
  applyCommunityTrustMistake,
  COMMUNITY_TRUST_STORAGE_KEY,
  createCommunityTrustState,
  parseCommunityTrustState,
  serializeCommunityTrustState,
  type CommunityTrustState,
} from "../engine/communityTrust";
import type { Language } from "../i18n/translate";

interface AppStore {
  language: Language;
  muted: boolean;
  started: boolean;
  communityTrust: CommunityTrustState;
  trustPenaltyEvent: number;
  lastTrustLoss: number;
  setLanguage: (language: Language) => void;
  toggleMuted: () => void;
  recordTrustMistake: () => void;
  startGame: () => void;
  returnHome: () => void;
}

const languageStorageKey = "tejiendo-tu-pueblo:language:v1";

function readInitialLanguage(): Language {
  try {
    return window.localStorage.getItem(languageStorageKey) === "es"
      ? "es"
      : "en";
  } catch {
    return "en";
  }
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

function readInitialCommunityTrust(): CommunityTrustState {
  if (typeof window === "undefined") return createCommunityTrustState();
  try {
    return parseCommunityTrustState(
      window.localStorage.getItem(COMMUNITY_TRUST_STORAGE_KEY),
    );
  } catch {
    return createCommunityTrustState();
  }
}

function persistCommunityTrust(state: CommunityTrustState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      COMMUNITY_TRUST_STORAGE_KEY,
      serializeCommunityTrustState(state),
    );
  } catch {
    // Trust still updates for the current session when storage is unavailable.
  }
}

export const useAppStore = create<AppStore>((set) => ({
  language: readInitialLanguage(),
  muted: readInitialMutedState(),
  started: false,
  communityTrust: readInitialCommunityTrust(),
  trustPenaltyEvent: 0,
  lastTrustLoss: 0,
  setLanguage: (language) => {
    try {
      window.localStorage.setItem(languageStorageKey, language);
    } catch {
      // The selection still applies when browser storage is unavailable.
    }
    set({ language });
  },
  toggleMuted: () =>
    set((state) => {
      const muted = !state.muted;
      persistMutedState(muted);
      return { muted };
    }),
  recordTrustMistake: () =>
    set((state) => {
      const communityTrust = applyCommunityTrustMistake(state.communityTrust);
      const lastTrustLoss = state.communityTrust.value - communityTrust.value;
      persistCommunityTrust(communityTrust);
      return {
        communityTrust,
        trustPenaltyEvent: state.trustPenaltyEvent + 1,
        lastTrustLoss,
      };
    }),
  startGame: () => set({ started: true }),
  returnHome: () => set({ started: false }),
}));
