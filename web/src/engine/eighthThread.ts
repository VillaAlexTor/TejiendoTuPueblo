export const EIGHTH_THREAD_SAVE_VERSION = 1;

export const RANSOM_EVIDENCE_IDS = [
  "renamed-files",
  "ransom-note",
  "files-unreadable",
  "slow-startup",
  "new-wallpaper",
] as const;

export const INCIDENT_ACTION_IDS = [
  "disconnect-network",
  "report-incident",
  "preserve-evidence",
  "check-other-devices",
  "pay-demand",
  "restart-repeatedly",
] as const;

export const BACKUP_IDS = [
  "live-cloud-sync",
  "connected-drive",
  "offsite-verified",
  "recent-laptop-copy",
] as const;

export type RansomEvidenceId = (typeof RANSOM_EVIDENCE_IDS)[number];
export type IncidentActionId = (typeof INCIDENT_ACTION_IDS)[number];
export type BackupId = (typeof BACKUP_IDS)[number];
export type EighthThreadPhase =
  | "lesson"
  | "evidence"
  | "response"
  | "restore"
  | "complete";
export type EighthThreadStatus =
  | "idle"
  | "evidence-incomplete"
  | "evidence-incorrect"
  | "response-incomplete"
  | "response-incorrect"
  | "backup-required"
  | "backup-unsafe";

export type EighthThreadState = Readonly<{
  phase: EighthThreadPhase;
  selectedEvidence: readonly RansomEvidenceId[];
  responseOrder: readonly IncidentActionId[];
  selectedBackup?: BackupId;
  status: EighthThreadStatus;
  restoredThreads: 0 | 1;
}>;

export type EighthThreadAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "toggle-evidence"; evidence: RansomEvidenceId }>
  | Readonly<{ type: "submit-evidence" }>
  | Readonly<{ type: "add-response-action"; action: IncidentActionId }>
  | Readonly<{ type: "remove-response-action"; action: IncidentActionId }>
  | Readonly<{ type: "clear-response" }>
  | Readonly<{ type: "submit-response" }>
  | Readonly<{ type: "choose-backup"; backup: BackupId }>
  | Readonly<{ type: "submit-backup" }>
  | Readonly<{ type: "restart" }>;

const CONFIRMED_EVIDENCE: readonly RansomEvidenceId[] = [
  "renamed-files",
  "ransom-note",
  "files-unreadable",
];

export const SAFE_RESPONSE_ORDER: readonly IncidentActionId[] = [
  "disconnect-network",
  "report-incident",
  "preserve-evidence",
  "check-other-devices",
];

const SAFE_BACKUP: BackupId = "offsite-verified";

export function createEighthThreadState(): EighthThreadState {
  return {
    phase: "lesson",
    selectedEvidence: [],
    responseOrder: [],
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

function sameOrder<T extends string>(
  actual: readonly T[],
  expected: readonly T[],
): boolean {
  return (
    actual.length === expected.length &&
    expected.every((value, index) => actual[index] === value)
  );
}

function toggle<T extends string>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((candidate) => candidate !== value)
    : [...values, value];
}

export function hasConfirmedRansomware(
  state: EighthThreadState,
): boolean {
  return sameMembers(state.selectedEvidence, CONFIRMED_EVIDENCE);
}

export function hasSafeResponseOrder(state: EighthThreadState): boolean {
  return sameOrder(state.responseOrder, SAFE_RESPONSE_ORDER);
}

export function eighthThreadReducer(
  state: EighthThreadState,
  action: EighthThreadAction,
): EighthThreadState {
  if (action.type === "restart") return createEighthThreadState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "evidence", status: "idle" };
  }
  if (state.phase === "evidence") {
    if (action.type === "toggle-evidence") {
      return {
        ...state,
        selectedEvidence: toggle(state.selectedEvidence, action.evidence),
        status: "idle",
      };
    }
    if (action.type === "submit-evidence") {
      if (state.selectedEvidence.length < CONFIRMED_EVIDENCE.length) {
        return { ...state, status: "evidence-incomplete" };
      }
      return hasConfirmedRansomware(state)
        ? { ...state, phase: "response", status: "idle" }
        : { ...state, status: "evidence-incorrect" };
    }
  }
  if (state.phase === "response") {
    if (action.type === "add-response-action") {
      if (
        state.responseOrder.includes(action.action) ||
        state.responseOrder.length >= SAFE_RESPONSE_ORDER.length
      ) {
        return state;
      }
      return {
        ...state,
        responseOrder: [...state.responseOrder, action.action],
        status: "idle",
      };
    }
    if (action.type === "remove-response-action") {
      return {
        ...state,
        responseOrder: state.responseOrder.filter(
          (candidate) => candidate !== action.action,
        ),
        status: "idle",
      };
    }
    if (action.type === "clear-response") {
      return { ...state, responseOrder: [], status: "idle" };
    }
    if (action.type === "submit-response") {
      if (state.responseOrder.length < SAFE_RESPONSE_ORDER.length) {
        return { ...state, status: "response-incomplete" };
      }
      return hasSafeResponseOrder(state)
        ? { ...state, phase: "restore", status: "idle" }
        : { ...state, status: "response-incorrect" };
    }
  }
  if (state.phase === "restore") {
    if (action.type === "choose-backup") {
      return { ...state, selectedBackup: action.backup, status: "idle" };
    }
    if (action.type === "submit-backup") {
      if (!state.selectedBackup) return { ...state, status: "backup-required" };
      return state.selectedBackup === SAFE_BACKUP
        ? {
            ...state,
            phase: "complete",
            status: "idle",
            restoredThreads: 1,
          }
        : { ...state, status: "backup-unsafe" };
    }
  }
  return state;
}

function isEvidence(value: unknown): value is RansomEvidenceId {
  return RANSOM_EVIDENCE_IDS.includes(value as RansomEvidenceId);
}

function isIncidentAction(value: unknown): value is IncidentActionId {
  return INCIDENT_ACTION_IDS.includes(value as IncidentActionId);
}

function isBackup(value: unknown): value is BackupId {
  return BACKUP_IDS.includes(value as BackupId);
}

export function serializeEighthThreadState(state: EighthThreadState): string {
  return JSON.stringify({ version: EIGHTH_THREAD_SAVE_VERSION, state });
}

export function parseEighthThreadState(value: string | null): EighthThreadState {
  if (!value) return createEighthThreadState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== EIGHTH_THREAD_SAVE_VERSION || !parsed.state) {
      return createEighthThreadState();
    }
    const selectedEvidence = Array.isArray(parsed.state.selectedEvidence)
      ? parsed.state.selectedEvidence.filter(isEvidence)
      : [];
    const responseOrder = Array.isArray(parsed.state.responseOrder)
      ? parsed.state.responseOrder.filter(isIncidentAction)
      : [];
    const selectedBackup = isBackup(parsed.state.selectedBackup)
      ? parsed.state.selectedBackup
      : undefined;
    const evidenceDone = sameMembers(selectedEvidence, CONFIRMED_EVIDENCE);
    const responseDone = sameOrder(responseOrder, SAFE_RESPONSE_ORDER);
    const completed =
      parsed.state.phase === "complete" &&
      evidenceDone &&
      responseDone &&
      selectedBackup === SAFE_BACKUP &&
      parsed.state.restoredThreads === 1;
    const requestedPhase = parsed.state.phase;
    const phase: EighthThreadPhase = completed
      ? "complete"
      : (requestedPhase === "restore" || requestedPhase === "complete") &&
          evidenceDone &&
          responseDone
        ? "restore"
        : (requestedPhase === "response" || evidenceDone) && evidenceDone
          ? "response"
          : requestedPhase === "evidence"
            ? "evidence"
            : "lesson";
    return {
      phase,
      selectedEvidence,
      responseOrder,
      selectedBackup,
      status: "idle",
      restoredThreads: completed ? 1 : 0,
    };
  } catch {
    return createEighthThreadState();
  }
}
