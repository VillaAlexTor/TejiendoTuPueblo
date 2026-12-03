export const FOURTH_PIECE_SAVE_VERSION = 1;

export const VAULT_ACCOUNT_IDS = [
  "school-cloud",
  "telenodo",
  "banco-marea",
] as const;
export const PASSPHRASE_WORD_IDS = [
  "comet",
  "lantern",
  "pebble",
  "velvet",
  "village",
  "mara",
] as const;
export const RECOVERY_OPTIONS = ["chat", "gallery", "sealed-copy"] as const;
export const TRAINING_MFA_CODE = "482731";

export type VaultAccountId = (typeof VAULT_ACCOUNT_IDS)[number];
export type PassphraseWordId = (typeof PASSPHRASE_WORD_IDS)[number];
export type RecoveryOption = (typeof RECOVERY_OPTIONS)[number];
export type FourthPiecePhase =
  "lesson" | "audit" | "passphrase" | "mfa" | "complete";
export type FourthPieceStatus =
  | "idle"
  | "audit-incomplete"
  | "audit-incorrect"
  | "passphrase-incomplete"
  | "passphrase-personal"
  | "mfa-code-incorrect"
  | "recovery-required"
  | "recovery-unsafe";

export type FourthPieceState = Readonly<{
  phase: FourthPiecePhase;
  selectedAccounts: readonly VaultAccountId[];
  selectedWords: readonly PassphraseWordId[];
  mfaCode: string;
  recoveryChoice?: RecoveryOption;
  status: FourthPieceStatus;
  recoveredPieces: 0 | 1;
}>;

export type FourthPieceAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "toggle-account"; accountId: VaultAccountId }>
  | Readonly<{ type: "submit-audit" }>
  | Readonly<{ type: "toggle-word"; wordId: PassphraseWordId }>
  | Readonly<{ type: "submit-passphrase" }>
  | Readonly<{ type: "set-mfa-code"; value: string }>
  | Readonly<{ type: "choose-recovery"; option: RecoveryOption }>
  | Readonly<{ type: "submit-mfa" }>
  | Readonly<{ type: "restart" }>;

const REUSED_ACCOUNTS: readonly VaultAccountId[] = ["school-cloud", "telenodo"];
const SAFE_WORDS: readonly PassphraseWordId[] = [
  "comet",
  "lantern",
  "pebble",
  "velvet",
];

export function createFourthPieceState(): FourthPieceState {
  return {
    phase: "lesson",
    selectedAccounts: [],
    selectedWords: [],
    mfaCode: "",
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

export function hasCorrectReuseAudit(state: FourthPieceState): boolean {
  return sameMembers(state.selectedAccounts, REUSED_ACCOUNTS);
}

export function hasStrongPassphrase(state: FourthPieceState): boolean {
  return sameMembers(state.selectedWords, SAFE_WORDS);
}

function toggleValue<T extends string>(values: readonly T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}

export function fourthPieceReducer(
  state: FourthPieceState,
  action: FourthPieceAction,
): FourthPieceState {
  if (action.type === "restart") return createFourthPieceState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "audit", status: "idle" };
  }
  if (state.phase === "audit") {
    if (action.type === "toggle-account") {
      return {
        ...state,
        selectedAccounts: toggleValue(state.selectedAccounts, action.accountId),
        status: "idle",
      };
    }
    if (action.type === "submit-audit") {
      if (state.selectedAccounts.length === 0) {
        return { ...state, status: "audit-incomplete" };
      }
      return hasCorrectReuseAudit(state)
        ? { ...state, phase: "passphrase", status: "idle" }
        : { ...state, status: "audit-incorrect" };
    }
  }
  if (state.phase === "passphrase") {
    if (action.type === "toggle-word") {
      return {
        ...state,
        selectedWords: toggleValue(state.selectedWords, action.wordId),
        status: "idle",
      };
    }
    if (action.type === "submit-passphrase") {
      if (state.selectedWords.length < 4) {
        return { ...state, status: "passphrase-incomplete" };
      }
      return hasStrongPassphrase(state)
        ? { ...state, phase: "mfa", status: "idle" }
        : { ...state, status: "passphrase-personal" };
    }
  }
  if (state.phase === "mfa") {
    if (action.type === "set-mfa-code") {
      return {
        ...state,
        mfaCode: action.value.replace(/\D/g, "").slice(0, 6),
        status: "idle",
      };
    }
    if (action.type === "choose-recovery") {
      return { ...state, recoveryChoice: action.option, status: "idle" };
    }
    if (action.type === "submit-mfa") {
      if (state.mfaCode !== TRAINING_MFA_CODE) {
        return { ...state, status: "mfa-code-incorrect" };
      }
      if (!state.recoveryChoice) {
        return { ...state, status: "recovery-required" };
      }
      if (state.recoveryChoice !== "sealed-copy") {
        return { ...state, status: "recovery-unsafe" };
      }
      return {
        ...state,
        phase: "complete",
        status: "idle",
        mfaCode: "",
        recoveredPieces: 1,
      };
    }
  }
  return state;
}

function isAccountId(value: unknown): value is VaultAccountId {
  return VAULT_ACCOUNT_IDS.includes(value as VaultAccountId);
}

function isWordId(value: unknown): value is PassphraseWordId {
  return PASSPHRASE_WORD_IDS.includes(value as PassphraseWordId);
}

function isRecoveryOption(value: unknown): value is RecoveryOption {
  return RECOVERY_OPTIONS.includes(value as RecoveryOption);
}

export function serializeFourthPieceState(state: FourthPieceState): string {
  return JSON.stringify({
    version: FOURTH_PIECE_SAVE_VERSION,
    state: { ...state, mfaCode: "" },
  });
}

export function parseFourthPieceState(value: string | null): FourthPieceState {
  if (!value) return createFourthPieceState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== FOURTH_PIECE_SAVE_VERSION || !parsed.state) {
      return createFourthPieceState();
    }
    const selectedAccounts = Array.isArray(parsed.state.selectedAccounts)
      ? parsed.state.selectedAccounts.filter(isAccountId)
      : [];
    const selectedWords = Array.isArray(parsed.state.selectedWords)
      ? parsed.state.selectedWords.filter(isWordId)
      : [];
    const recoveryChoice = isRecoveryOption(parsed.state.recoveryChoice)
      ? parsed.state.recoveryChoice
      : undefined;
    const auditDone = sameMembers(selectedAccounts, REUSED_ACCOUNTS);
    const passphraseDone = sameMembers(selectedWords, SAFE_WORDS);
    const completed =
      parsed.state.phase === "complete" &&
      auditDone &&
      passphraseDone &&
      recoveryChoice === "sealed-copy" &&
      parsed.state.recoveredPieces === 1;
    const requestedPhase = parsed.state.phase;
    const phase: FourthPiecePhase = completed
      ? "complete"
      : requestedPhase === "mfa" && auditDone && passphraseDone
        ? "mfa"
        : requestedPhase === "passphrase" && auditDone
          ? "passphrase"
          : requestedPhase === "audit" || auditDone
            ? auditDone
              ? "passphrase"
              : "audit"
            : "lesson";
    return {
      phase,
      selectedAccounts,
      selectedWords,
      mfaCode: "",
      recoveryChoice,
      status: "idle",
      recoveredPieces: completed ? 1 : 0,
    };
  } catch {
    return createFourthPieceState();
  }
}
