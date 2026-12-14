import englishScript from "../../../videos/genhacks-demo/script.en.md?url";
import spanishScript from "../../../videos/genhacks-demo/guion-narrado.es.md?url";
import { publicAsset } from "../game/assets";
import type { Language, TranslationKey } from "../i18n/translate";

export const media = publicAsset("assets/landing/");
export const filmRevision = "?cut=villa-bilingual";
type Chapter = { start: number; key: TranslationKey };
const timeline = {
  duration: 171,
  chapters: [
    { start: 0, key: "landing.chapterIntro" },
    { start: 61.167, key: "landing.chapter1" },
    { start: 85.733, key: "landing.chapter2" },
    { start: 126.7, key: "landing.chapterVillage" },
    { start: 150.4, key: "landing.chapter3" },
  ] satisfies Chapter[],
};
export const films = {
  en: {
    ...timeline,
    url: media + "demo.mp4" + filmRevision,
    script: englishScript,
    captions: media,
  },
  es: {
    ...timeline,
    url: media + "demo-es.mp4" + filmRevision,
    script: spanishScript,
    captions: media + "demo-es.",
  },
} satisfies Record<
  Language,
  {
    url: string;
    duration: number;
    script: string;
    captions: string;
    chapters: Chapter[];
  }
>;

export function chapterAt(chapters: readonly Chapter[], seconds: number) {
  const next = chapters.findIndex((item) => item.start > seconds);
  return next < 0 ? chapters.length - 1 : Math.max(0, next - 1);
}

export function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}

export function demoLength(language: Language) {
  return clock(films[language].duration);
}
