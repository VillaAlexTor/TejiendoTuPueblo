import { describe, expect, it } from "vitest";
import {
  moveWithCollisions,
  touchesDoor,
  type DoorZone,
  type SolidRect,
} from "./navigation";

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
      moveWithCollisions(
        { x: 30, y: 30 },
        { x: -100, y: -100 },
        20,
        world,
        [],
      ),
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
});
