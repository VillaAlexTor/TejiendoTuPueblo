import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useAudioDirector } from "./audio/useAudioDirector";
import {
  fifthThreadReducer,
  serializeFifthThreadState,
} from "./engine/fifthThread";
import {
  fourthThreadReducer,
  serializeFourthThreadState,
} from "./engine/fourthThread";
import {
  firstThreadReducer,
  serializeFirstThreadState,
} from "./engine/firstThread";
import {
  secondThreadReducer,
  serializeSecondThreadState,
} from "./engine/secondThread";
import {
  serializeSixthThreadState,
  sixthThreadReducer,
} from "./engine/sixthThread";
import {
  serializeThirdThreadState,
  thirdThreadReducer,
} from "./engine/thirdThread";
import {
  serializeThirdPieceState,
  thirdPieceReducer,
} from "./engine/thirdPiece";
import {
  createFourthPieceState,
  fourthPieceReducer,
  serializeFourthPieceState,
} from "./engine/fourthPiece";
import {
  createFifthPieceState,
  fifthPieceReducer,
  serializeFifthPieceState,
} from "./engine/fifthPiece";
import {
  createSixthPieceState,
  serializeSixthPieceState,
  sixthPieceReducer,
} from "./engine/sixthPiece";
import {
  createSeventhThreadState,
  serializeSeventhThreadState,
  seventhThreadReducer,
} from "./engine/seventhThread";
import {
  createSeventhPieceState,
  serializeSeventhPieceState,
  seventhPieceReducer,
} from "./engine/seventhPiece";
import {
  createEighthThreadState,
  eighthThreadReducer,
  serializeEighthThreadState,
} from "./engine/eighthThread";
import {
  createHammerPuzzleState,
  hammerPuzzleReducer,
  serializeHammerPuzzleState,
} from "./engine/hammerPuzzle";
import {
  createVillageBridgeState,
  serializeVillageBridgeState,
  villageBridgeReducer,
} from "./engine/villageBridge";
import {
  beastEncounterReducer,
  serializeBeastEncounterState,
  type BeastEncounterState,
} from "./engine/beastEncounter";
import { isCommunityTrustCritical } from "./engine/communityTrust";
import { startShieldExchange } from "./engine/firstExchange";
import { VillageEnding } from "./ui/VillageEnding";
import {
  plazaCardReducer,
  serializePlazaCardState,
} from "./engine/plazaCard";
import {
  FIRST_THREAD_STORAGE_KEY,
  OPEN_MISSION_KEY,
  VILLAGE_POSITION_KEY,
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
import { t } from "./i18n/translate";
import { useAppStore } from "./store/useAppStore";
import { SoundIcon } from "./ui/SoundIcon";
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
import { VillageGuide } from "./ui/VillageGuide";
import { BeastCollapse } from "./ui/BeastCollapse";
import "./App.css";

import { campaignProgress, hasCampaignSave, isMission, loadCampaign, resumedMission, type MissionId } from "./engine/campaign";
import { PLAYER_START, readVillagePosition, type Point } from "./engine/navigation";
import { destinations } from "./data/campaign";
import { createCampaignStorage } from "./store/campaignStorage";

type CampaignStorage = ReturnType<typeof createCampaignStorage>;

function readDevelopmentMissionPreview(): MissionId | undefined {
  if (!import.meta.env.DEV) return undefined;
  const candidate = new URLSearchParams(window.location.search).get("preview");
  return isMission(candidate) ? candidate : undefined;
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

function HeaderControls({ children }: { children?: ReactNode }) {
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const muted = useAppStore((state) => state.muted);
  const toggleMuted = useAppStore((state) => state.toggleMuted);

  return (
    <div className="header-controls">
      {children}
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

function TitleScreen({ storage, onEnterSound, onStart }: {
  storage: CampaignStorage;
  onEnterSound: () => void;
  onStart: (resume: boolean) => void;
}) {
  const language = useAppStore((state) => state.language);
  const [savedStop] = useState(() => hasCampaignSave(storage) ? campaignProgress(loadCampaign(storage)).stop : undefined);
  const place = savedStop ? t(language, destinations[savedStop].place) : "";
  const doorLabel = savedStop ? t(language, "entry.resumeDoor").replace("{place}", place) : t(language, "entry.door");
  const [entering, setEntering] = useState(false);
  const worldRef = useRef<HTMLDivElement>(null);
  const entryTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(entryTimer.current);
    },
    [],
  );

  const enterThroughDoor = (replay = false) => {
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
    entryTimer.current = window.setTimeout(() => onStart(Boolean(savedStop) && !replay), reducedMotion ? 320 : 1320);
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
            {savedStop ? t(language, "entry.resume").replace("{place}", place) : t(language, "entry.instruction")}
          </p>
          {savedStop && (
            <button
              className="entry-replay"
              type="button"
              disabled={entering}
              onClick={() => enterThroughDoor(true)}
            >
              <svg aria-hidden="true" viewBox="0 0 28 28">
                <path
                  d="M4.5 8.5A11 11 0 1 1 3 14M4.5 3v5.5H10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M11 9.2a.8.8 0 0 1 1.2-.7l7 4.8a.85.85 0 0 1 0 1.4l-7 4.8a.8.8 0 0 1-1.2-.7Z" fill="currentColor" />
              </svg>
              {t(language, "entry.replay")}
            </button>
          )}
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
            aria-label={doorLabel}
            disabled={entering}
            onClick={() => enterThroughDoor()}
          >
            <span className="sr-only">{doorLabel}</span>
          </button>
          <span className="floating-world__shadow" />
        </div>
      </div>
      <div className="entry-curtain" aria-hidden="true" />
    </section>
  );
}

function GamePreview({
  storage,
  previewMissionId,
  previewBeastCollapse,
}: Readonly<{
  storage: CampaignStorage;
  previewMissionId?: MissionId;
  previewBeastCollapse?: BeastEncounterState;
}>) {
  const language = useAppStore((state) => state.language);
  const returnHome = useAppStore((state) => state.returnHome);
  const muted = useAppStore((state) => state.muted);
  const communityTrust = useAppStore((state) => state.communityTrust);
  const trustPenaltyEvent = useAppStore((state) => state.trustPenaltyEvent);
  const lastTrustLoss = useAppStore((state) => state.lastTrustLoss);
  const preview = Boolean(previewMissionId || previewBeastCollapse);
  const progressStorage = preview ? undefined : storage;
  const [saved] = useState(() => {
    if (progressStorage) reconcileThreadProgressStorage(progressStorage);
    return loadCampaign(storage);
  });
  const [activeMissionId, setActiveMissionId] = useState<MissionId | undefined>(() =>
    previewMissionId ?? (!preview ? resumedMission(campaignProgress(saved).stop, storage.getItem(OPEN_MISSION_KEY)) : undefined)
  );
  const gameLayerRef = useRef<HTMLDivElement>(null);
  const restoreGameFocusRef = useRef(false);
  const [waterHazardEvent, setWaterHazardEvent] = useState(0);
  const [cardRevealOpen, setCardRevealOpen] = useState(false);
  const [villageGuideOpen, setVillageGuideOpen] = useState(false);
  const [cardPickupEvent, setCardPickupEvent] = useState(0);
  const [endingReplay, setEndingReplay] = useState<
    "unlocking" | "celebrating"
  >();
  const [plazaCue, setPlazaCue] = useState<PlazaCue>();
  const [firstThreadState, dispatchFirstThread] = useReducer(
    firstThreadReducer,
    saved.firstThread,
  );
  const [secondThreadState, dispatchSecondThread] = useReducer(
    secondThreadReducer,
    saved.secondThread,
  );
  const [thirdThreadState, dispatchThirdThread] = useReducer(
    thirdThreadReducer,
    saved.thirdThread,
  );
  const [fourthThreadState, dispatchFourthThread] = useReducer(
    fourthThreadReducer,
    saved.fourthThread,
  );
  const [plazaCardState, dispatchPlazaCard] = useReducer(
    plazaCardReducer,
    saved.plazaCard,
  );
  const [fifthThreadState, dispatchFifthThread] = useReducer(
    fifthThreadReducer,
    saved.fifthThread,
  );
  const [sixthThreadState, dispatchSixthThread] = useReducer(
    sixthThreadReducer,
    saved.sixthThread,
  );
  const [thirdPieceState, dispatchThirdPiece] = useReducer(
    thirdPieceReducer,
    saved.thirdPiece,
  );
  const [fourthPieceState, dispatchFourthPiece] = useReducer(
    fourthPieceReducer,
    previewMissionId === "fourth-piece" ? createFourthPieceState() : saved.fourthPiece,
  );
  const [fifthPieceState, dispatchFifthPiece] = useReducer(
    fifthPieceReducer,
    previewMissionId === "fifth-piece" ? createFifthPieceState() : saved.fifthPiece,
  );
  const [sixthPieceState, dispatchSixthPiece] = useReducer(
    sixthPieceReducer,
    previewMissionId === "sixth-piece" ? createSixthPieceState() : saved.sixthPiece,
  );
  const [seventhThreadState, dispatchSeventhThread] = useReducer(
    seventhThreadReducer,
    previewMissionId === "seventh-thread" ? createSeventhThreadState() : saved.seventhThread,
  );
  const [seventhPieceState, dispatchSeventhPiece] = useReducer(
    seventhPieceReducer,
    previewMissionId === "seventh-piece" ? createSeventhPieceState() : saved.seventhPiece,
  );
  const [eighthThreadState, dispatchEighthThread] = useReducer(
    eighthThreadReducer,
    previewMissionId === "eighth-thread" ? createEighthThreadState() : saved.eighthThread,
  );
  const [hammerPuzzleState, dispatchHammerPuzzle] = useReducer(
    hammerPuzzleReducer,
    previewMissionId === "hammer-puzzle" ? createHammerPuzzleState() : saved.hammerPuzzle,
  );
  const [villageBridgeState, dispatchVillageBridge] = useReducer(
    villageBridgeReducer,
    previewMissionId === "village-bridge" ? createVillageBridgeState() : saved.villageBridge,
  );
  const [beastEncounterState, dispatchBeastEncounter] = useReducer(beastEncounterReducer, previewBeastCollapse ?? saved.beast);
  const progress = campaignProgress({
    firstThread: firstThreadState,
    secondThread: secondThreadState,
    thirdThread: thirdThreadState,
    fourthThread: fourthThreadState,
    plazaCard: plazaCardState,
    fifthThread: fifthThreadState,
    sixthThread: sixthThreadState,
    thirdPiece: thirdPieceState,
    fourthPiece: fourthPieceState,
    fifthPiece: fifthPieceState,
    sixthPiece: sixthPieceState,
    seventhThread: seventhThreadState,
    seventhPiece: seventhPieceState,
    eighthThread: eighthThreadState,
    hammerPuzzle: hammerPuzzleState,
    villageBridge: villageBridgeState,
    beast: beastEncounterState,
  });
  const villageBridgeBuilt = progress.bridgeBuilt;
  const [initialPosition] = useState(() => progressStorage && hasCampaignSave(storage)
    ? readVillagePosition(storage.getItem(VILLAGE_POSITION_KEY), villageBridgeBuilt) : PLAYER_START);
  const pendingPosition = useRef<Point | undefined>(undefined);
  const rememberPosition = useCallback((point: Point) => { pendingPosition.current = point; }, []);
  useEffect(() => {
    if (!progressStorage) return;
    const flush = () => {
      if (!pendingPosition.current) return;
      progressStorage.setItem(VILLAGE_POSITION_KEY, JSON.stringify(pendingPosition.current));
      pendingPosition.current = undefined;
    };
    const timer = window.setInterval(flush, 1000);
    window.addEventListener("pagehide", flush);
    window.addEventListener("keyup", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      flush();
      window.clearInterval(timer);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("keyup", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [progressStorage]);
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
  const plazaCardAvailable = progress.stop === "plaza-card";
  const destination = destinations[villageFreed ? "freed" : progress.stop];
  const objectiveRoute = destination.route;
  const availableMissionIds = isMission(progress.stop) ? [progress.stop] : [];
  const openMission = useCallback((id: string) => {
    if (!isMission(id)) return;
    if (id === "first-thread") dispatchFirstThread({ type: "close-inspector" });
    if (id === "second-thread") dispatchSecondThread({ type: "close-devtools" });
    setActiveMissionId(id);
  }, []);

  useEffect(() => {
    if (activeMissionId) progressStorage?.setItem(OPEN_MISSION_KEY, activeMissionId);
    else progressStorage?.removeItem(OPEN_MISSION_KEY);
  }, [activeMissionId, progressStorage]);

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
  const closeCard = useCallback(() => setCardRevealOpen(false), []);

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
          initialPosition={initialPosition}
          onSafePosition={rememberPosition}
          plazaGathered={plazaGathered}
          onPlazaCue={setPlazaCue}
          celebrating={endingPhase === "celebrating"}
          availableMissionIds={plazaGathered ? [] : availableMissionIds}
          hammerPuzzleAvailable={progress.stop === "hammer-puzzle"}
          villageBridgeAvailable={progress.stop === "village-bridge"}
          villageBridgeBuilt={Boolean(
            villageBridgeBuilt || previewBeastCollapse,
          )}
          beastEncounterComplete={beastEncounterStarted || plazaGathered}
          beastEncounterPreview={Boolean(previewBeastCollapse) && !plazaGathered}
          paused={overlayOpen || villageGuideOpen}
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
              ? () => window.location.assign("?play")
              : returnHome
          }
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{t(language, "game.back")}</span>
        </button>
        {!overlayOpen && (
          <HeaderControls>
            <VillageGuide language={language} onOpenChange={setVillageGuideOpen} controls={<HeaderControls />} />
          </HeaderControls>
        )}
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
              <dd>{villageFreed ? 8 : progress.threads}/8</dd>
            </div>
            <div className="game-stat game-stat--puzzles">
              <dt>{t(language, "game.puzzles")}</dt>
              <dd>{villageFreed ? 8 : progress.pieces}/8</dd>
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
          className={`game-objective game-objective--${destination.style}`}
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
            <h2 id="game-objective-title">{t(language, `${destination.copy}.title`)}</h2>
            <p>{t(language, `${destination.copy}.body`)}</p>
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
          controls={<HeaderControls />}
          language={language}
          onClose={closeCard}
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
  const [storage] = useState(() => createCampaignStorage(() => window.localStorage));
  const canSave = useSyncExternalStore(storage.subscribe, storage.isPersistent);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const language = useAppStore((state) => state.language);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const started = useAppStore((state) => state.started);
  const startGame = useAppStore((state) => state.startGame);
  const [presentationComplete, setPresentationComplete] = useState(false);
  const { playEntrySounds } = useAudioDirector({ started });
  const previewMissionId = readDevelopmentMissionPreview();
  const previewBeastCollapse = readBeastCollapsePreview();

  const enterVillage = (resume: boolean) => {
    setPresentationComplete(resume);
    startGame();
  };

  return (
    <main className="app-shell">
      {!canSave && !noticeDismissed && <aside className="save-notice" role="status"><span>{t(language, "save.unavailable")}</span><button type="button" aria-label={t(language, "save.dismiss")} onClick={() => setNoticeDismissed(true)}>×</button></aside>}
      {previewMissionId || previewBeastCollapse ? (
        <GamePreview
          storage={storage}
          previewMissionId={previewMissionId}
          previewBeastCollapse={previewBeastCollapse}
        />
      ) : started && presentationComplete ? (
        <GamePreview storage={storage} />
      ) : started ? (
        <PresentationScreen onComplete={() => setPresentationComplete(true)} />
      ) : (
        <TitleScreen
          onEnterSound={playEntrySounds}
          storage={storage}
          onStart={enterVillage}
        />
      )}
    </main>
  );
}

export default App;
