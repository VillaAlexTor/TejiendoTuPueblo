import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useAudioDirector } from "./audio/useAudioDirector";
import {
  fifthThreadReducer,
  parseFifthThreadState,
  serializeFifthThreadState,
} from "./engine/fifthThread";
import {
  fourthThreadReducer,
  parseFourthThreadState,
  serializeFourthThreadState,
} from "./engine/fourthThread";
import {
  firstThreadReducer,
  parseFirstThreadState,
  serializeFirstThreadState,
} from "./engine/firstThread";
import {
  parseSecondThreadState,
  secondThreadReducer,
  serializeSecondThreadState,
} from "./engine/secondThread";
import {
  parseSixthThreadState,
  serializeSixthThreadState,
  sixthThreadReducer,
} from "./engine/sixthThread";
import {
  parseThirdThreadState,
  serializeThirdThreadState,
  thirdThreadReducer,
} from "./engine/thirdThread";
import {
  parseThirdPieceState,
  serializeThirdPieceState,
  thirdPieceReducer,
} from "./engine/thirdPiece";
import {
  createFourthPieceState,
  fourthPieceReducer,
  parseFourthPieceState,
  serializeFourthPieceState,
} from "./engine/fourthPiece";
import {
  createFifthPieceState,
  fifthPieceReducer,
  parseFifthPieceState,
  serializeFifthPieceState,
} from "./engine/fifthPiece";
import {
  createSixthPieceState,
  parseSixthPieceState,
  serializeSixthPieceState,
  sixthPieceReducer,
} from "./engine/sixthPiece";
import {
  createSeventhThreadState,
  parseSeventhThreadState,
  serializeSeventhThreadState,
  seventhThreadReducer,
} from "./engine/seventhThread";
import {
  createSeventhPieceState,
  parseSeventhPieceState,
  serializeSeventhPieceState,
  seventhPieceReducer,
} from "./engine/seventhPiece";
import {
  createEighthThreadState,
  eighthThreadReducer,
  parseEighthThreadState,
  serializeEighthThreadState,
} from "./engine/eighthThread";
import {
  createHammerPuzzleState,
  hammerPuzzleReducer,
  parseHammerPuzzleState,
  serializeHammerPuzzleState,
} from "./engine/hammerPuzzle";
import {
  createVillageBridgeState,
  parseVillageBridgeState,
  serializeVillageBridgeState,
  villageBridgeReducer,
} from "./engine/villageBridge";
import {
  beastEncounterReducer,
  parseBeastEncounterState,
  serializeBeastEncounterState,
  type BeastEncounterState,
} from "./engine/beastEncounter";
import { isCommunityTrustCritical } from "./engine/communityTrust";
import { startShieldExchange } from "./engine/firstExchange";
import { VillageEnding } from "./ui/VillageEnding";
import {
  parsePlazaCardState,
  plazaCardReducer,
  serializePlazaCardState,
} from "./engine/plazaCard";
import {
  FIRST_THREAD_STORAGE_KEY,
  FIFTH_THREAD_STORAGE_KEY,
  FOURTH_THREAD_STORAGE_KEY,
  FOURTH_PIECE_STORAGE_KEY,
  FIFTH_PIECE_STORAGE_KEY,
  SIXTH_PIECE_STORAGE_KEY,
  SEVENTH_THREAD_STORAGE_KEY,
  SEVENTH_PIECE_STORAGE_KEY,
  EIGHTH_THREAD_STORAGE_KEY,
  HAMMER_PUZZLE_STORAGE_KEY,
  VILLAGE_BRIDGE_STORAGE_KEY,
  BEAST_ENCOUNTER_STORAGE_KEY,
  PLAZA_CARD_STORAGE_KEY,
  SECOND_THREAD_STORAGE_KEY,
  SIXTH_THREAD_STORAGE_KEY,
  THIRD_PIECE_STORAGE_KEY,
  THIRD_THREAD_STORAGE_KEY,
  reconcileThreadProgressStorage,
} from "./engine/threadProgress";
import { GameCanvas } from "./game/GameCanvas";
import type { PlazaCue } from "./game/villageCelebration";
import { BRAND_ASSETS, CHARACTER_ASSETS } from "./game/assets";
import { t, type TranslationKey } from "./i18n/translate";
import { useAppStore } from "./store/useAppStore";
import { FirstThreadMission } from "./ui/FirstThreadMission";
import { FifthThreadMission } from "./ui/FifthThreadMission";
import { BankCardDiscovery } from "./ui/BankCardDiscovery";
import { FourthThreadMission } from "./ui/FourthThreadMission";
import { SecondThreadMission } from "./ui/SecondThreadMission";
import { SixthThreadMission } from "./ui/SixthThreadMission";
import { ThirdThreadMission } from "./ui/ThirdThreadMission";
import { ThirdPieceMission } from "./ui/ThirdPieceMission";
import { FourthPieceMission } from "./ui/FourthPieceMission";
import { FifthPieceMission } from "./ui/FifthPieceMission";
import { SixthPieceMission } from "./ui/SixthPieceMission";
import { SeventhThreadMission } from "./ui/SeventhThreadMission";
import { SeventhPieceMission } from "./ui/SeventhPieceMission";
import { EighthThreadMission } from "./ui/EighthThreadMission";
import { HammerPuzzle } from "./ui/HammerPuzzle";
import { VillageBridge } from "./ui/VillageBridge";
import { BeastCollapse } from "./ui/BeastCollapse";
import "./App.css";

type MissionId =
  | "first-thread"
  | "second-thread"
  | "third-thread"
  | "fourth-thread"
  | "fifth-thread"
  | "sixth-thread"
  | "third-piece"
  | "fourth-piece"
  | "fifth-piece"
  | "sixth-piece"
  | "seventh-thread"
  | "seventh-piece"
  | "eighth-thread"
  | "hammer-puzzle"
  | "village-bridge";

const MISSION_IDS: readonly MissionId[] = [
  "first-thread",
  "second-thread",
  "third-thread",
  "fourth-thread",
  "fifth-thread",
  "sixth-thread",
  "third-piece",
  "fourth-piece",
  "fifth-piece",
  "sixth-piece",
  "seventh-thread",
  "seventh-piece",
  "eighth-thread",
  "hammer-puzzle",
  "village-bridge",
];

function readDevelopmentMissionPreview(): MissionId | undefined {
  if (!import.meta.env.DEV) return undefined;
  const candidate = new URLSearchParams(window.location.search).get("preview");
  return MISSION_IDS.includes(candidate as MissionId)
    ? (candidate as MissionId)
    : undefined;
}

function readBeastCollapsePreview(): BeastEncounterState | undefined {
  if (!import.meta.env.DEV) return undefined;
  const preview = new URLSearchParams(window.location.search).get("preview");
  if (preview === "beast-collapse") return { phase: "waiting" };
  if (preview === "beast-cinematic") return { phase: "cinematic" };
  if (preview === "beast-ready") return { phase: "ready" };
  if (preview === "beast-shield")
    return { phase: "arena", exchange: startShieldExchange(3) };
  if (preview === "beast-ending")
    return {
      phase: "arena",
      exchange: { beat: "backup-result", heroLives: 1, bossLives: 0 },
    };
  if (preview === "beast-final")
    return {
      phase: "arena",
      exchange: { beat: "strike-result", heroLives: 3, bossLives: 1 },
    };
  if (preview === "beast-defeat")
    return {
      phase: "arena",
      exchange: { beat: "backup-choice", heroLives: 1, bossLives: 1 },
    };
  return undefined;
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 10v4h4l5 4V6L8 10H4Z" />
      {muted ? (
        <path d="m17 9 4 6m0-6-4 6" />
      ) : (
        <path d="M16 9.4a4 4 0 0 1 0 5.2M18.7 7a7 7 0 0 1 0 10" />
      )}
    </svg>
  );
}

function ThreadLogo() {
  const language = useAppStore((state) => state.language);

  return (
    <h1 className="thread-logo" aria-label={t(language, "app.title")}>
      <svg
        className="thread-logo__loops"
        viewBox="0 0 320 160"
        aria-hidden="true"
      >
        <path
          className="thread-loop thread-loop--magenta"
          d="M44 82C9 35 34 8 87 32c44 20 60 81 102 96 51 18 105-4 104-48"
        />
        <path
          className="thread-loop thread-loop--turquoise"
          d="M50 39c48-38 104-10 91 37-12 41-69 41-81 78"
        />
        <path
          className="thread-loop thread-loop--saffron"
          d="M94 137c25-44 76-50 111-21 35 30 79 10 92-23"
        />
      </svg>
      <span className="thread-logo__word thread-logo__word--top">
        {t(language, "logo.top")}
      </span>
      <span className="thread-logo__word thread-logo__word--bottom">
        {t(language, "logo.bottom")}
      </span>
    </h1>
  );
}

function HeaderControls() {
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const muted = useAppStore((state) => state.muted);
  const toggleMuted = useAppStore((state) => state.toggleMuted);

  return (
    <div className="header-controls">
      <div
        className="language-switch"
        role="group"
        aria-label={t(language, "menu.language")}
      >
        <button
          type="button"
          className="language-switch__option"
          aria-pressed={language === "es"}
          onClick={() => setLanguage("es")}
        >
          {t(language, "language.es.short")}
        </button>
        <button
          type="button"
          className="language-switch__option"
          aria-pressed={language === "en"}
          onClick={() => setLanguage("en")}
        >
          {t(language, "language.en.short")}
        </button>
      </div>
      <span className="control-divider" aria-hidden="true" />
      <button
        className="sound-toggle"
        type="button"
        aria-label={t(language, muted ? "sound.unmute" : "sound.mute")}
        aria-pressed={muted}
        onClick={toggleMuted}
      >
        <SoundIcon muted={muted} />
      </button>
    </div>
  );
}

function SocialLinks() {
  const language = useAppStore((state) => state.language);

  return (
    <div
      className="social-links"
      role="group"
      aria-label={t(language, "social.label")}
    >
      <span className="social-mark" role="img" aria-label="GitHub">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.3.8-.6v-2.2c-3.4.7-4.1-1.4-4.1-1.4-.5-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.3.1 1.9 1.3 1.9 1.3 1.1 1.9 2.8 1.4 3.5 1.1.1-.8.4-1.4.8-1.7-2.7-.3-5.5-1.3-5.5-6A4.7 4.7 0 0 1 5.8 8c-.1-.3-.5-1.6.1-3.3 0 0 1-.3 3.4 1.3a11.7 11.7 0 0 1 6.2 0c2.4-1.6 3.4-1.3 3.4-1.3.6 1.7.2 3 .1 3.3a4.7 4.7 0 0 1 1.3 3.3c0 4.7-2.8 5.7-5.5 6 .5.4.8 1.2.8 2.4v3.6c0 .3.2.7.8.6A11.4 11.4 0 0 0 12 .8Z" />
        </svg>
      </span>
      <span className="social-mark" role="img" aria-label="Discord">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M19.7 5.3A18 18 0 0 0 15.4 4l-.5 1a15.4 15.4 0 0 0-5.8 0l-.5-1a17.8 17.8 0 0 0-4.3 1.3C1.6 9.4.9 13.4 1.3 17.4a17.3 17.3 0 0 0 5.3 2.7l1.3-1.8a11 11 0 0 1-2-.9l.5-.4a12.5 12.5 0 0 0 11.2 0l.5.4a11 11 0 0 1-2 .9l1.3 1.8a17.3 17.3 0 0 0 5.3-2.7c.5-4.6-.8-8.6-3-12.1ZM8.3 15.1c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm7.4 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z" />
        </svg>
      </span>
      <span className="social-mark" role="img" aria-label="TikTok">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12.5 0h3.9c.1 1.5.6 3.1 1.8 4.2a7.1 7.1 0 0 0 4.2 1.8v4a11.7 11.7 0 0 1-5.9-1.9v8.8a7.9 7.9 0 0 1-1.4 3.9 7.8 7.8 0 0 1-6.2 3.2 7.7 7.7 0 0 1-4-1 7.8 7.8 0 0 1-3.8-5.9v-1.6a7.8 7.8 0 0 1 9.1-6.9v4.4a3.5 3.5 0 0 0-4.5 2.2c-.2.5-.2 1-.1 1.6a3.5 3.5 0 0 0 3.6 3.1 3.5 3.5 0 0 0 3-1.7c.2-.4.4-.7.4-1.2.1-1.9.1-3.8.1-5.7V0Z" />
        </svg>
      </span>
    </div>
  );
}

function TitleScreen({
  onEnterSound,
  onStart,
}: {
  onEnterSound: () => void;
  onStart: () => void;
}) {
  const language = useAppStore((state) => state.language);
  const [entering, setEntering] = useState(false);
  const worldRef = useRef<HTMLDivElement>(null);
  const entryTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(entryTimer.current);
    },
    [],
  );

  const enterThroughDoor = () => {
    if (entering) return;

    onEnterSound();

    const door =
      worldRef.current?.querySelector<HTMLButtonElement>(".door-entry");
    const doorRect = door?.getBoundingClientRect();

    if (doorRect && worldRef.current) {
      const shiftX =
        window.innerWidth / 2 - (doorRect.left + doorRect.width / 2);
      const shiftY =
        window.innerHeight / 2 - (doorRect.top + doorRect.height / 2);

      worldRef.current.style.setProperty("--door-shift-x", `${shiftX}px`);
      worldRef.current.style.setProperty("--door-shift-y", `${shiftY}px`);
      worldRef.current.style.setProperty(
        "--door-shift-x-16",
        `${shiftX * 0.16}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-y-16",
        `${shiftY * 0.16}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-x-58",
        `${shiftX * 0.58}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-y-58",
        `${shiftY * 0.58}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-x-84",
        `${shiftX * 0.84}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-y-84",
        `${shiftY * 0.84}px`,
      );
    }

    setEntering(true);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    entryTimer.current = window.setTimeout(onStart, reducedMotion ? 320 : 1320);
  };

  return (
    <section
      className={`title-screen${entering ? " title-screen--entering" : ""}`}
      aria-labelledby="title-screen-heading"
    >
      <img className="sky-layer" src={BRAND_ASSETS.sky} alt="" />
      <div className="sky-wash" aria-hidden="true" />
      <HeaderControls />

      <div className="title-layout">
        <div className="title-copy">
          <div id="title-screen-heading">
            <ThreadLogo />
          </div>
          <p className="title-tagline">{t(language, "app.tagline")}</p>
          <p className="entry-instruction">
            {t(language, "entry.instruction")}
          </p>
          <SocialLinks />
        </div>

        <div className="floating-world" ref={worldRef}>
          <div className="floating-world__glow" />
          <div className="floating-world__art" aria-hidden="true">
            <img
              className="floating-world__image floating-world__image--closed"
              src={BRAND_ASSETS.floatingHome}
              alt=""
            />
            <img
              className="floating-world__image floating-world__image--open"
              src={BRAND_ASSETS.floatingHomeOpen}
              alt=""
            />
          </div>
          <button
            className="door-entry"
            type="button"
            aria-label={t(language, "entry.door")}
            disabled={entering}
            onClick={enterThroughDoor}
          >
            <span className="sr-only">{t(language, "entry.door")}</span>
          </button>
          <span className="floating-world__shadow" />
        </div>
      </div>
      <div className="entry-curtain" aria-hidden="true" />
    </section>
  );
}

function GamePreview({
  previewMissionId,
  previewBeastCollapse,
}: Readonly<{
  previewMissionId?: MissionId;
  previewBeastCollapse?: BeastEncounterState;
}> = {}) {
  const language = useAppStore((state) => state.language);
  const returnHome = useAppStore((state) => state.returnHome);
  const muted = useAppStore((state) => state.muted);
  const communityTrust = useAppStore((state) => state.communityTrust);
  const trustPenaltyEvent = useAppStore((state) => state.trustPenaltyEvent);
  const lastTrustLoss = useAppStore((state) => state.lastTrustLoss);
  const [activeMissionId, setActiveMissionId] = useState<MissionId | undefined>(
    previewMissionId,
  );
  const gameLayerRef = useRef<HTMLDivElement>(null);
  const restoreGameFocusRef = useRef(false);
  const [waterHazardEvent, setWaterHazardEvent] = useState(0);
  const [cardRevealOpen, setCardRevealOpen] = useState(false);
  const [cardPickupEvent, setCardPickupEvent] = useState(0);
  const [endingReplay, setEndingReplay] = useState<
    "unlocking" | "celebrating"
  >();
  const [plazaCue, setPlazaCue] = useState<PlazaCue>();
  const progressStorage = previewBeastCollapse ? undefined : window.localStorage;
  const [firstThreadState, dispatchFirstThread] = useReducer(
    firstThreadReducer,
    undefined,
    () => {
      if (progressStorage) reconcileThreadProgressStorage(progressStorage);
      return parseFirstThreadState(
        window.localStorage.getItem(FIRST_THREAD_STORAGE_KEY),
      );
    },
  );
  const [secondThreadState, dispatchSecondThread] = useReducer(
    secondThreadReducer,
    undefined,
    () =>
      parseSecondThreadState(
        window.localStorage.getItem(SECOND_THREAD_STORAGE_KEY),
      ),
  );
  const [thirdThreadState, dispatchThirdThread] = useReducer(
    thirdThreadReducer,
    undefined,
    () =>
      parseThirdThreadState(
        window.localStorage.getItem(THIRD_THREAD_STORAGE_KEY),
      ),
  );
  const [fourthThreadState, dispatchFourthThread] = useReducer(
    fourthThreadReducer,
    undefined,
    () =>
      parseFourthThreadState(
        window.localStorage.getItem(FOURTH_THREAD_STORAGE_KEY),
      ),
  );
  const [plazaCardState, dispatchPlazaCard] = useReducer(
    plazaCardReducer,
    undefined,
    () =>
      parsePlazaCardState(window.localStorage.getItem(PLAZA_CARD_STORAGE_KEY)),
  );
  const [fifthThreadState, dispatchFifthThread] = useReducer(
    fifthThreadReducer,
    undefined,
    () =>
      parseFifthThreadState(
        window.localStorage.getItem(FIFTH_THREAD_STORAGE_KEY),
      ),
  );
  const [sixthThreadState, dispatchSixthThread] = useReducer(
    sixthThreadReducer,
    undefined,
    () =>
      parseSixthThreadState(
        window.localStorage.getItem(SIXTH_THREAD_STORAGE_KEY),
      ),
  );
  const [thirdPieceState, dispatchThirdPiece] = useReducer(
    thirdPieceReducer,
    undefined,
    () =>
      parseThirdPieceState(
        window.localStorage.getItem(THIRD_PIECE_STORAGE_KEY),
      ),
  );
  const [fourthPieceState, dispatchFourthPiece] = useReducer(
    fourthPieceReducer,
    undefined,
    () =>
      previewMissionId === "fourth-piece"
        ? createFourthPieceState()
        : parseFourthPieceState(
            window.localStorage.getItem(FOURTH_PIECE_STORAGE_KEY),
          ),
  );
  const [fifthPieceState, dispatchFifthPiece] = useReducer(
    fifthPieceReducer,
    undefined,
    () =>
      previewMissionId === "fifth-piece"
        ? createFifthPieceState()
        : parseFifthPieceState(
            window.localStorage.getItem(FIFTH_PIECE_STORAGE_KEY),
          ),
  );
  const [sixthPieceState, dispatchSixthPiece] = useReducer(
    sixthPieceReducer,
    undefined,
    () =>
      previewMissionId === "sixth-piece"
        ? createSixthPieceState()
        : parseSixthPieceState(
            window.localStorage.getItem(SIXTH_PIECE_STORAGE_KEY),
          ),
  );
  const [seventhThreadState, dispatchSeventhThread] = useReducer(
    seventhThreadReducer,
    undefined,
    () =>
      previewMissionId === "seventh-thread"
        ? createSeventhThreadState()
        : parseSeventhThreadState(
            window.localStorage.getItem(SEVENTH_THREAD_STORAGE_KEY),
          ),
  );
  const [seventhPieceState, dispatchSeventhPiece] = useReducer(
    seventhPieceReducer,
    undefined,
    () =>
      previewMissionId === "seventh-piece"
        ? createSeventhPieceState()
        : parseSeventhPieceState(
            window.localStorage.getItem(SEVENTH_PIECE_STORAGE_KEY),
          ),
  );
  const [eighthThreadState, dispatchEighthThread] = useReducer(
    eighthThreadReducer,
    undefined,
    () =>
      previewMissionId === "eighth-thread"
        ? createEighthThreadState()
        : parseEighthThreadState(
            window.localStorage.getItem(EIGHTH_THREAD_STORAGE_KEY),
          ),
  );
  const [hammerPuzzleState, dispatchHammerPuzzle] = useReducer(
    hammerPuzzleReducer,
    undefined,
    () =>
      previewMissionId === "hammer-puzzle"
        ? createHammerPuzzleState()
        : parseHammerPuzzleState(
            window.localStorage.getItem(HAMMER_PUZZLE_STORAGE_KEY),
          ),
  );
  const [villageBridgeState, dispatchVillageBridge] = useReducer(
    villageBridgeReducer,
    undefined,
    () =>
      previewMissionId === "village-bridge"
        ? createVillageBridgeState()
        : parseVillageBridgeState(
            window.localStorage.getItem(VILLAGE_BRIDGE_STORAGE_KEY),
          ),
  );
  const [beastEncounterState, dispatchBeastEncounter] = useReducer(
    beastEncounterReducer,
    undefined,
    (): BeastEncounterState =>
      previewBeastCollapse ??
      parseBeastEncounterState(
        window.localStorage.getItem(BEAST_ENCOUNTER_STORAGE_KEY),
      ),
  );
  const firstThreadRestored = firstThreadState.phase === "complete";
  const secondThreadRestored =
    firstThreadRestored && secondThreadState.phase === "complete";
  const thirdThreadRestored =
    secondThreadRestored && thirdThreadState.phase === "complete";
  const fourthThreadRestored =
    thirdThreadRestored && fourthThreadState.phase === "complete";
  const fifthThreadRestored =
    fourthThreadRestored &&
    plazaCardState.collected &&
    fifthThreadState.phase === "complete";
  const sixthThreadRestored =
    fifthThreadRestored && sixthThreadState.phase === "complete";
  const thirdPieceRecovered =
    sixthThreadRestored && thirdPieceState.phase === "complete";
  const fourthPieceRecovered =
    thirdPieceRecovered && fourthPieceState.phase === "complete";
  const fifthPieceRecovered =
    fourthPieceRecovered && fifthPieceState.phase === "complete";
  const sixthPieceRecovered =
    fifthPieceRecovered && sixthPieceState.phase === "complete";
  const seventhThreadRestored =
    sixthPieceRecovered && seventhThreadState.phase === "complete";
  const seventhPieceRecovered =
    seventhThreadRestored && seventhPieceState.phase === "complete";
  const eighthThreadRestored =
    seventhPieceRecovered && eighthThreadState.phase === "complete";
  const eighthPieceRecovered = eighthThreadRestored;
  const hammerForged =
    eighthPieceRecovered && hammerPuzzleState.phase === "complete";
  const villageBridgeBuilt =
    hammerForged && villageBridgeState.phase === "complete";
  const encounterAvailable = Boolean(villageBridgeBuilt || previewBeastCollapse);
  const encounterPhase = encounterAvailable
    ? beastEncounterState.phase
    : "waiting";
  const endingPhase =
    encounterPhase === "freed"
      ? endingReplay
      : encounterPhase === "unlocking" || encounterPhase === "celebrating"
        ? encounterPhase
        : undefined;
  const villageFreed =
    encounterPhase === "freed" || encounterPhase === "celebrating";
  const plazaGathered = villageFreed || Boolean(endingPhase);
  const battlePhase =
    encounterPhase === "blackout" || encounterPhase === "cinematic" ||
    encounterPhase === "ready" || encounterPhase === "arena"
      ? encounterPhase : undefined;
  const beastEncounterStarted = Boolean(battlePhase);
  const beastEncounterBlackout =
    beastEncounterStarted && beastEncounterState.phase === "blackout";
  const trustIsCritical = isCommunityTrustCritical(communityTrust.value);
  const missionOpen = activeMissionId !== undefined;
  const overlayOpen =
    missionOpen || cardRevealOpen || beastEncounterStarted || Boolean(endingPhase);
  const plazaCardAvailable = fourthThreadRestored && !plazaCardState.collected;
  const availableMissionIds: readonly MissionId[] = !firstThreadRestored
    ? ["first-thread"]
    : !secondThreadRestored
      ? ["second-thread"]
      : !thirdThreadRestored
        ? ["third-thread"]
        : !fourthThreadRestored
          ? ["fourth-thread"]
          : plazaCardState.collected && !fifthThreadRestored
            ? ["fifth-thread"]
            : fifthThreadRestored && !sixthThreadRestored
              ? ["sixth-thread"]
              : sixthThreadRestored && !thirdPieceRecovered
                ? ["third-piece"]
                : thirdPieceRecovered && !fourthPieceRecovered
                  ? ["fourth-piece"]
                  : fourthPieceRecovered && !fifthPieceRecovered
                    ? ["fifth-piece"]
                    : fifthPieceRecovered && !sixthPieceRecovered
                      ? ["sixth-piece"]
                      : sixthPieceRecovered && !seventhThreadRestored
                        ? ["seventh-thread"]
                        : seventhThreadRestored && !seventhPieceRecovered
                          ? ["seventh-piece"]
                          : seventhPieceRecovered && !eighthThreadRestored
                            ? ["eighth-thread"]
                            : [];
  const objectiveRoute:
    | Readonly<{
        className: string;
        labelKey: TranslationKey;
      }>
    | undefined = !firstThreadRestored
    ? { className: "green", labelKey: "game.route.thread1" }
    : !secondThreadRestored
      ? { className: "mint", labelKey: "game.route.thread2" }
      : !thirdThreadRestored
        ? { className: "saffron", labelKey: "game.route.thread3" }
        : !fourthThreadRestored
          ? { className: "sky", labelKey: "game.route.thread4" }
          : plazaCardState.collected && !fifthThreadRestored
            ? { className: "fuchsia", labelKey: "game.route.thread5" }
            : fifthThreadRestored && !sixthThreadRestored
              ? { className: "coral", labelKey: "game.route.thread6" }
              : sixthPieceRecovered && !seventhThreadRestored
                ? { className: "orange", labelKey: "game.route.thread7" }
                : seventhPieceRecovered && !eighthThreadRestored
                  ? { className: "dark-red", labelKey: "game.route.thread8" }
                  : undefined;
  const openMission = useCallback((missionId: string) => {
    if (missionId === "first-thread") {
      dispatchFirstThread({ type: "close-inspector" });
      setActiveMissionId(missionId);
    } else if (missionId === "second-thread") {
      dispatchSecondThread({ type: "close-devtools" });
      setActiveMissionId(missionId);
    } else if (missionId === "third-thread") {
      setActiveMissionId(missionId);
    } else if (missionId === "fourth-thread") {
      setActiveMissionId(missionId);
    } else if (missionId === "fifth-thread") {
      setActiveMissionId(missionId);
    } else if (missionId === "sixth-thread") {
      setActiveMissionId(missionId);
    } else if (missionId === "third-piece") {
      setActiveMissionId(missionId);
    } else if (missionId === "fourth-piece") {
      setActiveMissionId(missionId);
    } else if (missionId === "fifth-piece") {
      setActiveMissionId(missionId);
    } else if (missionId === "sixth-piece") {
      setActiveMissionId(missionId);
    } else if (missionId === "seventh-thread") {
      setActiveMissionId(missionId);
    } else if (missionId === "seventh-piece") {
      setActiveMissionId(missionId);
    } else if (missionId === "eighth-thread") {
      setActiveMissionId(missionId);
    } else if (missionId === "hammer-puzzle") {
      setActiveMissionId(missionId);
    } else if (missionId === "village-bridge") {
      setActiveMissionId(missionId);
    }
  }, []);

  useEffect(() => {
    progressStorage?.setItem(
      FIRST_THREAD_STORAGE_KEY,
      serializeFirstThreadState(firstThreadState),
    );
  }, [firstThreadState, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      SECOND_THREAD_STORAGE_KEY,
      serializeSecondThreadState(secondThreadState),
    );
  }, [secondThreadState, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      THIRD_THREAD_STORAGE_KEY,
      serializeThirdThreadState(thirdThreadState),
    );
  }, [thirdThreadState, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      FOURTH_THREAD_STORAGE_KEY,
      serializeFourthThreadState(fourthThreadState),
    );
  }, [fourthThreadState, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      PLAZA_CARD_STORAGE_KEY,
      serializePlazaCardState(plazaCardState),
    );
  }, [plazaCardState, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      FIFTH_THREAD_STORAGE_KEY,
      serializeFifthThreadState(fifthThreadState),
    );
  }, [fifthThreadState, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      SIXTH_THREAD_STORAGE_KEY,
      serializeSixthThreadState(sixthThreadState),
    );
  }, [sixthThreadState, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      THIRD_PIECE_STORAGE_KEY,
      serializeThirdPieceState(thirdPieceState),
    );
  }, [thirdPieceState, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "fourth-piece") return;
    progressStorage?.setItem(
      FOURTH_PIECE_STORAGE_KEY,
      serializeFourthPieceState(fourthPieceState),
    );
  }, [fourthPieceState, previewMissionId, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "fifth-piece") return;
    progressStorage?.setItem(
      FIFTH_PIECE_STORAGE_KEY,
      serializeFifthPieceState(fifthPieceState),
    );
  }, [fifthPieceState, previewMissionId, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "sixth-piece") return;
    progressStorage?.setItem(
      SIXTH_PIECE_STORAGE_KEY,
      serializeSixthPieceState(sixthPieceState),
    );
  }, [sixthPieceState, previewMissionId, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "seventh-thread") return;
    progressStorage?.setItem(
      SEVENTH_THREAD_STORAGE_KEY,
      serializeSeventhThreadState(seventhThreadState),
    );
  }, [seventhThreadState, previewMissionId, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "seventh-piece") return;
    progressStorage?.setItem(
      SEVENTH_PIECE_STORAGE_KEY,
      serializeSeventhPieceState(seventhPieceState),
    );
  }, [seventhPieceState, previewMissionId, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "eighth-thread") return;
    progressStorage?.setItem(
      EIGHTH_THREAD_STORAGE_KEY,
      serializeEighthThreadState(eighthThreadState),
    );
  }, [eighthThreadState, previewMissionId, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "hammer-puzzle") return;
    progressStorage?.setItem(
      HAMMER_PUZZLE_STORAGE_KEY,
      serializeHammerPuzzleState(hammerPuzzleState),
    );
  }, [hammerPuzzleState, previewMissionId, progressStorage]);

  useEffect(() => {
    if (previewMissionId === "village-bridge") return;
    progressStorage?.setItem(
      VILLAGE_BRIDGE_STORAGE_KEY,
      serializeVillageBridgeState(villageBridgeState),
    );
  }, [villageBridgeState, previewMissionId, progressStorage]);

  useEffect(() => {
    progressStorage?.setItem(
      BEAST_ENCOUNTER_STORAGE_KEY,
      serializeBeastEncounterState(beastEncounterState),
    );
  }, [beastEncounterState, progressStorage]);

  useEffect(() => {
    if (!missionOpen) return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveMissionId(undefined);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [missionOpen]);

  useEffect(() => {
    const gameLayer = gameLayerRef.current;
    if (!gameLayer) return;

    gameLayer.inert = overlayOpen;
    if (overlayOpen) {
      restoreGameFocusRef.current = true;
    } else if (restoreGameFocusRef.current) {
      gameLayer.focus({ preventScroll: true });
      restoreGameFocusRef.current = false;
    }
  }, [overlayOpen]);

  const collectPlazaCard = useCallback(() => {
    dispatchPlazaCard({ type: "collect" });
    setCardPickupEvent((event) => event + 1);
    setCardRevealOpen(true);
  }, []);

  return (
    <section
      className={`game-preview${beastEncounterBlackout ? " game-preview--collapse" : ""}${endingPhase ? " game-preview--ending" : ""}`}
      aria-labelledby="game-title"
    >
      <h1 className="sr-only" id="game-title">
        {t(language, "game.title")}
      </h1>
      <div
        ref={gameLayerRef}
        className="game-preview__world"
        aria-label={t(language, "game.title")}
        tabIndex={-1}
      >
        <GameCanvas
          key={plazaGathered ? "freed" : "journey"}
          plazaGathered={plazaGathered}
          onPlazaCue={setPlazaCue}
          celebrating={endingPhase === "celebrating"}
          availableMissionIds={plazaGathered ? [] : availableMissionIds}
          hammerPuzzleAvailable={!villageFreed && eighthPieceRecovered && !hammerForged}
          villageBridgeAvailable={!villageFreed && hammerForged && !villageBridgeBuilt}
          villageBridgeBuilt={Boolean(
            villageBridgeBuilt || previewBeastCollapse,
          )}
          beastEncounterComplete={beastEncounterStarted || plazaGathered}
          beastEncounterPreview={Boolean(previewBeastCollapse) && !plazaGathered}
          paused={overlayOpen}
          plazaCardAvailable={!villageFreed && plazaCardAvailable}
          onMissionStart={openMission}
          onPlazaCardCollect={collectPlazaCard}
          onHammerPuzzleOpen={() => setActiveMissionId("hammer-puzzle")}
          onVillageBridgeOpen={() => setActiveMissionId("village-bridge")}
          onBeastEncounter={() => dispatchBeastEncounter({ type: "trigger" })}
          onPlayerDrowned={() => setWaterHazardEvent((event) => event + 1)}
        />
        <p className="sr-only" aria-live="polite">
          {waterHazardEvent > 0 ? t(language, "game.water.respawn") : ""}
        </p>
        {previewBeastCollapse && beastEncounterState.phase === "waiting" ? (
          <button
            className="beast-collapse-preview-trigger"
            type="button"
            onClick={() => dispatchBeastEncounter({ type: "trigger" })}
          >
            {t(language, "game.beast.preview")}
          </button>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {cardPickupEvent > 0 ? t(language, "game.card.collected") : ""}
        </p>
        <button
          className="game-back"
          type="button"
          onClick={
            previewBeastCollapse
              ? () => window.location.assign(window.location.pathname)
              : returnHome
          }
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{t(language, "game.back")}</span>
        </button>
        {!beastEncounterStarted && !endingPhase && <HeaderControls />}
        <div className="game-hud" aria-label={t(language, "game.status")}>
          <div className="game-clock">
            <span>{t(language, "game.day")}</span>
            <strong>1</strong>
            <time dateTime="06:00">06:00</time>
          </div>
          <dl className="game-stats">
            <div
              className={`game-stat game-stat--trust${
                trustIsCritical ? " is-critical" : ""
              }`}
              key={`trust-${trustPenaltyEvent}`}
            >
              <dt>{t(language, "game.trust")}</dt>
              <dd>{communityTrust.value}</dd>
              {lastTrustLoss > 0 && trustPenaltyEvent > 0 ? (
                <span className="game-trust-loss" aria-hidden="true">
                  −{lastTrustLoss}
                </span>
              ) : null}
            </div>
            <div className="game-stat game-stat--threads">
              <dt>{t(language, "game.threads")}</dt>
              <dd>
                {villageFreed || eighthThreadRestored
                  ? "8/8"
                  : seventhThreadRestored
                    ? "7/8"
                    : sixthThreadRestored
                      ? "6/8"
                      : fifthThreadRestored
                        ? "5/8"
                        : fourthThreadRestored
                          ? "4/8"
                          : thirdThreadRestored
                            ? "3/8"
                            : secondThreadRestored
                              ? "2/8"
                              : firstThreadRestored
                                ? "1/8"
                                : "0/8"}
              </dd>
            </div>
            <div className="game-stat game-stat--puzzles">
              <dt>{t(language, "game.puzzles")}</dt>
              <dd>
                {villageFreed || eighthPieceRecovered
                  ? "8/8"
                  : seventhPieceRecovered
                    ? "7/8"
                    : sixthPieceRecovered
                      ? "6/8"
                      : fifthPieceRecovered
                        ? "5/8"
                        : fourthPieceRecovered
                          ? "4/8"
                          : thirdPieceRecovered
                            ? "3/8"
                            : fourthThreadRestored
                              ? "2/8"
                              : thirdThreadRestored
                                ? "1/8"
                                : "0/8"}
              </dd>
            </div>
            <div className="game-stat game-stat--cards">
              <dt>{t(language, "game.cards")}</dt>
              <dd>{villageFreed || plazaCardState.collected ? "1/1" : "0/1"}</dd>
            </div>
            {villageFreed && (
              <div className="game-stat game-stat--threads">
                <dt>{t(language, "game.freed.key")}</dt>
                <dd>1/1</dd>
              </div>
            )}
          </dl>
        </div>
        {lastTrustLoss > 0 && trustPenaltyEvent > 0 ? (
          <p
            className="sr-only"
            key={`trust-loss-${trustPenaltyEvent}`}
            role="status"
            aria-live="polite"
          >
            {t(language, "game.trust.decreased")}
          </p>
        ) : null}
        {trustIsCritical ? (
          <aside
            className={`game-trust-warning${
              communityTrust.value === 0 ? " is-depleted" : ""
            }`}
            role="alert"
            aria-live="assertive"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 3 2.8 20h18.4L12 3Z" />
              <path d="M12 8v6" />
              <path d="M12 17.4v.1" />
            </svg>
            <div>
              <strong>{t(language, "game.trust.warning.title")}</strong>
              <p>
                {t(
                  language,
                  communityTrust.value === 0
                    ? "game.trust.warning.depleted"
                    : "game.trust.warning.body",
                )}
              </p>
            </div>
          </aside>
        ) : null}
        <aside
          className={`game-objective ${
            villageFreed ? "game-objective--freed" : villageBridgeBuilt
              ? "game-objective--beast"
              : hammerForged
                ? "game-objective--bridge"
                : eighthPieceRecovered
                  ? "game-objective--hammer"
                  : seventhPieceRecovered
                    ? "game-objective--eighth"
                    : seventhThreadRestored
                      ? "game-objective--piece-seven"
                      : sixthPieceRecovered
                        ? "game-objective--seventh"
                        : fifthPieceRecovered
                          ? "game-objective--piece-six"
                          : fourthPieceRecovered
                            ? "game-objective--piece-five"
                            : thirdPieceRecovered
                              ? "game-objective--piece-four"
                              : sixthThreadRestored
                                ? "game-objective--piece"
                                : fifthThreadRestored
                                  ? "game-objective--sixth"
                                  : plazaCardState.collected
                                    ? "game-objective--fifth"
                                    : thirdThreadRestored
                                      ? "game-objective--fourth"
                                      : secondThreadRestored
                                        ? "game-objective--third"
                                        : firstThreadRestored
                                          ? "game-objective--second"
                                          : "game-objective--first"
          }`}
          aria-labelledby="game-objective-title"
          aria-live={villageFreed ? "polite" : undefined}
        >
          {villageFreed ? (
            <svg className="game-objective__open-lock" aria-hidden="true" viewBox="0 0 40 42">
              <path className="game-objective__shackle" d="M12 23V14a8 8 0 0 1 16 0v7" />
              <rect x="8" y="20" width="24" height="18" rx="4" />
              <path className="game-objective__keyhole" d="m20 24 3 3-2 3v3h-2v-3l-2-3z" />
            </svg>
          ) : (
            <span className="game-objective__knot" aria-hidden="true" />
          )}
          <div>
            {objectiveRoute && !villageFreed ? (
              <span
                className={`game-objective__route game-objective__route--${objectiveRoute.className}`}
              >
                <i aria-hidden="true" />
                {t(language, objectiveRoute.labelKey)}
              </span>
            ) : null}
            <h2 id="game-objective-title">
              {t(
                language,
                villageFreed ? "game.freed.title" : villageBridgeBuilt
                  ? "game.objective.bridge.completed.title"
                  : hammerForged
                    ? "game.objective.bridge.title"
                    : eighthPieceRecovered
                      ? "game.objective.hammer.title"
                      : seventhPieceRecovered
                        ? "game.objective.eighth.title"
                        : seventhThreadRestored
                          ? "game.objective.seventhPiece.title"
                          : sixthPieceRecovered
                            ? "game.objective.seventh.title"
                            : fifthPieceRecovered
                              ? "game.objective.sixthPiece.title"
                              : fourthPieceRecovered
                                ? "game.objective.fifthPiece.title"
                                : thirdPieceRecovered
                                  ? "game.objective.fourthPiece.title"
                                  : sixthThreadRestored
                                    ? "game.objective.thirdPiece.title"
                                    : fifthThreadRestored
                                      ? "game.objective.sixth.title"
                                      : plazaCardState.collected
                                        ? "game.objective.fifth.title"
                                        : fourthThreadRestored
                                          ? "game.objective.card.title"
                                          : thirdThreadRestored
                                            ? "game.objective.fourth.title"
                                            : secondThreadRestored
                                              ? "game.objective.third.title"
                                              : firstThreadRestored
                                                ? "game.objective.second.title"
                                                : "game.objective.title",
              )}
            </h2>
            <p>
              {t(
                language,
                villageFreed ? "game.freed.body" : villageBridgeBuilt
                  ? "game.objective.bridge.completed.body"
                  : hammerForged
                    ? "game.objective.bridge.body"
                    : eighthPieceRecovered
                      ? "game.objective.hammer.body"
                      : seventhPieceRecovered
                        ? "game.objective.eighth.body"
                        : seventhThreadRestored
                          ? "game.objective.seventhPiece.body"
                          : sixthPieceRecovered
                            ? "game.objective.seventh.body"
                            : fifthPieceRecovered
                              ? "game.objective.sixthPiece.body"
                              : fourthPieceRecovered
                                ? "game.objective.fifthPiece.body"
                                : thirdPieceRecovered
                                  ? "game.objective.fourthPiece.body"
                                  : sixthThreadRestored
                                    ? "game.objective.thirdPiece.body"
                                    : fifthThreadRestored
                                      ? "game.objective.sixth.body"
                                      : plazaCardState.collected
                                        ? "game.objective.fifth.body"
                                        : fourthThreadRestored
                                          ? "game.objective.card.body"
                                          : thirdThreadRestored
                                            ? "game.objective.fourth.body"
                                            : secondThreadRestored
                                              ? "game.objective.third.body"
                                              : firstThreadRestored
                                                ? "game.objective.second.body"
                                                : "game.objective.body",
              )}
            </p>
            {encounterPhase === "freed" && (
              <button
                type="button"
                className="game-objective__replay"
                onClick={() => setEndingReplay("unlocking")}
              >
                {t(language, "ending.replay")}
              </button>
            )}
          </div>
        </aside>
        <p className="game-controls-hint" id="game-controls">
          <span className="game-controls-hint__keys" aria-hidden="true">
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd>
          </span>
          {t(language, "game.controls")}
        </p>
      </div>
      {activeMissionId === "first-thread" ? (
        <FirstThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchFirstThread}
          language={language}
          state={firstThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "second-thread" ? (
        <SecondThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchSecondThread}
          language={language}
          state={secondThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "third-thread" ? (
        <ThirdThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchThirdThread}
          language={language}
          state={thirdThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "fourth-thread" ? (
        <FourthThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchFourthThread}
          language={language}
          state={fourthThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "fifth-thread" ? (
        <FifthThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchFifthThread}
          language={language}
          state={fifthThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "sixth-thread" ? (
        <SixthThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchSixthThread}
          language={language}
          state={sixthThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "third-piece" ? (
        <ThirdPieceMission
          controls={<HeaderControls />}
          dispatch={dispatchThirdPiece}
          language={language}
          state={thirdPieceState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "fourth-piece" ? (
        <FourthPieceMission
          controls={<HeaderControls />}
          dispatch={dispatchFourthPiece}
          language={language}
          state={fourthPieceState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "fifth-piece" ? (
        <FifthPieceMission
          controls={<HeaderControls />}
          dispatch={dispatchFifthPiece}
          language={language}
          state={fifthPieceState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "sixth-piece" ? (
        <SixthPieceMission
          controls={<HeaderControls />}
          dispatch={dispatchSixthPiece}
          language={language}
          state={sixthPieceState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "seventh-thread" ? (
        <SeventhThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchSeventhThread}
          language={language}
          state={seventhThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "seventh-piece" ? (
        <SeventhPieceMission
          controls={<HeaderControls />}
          dispatch={dispatchSeventhPiece}
          language={language}
          state={seventhPieceState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "eighth-thread" ? (
        <EighthThreadMission
          controls={<HeaderControls />}
          dispatch={dispatchEighthThread}
          language={language}
          state={eighthThreadState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "hammer-puzzle" ? (
        <HammerPuzzle
          controls={<HeaderControls />}
          dispatch={dispatchHammerPuzzle}
          language={language}
          state={hammerPuzzleState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : activeMissionId === "village-bridge" ? (
        <VillageBridge
          controls={<HeaderControls />}
          dispatch={dispatchVillageBridge}
          language={language}
          state={villageBridgeState}
          onExit={() => setActiveMissionId(undefined)}
        />
      ) : null}
      {cardRevealOpen ? (
        <BankCardDiscovery
          language={language}
          onClose={() => setCardRevealOpen(false)}
        />
      ) : null}
      {endingPhase && (
        <VillageEnding
          phase={endingPhase}
          cue={plazaCue}
          language={language}
          controls={<HeaderControls />}
          onOpened={() => {
            setPlazaCue(undefined);
            if (endingReplay) setEndingReplay("celebrating");
            else dispatchBeastEncounter({ type: "lock-opened" });
          }}
          onLeave={() =>
            endingReplay
              ? setEndingReplay(undefined)
              : dispatchBeastEncounter({ type: "return-to-village" })
          }
        />
      )}
      {battlePhase ? (
        <BeastCollapse
          controls={<HeaderControls />}
          phase={battlePhase}
          announcement={t(
            language,
            beastEncounterState.phase === "blackout"
              ? "game.beast.collapse"
              : beastEncounterState.phase === "cinematic"
                ? "game.beast.cinematic.announcement"
                : beastEncounterState.phase === "arena"
                  ? "game.beast.arena"
                  : "game.beast.ready.announcement",
          )}
          cinematicLabel={t(language, "game.beast.cinematic.label")}
          playLabel={t(language, "game.beast.cinematic.play")}
          skipLabel={t(language, "game.beast.cinematic.skip")}
          readyTitle={t(language, "game.beast.ready.title")}
          readyBody={t(language, "game.beast.ready.body")}
          replayLabel={t(language, "game.beast.ready.replay")}
          fightLabel={t(language, "game.beast.ready.fight")}
          exchange={beastEncounterState.exchange}
          practice={Boolean(previewBeastCollapse)}
          onExchange={(action) =>
            dispatchBeastEncounter({ type: "exchange", action })
          }
          onFight={() => dispatchBeastEncounter({ type: "enter-arena" })}
          onBack={() => dispatchBeastEncounter({ type: "leave-arena" })}
          muted={muted}
          onBlackoutComplete={() =>
            dispatchBeastEncounter({ type: "blackout-complete" })
          }
          onCinematicComplete={() =>
            dispatchBeastEncounter({ type: "cinematic-complete" })
          }
          onReplay={() => dispatchBeastEncounter({ type: "replay-cinematic" })}
        />
      ) : null}
    </section>
  );
}

const PRESENTATION_STOPS = [9, 28.5, 48, 67.5, 87] as const;
const PRESENTATION_STEPS = [
  {
    title: "presentation.who.title",
    body: "presentation.who.body",
    nav: "presentation.who.nav",
  },
  {
    title: "presentation.what.title",
    body: "presentation.what.body",
    nav: "presentation.what.nav",
  },
  {
    title: "presentation.why.title",
    body: "presentation.why.body",
    nav: "presentation.why.nav",
  },
  {
    title: "presentation.how.title",
    body: "presentation.how.body",
    nav: "presentation.how.nav",
  },
  {
    title: "presentation.history.title",
    body: "presentation.history.body",
    nav: "presentation.history.nav",
  },
] as const;

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={direction === "right" ? "arrow-icon--right" : undefined}
    >
      <path d="m15 6-6 6 6 6" />
    </svg>
  );
}

function PresentationScreen({ onComplete }: { onComplete: () => void }) {
  const language = useAppStore((state) => state.language);
  const returnHome = useAppStore((state) => state.returnHome);
  const [characterX, setCharacterX] = useState<number>(PRESENTATION_STOPS[0]);
  const [activeStep, setActiveStep] = useState(0);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState<"left" | "right">("right");
  const [portraitFrame, setPortraitFrame] = useState(0);
  const pendingStep = useRef(0);

  const portraitFrames = [
    CHARACTER_ASSETS.base,
    CHARACTER_ASSETS.talk1,
    CHARACTER_ASSETS.talk2,
    CHARACTER_ASSETS.talk1,
  ];

  useEffect(() => {
    if (walking) return;

    const frameTimer = window.setInterval(() => {
      setPortraitFrame((frame) => (frame + 1) % portraitFrames.length);
    }, 220);

    return () => window.clearInterval(frameTimer);
  }, [walking, portraitFrames.length]);

  const nearestStop = (position: number) => {
    let nearestIndex = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    PRESENTATION_STOPS.forEach((stop, index) => {
      const distance = Math.abs(stop - position);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  };

  const moveCharacter = (target: number, step = nearestStop(target)) => {
    const nextPosition = Math.min(88, Math.max(9, target));
    if (nextPosition === characterX) return;

    setFacing(nextPosition < characterX ? "left" : "right");
    pendingStep.current = step;
    setWalking(true);
    setCharacterX(nextPosition);
  };

  const moveToStep = (step: number) => {
    moveCharacter(PRESENTATION_STOPS[step], step);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        event.preventDefault();
        moveCharacter(characterX - 7);
      }

      if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        event.preventDefault();
        moveCharacter(characterX + 7);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const handleWalkEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName !== "left") return;
    setActiveStep(pendingStep.current);
    setWalking(false);
  };

  const step = PRESENTATION_STEPS[activeStep];
  const isLastStep = activeStep === PRESENTATION_STEPS.length - 1;

  return (
    <section
      className="presentation-screen"
      aria-labelledby="presentation-heading"
    >
      <HeaderControls />
      <div className="presentation-room" aria-hidden="true">
        <div className="presentation-room__door-light" />
        <div className="presentation-room__wall presentation-room__wall--left" />
        <div className="presentation-room__wall presentation-room__wall--right" />
        <div className="presentation-room__ceiling" />
        <div className="presentation-room__floor" />
        <div className="presentation-room__threads">
          <span className="room-thread room-thread--magenta" />
          <span className="room-thread room-thread--turquoise" />
          <span className="room-thread room-thread--saffron" />
        </div>
      </div>

      <button className="presentation-back" type="button" onClick={returnHome}>
        <ArrowIcon direction="left" />
        {t(language, "presentation.back")}
      </button>

      <nav
        className="story-stops"
        aria-label={t(language, "presentation.progress")}
      >
        {PRESENTATION_STEPS.map((item, index) => (
          <button
            key={item.nav}
            className="story-stop"
            type="button"
            aria-current={index === activeStep ? "step" : undefined}
            aria-label={t(language, item.nav)}
            onClick={() => moveToStep(index)}
          >
            <span className="story-stop__knot" aria-hidden="true" />
          </button>
        ))}
      </nav>

      <article
        className={`presentation-dialog presentation-dialog--${
          activeStep < 3 ? "right" : "left"
        }${walking ? " presentation-dialog--walking" : ""}`}
        aria-live="polite"
      >
        <div className="presentation-dialog__portrait" aria-hidden="true">
          <img src={portraitFrames[walking ? 0 : portraitFrame]} alt="" />
        </div>
        <div className="presentation-dialog__copy">
          <p className="presentation-dialog__count">
            {t(language, "presentation.step")
              .replace("{current}", String(activeStep + 1))
              .replace("{total}", String(PRESENTATION_STEPS.length))}
          </p>
          <h2 id="presentation-heading">{t(language, step.title)}</h2>
          <p>{t(language, step.body)}</p>
          <button
            className="presentation-next"
            type="button"
            disabled={walking}
            onClick={() =>
              isLastStep ? onComplete() : moveToStep(activeStep + 1)
            }
          >
            {t(
              language,
              isLastStep ? "presentation.enter" : "presentation.next",
            )}
            <ArrowIcon direction="right" />
          </button>
        </div>
      </article>

      <div
        className={`presentation-character presentation-character--${facing}${
          walking ? " presentation-character--walking" : ""
        }`}
        style={{ left: `${characterX}%` }}
        onTransitionEnd={handleWalkEnd}
      >
        <span className="presentation-character__shadow" aria-hidden="true" />
        <div className="presentation-character__facing">
          <div className="presentation-character__stride">
            <img
              className="presentation-character__frame presentation-character__frame--primary"
              src={CHARACTER_ASSETS.full}
              alt={t(language, "presentation.avatar")}
            />
            <img
              className="presentation-character__frame presentation-character__frame--alternate"
              src={CHARACTER_ASSETS.fullAlternate}
              alt=""
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="walk-controls">
        <button
          type="button"
          aria-label={t(language, "presentation.walk.left")}
          onClick={() => moveCharacter(characterX - 7)}
        >
          <ArrowIcon direction="left" />
        </button>
        <p>{t(language, "presentation.walk.hint")}</p>
        <button
          type="button"
          aria-label={t(language, "presentation.walk.right")}
          onClick={() => moveCharacter(characterX + 7)}
        >
          <ArrowIcon direction="right" />
        </button>
      </div>
    </section>
  );
}

function App() {
  const started = useAppStore((state) => state.started);
  const startGame = useAppStore((state) => state.startGame);
  const [presentationComplete, setPresentationComplete] = useState(false);
  const { playEntrySounds } = useAudioDirector({ started });
  const previewMissionId = readDevelopmentMissionPreview();
  const previewBeastCollapse = readBeastCollapsePreview();

  const startPresentation = () => {
    setPresentationComplete(false);
    startGame();
  };

  return (
    <main className="app-shell">
      {previewMissionId || previewBeastCollapse ? (
        <GamePreview
          previewMissionId={previewMissionId}
          previewBeastCollapse={previewBeastCollapse}
        />
      ) : started && presentationComplete ? (
        <GamePreview />
      ) : started ? (
        <PresentationScreen onComplete={() => setPresentationComplete(true)} />
      ) : (
        <TitleScreen
          onEnterSound={playEntrySounds}
          onStart={startPresentation}
        />
      )}
    </main>
  );
}

export default App;
