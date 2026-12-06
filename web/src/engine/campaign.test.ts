import { describe, expect, it } from "vitest";
import {
  campaignProgress,
  hasCampaignSave,
  loadCampaign,
  resumedMission,
} from "./campaign";
import { createCampaignStorage } from "../store/campaignStorage";
import {
  FIRST_THREAD_STORAGE_KEY,
  OPEN_MISSION_KEY,
  reconcileThreadProgressStorage,
  VILLAGE_POSITION_KEY,
} from "./threadProgress";
import { PLAYER_START, readVillagePosition } from "./navigation";
import checkpoint from "../../e2e/fixtures/bridge-checkpoint.json";

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}

describe("returning to the village", () => {
  it("recognizes each unlocked stop and only awards earned threads and pieces", () => {
    const store = memory();
    expect(hasCampaignSave(store)).toBe(false);
    let threads = 0,
      pieces = 0;
    for (const [key, value] of Object.entries(checkpoint)) {
      const id = key.split(":")[1];
      expect(campaignProgress(loadCampaign(store))).toMatchObject({
        stop: id,
        threads,
        pieces,
      });
      store.setItem(key, JSON.stringify(value));
      if (id.endsWith("-thread")) threads++;
      if (
        id.endsWith("-piece") ||
        ["third-thread", "fourth-thread", "eighth-thread"].includes(id)
      )
        pieces++;
    }
    expect(hasCampaignSave(store)).toBe(true);
    expect(campaignProgress(loadCampaign(store))).toEqual({
      stop: "crossing",
      threads: 8,
      pieces: 8,
      bridgeBuilt: true,
    });
    store.setItem(FIRST_THREAD_STORAGE_KEY, "{");
    expect(hasCampaignSave(store)).toBe(false);
    expect(campaignProgress(loadCampaign(store)).threads).toBe(0);
  });

  it("reopens only an unfinished mission at the current stop", () => {
    expect(resumedMission("second-thread", "second-thread")).toBe(
      "second-thread",
    );
    expect(resumedMission("second-thread", "first-thread")).toBeUndefined();
    expect(resumedMission("crossing", "crossing")).toBeUndefined();
    const store = memory();
    store.setItem(OPEN_MISSION_KEY, "second-thread");
    store.setItem(VILLAGE_POSITION_KEY, '{"x":390,"y":2190}');
    reconcileThreadProgressStorage(store);
    expect(store.getItem(OPEN_MISSION_KEY)).toBeNull();
    expect(store.getItem(VILLAGE_POSITION_KEY)).toBeNull();
  });

  it("resumes only a passable position, including the completed bridge", () => {
    const bridge = '{"x":700,"y":3250}';
    expect(readVillagePosition(bridge, false)).toEqual(PLAYER_START);
    expect(readVillagePosition(bridge, true)).toEqual({ x: 700, y: 3250 });
    for (const invalid of [
      "{",
      "null",
      '{"x":-20,"y":0}',
      '{"x":390,"y":2040}',
    ]) {
      expect(readVillagePosition(invalid, false)).toEqual(PLAYER_START);
    }
  });

  it("keeps previous and new progress in memory after a quota failure", async () => {
    const disk = memory();
    disk.setItem("old", "green");
    const store = createCampaignStorage(() => ({
      ...disk,
      setItem() {
        throw new Error("quota");
      },
    }));
    let notices = 0;
    store.subscribe(() => {
      notices++;
    });
    store.setItem("new", "mint");
    expect(store.isPersistent()).toBe(false);
    expect(store.getItem("old")).toBe("green");
    expect(store.getItem("new")).toBe("mint");
    store.removeItem("old");
    expect(store.getItem("old")).toBeNull();
    await Promise.resolve();
    expect(notices).toBe(1);
  });
});
