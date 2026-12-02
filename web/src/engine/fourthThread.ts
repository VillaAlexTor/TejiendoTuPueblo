export const FOURTH_THREAD_SAVE_VERSION = 1;

export const CIA_PILLARS = [
  "confidentiality",
  "integrity",
  "availability",
] as const;

export const FOURTH_THREAD_INCIDENTS = [
  "exposed-records",
  "altered-records",
  "offline-catalog",
] as const;

export const FOURTH_THREAD_QUERY_OPTIONS = [
  "concatenated-query",
  "escaped-query",
  "parameterized-query",
] as const;

export const FOURTH_THREAD_VALUE_OPTIONS = [
  "append-values",
  "bind-values",
  "trust-browser-role",
] as const;

export type CiaPillar = (typeof CIA_PILLARS)[number];
export type FourthThreadIncidentId = (typeof FOURTH_THREAD_INCIDENTS)[number];
export type FourthThreadQueryOption =
  (typeof FOURTH_THREAD_QUERY_OPTIONS)[number];
export type FourthThreadValueOption =
  (typeof FOURTH_THREAD_VALUE_OPTIONS)[number];

export type FourthThreadPhase =
  | "story"
  | "triage"
  | "repair"
  | "verify"
  | "complete";

export type FourthThreadStatus =
  | "idle"
  | "classify-every-incident"
  | "incorrect-classification"
  | "choose-query"
  | "choose-values"
  | "repair-incomplete";

export type FourthThreadVerification = Readonly<{
  validLogin: boolean;
  untrustedInputIsData: boolean;
  wrongPasswordRejected: boolean;
}>;

export type FourthThreadState = Readonly<{
  phase: FourthThreadPhase;
  classifications: Readonly<Partial<Record<FourthThreadIncidentId, CiaPillar>>>;
  queryOption?: FourthThreadQueryOption;
  valueOption?: FourthThreadValueOption;
  verification?: FourthThreadVerification;
  verificationRuns: number;
  status: FourthThreadStatus;
  restoredThreads: 0 | 1;
  puzzlePieces: 0 | 1;
}>;

export type FourthThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{
      type: "classify";
      incidentId: FourthThreadIncidentId;
      pillar: CiaPillar;
    }>
  | Readonly<{ type: "submit-triage" }>
  | Readonly<{
      type: "choose-query";
      option: FourthThreadQueryOption;
    }>
  | Readonly<{
      type: "choose-values";
      option: FourthThreadValueOption;
    }>
  | Readonly<{ type: "run-verification" }>
  | Readonly<{ type: "seal-archive" }>
  | Readonly<{ type: "restart" }>;

const REQUIRED_CLASSIFICATIONS: Readonly<
  Record<FourthThreadIncidentId, CiaPillar>
> = Object.freeze({
  "exposed-records": "confidentiality",
  "altered-records": "integrity",
  "offline-catalog": "availability",
});

export function createFourthThreadState(): FourthThreadState {
  return {
    phase: "story",
    classifications: {},
    verificationRuns: 0,
    status: "idle",
    restoredThreads: 0,
    puzzlePieces: 0,
  };
}

function hasCompleteClassification(
  classifications: FourthThreadState["classifications"],
): boolean {
  return FOURTH_THREAD_INCIDENTS.every(
    (incidentId) => classifications[incidentId] !== undefined,
  );
}

function hasCorrectClassification(
  classifications: FourthThreadState["classifications"],
): boolean {
  return FOURTH_THREAD_INCIDENTS.every(
    (incidentId) =>
      classifications[incidentId] === REQUIRED_CLASSIFICATIONS[incidentId],
  );
}

export function verifyFourthThreadRepair(
  queryOption: FourthThreadQueryOption | undefined,
  valueOption: FourthThreadValueOption | undefined,
): FourthThreadVerification {
  const parameterized = queryOption === "parameterized-query";
  const bound = valueOption === "bind-values";
  return {
    validLogin: parameterized && bound,
    untrustedInputIsData: parameterized && bound,
    wrongPasswordRejected: bound,
  };
}

function verificationPassed(
  verification: FourthThreadVerification | undefined,
): boolean {
  return Boolean(
    verification?.validLogin &&
      verification.untrustedInputIsData &&
      verification.wrongPasswordRejected,
  );
}

export function fourthThreadReducer(
  state: FourthThreadState,
  action: FourthThreadAction,
): FourthThreadState {
  if (action.type === "restart") return createFourthThreadState();
  if (state.phase === "complete") return state;

  if (action.type === "start" && state.phase === "story") {
    return { ...state, phase: "triage", status: "idle" };
  }

  if (action.type === "classify" && state.phase === "triage") {
    return {
      ...state,
      classifications: {
        ...state.classifications,
        [action.incidentId]: action.pillar,
      },
      status: "idle",
    };
  }

  if (action.type === "submit-triage" && state.phase === "triage") {
    if (!hasCompleteClassification(state.classifications)) {
      return { ...state, status: "classify-every-incident" };
    }
    if (!hasCorrectClassification(state.classifications)) {
      return { ...state, status: "incorrect-classification" };
    }
    return { ...state, phase: "repair", status: "idle" };
  }

  if (action.type === "choose-query" && state.phase === "repair") {
    return {
      ...state,
      queryOption: action.option,
      verification: undefined,
      status: "idle",
    };
  }

  if (action.type === "choose-values" && state.phase === "repair") {
    return {
      ...state,
      valueOption: action.option,
      verification: undefined,
      status: "idle",
    };
  }

  if (action.type === "run-verification" && state.phase === "repair") {
    if (!state.queryOption) return { ...state, status: "choose-query" };
    if (!state.valueOption) return { ...state, status: "choose-values" };
    const verification = verifyFourthThreadRepair(
      state.queryOption,
      state.valueOption,
    );
    return {
      ...state,
      phase: verificationPassed(verification) ? "verify" : "repair",
      verification,
      verificationRuns: state.verificationRuns + 1,
      status: verificationPassed(verification) ? "idle" : "repair-incomplete",
    };
  }

  if (action.type === "seal-archive" && state.phase === "verify") {
    if (!verificationPassed(state.verification)) return state;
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

function isPillar(value: unknown): value is CiaPillar {
  return CIA_PILLARS.includes(value as CiaPillar);
}

function isQueryOption(value: unknown): value is FourthThreadQueryOption {
  return FOURTH_THREAD_QUERY_OPTIONS.includes(
    value as FourthThreadQueryOption,
  );
}

function isValueOption(value: unknown): value is FourthThreadValueOption {
  return FOURTH_THREAD_VALUE_OPTIONS.includes(
    value as FourthThreadValueOption,
  );
}

function parseClassifications(
  value: unknown,
): FourthThreadState["classifications"] {
  if (!value || typeof value !== "object") return {};
  const source = value as Record<string, unknown>;
  return Object.fromEntries(
    FOURTH_THREAD_INCIDENTS.flatMap((incidentId) => {
      const pillar = source[incidentId];
      return isPillar(pillar) ? [[incidentId, pillar]] : [];
    }),
  );
}

export function serializeFourthThreadState(state: FourthThreadState): string {
  return JSON.stringify({ version: FOURTH_THREAD_SAVE_VERSION, state });
}

export function parseFourthThreadState(
  value: string | null,
): FourthThreadState {
  if (!value) return createFourthThreadState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (
      parsed.version !== FOURTH_THREAD_SAVE_VERSION ||
      !parsed.state
    ) {
      return createFourthThreadState();
    }

    const classifications = parseClassifications(parsed.state.classifications);
    const queryOption = isQueryOption(parsed.state.queryOption)
      ? parsed.state.queryOption
      : undefined;
    const valueOption = isValueOption(parsed.state.valueOption)
      ? parsed.state.valueOption
      : undefined;
    const verification = verifyFourthThreadRepair(queryOption, valueOption);
    const requestedPhase = parsed.state.phase;
    const completed =
      requestedPhase === "complete" &&
      hasCorrectClassification(classifications) &&
      verificationPassed(verification) &&
      parsed.state.restoredThreads === 1 &&
      parsed.state.puzzlePieces === 1;
    const verified =
      requestedPhase === "verify" &&
      hasCorrectClassification(classifications) &&
      verificationPassed(verification);
    const repairReady = hasCorrectClassification(classifications);
    const phase: FourthThreadPhase = completed
      ? "complete"
      : verified
        ? "verify"
        : requestedPhase === "repair" && repairReady
          ? "repair"
          : requestedPhase === "triage" || repairReady
            ? repairReady
              ? "repair"
              : "triage"
            : "story";

    return {
      ...createFourthThreadState(),
      phase,
      classifications,
      queryOption,
      valueOption,
      verification:
        phase === "verify" || phase === "complete" ? verification : undefined,
      verificationRuns:
        typeof parsed.state.verificationRuns === "number" &&
        Number.isInteger(parsed.state.verificationRuns) &&
        parsed.state.verificationRuns >= 0
          ? Math.min(parsed.state.verificationRuns, 99)
          : 0,
      restoredThreads: completed ? 1 : 0,
      puzzlePieces: completed ? 1 : 0,
    };
  } catch {
    return createFourthThreadState();
  }
}
