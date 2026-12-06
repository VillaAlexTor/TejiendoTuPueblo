export function publicAsset(path: string): string {
  return import.meta.env.BASE_URL + path;
}

export const BRAND_ASSETS = {
  floatingHome: publicAsset("assets/brand/floating-home-lock.png"),
  floatingHomeOpen: publicAsset("assets/brand/floating-home-lock-open.png"),
  sky: publicAsset("assets/brand/sky-hero.webp"),
} as const;

export const CHARACTER_ASSETS = {
  full: publicAsset("assets/character/villa-walk.png"),
  fullAlternate: publicAsset("assets/character/villa-walk-alt.png"),
  base: publicAsset("assets/character/villa-base.png"),
  blink: publicAsset("assets/character/villa-blink.png"),
  talk1: publicAsset("assets/character/villa-talk-1.png"),
  talk2: publicAsset("assets/character/villa-talk-2.png"),
} as const;

export const AUDIO_ASSETS = {
  titleMusic: publicAsset("audio/runner-corp.mp3"),
  doorOpen: publicAsset("audio/door-opening.mp3"),
  doorZoom: publicAsset("audio/door-zoom-whoosh.mp3"),
} as const;
