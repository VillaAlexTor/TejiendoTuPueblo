export const SIXTH_PIECE_SAVE_VERSION = 1;

export const PHOTO_CLUE_IDS = [
  "house-number",
  "school-badge",
  "trip-note",
  "live-location",
  "pet",
  "plant",
] as const;
export const POST_PROTECTION_IDS = [
  "crop-background",
  "remove-location",
  "keep-original",
  "tag-home",
] as const;
export const POST_AUDIENCE_IDS = [
  "public",
  "followers",
  "trusted-contacts",
] as const;
export const POST_TIMING_IDS = ["now", "departure", "after-return"] as const;
export const CLONE_EVIDENCE_IDS = [
  "similar-handle",
  "new-account",
  "no-history",
  "same-photo",
] as const;
export const CLONE_ACTION_IDS = [
  "accept-ask",
  "report-verify",
  "send-code",
] as const;

export type PhotoClueId = (typeof PHOTO_CLUE_IDS)[number];
export type PostProtectionId = (typeof POST_PROTECTION_IDS)[number];
export type PostAudienceId = (typeof POST_AUDIENCE_IDS)[number];
export type PostTimingId = (typeof POST_TIMING_IDS)[number];
export type CloneEvidenceId = (typeof CLONE_EVIDENCE_IDS)[number];
export type CloneActionId = (typeof CLONE_ACTION_IDS)[number];
export type SixthPiecePhase =
  | "lesson"
  | "photo"
  | "post"
  | "clone"
  | "complete";
export type SixthPieceStatus =
  | "idle"
  | "photo-incomplete"
  | "photo-incorrect"
  | "post-incomplete"
  | "post-unsafe"
  | "clone-incomplete"
  | "clone-incorrect";

export type SixthPieceState = Readonly<{
  phase: SixthPiecePhase;
  selectedClues: readonly PhotoClueId[];
  selectedProtections: readonly PostProtectionId[];
  audience?: PostAudienceId;
  timing?: PostTimingId;
  selectedCloneEvidence: readonly CloneEvidenceId[];
  cloneAction?: CloneActionId;
  status: SixthPieceStatus;
  recoveredPieces: 0 | 1;
}>;

export type SixthPieceAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "toggle-clue"; clue: PhotoClueId }>
  | Readonly<{ type: "submit-photo" }>
  | Readonly<{ type: "toggle-protection"; protection: PostProtectionId }>
  | Readonly<{ type: "choose-audience"; audience: PostAudienceId }>
  | Readonly<{ type: "choose-timing"; timing: PostTimingId }>
  | Readonly<{ type: "submit-post" }>
  | Readonly<{ type: "toggle-clone-evidence"; evidence: CloneEvidenceId }>
  | Readonly<{ type: "choose-clone-action"; action: CloneActionId }>
  | Readonly<{ type: "submit-clone" }>
  | Readonly<{ type: "restart" }>;

const RISKY_PHOTO_CLUES: readonly PhotoClueId[] = [
  "house-number",
  "school-badge",
  "trip-note",
  "live-location",
];
const SAFE_POST_PROTECTIONS: readonly PostProtectionId[] = [
  "crop-background",
  "remove-location",
];
const SAFE_AUDIENCE: PostAudienceId = "trusted-contacts";
const SAFE_TIMING: PostTimingId = "after-return";
const CLONE_WARNING_EVIDENCE: readonly CloneEvidenceId[] = [
  "similar-handle",
  "new-account",
  "no-history",
];
const SAFE_CLONE_ACTION: CloneActionId = "report-verify";

export function createSixthPieceState(): SixthPieceState {
  return {
    phase: "lesson",
    selectedClues: [],
    selectedProtections: [],
    selectedCloneEvidence: [],
    status: "idle",
    recoveredPieces: 0,
  };
}

function sameMembers<T extends string>(
  actual: readonly T[],
  expected: readonly T[],
): boolean {
  return (
    actual.length === expected.length &&
    expected.every((item) => actual.includes(item))
  );
}

function toggleValue<T extends string>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export function hasCorrectPhotoReview(state: SixthPieceState): boolean {
  return sameMembers(state.selectedClues, RISKY_PHOTO_CLUES);
}

export function hasSafePostPlan(state: SixthPieceState): boolean {
  return (
    sameMembers(state.selectedProtections, SAFE_POST_PROTECTIONS) &&
    state.audience === SAFE_AUDIENCE &&
    state.timing === SAFE_TIMING
  );
}

export function hasCorrectCloneReview(state: SixthPieceState): boolean {
  return (
    sameMembers(state.selectedCloneEvidence, CLONE_WARNING_EVIDENCE) &&
    state.cloneAction === SAFE_CLONE_ACTION
  );
}

export function sixthPieceReducer(
  state: SixthPieceState,
  action: SixthPieceAction,
): SixthPieceState {
  if (action.type === "restart") return createSixthPieceState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "photo", status: "idle" };
  }
  if (state.phase === "photo") {
    if (action.type === "toggle-clue") {
      return {
        ...state,
        selectedClues: toggleValue(state.selectedClues, action.clue),
        status: "idle",
      };
    }
    if (action.type === "submit-photo") {
      if (state.selectedClues.length < RISKY_PHOTO_CLUES.length) {
        return { ...state, status: "photo-incomplete" };
      }
      return hasCorrectPhotoReview(state)
        ? { ...state, phase: "post", status: "idle" }
        : { ...state, status: "photo-incorrect" };
    }
  }
  if (state.phase === "post") {
    if (action.type === "toggle-protection") {
      return {
        ...state,
        selectedProtections: toggleValue(
          state.selectedProtections,
          action.protection,
        ),
        status: "idle",
      };
    }
    if (action.type === "choose-audience") {
      return { ...state, audience: action.audience, status: "idle" };
    }
    if (action.type === "choose-timing") {
      return { ...state, timing: action.timing, status: "idle" };
    }
    if (action.type === "submit-post") {
      if (
        state.selectedProtections.length < SAFE_POST_PROTECTIONS.length ||
        !state.audience ||
        !state.timing
      ) {
        return { ...state, status: "post-incomplete" };
      }
      return hasSafePostPlan(state)
        ? { ...state, phase: "clone", status: "idle" }
        : { ...state, status: "post-unsafe" };
    }
  }
  if (state.phase === "clone") {
    if (action.type === "toggle-clone-evidence") {
      return {
        ...state,
        selectedCloneEvidence: toggleValue(
          state.selectedCloneEvidence,
          action.evidence,
        ),
        status: "idle",
      };
    }
    if (action.type === "choose-clone-action") {
      return { ...state, cloneAction: action.action, status: "idle" };
    }
    if (action.type === "submit-clone") {
      if (
        state.selectedCloneEvidence.length < CLONE_WARNING_EVIDENCE.length ||
        !state.cloneAction
      ) {
        return { ...state, status: "clone-incomplete" };
      }
      return hasCorrectCloneReview(state)
        ? {
            ...state,
            phase: "complete",
            status: "idle",
            recoveredPieces: 1,
          }
        : { ...state, status: "clone-incorrect" };
    }
  }
  return state;
}

function isPhotoClue(value: unknown): value is PhotoClueId {
  return PHOTO_CLUE_IDS.includes(value as PhotoClueId);
}

function isProtection(value: unknown): value is PostProtectionId {
  return POST_PROTECTION_IDS.includes(value as PostProtectionId);
}

function isAudience(value: unknown): value is PostAudienceId {
  return POST_AUDIENCE_IDS.includes(value as PostAudienceId);
}

function isTiming(value: unknown): value is PostTimingId {
  return POST_TIMING_IDS.includes(value as PostTimingId);
}

function isCloneEvidence(value: unknown): value is CloneEvidenceId {
  return CLONE_EVIDENCE_IDS.includes(value as CloneEvidenceId);
}

function isCloneAction(value: unknown): value is CloneActionId {
  return CLONE_ACTION_IDS.includes(value as CloneActionId);
}

export function serializeSixthPieceState(state: SixthPieceState): string {
  return JSON.stringify({ version: SIXTH_PIECE_SAVE_VERSION, state });
}

export function parseSixthPieceState(value: string | null): SixthPieceState {
  if (!value) return createSixthPieceState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== SIXTH_PIECE_SAVE_VERSION || !parsed.state) {
      return createSixthPieceState();
    }
    const selectedClues = Array.isArray(parsed.state.selectedClues)
      ? parsed.state.selectedClues.filter(isPhotoClue)
      : [];
    const selectedProtections = Array.isArray(parsed.state.selectedProtections)
      ? parsed.state.selectedProtections.filter(isProtection)
      : [];
    const audience = isAudience(parsed.state.audience)
      ? parsed.state.audience
      : undefined;
    const timing = isTiming(parsed.state.timing)
      ? parsed.state.timing
      : undefined;
    const selectedCloneEvidence = Array.isArray(
      parsed.state.selectedCloneEvidence,
    )
      ? parsed.state.selectedCloneEvidence.filter(isCloneEvidence)
      : [];
    const cloneAction = isCloneAction(parsed.state.cloneAction)
      ? parsed.state.cloneAction
      : undefined;
    const photoDone = sameMembers(selectedClues, RISKY_PHOTO_CLUES);
    const postDone =
      sameMembers(selectedProtections, SAFE_POST_PROTECTIONS) &&
      audience === SAFE_AUDIENCE &&
      timing === SAFE_TIMING;
    const cloneDone =
      sameMembers(selectedCloneEvidence, CLONE_WARNING_EVIDENCE) &&
      cloneAction === SAFE_CLONE_ACTION;
    const completed =
      parsed.state.phase === "complete" &&
      photoDone &&
      postDone &&
      cloneDone &&
      parsed.state.recoveredPieces === 1;
    const requestedPhase = parsed.state.phase;
    const phase: SixthPiecePhase = completed
      ? "complete"
      : requestedPhase === "clone" && photoDone && postDone
        ? "clone"
        : requestedPhase === "post" && photoDone
          ? "post"
          : requestedPhase === "photo" || photoDone
            ? photoDone
              ? "post"
              : "photo"
            : "lesson";
    return {
      phase,
      selectedClues,
      selectedProtections,
      audience,
      timing,
      selectedCloneEvidence,
      cloneAction,
      status: "idle",
      recoveredPieces: completed ? 1 : 0,
    };
  } catch {
    return createSixthPieceState();
  }
}
