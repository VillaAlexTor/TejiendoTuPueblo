import type { CampaignStop } from "../engine/campaign";
import type { TranslationKey } from "../i18n/translate";

type ObjectivePrefix = {
  [K in TranslationKey]: K extends `${infer P}.title`
    ? `${P}.body` extends TranslationKey
      ? P
      : never
    : never;
}[TranslationKey];

type Destination = {
  style: string;
  copy: ObjectivePrefix;
  place: TranslationKey;
  route?: { className: string; labelKey: TranslationKey };
};

export const destinations: Record<CampaignStop, Destination> = {
  "first-thread": {
    style: "first",
    copy: "game.objective",
    place: "entry.place.firstThread",
    route: { className: "green", labelKey: "game.route.thread1" },
  },
  "second-thread": {
    style: "second",
    copy: "game.objective.second",
    place: "entry.place.secondThread",
    route: { className: "mint", labelKey: "game.route.thread2" },
  },
  "third-thread": {
    style: "third",
    copy: "game.objective.third",
    place: "entry.place.thirdThread",
    route: { className: "saffron", labelKey: "game.route.thread3" },
  },
  "fourth-thread": {
    style: "fourth",
    copy: "game.objective.fourth",
    place: "entry.place.fourthThread",
    route: { className: "sky", labelKey: "game.route.thread4" },
  },
  "plaza-card": {
    style: "fourth",
    copy: "game.objective.card",
    place: "entry.place.plazaCard",
  },
  "fifth-thread": {
    style: "fifth",
    copy: "game.objective.fifth",
    place: "entry.place.fifthThread",
    route: { className: "fuchsia", labelKey: "game.route.thread5" },
  },
  "sixth-thread": {
    style: "sixth",
    copy: "game.objective.sixth",
    place: "entry.place.sixthThread",
    route: { className: "coral", labelKey: "game.route.thread6" },
  },
  "third-piece": {
    style: "piece",
    copy: "game.objective.thirdPiece",
    place: "entry.place.thirdPiece",
  },
  "fourth-piece": {
    style: "piece-four",
    copy: "game.objective.fourthPiece",
    place: "entry.place.fourthPiece",
  },
  "fifth-piece": {
    style: "piece-five",
    copy: "game.objective.fifthPiece",
    place: "entry.place.fifthPiece",
  },
  "sixth-piece": {
    style: "piece-six",
    copy: "game.objective.sixthPiece",
    place: "entry.place.sixthPiece",
  },
  "seventh-thread": {
    style: "seventh",
    copy: "game.objective.seventh",
    place: "entry.place.seventhThread",
    route: { className: "orange", labelKey: "game.route.thread7" },
  },
  "seventh-piece": {
    style: "piece-seven",
    copy: "game.objective.seventhPiece",
    place: "entry.place.seventhPiece",
  },
  "eighth-thread": {
    style: "eighth",
    copy: "game.objective.eighth",
    place: "entry.place.eighthThread",
    route: { className: "dark-red", labelKey: "game.route.thread8" },
  },
  "hammer-puzzle": {
    style: "hammer",
    copy: "game.objective.hammer",
    place: "entry.place.hammerPuzzle",
  },
  "village-bridge": {
    style: "bridge",
    copy: "game.objective.bridge",
    place: "entry.place.villageBridge",
  },
  crossing: {
    style: "beast",
    copy: "game.objective.bridge.completed",
    place: "entry.place.crossing",
  },
  battle: {
    style: "beast",
    copy: "game.objective.bridge.completed",
    place: "entry.place.battle",
  },
  unlocking: {
    style: "beast",
    copy: "game.objective.bridge.completed",
    place: "entry.place.unlocking",
  },
  celebrating: {
    style: "freed",
    copy: "game.freed",
    place: "entry.place.celebrating",
  },
  freed: { style: "freed", copy: "game.freed", place: "entry.place.freed" },
};
