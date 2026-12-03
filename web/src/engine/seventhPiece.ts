export const SEVENTH_PIECE_SAVE_VERSION = 1;

export const SESSION_EVIDENCE_IDS = [
  "unknown-device",
  "recovery-change",
  "different-location",
  "recent-time",
] as const;
export const CONTAINMENT_ACTION_IDS = [
  "sign-out-unknown",
  "unique-password",
  "restore-recovery",
  "wait-and-watch",
  "trust-location",
] as const;
export const RECOVERY_PROOF_IDS = [
  "unknown-session-gone",
  "recovery-restored",
  "quiet-minute",
  "location-changed",
] as const;

export type SessionEvidenceId = (typeof SESSION_EVIDENCE_IDS)[number];
export type ContainmentActionId = (typeof CONTAINMENT_ACTION_IDS)[number];
export type RecoveryProofId = (typeof RECOVERY_PROOF_IDS)[number];
export type SeventhPiecePhase =
  | "lesson"
  | "session"
  | "contain"
  | "verify"
  | "complete";
export type SeventhPieceStatus =
  | "idle"
  | "session-incomplete"
  | "session-incorrect"
  | "contain-incomplete"
  | "contain-unsafe"
  | "verify-incomplete"
  | "verify-incorrect";

export type SeventhPieceState = Readonly<{
  phase: SeventhPiecePhase;
  selectedSessionEvidence: readonly SessionEvidenceId[];
  selectedContainmentActions: readonly ContainmentActionId[];
  selectedRecoveryProof: readonly RecoveryProofId[];
  status: SeventhPieceStatus;
  recoveredPieces: 0 | 1;
}>;

export type SeventhPieceAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "toggle-session-evidence"; evidence: SessionEvidenceId }>
  | Readonly<{ type: "submit-session" }>
  | Readonly<{ type: "toggle-containment-action"; action: ContainmentActionId }>
  | Readonly<{ type: "submit-containment" }>
  | Readonly<{ type: "toggle-recovery-proof"; proof: RecoveryProofId }>
  | Readonly<{ type: "submit-verification" }>
  | Readonly<{ type: "restart" }>;

const STRONG_SESSION_EVIDENCE: readonly SessionEvidenceId[] = [
  "unknown-device",
  "recovery-change",
];
const SAFE_CONTAINMENT_ACTIONS: readonly ContainmentActionId[] = [
  "sign-out-unknown",
  "unique-password",
  "restore-recovery",
];
const STRONG_RECOVERY_PROOF: readonly RecoveryProofId[] = [
  "unknown-session-gone",
  "recovery-restored",
];

export function createSeventhPieceState(): SeventhPieceState {
  return {
    phase: "lesson",
    selectedSessionEvidence: [],
    selectedContainmentActions: [],
    selectedRecoveryProof: [],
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

export function hasStrongSessionEvidence(state: SeventhPieceState): boolean {
  return sameMembers(state.selectedSessionEvidence, STRONG_SESSION_EVIDENCE);
}

export function hasSafeContainmentPlan(state: SeventhPieceState): boolean {
  return sameMembers(
    state.selectedContainmentActions,
    SAFE_CONTAINMENT_ACTIONS,
  );
}

export function hasStrongRecoveryProof(state: SeventhPieceState): boolean {
  return sameMembers(state.selectedRecoveryProof, STRONG_RECOVERY_PROOF);
}

export function seventhPieceReducer(
  state: SeventhPieceState,
  action: SeventhPieceAction,
): SeventhPieceState {
  if (action.type === "restart") return createSeventhPieceState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "session", status: "idle" };
  }
  if (state.phase === "session") {
    if (action.type === "toggle-session-evidence") {
      return {
        ...state,
        selectedSessionEvidence: toggleValue(
          state.selectedSessionEvidence,
          action.evidence,
        ),
        status: "idle",
      };
    }
    if (action.type === "submit-session") {
      if (state.selectedSessionEvidence.length < STRONG_SESSION_EVIDENCE.length) {
        return { ...state, status: "session-incomplete" };
      }
      return hasStrongSessionEvidence(state)
        ? { ...state, phase: "contain", status: "idle" }
        : { ...state, status: "session-incorrect" };
    }
  }
  if (state.phase === "contain") {
    if (action.type === "toggle-containment-action") {
      return {
        ...state,
        selectedContainmentActions: toggleValue(
          state.selectedContainmentActions,
          action.action,
        ),
        status: "idle",
      };
    }
    if (action.type === "submit-containment") {
      if (
        state.selectedContainmentActions.length <
        SAFE_CONTAINMENT_ACTIONS.length
      ) {
        return { ...state, status: "contain-incomplete" };
      }
      return hasSafeContainmentPlan(state)
        ? { ...state, phase: "verify", status: "idle" }
        : { ...state, status: "contain-unsafe" };
    }
  }
  if (state.phase === "verify") {
    if (action.type === "toggle-recovery-proof") {
      return {
        ...state,
        selectedRecoveryProof: toggleValue(
          state.selectedRecoveryProof,
          action.proof,
        ),
        status: "idle",
      };
    }
    if (action.type === "submit-verification") {
      if (state.selectedRecoveryProof.length < STRONG_RECOVERY_PROOF.length) {
        return { ...state, status: "verify-incomplete" };
      }
      return hasStrongRecoveryProof(state)
        ? {
            ...state,
            phase: "complete",
            status: "idle",
            recoveredPieces: 1,
          }
        : { ...state, status: "verify-incorrect" };
    }
  }
  return state;
}

function isSessionEvidence(value: unknown): value is SessionEvidenceId {
  return SESSION_EVIDENCE_IDS.includes(value as SessionEvidenceId);
}

function isContainmentAction(value: unknown): value is ContainmentActionId {
  return CONTAINMENT_ACTION_IDS.includes(value as ContainmentActionId);
}

function isRecoveryProof(value: unknown): value is RecoveryProofId {
  return RECOVERY_PROOF_IDS.includes(value as RecoveryProofId);
}

export function serializeSeventhPieceState(state: SeventhPieceState): string {
  return JSON.stringify({ version: SEVENTH_PIECE_SAVE_VERSION, state });
}

export function parseSeventhPieceState(value: string | null): SeventhPieceState {
  if (!value) return createSeventhPieceState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== SEVENTH_PIECE_SAVE_VERSION || !parsed.state) {
      return createSeventhPieceState();
    }
    const selectedSessionEvidence = Array.isArray(
      parsed.state.selectedSessionEvidence,
    )
      ? parsed.state.selectedSessionEvidence.filter(isSessionEvidence)
      : [];
    const selectedContainmentActions = Array.isArray(
      parsed.state.selectedContainmentActions,
    )
      ? parsed.state.selectedContainmentActions.filter(isContainmentAction)
      : [];
    const selectedRecoveryProof = Array.isArray(
      parsed.state.selectedRecoveryProof,
    )
      ? parsed.state.selectedRecoveryProof.filter(isRecoveryProof)
      : [];
    const sessionDone = sameMembers(
      selectedSessionEvidence,
      STRONG_SESSION_EVIDENCE,
    );
    const containmentDone = sameMembers(
      selectedContainmentActions,
      SAFE_CONTAINMENT_ACTIONS,
    );
    const verificationDone = sameMembers(
      selectedRecoveryProof,
      STRONG_RECOVERY_PROOF,
    );
    const completed =
      parsed.state.phase === "complete" &&
      sessionDone &&
      containmentDone &&
      verificationDone &&
      parsed.state.recoveredPieces === 1;
    const requestedPhase = parsed.state.phase;
    const phase: SeventhPiecePhase = completed
      ? "complete"
      : requestedPhase === "verify" && sessionDone && containmentDone
        ? "verify"
        : requestedPhase === "contain" && sessionDone
          ? "contain"
          : requestedPhase === "session" || sessionDone
            ? sessionDone
              ? "contain"
              : "session"
            : "lesson";
    return {
      phase,
      selectedSessionEvidence,
      selectedContainmentActions,
      selectedRecoveryProof,
      status: "idle",
      recoveredPieces: completed ? 1 : 0,
    };
  } catch {
    return createSeventhPieceState();
  }
}
