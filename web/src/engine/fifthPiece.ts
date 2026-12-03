export const FIFTH_PIECE_SAVE_VERSION = 1;

export const CONNECTION_OPTION_IDS = [
  "plain-http",
  "lookalike-https",
  "verified-https",
] as const;
export const CERTIFICATE_EVIDENCE_IDS = [
  "hostname",
  "validity",
  "issuer",
  "padlock-color",
] as const;
export const DOWNGRADE_ACTION_IDS = [
  "send-anyway",
  "cancel-report",
  "remove-password",
] as const;
export const RELAY_FIX_IDS = [
  "force-https",
  "hsts",
  "larger-padlock",
  "login-only",
] as const;

export type ConnectionOptionId = (typeof CONNECTION_OPTION_IDS)[number];
export type CertificateEvidenceId =
  (typeof CERTIFICATE_EVIDENCE_IDS)[number];
export type DowngradeActionId = (typeof DOWNGRADE_ACTION_IDS)[number];
export type RelayFixId = (typeof RELAY_FIX_IDS)[number];
export type FifthPiecePhase =
  | "lesson"
  | "address"
  | "certificate"
  | "downgrade"
  | "repair"
  | "complete";
export type FifthPieceStatus =
  | "idle"
  | "address-required"
  | "address-unsafe"
  | "certificate-incomplete"
  | "certificate-incorrect"
  | "downgrade-required"
  | "downgrade-unsafe"
  | "repair-incomplete"
  | "repair-incorrect";

export type FifthPieceState = Readonly<{
  phase: FifthPiecePhase;
  selectedConnection?: ConnectionOptionId;
  selectedEvidence: readonly CertificateEvidenceId[];
  downgradeAction?: DowngradeActionId;
  selectedFixes: readonly RelayFixId[];
  status: FifthPieceStatus;
  recoveredPieces: 0 | 1;
}>;

export type FifthPieceAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "choose-connection"; option: ConnectionOptionId }>
  | Readonly<{ type: "submit-address" }>
  | Readonly<{ type: "toggle-evidence"; evidence: CertificateEvidenceId }>
  | Readonly<{ type: "submit-certificate" }>
  | Readonly<{ type: "choose-downgrade"; action: DowngradeActionId }>
  | Readonly<{ type: "submit-downgrade" }>
  | Readonly<{ type: "toggle-fix"; fix: RelayFixId }>
  | Readonly<{ type: "submit-repair" }>
  | Readonly<{ type: "restart" }>;

const VERIFIED_CONNECTION: ConnectionOptionId = "verified-https";
const REQUIRED_CERTIFICATE_EVIDENCE: readonly CertificateEvidenceId[] = [
  "hostname",
  "validity",
  "issuer",
];
const SAFE_DOWNGRADE_ACTION: DowngradeActionId = "cancel-report";
const REQUIRED_RELAY_FIXES: readonly RelayFixId[] = ["force-https", "hsts"];

export function createFifthPieceState(): FifthPieceState {
  return {
    phase: "lesson",
    selectedEvidence: [],
    selectedFixes: [],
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

export function hasValidCertificateEvidence(state: FifthPieceState): boolean {
  return sameMembers(state.selectedEvidence, REQUIRED_CERTIFICATE_EVIDENCE);
}

export function hasSecureRelayFixes(state: FifthPieceState): boolean {
  return sameMembers(state.selectedFixes, REQUIRED_RELAY_FIXES);
}

export function fifthPieceReducer(
  state: FifthPieceState,
  action: FifthPieceAction,
): FifthPieceState {
  if (action.type === "restart") return createFifthPieceState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "address", status: "idle" };
  }
  if (state.phase === "address") {
    if (action.type === "choose-connection") {
      return { ...state, selectedConnection: action.option, status: "idle" };
    }
    if (action.type === "submit-address") {
      if (!state.selectedConnection) {
        return { ...state, status: "address-required" };
      }
      return state.selectedConnection === VERIFIED_CONNECTION
        ? { ...state, phase: "certificate", status: "idle" }
        : { ...state, status: "address-unsafe" };
    }
  }
  if (state.phase === "certificate") {
    if (action.type === "toggle-evidence") {
      return {
        ...state,
        selectedEvidence: toggleValue(
          state.selectedEvidence,
          action.evidence,
        ),
        status: "idle",
      };
    }
    if (action.type === "submit-certificate") {
      if (state.selectedEvidence.length < REQUIRED_CERTIFICATE_EVIDENCE.length) {
        return { ...state, status: "certificate-incomplete" };
      }
      return hasValidCertificateEvidence(state)
        ? { ...state, phase: "downgrade", status: "idle" }
        : { ...state, status: "certificate-incorrect" };
    }
  }
  if (state.phase === "downgrade") {
    if (action.type === "choose-downgrade") {
      return { ...state, downgradeAction: action.action, status: "idle" };
    }
    if (action.type === "submit-downgrade") {
      if (!state.downgradeAction) {
        return { ...state, status: "downgrade-required" };
      }
      return state.downgradeAction === SAFE_DOWNGRADE_ACTION
        ? { ...state, phase: "repair", status: "idle" }
        : { ...state, status: "downgrade-unsafe" };
    }
  }
  if (state.phase === "repair") {
    if (action.type === "toggle-fix") {
      return {
        ...state,
        selectedFixes: toggleValue(state.selectedFixes, action.fix),
        status: "idle",
      };
    }
    if (action.type === "submit-repair") {
      if (state.selectedFixes.length < REQUIRED_RELAY_FIXES.length) {
        return { ...state, status: "repair-incomplete" };
      }
      return hasSecureRelayFixes(state)
        ? {
            ...state,
            phase: "complete",
            status: "idle",
            recoveredPieces: 1,
          }
        : { ...state, status: "repair-incorrect" };
    }
  }
  return state;
}

function isConnection(value: unknown): value is ConnectionOptionId {
  return CONNECTION_OPTION_IDS.includes(value as ConnectionOptionId);
}

function isEvidence(value: unknown): value is CertificateEvidenceId {
  return CERTIFICATE_EVIDENCE_IDS.includes(value as CertificateEvidenceId);
}

function isDowngradeAction(value: unknown): value is DowngradeActionId {
  return DOWNGRADE_ACTION_IDS.includes(value as DowngradeActionId);
}

function isRelayFix(value: unknown): value is RelayFixId {
  return RELAY_FIX_IDS.includes(value as RelayFixId);
}

export function serializeFifthPieceState(state: FifthPieceState): string {
  return JSON.stringify({ version: FIFTH_PIECE_SAVE_VERSION, state });
}

export function parseFifthPieceState(value: string | null): FifthPieceState {
  if (!value) return createFifthPieceState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== FIFTH_PIECE_SAVE_VERSION || !parsed.state) {
      return createFifthPieceState();
    }
    const selectedConnection = isConnection(parsed.state.selectedConnection)
      ? parsed.state.selectedConnection
      : undefined;
    const selectedEvidence = Array.isArray(parsed.state.selectedEvidence)
      ? parsed.state.selectedEvidence.filter(isEvidence)
      : [];
    const downgradeAction = isDowngradeAction(parsed.state.downgradeAction)
      ? parsed.state.downgradeAction
      : undefined;
    const selectedFixes = Array.isArray(parsed.state.selectedFixes)
      ? parsed.state.selectedFixes.filter(isRelayFix)
      : [];
    const addressDone = selectedConnection === VERIFIED_CONNECTION;
    const certificateDone = sameMembers(
      selectedEvidence,
      REQUIRED_CERTIFICATE_EVIDENCE,
    );
    const downgradeDone = downgradeAction === SAFE_DOWNGRADE_ACTION;
    const repairDone = sameMembers(selectedFixes, REQUIRED_RELAY_FIXES);
    const completed =
      parsed.state.phase === "complete" &&
      addressDone &&
      certificateDone &&
      downgradeDone &&
      repairDone &&
      parsed.state.recoveredPieces === 1;
    const requestedPhase = parsed.state.phase;
    const phase: FifthPiecePhase = completed
      ? "complete"
      : requestedPhase === "repair" &&
          addressDone &&
          certificateDone &&
          downgradeDone
        ? "repair"
        : requestedPhase === "downgrade" && addressDone && certificateDone
          ? "downgrade"
          : requestedPhase === "certificate" && addressDone
            ? "certificate"
            : requestedPhase === "address" || addressDone
              ? addressDone
                ? "certificate"
                : "address"
              : "lesson";
    return {
      phase,
      selectedConnection,
      selectedEvidence,
      downgradeAction,
      selectedFixes,
      status: "idle",
      recoveredPieces: completed ? 1 : 0,
    };
  } catch {
    return createFifthPieceState();
  }
}
