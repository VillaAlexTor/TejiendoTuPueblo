import { describe, expect, it } from "vitest";
import {
  FIRST_MISSION_DOOR,
  FOURTH_MISSION_DOOR,
  PLAZA_CENTER,
  SECOND_MISSION_DOOR,
  THIRD_MISSION_DOOR,
  WATER_HAZARD,
  moveWithCollisions,
  touchesDoor,
  touchesWater,
  type DoorZone,
  type SolidRect,
} from "./navigation";
import { BRIDGE_SAFE_SURFACE } from "./villageBridge";

const world = { width: 500, height: 400 } as const;
const house: SolidRect = {
  id: "house",
  x: 250,
  y: 200,
  width: 100,
  height: 80,
};

describe("village navigation", () => {
  it("stops the player at a building edge", () => {
    const position = moveWithCollisions(
      { x: 170, y: 200 },
      { x: 80, y: 0 },
      20,
      world,
      [house],
    );

    expect(position).toEqual({ x: 180, y: 200 });
  });

  it("slides along a building when the free axis remains open", () => {
    const position = moveWithCollisions(
      { x: 180, y: 150 },
      { x: 30, y: -20 },
      20,
      world,
      [house],
    );

    expect(position).toEqual({ x: 180, y: 130 });
  });

  it("cannot tunnel through a building during a long frame", () => {
    const position = moveWithCollisions(
      { x: 100, y: 200 },
      { x: 300, y: 0 },
      20,
      world,
      [house],
    );

    expect(position).toEqual({ x: 180, y: 200 });
  });

  it("keeps the player inside the world", () => {
    expect(
      moveWithCollisions({ x: 30, y: 30 }, { x: -100, y: -100 }, 20, world, []),
    ).toEqual({ x: 20, y: 20 });
  });

  it("detects contact with a door without requiring overlap with the house", () => {
    const door: DoorZone = {
      id: "house-door",
      missionId: "first-thread",
      x: 250,
      y: 270,
      radius: 16,
    };

    expect(touchesDoor({ x: 250, y: 300 }, 16, door)).toBe(true);
    expect(touchesDoor({ x: 250, y: 310 }, 16, door)).toBe(false);
  });

  it("detects water contact while keeping the waterfront dock safe", () => {
    expect(touchesWater({ x: WATER_HAZARD.x, y: WATER_HAZARD.y }, 22)).toBe(
      true,
    );
    expect(touchesWater({ x: 1118, y: 2350 }, 22)).toBe(true);
    expect(touchesWater({ x: 1130, y: 2200 }, 22)).toBe(false);
    expect(touchesWater({ x: 396, y: 2350 }, 22)).toBe(false);
  });

  it("makes only the completed bridge safe across the water", () => {
    const crossing = { x: BRIDGE_SAFE_SURFACE.x, y: BRIDGE_SAFE_SURFACE.y };
    const northEntry = {
      x: BRIDGE_SAFE_SURFACE.x,
      y: BRIDGE_SAFE_SURFACE.y - BRIDGE_SAFE_SURFACE.height / 2 - 20,
    };
    expect(touchesWater(crossing, 22, false)).toBe(true);
    expect(touchesWater(crossing, 22, true)).toBe(false);
    expect(touchesWater(northEntry, 22, true)).toBe(false);
    expect(touchesWater({ x: crossing.x + 140, y: crossing.y }, 22, true)).toBe(
      true,
    );
    expect(
      touchesWater(
        {
          x: crossing.x + BRIDGE_SAFE_SURFACE.width / 2 + 1,
          y: crossing.y,
        },
        22,
        true,
      ),
    ).toBe(true);
  });

  it("keeps the long crossing surrounded by hazardous water", () => {
    expect(WATER_HAZARD.height).toBeGreaterThanOrEqual(1800);
    expect(
      touchesWater(
        {
          x: BRIDGE_SAFE_SURFACE.x + 300,
          y: BRIDGE_SAFE_SURFACE.y + 700,
        },
        22,
        true,
      ),
    ).toBe(true);
    expect(
      touchesWater(
        {
          x: BRIDGE_SAFE_SURFACE.x,
          y: BRIDGE_SAFE_SURFACE.y + 700,
        },
        22,
        true,
      ),
    ).toBe(false);
  });

  it("places the second mission farther from the plaza than the first", () => {
    expect(FIRST_MISSION_DOOR).toBeDefined();
    expect(SECOND_MISSION_DOOR).toBeDefined();
    const distanceFromPlaza = (door: DoorZone) =>
      Math.hypot(door.x - PLAZA_CENTER.x, door.y - PLAZA_CENTER.y);

    expect(distanceFromPlaza(SECOND_MISSION_DOOR!)).toBeGreaterThan(
      distanceFromPlaza(FIRST_MISSION_DOOR!),
    );
  });

  it("places the elder cave farther from the plaza than both houses", () => {
    expect(SECOND_MISSION_DOOR).toBeDefined();
    expect(THIRD_MISSION_DOOR).toBeDefined();
    const distanceFromPlaza = (door: DoorZone) =>
      Math.hypot(door.x - PLAZA_CENTER.x, door.y - PLAZA_CENTER.y);

    expect(distanceFromPlaza(THIRD_MISSION_DOOR!)).toBeGreaterThan(
      distanceFromPlaza(SECOND_MISSION_DOOR!) + 1400,
    );
  });

  it("places the digital archive beyond the elder cave route", () => {
    expect(THIRD_MISSION_DOOR).toBeDefined();
    expect(FOURTH_MISSION_DOOR).toBeDefined();
    const distanceFromPlaza = (door: DoorZone) =>
      Math.hypot(door.x - PLAZA_CENTER.x, door.y - PLAZA_CENTER.y);

    expect(distanceFromPlaza(FOURTH_MISSION_DOOR!)).toBeGreaterThan(
      distanceFromPlaza(THIRD_MISSION_DOOR!),
    );
  });
});
