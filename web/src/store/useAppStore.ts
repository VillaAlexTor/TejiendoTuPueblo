import { create } from "zustand";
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

export const useAppStore = create<AppStore>((set) => ({
  language: "en",
  muted: false,
  started: false,
  setLanguage: (language) => {
    document.documentElement.lang = language;
    set({ language });
  },
  toggleMuted: () => set((state) => ({ muted: !state.muted })),
  startGame: () => set({ started: true }),
  returnHome: () => set({ started: false }),
}));
