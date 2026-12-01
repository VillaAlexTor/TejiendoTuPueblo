export const THIRD_THREAD_SAVE_VERSION = 1;

export const THIRD_THREAD_CANDIDATES = [
  {
    id: "beast-year",
    hash: "1694adb05bd809d6d2c6b225123a4e35f7e7e29ac7e7b42630d5aee7e66c5929",
  },
  {
    id: "beast-name",
    hash: "559f3d173cf5c4fd489d8d18b2426899c208b3a93febd36d400cc0d0ba9c8066",
  },
  {
    id: "village-number",
    hash: "ce48721ac9d9673bc738c6020b7fa1e00358bc64e7d54083af7af2c42217e172",
  },
  {
    id: "long-passphrase",
    hash: "cdaf47386c642f9ae14d0667a3d14627540f316f0e1b827faa9fca06bb721c66",
  },
] as const;

export type ThirdThreadCandidateId =
  (typeof THIRD_THREAD_CANDIDATES)[number]["id"];

export const THIRD_THREAD_TARGET_CANDIDATE: ThirdThreadCandidateId =
  "beast-year";
export const THIRD_THREAD_TARGET_HASH =
  "1694adb05bd809d6d2c6b225123a4e35f7e7e29ac7e7b42630d5aee7e66c5929";
export const THIRD_THREAD_SALT = "CAVE-LANTERN-7";

export type ThirdThreadPhase = "story" | "challenge" | "complete";
export type ThirdThreadStatus = "idle" | "choose-candidate" | "mismatch";

export type ThirdThreadState = Readonly<{
  phase: ThirdThreadPhase;
  selectedCandidate?: ThirdThreadCandidateId;
  attemptedCandidates: readonly ThirdThreadCandidateId[];
  status: ThirdThreadStatus;
  restoredThreads: 0 | 1;
  puzzlePieces: 0 | 1;
}>;

export type ThirdThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{
      type: "select-candidate";
      candidateId: ThirdThreadCandidateId;
    }>
  | Readonly<{ type: "compare-hash" }>
  | Readonly<{ type: "restart" }>;

export function createThirdThreadState(): ThirdThreadState {
  return {
    phase: "story",
    selectedCandidate: undefined,
    attemptedCandidates: [],
    status: "idle",
    restoredThreads: 0,
    puzzlePieces: 0,
  };
}

function uniqueCandidates(
  values: readonly ThirdThreadCandidateId[],
): ThirdThreadCandidateId[] {
  return [...new Set(values)];
}

export function thirdThreadReducer(
  state: ThirdThreadState,
  action: ThirdThreadAction,
): ThirdThreadState {
  if (action.type === "restart") return createThirdThreadState();
  if (state.phase === "complete") return state;

  if (action.type === "start") {
    return { ...state, phase: "challenge", status: "idle" };
  }
  if (state.phase === "story") return state;

  if (action.type === "select-candidate") {
    return {
      ...state,
      selectedCandidate: action.candidateId,
      status: "idle",
    };
  }

  if (!state.selectedCandidate) {
    return { ...state, status: "choose-candidate" };
  }

  const attemptedCandidates = uniqueCandidates([
    ...state.attemptedCandidates,
    state.selectedCandidate,
  ]);
  if (state.selectedCandidate !== THIRD_THREAD_TARGET_CANDIDATE) {
    return { ...state, attemptedCandidates, status: "mismatch" };
  }

  return {
    ...state,
    phase: "complete",
    attemptedCandidates,
    status: "idle",
    restoredThreads: 1,
    puzzlePieces: 1,
  };
}

export function serializeThirdThreadState(state: ThirdThreadState): string {
  return JSON.stringify({ version: THIRD_THREAD_SAVE_VERSION, state });
}

function isCandidateId(value: unknown): value is ThirdThreadCandidateId {
  return THIRD_THREAD_CANDIDATES.some((candidate) => candidate.id === value);
}

export function parseThirdThreadState(value: string | null): ThirdThreadState {
  if (!value) return createThirdThreadState();

  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Partial<ThirdThreadState>;
    };
    if (parsed.version !== THIRD_THREAD_SAVE_VERSION || !parsed.state) {
      return createThirdThreadState();
    }

    const attemptedCandidates = Array.isArray(parsed.state.attemptedCandidates)
      ? uniqueCandidates(parsed.state.attemptedCandidates.filter(isCandidateId))
      : [];
    const completed =
      parsed.state.phase === "complete" &&
      parsed.state.restoredThreads === 1 &&
      parsed.state.puzzlePieces === 1 &&
      attemptedCandidates.includes(THIRD_THREAD_TARGET_CANDIDATE);

    return {
      phase: completed
        ? "complete"
        : parsed.state.phase === "challenge"
          ? "challenge"
          : "story",
      selectedCandidate: isCandidateId(parsed.state.selectedCandidate)
        ? parsed.state.selectedCandidate
        : undefined,
      attemptedCandidates,
      status:
        parsed.state.status === "choose-candidate" ||
        parsed.state.status === "mismatch"
          ? parsed.state.status
          : "idle",
      restoredThreads: completed ? 1 : 0,
      puzzlePieces: completed ? 1 : 0,
    };
  } catch {
    return createThirdThreadState();
  }
}
