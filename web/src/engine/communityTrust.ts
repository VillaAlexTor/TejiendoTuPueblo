export const COMMUNITY_TRUST_STORAGE_KEY =
  "tejiendo-tu-pueblo:community-trust:v1";
export const TRUST_MISTAKE_PENALTY = 5;
export const CRITICAL_TRUST_THRESHOLD = 30;

const STORAGE_VERSION = 1;
const MIN_TRUST = 0;
const MAX_TRUST = 100;

export type CommunityTrustState = Readonly<{
  value: number;
  mistakes: number;
}>;

export function createCommunityTrustState(): CommunityTrustState {
  return Object.freeze({ value: MAX_TRUST, mistakes: 0 });
}

export function applyCommunityTrustMistake(
  state: CommunityTrustState,
): CommunityTrustState {
  return Object.freeze({
    value: Math.max(MIN_TRUST, state.value - TRUST_MISTAKE_PENALTY),
    mistakes: state.mistakes + 1,
  });
}

export function isCommunityTrustCritical(value: number): boolean {
  return value <= CRITICAL_TRUST_THRESHOLD;
}

export function serializeCommunityTrustState(
  state: CommunityTrustState,
): string {
  return JSON.stringify({ version: STORAGE_VERSION, state });
}

export function parseCommunityTrustState(
  raw: string | null,
): CommunityTrustState {
  if (!raw) return createCommunityTrustState();

  try {
    const parsed = JSON.parse(raw) as {
      version?: unknown;
      state?: { value?: unknown; mistakes?: unknown };
    };
    const value = parsed.state?.value;
    const mistakes = parsed.state?.mistakes;
    if (
      parsed.version !== STORAGE_VERSION ||
      !Number.isInteger(value) ||
      typeof value !== "number" ||
      value < MIN_TRUST ||
      value > MAX_TRUST ||
      !Number.isInteger(mistakes) ||
      typeof mistakes !== "number" ||
      mistakes < 0
    ) {
      return createCommunityTrustState();
    }
    return Object.freeze({ value, mistakes });
  } catch {
    return createCommunityTrustState();
  }
}
