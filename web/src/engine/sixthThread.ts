export const SIXTH_THREAD_SAVE_VERSION = 1;

export type TransferDecision = "send" | "verify";
export type SixthThreadPhase =
  "lesson" | "request" | "verification" | "complete";
export type SixthThreadFeedback = "sent-without-verifying" | undefined;

export type SixthThreadState = Readonly<{
  phase: SixthThreadPhase;
  contactInspected: boolean;
  paymentInspected: boolean;
  feedback?: SixthThreadFeedback;
  restoredThreads: 0 | 1;
}>;

export type SixthThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "inspect-contact" }>
  | Readonly<{ type: "inspect-payment" }>
  | Readonly<{ type: "decide"; decision: TransferDecision }>
  | Readonly<{ type: "retry" }>
  | Readonly<{ type: "protect-account" }>
  | Readonly<{ type: "restart" }>;

export function createSixthThreadState(): SixthThreadState {
  return {
    phase: "lesson",
    contactInspected: false,
    paymentInspected: false,
    restoredThreads: 0,
  };
}

export function sixthThreadReducer(
  state: SixthThreadState,
  action: SixthThreadAction,
): SixthThreadState {
  if (action.type === "restart") return createSixthThreadState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "request", feedback: undefined };
  }
  if (action.type === "inspect-contact" && state.phase === "request") {
    return { ...state, contactInspected: true };
  }
  if (action.type === "inspect-payment" && state.phase === "request") {
    return { ...state, paymentInspected: true };
  }
  if (action.type === "decide" && state.phase === "request") {
    if (action.decision === "verify") {
      return { ...state, phase: "verification", feedback: undefined };
    }
    return { ...state, feedback: "sent-without-verifying" };
  }
  if (action.type === "retry" && state.phase === "request") {
    return { ...state, feedback: undefined };
  }
  if (action.type === "protect-account" && state.phase === "verification") {
    return { ...state, phase: "complete", restoredThreads: 1 };
  }
  return state;
}

export function serializeSixthThreadState(state: SixthThreadState): string {
  return JSON.stringify({ version: SIXTH_THREAD_SAVE_VERSION, state });
}

export function parseSixthThreadState(value: string | null): SixthThreadState {
  if (!value) return createSixthThreadState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== SIXTH_THREAD_SAVE_VERSION || !parsed.state) {
      return createSixthThreadState();
    }
    if (
      parsed.state.phase === "complete" &&
      parsed.state.restoredThreads === 1
    ) {
      return {
        phase: "complete",
        contactInspected: parsed.state.contactInspected === true,
        paymentInspected: parsed.state.paymentInspected === true,
        restoredThreads: 1,
      };
    }
    const phase: SixthThreadPhase =
      parsed.state.phase === "request"
        ? "request"
        : parsed.state.phase === "verification"
          ? "verification"
          : "lesson";
    return {
      phase,
      contactInspected: parsed.state.contactInspected === true,
      paymentInspected: parsed.state.paymentInspected === true,
      restoredThreads: 0,
    };
  } catch {
    return createSixthThreadState();
  }
}
