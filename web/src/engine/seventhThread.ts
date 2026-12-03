export const SEVENTH_THREAD_SAVE_VERSION = 1;

export const STALL_CLUE_IDS = [
  "raised-corner",
  "second-adhesive",
  "covered-original",
  "clean-counter",
  "price-board",
] as const;
export const PAYMENT_EVIDENCE_IDS = [
  "recipient-mismatch",
  "merchant-code-mismatch",
  "amount-match",
  "logo-present",
] as const;
export const QR_DECISION_IDS = ["pay", "test-payment", "stop-verify"] as const;

export type StallClueId = (typeof STALL_CLUE_IDS)[number];
export type PaymentEvidenceId = (typeof PAYMENT_EVIDENCE_IDS)[number];
export type QrDecisionId = (typeof QR_DECISION_IDS)[number];
export type SeventhThreadPhase =
  | "lesson"
  | "stall"
  | "payment"
  | "decision"
  | "complete";
export type SeventhThreadStatus =
  | "idle"
  | "stall-incomplete"
  | "stall-incorrect"
  | "payment-incomplete"
  | "payment-incorrect"
  | "decision-required"
  | "decision-unsafe";

export type SeventhThreadState = Readonly<{
  phase: SeventhThreadPhase;
  selectedStallClues: readonly StallClueId[];
  selectedPaymentEvidence: readonly PaymentEvidenceId[];
  decision?: QrDecisionId;
  status: SeventhThreadStatus;
  restoredThreads: 0 | 1;
}>;

export type SeventhThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "toggle-stall-clue"; clue: StallClueId }>
  | Readonly<{ type: "submit-stall" }>
  | Readonly<{ type: "toggle-payment-evidence"; evidence: PaymentEvidenceId }>
  | Readonly<{ type: "submit-payment" }>
  | Readonly<{ type: "choose-decision"; decision: QrDecisionId }>
  | Readonly<{ type: "submit-decision" }>
  | Readonly<{ type: "restart" }>;

const TAMPER_CLUES: readonly StallClueId[] = [
  "raised-corner",
  "second-adhesive",
  "covered-original",
];
const IDENTITY_EVIDENCE: readonly PaymentEvidenceId[] = [
  "recipient-mismatch",
  "merchant-code-mismatch",
];
const SAFE_DECISION: QrDecisionId = "stop-verify";

export function createSeventhThreadState(): SeventhThreadState {
  return {
    phase: "lesson",
    selectedStallClues: [],
    selectedPaymentEvidence: [],
    status: "idle",
    restoredThreads: 0,
  };
}

function sameMembers<T extends string>(
  actual: readonly T[],
  expected: readonly T[],
): boolean {
  return (
    actual.length === expected.length &&
    expected.every((value) => actual.includes(value))
  );
}

function toggle<T extends string>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((candidate) => candidate !== value)
    : [...values, value];
}

export function hasCorrectStallInspection(state: SeventhThreadState): boolean {
  return sameMembers(state.selectedStallClues, TAMPER_CLUES);
}

export function hasCorrectPaymentReview(state: SeventhThreadState): boolean {
  return sameMembers(state.selectedPaymentEvidence, IDENTITY_EVIDENCE);
}

export function seventhThreadReducer(
  state: SeventhThreadState,
  action: SeventhThreadAction,
): SeventhThreadState {
  if (action.type === "restart") return createSeventhThreadState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "stall", status: "idle" };
  }
  if (state.phase === "stall") {
    if (action.type === "toggle-stall-clue") {
      return {
        ...state,
        selectedStallClues: toggle(state.selectedStallClues, action.clue),
        status: "idle",
      };
    }
    if (action.type === "submit-stall") {
      if (state.selectedStallClues.length < TAMPER_CLUES.length) {
        return { ...state, status: "stall-incomplete" };
      }
      return hasCorrectStallInspection(state)
        ? { ...state, phase: "payment", status: "idle" }
        : { ...state, status: "stall-incorrect" };
    }
  }
  if (state.phase === "payment") {
    if (action.type === "toggle-payment-evidence") {
      return {
        ...state,
        selectedPaymentEvidence: toggle(
          state.selectedPaymentEvidence,
          action.evidence,
        ),
        status: "idle",
      };
    }
    if (action.type === "submit-payment") {
      if (state.selectedPaymentEvidence.length < IDENTITY_EVIDENCE.length) {
        return { ...state, status: "payment-incomplete" };
      }
      return hasCorrectPaymentReview(state)
        ? { ...state, phase: "decision", status: "idle" }
        : { ...state, status: "payment-incorrect" };
    }
  }
  if (state.phase === "decision") {
    if (action.type === "choose-decision") {
      return { ...state, decision: action.decision, status: "idle" };
    }
    if (action.type === "submit-decision") {
      if (!state.decision) return { ...state, status: "decision-required" };
      return state.decision === SAFE_DECISION
        ? {
            ...state,
            phase: "complete",
            status: "idle",
            restoredThreads: 1,
          }
        : { ...state, status: "decision-unsafe" };
    }
  }
  return state;
}

function isStallClue(value: unknown): value is StallClueId {
  return STALL_CLUE_IDS.includes(value as StallClueId);
}

function isPaymentEvidence(value: unknown): value is PaymentEvidenceId {
  return PAYMENT_EVIDENCE_IDS.includes(value as PaymentEvidenceId);
}

function isDecision(value: unknown): value is QrDecisionId {
  return QR_DECISION_IDS.includes(value as QrDecisionId);
}

export function serializeSeventhThreadState(state: SeventhThreadState): string {
  return JSON.stringify({ version: SEVENTH_THREAD_SAVE_VERSION, state });
}

export function parseSeventhThreadState(value: string | null): SeventhThreadState {
  if (!value) return createSeventhThreadState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== SEVENTH_THREAD_SAVE_VERSION || !parsed.state) {
      return createSeventhThreadState();
    }
    const selectedStallClues = Array.isArray(parsed.state.selectedStallClues)
      ? parsed.state.selectedStallClues.filter(isStallClue)
      : [];
    const selectedPaymentEvidence = Array.isArray(
      parsed.state.selectedPaymentEvidence,
    )
      ? parsed.state.selectedPaymentEvidence.filter(isPaymentEvidence)
      : [];
    const decision = isDecision(parsed.state.decision)
      ? parsed.state.decision
      : undefined;
    const stallDone = sameMembers(selectedStallClues, TAMPER_CLUES);
    const paymentDone = sameMembers(selectedPaymentEvidence, IDENTITY_EVIDENCE);
    const completed =
      parsed.state.phase === "complete" &&
      stallDone &&
      paymentDone &&
      decision === SAFE_DECISION &&
      parsed.state.restoredThreads === 1;
    const requestedPhase = parsed.state.phase;
    const phase: SeventhThreadPhase = completed
      ? "complete"
      : requestedPhase === "decision" && stallDone && paymentDone
        ? "decision"
        : requestedPhase === "payment" && stallDone
          ? "payment"
          : requestedPhase === "stall" || stallDone
            ? stallDone
              ? "payment"
              : "stall"
            : "lesson";
    return {
      phase,
      selectedStallClues,
      selectedPaymentEvidence,
      decision,
      status: "idle",
      restoredThreads: completed ? 1 : 0,
    };
  } catch {
    return createSeventhThreadState();
  }
}
