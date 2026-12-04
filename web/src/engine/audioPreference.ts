export const AUDIO_PREFERENCE_STORAGE_KEY =
  "tejiendo-tu-pueblo:audio-preference:v1";

export type AudioPreference = Readonly<{
  muted: boolean;
}>;

const STORAGE_VERSION = 1;

export function createAudioPreference(): AudioPreference {
  return Object.freeze({ muted: false });
}

export function serializeAudioPreference(
  preference: AudioPreference,
): string {
  return JSON.stringify({ version: STORAGE_VERSION, preference });
}

export function parseAudioPreference(raw: string | null): AudioPreference {
  if (!raw) return createAudioPreference();

  try {
    const parsed = JSON.parse(raw) as {
      version?: unknown;
      preference?: { muted?: unknown };
    };
    if (
      parsed.version !== STORAGE_VERSION ||
      typeof parsed.preference?.muted !== "boolean"
    ) {
      return createAudioPreference();
    }
    return Object.freeze({ muted: parsed.preference.muted });
  } catch {
    return createAudioPreference();
  }
}
