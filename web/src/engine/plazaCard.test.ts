import { describe, expect, it } from "vitest";
import { PLAYER_RADIUS } from "./navigation";
import {
  PLAZA_CARD_POSITION,
  canCollectPlazaCard,
  createPlazaCardState,
  parsePlazaCardState,
  plazaCardReducer,
  serializePlazaCardState,
  touchesPlazaCard,
} from "./plazaCard";

describe("plaza bank card collectible", () => {
  it("detects contact at the plaza without collecting from the spawn point", () => {
    expect(
      touchesPlazaCard(
        { x: PLAZA_CARD_POSITION.x, y: PLAZA_CARD_POSITION.y + 60 },
        PLAYER_RADIUS,
      ),
    ).toBe(false);
    expect(
      touchesPlazaCard(
        { x: PLAZA_CARD_POSITION.x, y: PLAZA_CARD_POSITION.y + 40 },
        PLAYER_RADIUS,
      ),
    ).toBe(true);
  });

  it("requires the reward to be available and uncollected", () => {
    const player = PLAZA_CARD_POSITION;
    expect(canCollectPlazaCard(player, PLAYER_RADIUS, false, false)).toBe(
      false,
    );
    expect(canCollectPlazaCard(player, PLAYER_RADIUS, true, true)).toBe(false);
    expect(canCollectPlazaCard(player, PLAYER_RADIUS, true, false)).toBe(true);
  });

  it("collects once and can restart", () => {
    const initial = createPlazaCardState();
    const collected = plazaCardReducer(initial, { type: "collect" });
    expect(collected).toEqual({ collected: true });
    expect(plazaCardReducer(collected, { type: "collect" })).toBe(collected);
    expect(plazaCardReducer(collected, { type: "restart" })).toEqual(initial);
  });

  it("round-trips progress and recovers from invalid storage", () => {
    const collected = { collected: true } as const;
    expect(parsePlazaCardState(serializePlazaCardState(collected))).toEqual(
      collected,
    );
    expect(parsePlazaCardState("not-json")).toEqual(createPlazaCardState());
    expect(
      parsePlazaCardState(JSON.stringify({ version: 99, state: collected })),
    ).toEqual(createPlazaCardState());
  });
});
