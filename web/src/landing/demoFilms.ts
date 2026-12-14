import originalScript from "../../../videos/genhacks-demo/guion.es.md?url";
import spanishScript from "../../../videos/genhacks-demo/guion-narrado.es.md?url";
import { publicAsset } from "../game/assets";
import type { Language, TranslationKey } from "../i18n/translate";

export const media = publicAsset("assets/landing/");
export const filmRevision = "?cut=villa-motion";
type Chapter = { start: number; key: TranslationKey };
export const films = {
  en: {
    url: media + "demo.mp4" + filmRevision,
    duration: 138,
    script: originalScript,
    captions: media,
    chapters: [
      { start: 0, key: "landing.chapterIntro" },
      { start: 39, key: "landing.chapter1" },
      { start: 61, key: "landing.chapter2" },
      { start: 100.4, key: "landing.chapterVillage" },
      { start: 116, key: "landing.chapter3" },
    ],
  },
  es: {
    url: media + "demo-es.mp4" + filmRevision,
    duration: 171,
    script: spanishScript,
    captions: media + "demo-es.",
    chapters: [
      { start: 0, key: "landing.chapterIntro" },
      { start: 61.167, key: "landing.chapter1" },
      { start: 85.733, key: "landing.chapter2" },
      { start: 126.7, key: "landing.chapterVillage" },
      { start: 150.4, key: "landing.chapter3" },
    ],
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
