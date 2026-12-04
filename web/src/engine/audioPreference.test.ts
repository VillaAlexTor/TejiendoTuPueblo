import { describe, expect, it } from "vitest";
import {
  createAudioPreference,
  parseAudioPreference,
  serializeAudioPreference,
} from "./audioPreference";

describe("audio preference", () => {
  it("persists the global muted state", () => {
    const preference = Object.freeze({ muted: true });

    expect(parseAudioPreference(serializeAudioPreference(preference))).toEqual(
      preference,
    );
  });

  it("defaults to sound enabled without a saved preference", () => {
    expect(parseAudioPreference(null)).toEqual(createAudioPreference());
  });

  it("recovers safely from invalid or unsupported preferences", () => {
    expect(parseAudioPreference("not-json")).toEqual(createAudioPreference());
    expect(
      parseAudioPreference(
        JSON.stringify({ version: 2, preference: { muted: true } }),
      ),
    ).toEqual(createAudioPreference());
    expect(
      parseAudioPreference(
        JSON.stringify({ version: 1, preference: { muted: "yes" } }),
      ),
    ).toEqual(createAudioPreference());
  });
});
