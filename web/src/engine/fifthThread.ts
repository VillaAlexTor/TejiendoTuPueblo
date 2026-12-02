export const FIFTH_THREAD_SAVE_VERSION = 1;

export const FIFTH_THREAD_EMAIL_IDS = [
  "telenodo-receipt",
  "marea-alert",
  "pagoqr-report",
  "archive-share",
  "teacher-reset",
] as const;

export type FifthThreadEmailId = (typeof FIFTH_THREAD_EMAIL_IDS)[number];
export type EmailClassification = "legitimate" | "suspicious";
export type FifthThreadPhase = "lesson" | "review" | "complete";
export type FifthThreadFeedback =
  | Readonly<{
      emailId: FifthThreadEmailId;
      selected: EmailClassification;
      correct: boolean;
    }>
  | undefined;

export type FifthThreadState = Readonly<{
  phase: FifthThreadPhase;
  currentIndex: number;
  completedEmailIds: readonly FifthThreadEmailId[];
  feedback?: FifthThreadFeedback;
  restoredThreads: 0 | 1;
}>;

export type FifthThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "classify"; classification: EmailClassification }>
  | Readonly<{ type: "retry" }>
  | Readonly<{ type: "advance" }>
  | Readonly<{ type: "restart" }>;

const REQUIRED_CLASSIFICATIONS: Readonly<
  Record<FifthThreadEmailId, EmailClassification>
> = Object.freeze({
  "telenodo-receipt": "legitimate",
  "marea-alert": "suspicious",
  "pagoqr-report": "legitimate",
  "archive-share": "suspicious",
  "teacher-reset": "suspicious",
});

export function createFifthThreadState(): FifthThreadState {
  return {
    phase: "lesson",
    currentIndex: 0,
    completedEmailIds: [],
    restoredThreads: 0,
  };
}

export function getCurrentFifthThreadEmail(
  state: FifthThreadState,
): FifthThreadEmailId | undefined {
  return FIFTH_THREAD_EMAIL_IDS[state.currentIndex];
}

export function fifthThreadReducer(
  state: FifthThreadState,
  action: FifthThreadAction,
): FifthThreadState {
  if (action.type === "restart") return createFifthThreadState();
  if (state.phase === "complete") return state;

  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "review", feedback: undefined };
  }

  if (action.type === "classify" && state.phase === "review") {
    const emailId = getCurrentFifthThreadEmail(state);
    if (!emailId || state.feedback?.correct) return state;
    return {
      ...state,
      feedback: {
        emailId,
        selected: action.classification,
        correct: REQUIRED_CLASSIFICATIONS[emailId] === action.classification,
      },
    };
  }

  if (action.type === "retry" && state.phase === "review") {
    return state.feedback?.correct ? state : { ...state, feedback: undefined };
  }

  if (action.type === "advance" && state.phase === "review") {
    const emailId = getCurrentFifthThreadEmail(state);
    if (
      !emailId ||
      state.feedback?.emailId !== emailId ||
      !state.feedback.correct
    ) {
      return state;
    }
    const completedEmailIds = [...state.completedEmailIds, emailId];
    if (completedEmailIds.length === FIFTH_THREAD_EMAIL_IDS.length) {
      return {
        phase: "complete",
        currentIndex: FIFTH_THREAD_EMAIL_IDS.length,
        completedEmailIds,
        feedback: undefined,
        restoredThreads: 1,
      };
    }
    return {
      ...state,
      currentIndex: state.currentIndex + 1,
      completedEmailIds,
      feedback: undefined,
    };
  }

  return state;
}

function parseCompletedEmailIds(value: unknown): FifthThreadEmailId[] {
  if (!Array.isArray(value)) return [];
  const allowed = new Set(FIFTH_THREAD_EMAIL_IDS);
  const result: FifthThreadEmailId[] = [];
  for (const emailId of value) {
    if (
      typeof emailId !== "string" ||
      !allowed.has(emailId as FifthThreadEmailId) ||
      result.includes(emailId as FifthThreadEmailId)
    ) {
      break;
    }
    const expected = FIFTH_THREAD_EMAIL_IDS[result.length];
    if (emailId !== expected) break;
    result.push(emailId as FifthThreadEmailId);
  }
  return result;
}

export function serializeFifthThreadState(state: FifthThreadState): string {
  return JSON.stringify({ version: FIFTH_THREAD_SAVE_VERSION, state });
}

export function parseFifthThreadState(value: string | null): FifthThreadState {
  if (!value) return createFifthThreadState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== FIFTH_THREAD_SAVE_VERSION || !parsed.state) {
      return createFifthThreadState();
    }
    const completedEmailIds = parseCompletedEmailIds(
      parsed.state.completedEmailIds,
    );
    const completed =
      parsed.state.phase === "complete" &&
      parsed.state.restoredThreads === 1 &&
      completedEmailIds.length === FIFTH_THREAD_EMAIL_IDS.length;
    if (completed) {
      return {
        phase: "complete",
        currentIndex: FIFTH_THREAD_EMAIL_IDS.length,
        completedEmailIds,
        restoredThreads: 1,
      };
    }
    const phase: FifthThreadPhase =
      parsed.state.phase === "review" ? "review" : "lesson";
    return {
      phase,
      currentIndex:
        phase === "review"
          ? Math.min(
              completedEmailIds.length,
              FIFTH_THREAD_EMAIL_IDS.length - 1,
            )
          : 0,
      completedEmailIds: phase === "review" ? completedEmailIds : [],
      restoredThreads: 0,
    };
  } catch {
    return createFifthThreadState();
  }
}
