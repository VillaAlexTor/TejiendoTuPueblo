export const THIRD_THREAD_SAVE_VERSION = 2;
export const THIRD_THREAD_SALT = "CAVE-LANTERN-7";
export const THIRD_THREAD_TARGET_CANDIDATE = "mordibyte2026";
export const THIRD_THREAD_TARGET_HASH =
  "1694adb05bd809d6d2c6b225123a4e35f7e7e29ac7e7b42630d5aee7e66c5929";
export const THIRD_THREAD_INPUT_MAX_LENGTH = 48;

export const THIRD_THREAD_DEFENSES = [
  { id: "slow-hash" },
  { id: "unique-passphrase" },
  { id: "fast-hash" },
  { id: "shared-secret" },
] as const;

export type ThirdThreadDefenseId = (typeof THIRD_THREAD_DEFENSES)[number]["id"];

export const THIRD_THREAD_REQUIRED_DEFENSES: readonly ThirdThreadDefenseId[] =
  Object.freeze(["slow-hash", "unique-passphrase"]);

export type ThirdThreadPhase = "story" | "challenge" | "defense" | "complete";
export type ThirdThreadStatus =
  | "idle"
  | "enter-candidate"
  | "hash-unavailable"
  | "mismatch"
  | "choose-two-defenses"
  | "wrong-defense";

export type ThirdThreadAttempt = Readonly<{
  candidate: string;
  hash: string;
}>;

export type ThirdThreadState = Readonly<{
  phase: ThirdThreadPhase;
  candidateInput: string;
  attemptedCandidates: readonly ThirdThreadAttempt[];
  selectedDefenses: readonly ThirdThreadDefenseId[];
  status: ThirdThreadStatus;
  restoredThreads: 0 | 1;
  puzzlePieces: 0 | 1;
}>;

export type ThirdThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "edit-candidate"; value: string }>
  | Readonly<{ type: "compare-hash"; candidate: string; hash?: string }>
  | Readonly<{ type: "toggle-defense"; defenseId: ThirdThreadDefenseId }>
  | Readonly<{ type: "submit-defense" }>
  | Readonly<{ type: "restart" }>;

export async function sha256(value: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Web Crypto is unavailable");
  }
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function hashThirdThreadCandidate(candidate: string): Promise<string> {
  return sha256(`${THIRD_THREAD_SALT}:${candidate}`);
}

export function createThirdThreadState(): ThirdThreadState {
  return {
    phase: "story",
    candidateInput: "",
    attemptedCandidates: [],
    selectedDefenses: [],
    status: "idle",
    restoredThreads: 0,
    puzzlePieces: 0,
  };
}

function isDefenseId(value: unknown): value is ThirdThreadDefenseId {
  return THIRD_THREAD_DEFENSES.some((defense) => defense.id === value);
}

function uniqueDefenses(
  values: readonly ThirdThreadDefenseId[],
): ThirdThreadDefenseId[] {
  return [...new Set(values)];
}

function uniqueAttempts(
  values: readonly ThirdThreadAttempt[],
): ThirdThreadAttempt[] {
  return values.filter(
    (attempt, index) =>
      values.findIndex(
        (candidate) => candidate.candidate === attempt.candidate,
      ) === index,
  );
}

function hasRequiredDefenses(values: readonly ThirdThreadDefenseId[]): boolean {
  return (
    values.length === THIRD_THREAD_REQUIRED_DEFENSES.length &&
    THIRD_THREAD_REQUIRED_DEFENSES.every((defense) => values.includes(defense))
  );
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

  if (action.type === "edit-candidate" && state.phase === "challenge") {
    return {
      ...state,
      candidateInput: action.value.slice(0, THIRD_THREAD_INPUT_MAX_LENGTH),
      status: "idle",
    };
  }

  if (action.type === "compare-hash" && state.phase === "challenge") {
    const candidate = action.candidate.trim();
    if (!candidate) return { ...state, status: "enter-candidate" };
    if (!action.hash) return { ...state, status: "hash-unavailable" };
    if (candidate !== state.candidateInput.trim()) return state;
    const attempt = { candidate, hash: action.hash };
    const attemptedCandidates = uniqueAttempts([
      ...state.attemptedCandidates,
      attempt,
    ]);
    if (attempt.hash !== THIRD_THREAD_TARGET_HASH) {
      return { ...state, attemptedCandidates, status: "mismatch" };
    }
    return {
      ...state,
      phase: "defense",
      candidateInput: candidate,
      attemptedCandidates,
      status: "idle",
    };
  }

  if (action.type === "toggle-defense" && state.phase === "defense") {
    const selectedDefenses = state.selectedDefenses.includes(action.defenseId)
      ? state.selectedDefenses.filter((defense) => defense !== action.defenseId)
      : uniqueDefenses([...state.selectedDefenses, action.defenseId]);
    return { ...state, selectedDefenses, status: "idle" };
  }

  if (action.type === "submit-defense" && state.phase === "defense") {
    if (state.selectedDefenses.length !== 2) {
      return { ...state, status: "choose-two-defenses" };
    }
    if (!hasRequiredDefenses(state.selectedDefenses)) {
      return { ...state, status: "wrong-defense" };
    }
    return {
      ...state,
      phase: "complete",
      status: "idle",
      restoredThreads: 1,
      puzzlePieces: 1,
    };
  }

  return state;
}

export function serializeThirdThreadState(state: ThirdThreadState): string {
  return JSON.stringify({ version: THIRD_THREAD_SAVE_VERSION, state });
}

function parseAttempts(value: unknown): ThirdThreadAttempt[] {
  if (!Array.isArray(value)) return [];
  return uniqueAttempts(
    value.flatMap((attempt) => {
      if (!attempt || typeof attempt !== "object") return [];
      const candidate = "candidate" in attempt ? attempt.candidate : undefined;
      const hash = "hash" in attempt ? attempt.hash : undefined;
      if (
        typeof candidate !== "string" ||
        candidate.length === 0 ||
        candidate.length > THIRD_THREAD_INPUT_MAX_LENGTH ||
        typeof hash !== "string" ||
        !/^[a-f0-9]{64}$/.test(hash)
      ) {
        return [];
      }
      return [{ candidate, hash }];
    }),
  );
}

function migrateLegacyState(state: Record<string, unknown>): ThirdThreadState {
  const attemptedIds = Array.isArray(state.attemptedCandidates)
    ? state.attemptedCandidates
    : [];
  const matchingAttempt = attemptedIds.includes("beast-year")
    ? [
        {
          candidate: THIRD_THREAD_TARGET_CANDIDATE,
          hash: THIRD_THREAD_TARGET_HASH,
        },
      ]
    : [];
  const completed =
    state.phase === "complete" &&
    state.restoredThreads === 1 &&
    state.puzzlePieces === 1 &&
    matchingAttempt.length === 1;
  return completed
    ? {
        ...createThirdThreadState(),
        phase: "complete",
        candidateInput: THIRD_THREAD_TARGET_CANDIDATE,
        attemptedCandidates: matchingAttempt,
        selectedDefenses: [...THIRD_THREAD_REQUIRED_DEFENSES],
        restoredThreads: 1,
        puzzlePieces: 1,
      }
    : createThirdThreadState();
}

export function parseThirdThreadState(value: string | null): ThirdThreadState {
  if (!value) return createThirdThreadState();

  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (!parsed.state) return createThirdThreadState();
    if (parsed.version === 1) return migrateLegacyState(parsed.state);
    if (parsed.version !== THIRD_THREAD_SAVE_VERSION) {
      return createThirdThreadState();
    }

    const attemptedCandidates = parseAttempts(parsed.state.attemptedCandidates);
    const selectedDefenses = Array.isArray(parsed.state.selectedDefenses)
      ? uniqueDefenses(parsed.state.selectedDefenses.filter(isDefenseId))
      : [];
    const matched = attemptedCandidates.some(
      (attempt) =>
        attempt.candidate === THIRD_THREAD_TARGET_CANDIDATE &&
        attempt.hash === THIRD_THREAD_TARGET_HASH,
    );
    const completed =
      parsed.state.phase === "complete" &&
      parsed.state.restoredThreads === 1 &&
      parsed.state.puzzlePieces === 1 &&
      matched &&
      hasRequiredDefenses(selectedDefenses);
    const phase: ThirdThreadPhase = completed
      ? "complete"
      : parsed.state.phase === "defense" && matched
        ? "defense"
        : parsed.state.phase === "challenge"
          ? "challenge"
          : "story";
    const allowedStatuses: readonly ThirdThreadStatus[] = [
      "idle",
      "enter-candidate",
      "hash-unavailable",
      "mismatch",
      "choose-two-defenses",
      "wrong-defense",
    ];

    return {
      phase,
      candidateInput:
        typeof parsed.state.candidateInput === "string"
          ? parsed.state.candidateInput.slice(0, THIRD_THREAD_INPUT_MAX_LENGTH)
          : "",
      attemptedCandidates,
      selectedDefenses,
      status: allowedStatuses.includes(parsed.state.status as ThirdThreadStatus)
        ? (parsed.state.status as ThirdThreadStatus)
        : "idle",
      restoredThreads: completed ? 1 : 0,
      puzzlePieces: completed ? 1 : 0,
    };
  } catch {
    return createThirdThreadState();
  }
}
