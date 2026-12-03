export const THIRD_PIECE_SAVE_VERSION = 1;

export const DEVICE_PERMISSIONS = [
  "contacts",
  "microphone",
  "location",
] as const;
export type DevicePermission = (typeof DEVICE_PERMISSIONS)[number];
export type DeviceLockChoice = "short-pin" | "simple-pattern" | "long-pin";
export type ThirdPiecePhase = "lesson" | "settings" | "complete";
export type ThirdPieceStatus = "idle" | "needs-review";

export type ThirdPieceState = Readonly<{
  phase: ThirdPiecePhase;
  systemUpdated: boolean;
  lockChoice?: DeviceLockChoice;
  permissions: Readonly<Record<DevicePermission, boolean>>;
  backupEnabled: boolean;
  status: ThirdPieceStatus;
  recoveredPieces: 0 | 1;
}>;

export type ThirdPieceAction =
  | Readonly<{ type: "start" }>
  | Readonly<{ type: "install-update" }>
  | Readonly<{ type: "choose-lock"; lockChoice: DeviceLockChoice }>
  | Readonly<{ type: "toggle-permission"; permission: DevicePermission }>
  | Readonly<{ type: "toggle-backup" }>
  | Readonly<{ type: "submit" }>
  | Readonly<{ type: "restart" }>;

export function createThirdPieceState(): ThirdPieceState {
  return {
    phase: "lesson",
    systemUpdated: false,
    permissions: { contacts: true, microphone: true, location: true },
    backupEnabled: false,
    status: "idle",
    recoveredPieces: 0,
  };
}

export function isDeviceSecure(state: ThirdPieceState): boolean {
  return (
    state.systemUpdated &&
    state.lockChoice === "long-pin" &&
    DEVICE_PERMISSIONS.every((permission) => !state.permissions[permission]) &&
    state.backupEnabled
  );
}

export function thirdPieceReducer(
  state: ThirdPieceState,
  action: ThirdPieceAction,
): ThirdPieceState {
  if (action.type === "restart") return createThirdPieceState();
  if (state.phase === "complete") return state;
  if (action.type === "start" && state.phase === "lesson") {
    return { ...state, phase: "settings", status: "idle" };
  }
  if (state.phase !== "settings") return state;
  if (action.type === "install-update") {
    return { ...state, systemUpdated: true, status: "idle" };
  }
  if (action.type === "choose-lock") {
    return { ...state, lockChoice: action.lockChoice, status: "idle" };
  }
  if (action.type === "toggle-permission") {
    return {
      ...state,
      permissions: {
        ...state.permissions,
        [action.permission]: !state.permissions[action.permission],
      },
      status: "idle",
    };
  }
  if (action.type === "toggle-backup") {
    return { ...state, backupEnabled: !state.backupEnabled, status: "idle" };
  }
  if (action.type === "submit") {
    return isDeviceSecure(state)
      ? { ...state, phase: "complete", status: "idle", recoveredPieces: 1 }
      : { ...state, status: "needs-review" };
  }
  return state;
}

export function serializeThirdPieceState(state: ThirdPieceState): string {
  return JSON.stringify({ version: THIRD_PIECE_SAVE_VERSION, state });
}

export function parseThirdPieceState(value: string | null): ThirdPieceState {
  if (!value) return createThirdPieceState();
  try {
    const parsed = JSON.parse(value) as {
      version?: unknown;
      state?: Record<string, unknown>;
    };
    if (parsed.version !== THIRD_PIECE_SAVE_VERSION || !parsed.state)
      return createThirdPieceState();
    const permissionsValue = parsed.state.permissions as
      Record<string, unknown> | undefined;
    if (
      !permissionsValue ||
      typeof permissionsValue.contacts !== "boolean" ||
      typeof permissionsValue.microphone !== "boolean" ||
      typeof permissionsValue.location !== "boolean"
    ) {
      return createThirdPieceState();
    }
    const permissions: Record<DevicePermission, boolean> = {
      contacts: permissionsValue?.contacts === true,
      microphone: permissionsValue?.microphone === true,
      location: permissionsValue?.location === true,
    };
    const lockChoice = ["short-pin", "simple-pattern", "long-pin"].includes(
      String(parsed.state.lockChoice),
    )
      ? (parsed.state.lockChoice as DeviceLockChoice)
      : undefined;
    const candidate: ThirdPieceState = {
      phase: parsed.state.phase === "settings" ? "settings" : "lesson",
      systemUpdated: parsed.state.systemUpdated === true,
      lockChoice,
      permissions,
      backupEnabled: parsed.state.backupEnabled === true,
      status: "idle",
      recoveredPieces: 0,
    };
    if (
      parsed.state.phase === "complete" &&
      parsed.state.recoveredPieces === 1 &&
      isDeviceSecure(candidate)
    ) {
      return { ...candidate, phase: "complete", recoveredPieces: 1 };
    }
    return candidate;
  } catch {
    return createThirdPieceState();
  }
}
