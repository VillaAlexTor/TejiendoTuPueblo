import {
  parseFirstThreadState,
  FIRST_THREAD_SAVE_VERSION,
} from "./firstThread";
import { parseSecondThreadState } from "./secondThread";
import { parseThirdThreadState } from "./thirdThread";
import { parseFourthThreadState } from "./fourthThread";
import { parsePlazaCardState } from "./plazaCard";
import { parseFifthThreadState } from "./fifthThread";
import { parseSixthThreadState } from "./sixthThread";
import { parseThirdPieceState } from "./thirdPiece";
import { parseFourthPieceState } from "./fourthPiece";
import { parseFifthPieceState } from "./fifthPiece";
import { parseSixthPieceState } from "./sixthPiece";
import { parseSeventhThreadState } from "./seventhThread";
import { parseSeventhPieceState } from "./seventhPiece";
import { parseEighthThreadState } from "./eighthThread";
import { parseHammerPuzzleState } from "./hammerPuzzle";
import { parseVillageBridgeState } from "./villageBridge";
import { parseBeastEncounterState } from "./beastEncounter";
import * as keys from "./threadProgress";

const gates = [
  { id: "first-thread", thread: true, piece: false },
  { id: "second-thread", thread: true, piece: false },
  { id: "third-thread", thread: true, piece: true },
  { id: "fourth-thread", thread: true, piece: true },
  { id: "plaza-card", thread: false, piece: false },
  { id: "fifth-thread", thread: true, piece: false },
  { id: "sixth-thread", thread: true, piece: false },
  { id: "third-piece", thread: false, piece: true },
  { id: "fourth-piece", thread: false, piece: true },
  { id: "fifth-piece", thread: false, piece: true },
  { id: "sixth-piece", thread: false, piece: true },
  { id: "seventh-thread", thread: true, piece: false },
  { id: "seventh-piece", thread: false, piece: true },
  { id: "eighth-thread", thread: true, piece: true },
  { id: "hammer-puzzle", thread: false, piece: false },
  { id: "village-bridge", thread: false, piece: false },
] as const;

type Gate = (typeof gates)[number]["id"];
export type MissionId = Exclude<Gate, "plaza-card">;
export type CampaignStop =
  Gate | "crossing" | "battle" | "unlocking" | "celebrating" | "freed";
type Reader = Pick<Storage, "getItem">;

export function isMission(id: unknown): id is MissionId {
  return id !== "plaza-card" && gates.some((gate) => gate.id === id);
}

export function loadCampaign(storage: Reader) {
  return {
    firstThread: parseFirstThreadState(
      storage.getItem(keys.FIRST_THREAD_STORAGE_KEY),
    ),
    secondThread: parseSecondThreadState(
      storage.getItem(keys.SECOND_THREAD_STORAGE_KEY),
    ),
    thirdThread: parseThirdThreadState(
      storage.getItem(keys.THIRD_THREAD_STORAGE_KEY),
    ),
    fourthThread: parseFourthThreadState(
      storage.getItem(keys.FOURTH_THREAD_STORAGE_KEY),
    ),
    plazaCard: parsePlazaCardState(
      storage.getItem(keys.PLAZA_CARD_STORAGE_KEY),
    ),
    fifthThread: parseFifthThreadState(
      storage.getItem(keys.FIFTH_THREAD_STORAGE_KEY),
    ),
    sixthThread: parseSixthThreadState(
      storage.getItem(keys.SIXTH_THREAD_STORAGE_KEY),
    ),
    thirdPiece: parseThirdPieceState(
      storage.getItem(keys.THIRD_PIECE_STORAGE_KEY),
    ),
    fourthPiece: parseFourthPieceState(
      storage.getItem(keys.FOURTH_PIECE_STORAGE_KEY),
    ),
    fifthPiece: parseFifthPieceState(
      storage.getItem(keys.FIFTH_PIECE_STORAGE_KEY),
    ),
    sixthPiece: parseSixthPieceState(
      storage.getItem(keys.SIXTH_PIECE_STORAGE_KEY),
    ),
    seventhThread: parseSeventhThreadState(
      storage.getItem(keys.SEVENTH_THREAD_STORAGE_KEY),
    ),
    seventhPiece: parseSeventhPieceState(
      storage.getItem(keys.SEVENTH_PIECE_STORAGE_KEY),
    ),
    eighthThread: parseEighthThreadState(
      storage.getItem(keys.EIGHTH_THREAD_STORAGE_KEY),
    ),
    hammerPuzzle: parseHammerPuzzleState(
      storage.getItem(keys.HAMMER_PUZZLE_STORAGE_KEY),
    ),
    villageBridge: parseVillageBridgeState(
      storage.getItem(keys.VILLAGE_BRIDGE_STORAGE_KEY),
    ),
    beast: parseBeastEncounterState(
      storage.getItem(keys.BEAST_ENCOUNTER_STORAGE_KEY),
    ),
  };
}

export function hasCampaignSave(storage: Reader): boolean {
  try {
    const raw = storage.getItem(keys.FIRST_THREAD_STORAGE_KEY);
    if (raw === null) return false;
    const save = JSON.parse(raw);
    return (
      Number.isInteger(save?.version) &&
      save.version >= 1 &&
      save.version <= FIRST_THREAD_SAVE_VERSION &&
      save.state !== null &&
      typeof save.state === "object" &&
      !Array.isArray(save.state)
    );
  } catch {
    return false;
  }
}

export function campaignProgress(state: ReturnType<typeof loadCampaign>): {
  stop: CampaignStop;
  threads: number;
  pieces: number;
  bridgeBuilt: boolean;
} {
  const complete: Record<Gate, boolean> = {
    "first-thread": state.firstThread.phase === "complete",
    "second-thread": state.secondThread.phase === "complete",
    "third-thread": state.thirdThread.phase === "complete",
    "fourth-thread": state.fourthThread.phase === "complete",
    "plaza-card": state.plazaCard.collected,
    "fifth-thread": state.fifthThread.phase === "complete",
    "sixth-thread": state.sixthThread.phase === "complete",
    "third-piece": state.thirdPiece.phase === "complete",
    "fourth-piece": state.fourthPiece.phase === "complete",
    "fifth-piece": state.fifthPiece.phase === "complete",
    "sixth-piece": state.sixthPiece.phase === "complete",
    "seventh-thread": state.seventhThread.phase === "complete",
    "seventh-piece": state.seventhPiece.phase === "complete",
    "eighth-thread": state.eighthThread.phase === "complete",
    "hammer-puzzle": state.hammerPuzzle.phase === "complete",
    "village-bridge": state.villageBridge.phase === "complete",
  };
  let threads = 0;
  let pieces = 0;
  for (const gate of gates) {
    if (!complete[gate.id])
      return { stop: gate.id, threads, pieces, bridgeBuilt: false };
    if (gate.thread) threads++;
    if (gate.piece) pieces++;
  }
  const phase = state.beast.phase;
  const stop =
    phase === "waiting"
      ? "crossing"
      : phase === "unlocking" || phase === "celebrating" || phase === "freed"
        ? phase
        : "battle";
  return { stop, threads, pieces, bridgeBuilt: true };
}

export function resumedMission(stop: CampaignStop, lastOpened: string | null) {
  return isMission(stop) && stop === lastOpened ? stop : undefined;
}
