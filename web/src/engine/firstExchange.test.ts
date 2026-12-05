import { describe, it, expect } from "vitest";
import {
  advanceExchange,
  exchangeRound,
  readExchange,
  resultAction,
  startExchange,
  startShieldExchange,
  type Exchange,
} from "./firstExchange";
import {
  parseBeastEncounterState,
  serializeBeastEncounterState,
} from "./beastEncounter";
describe("first exchange", () => {
  const choice = advanceExchange(startExchange(), { type: "clip-ended" });
  it.each(["A", "C"] as const)(
    "shares a hit for %s and charges it once",
    (answer) => {
      const hit = advanceExchange(choice, { type: "answer", answer });
      expect(hit).toEqual({ beat: "hit", heroLives: 2, bossLives: 3 });
      expect(advanceExchange(hit, { type: "answer", answer })).toBe(hit);
      expect(
        parseBeastEncounterState(
          serializeBeastEncounterState({ phase: "arena", exchange: hit }),
        ).exchange,
      ).toEqual(hit);
    },
  );
  it("reflects B and closes the exchange even after a missed attempt", () => {
    const won = advanceExchange(
      { ...choice, heroLives: 2 },
      { type: "answer", answer: "B" },
    );
    expect(won).toEqual({ beat: "counter", heroLives: 2, bossLives: 2 });
    const result = advanceExchange(won, { type: "clip-ended" });
    expect(advanceExchange(result, { type: "retry" })).toBe(result);
  });
  it("preserves lives across attempts and stops at zero", () => {
    let s = startExchange();
    for (let left = 2; left >= 0; left--) {
      s = advanceExchange(s, { type: "clip-ended" });
      s = advanceExchange(s, { type: "answer", answer: "A" });
      s = advanceExchange(s, { type: "clip-ended" });
      s = advanceExchange(s, { type: "retry" });
      expect(s.heroLives).toBe(left);
    }
    expect(s.beat).toBe("result");
  });
});

describe("the Archive shield", () => {
  it("changes round when the player takes the initiative and keeps it through both outcomes", () => {
    expect(exchangeRound("counter")).toBe(1);
    expect(exchangeRound("result")).toBe(1);
    for (const beat of ["shield", "strike-choice", "backlash", "shatter", "strike-result"] as const) {
      expect(exchangeRound(beat)).toBe(2);
    }
  });
  const finish = (s: Exchange) => advanceExchange(s, { type: "clip-ended" });
  const resume = (s: Exchange) =>
    parseBeastEncounterState(
      serializeBeastEncounterState({ phase: "arena", exchange: s }),
    ).exchange;
  it("takes the initiative from a previous version's reflected seal and carries damage forward", () => {
    const oldSave = JSON.stringify({
      version: 2,
      state: {
        phase: "arena",
        exchange: { beat: "result", heroLives: 2, bossLives: 2 },
      },
    });
    const previous = parseBeastEncounterState(oldSave).exchange!;
    expect(resultAction(previous)).toBe("take-initiative");
    const shield = advanceExchange(previous, { type: "take-initiative" });
    expect(shield).toEqual(startShieldExchange(2));
    expect(resume(shield)).toEqual(shield);
    expect(
      advanceExchange(shield, { type: "clip-ended", clip: "counter" }),
    ).toBe(shield);
    expect(advanceExchange(shield, { type: "take-initiative" })).toBe(shield);
    expect(resume(finish(shield))).toEqual(finish(shield));
  });
  it.each(["A", "B"] as const)(
    "plays the same backlash for %s, saves the reason and charges one heart",
    (answer) => {
      const failed = advanceExchange(finish(startShieldExchange(3)), {
        type: "answer",
        answer,
      });
      expect(failed).toEqual({
        beat: "backlash",
        failedPower: answer,
        heroLives: 2,
        bossLives: 2,
      });
      expect(resume(failed)).toEqual(failed);
      expect(advanceExchange(failed, { type: "answer", answer })).toBe(failed);
      const result = finish(failed);
      expect(resume(result)).toEqual(result);
      expect(resultAction(result)).toBe("retry");
      expect(advanceExchange(result, { type: "retry" })).toEqual(
        startShieldExchange(2),
      );
      expect(advanceExchange(result, { type: "take-initiative" })).toBe(result);
    },
  );
  it("lets a player with one heart break the shield exactly once", () => {
    const won = advanceExchange(finish(startShieldExchange(1)), {
      type: "answer",
      answer: "C",
    });
    expect(won).toEqual({ beat: "shatter", heroLives: 1, bossLives: 1 });
    expect(resume(won)).toEqual(won);
    const result = finish(won);
    expect(resume(result)).toEqual(result);
    expect(resultAction(result)).toBe("exit");
    expect(advanceExchange(result, { type: "retry" })).toBe(result);
  });
  it("ends the attempt at zero and rejects impossible checkpoints", () => {
    const result = finish(
      advanceExchange(finish(startShieldExchange(1)), {
        type: "answer",
        answer: "A",
      }),
    );
    expect(result.heroLives).toBe(0);
    expect(resume(result)).toEqual(result);
    expect(resultAction(result)).toBe("exit");
    expect(advanceExchange(result, { type: "retry" })).toBe(result);
    expect(readExchange({ ...result, failedPower: "C" })).toEqual(
      startExchange(),
    );
    expect(
      readExchange({ beat: "shield", heroLives: 0, bossLives: 2 }),
    ).toEqual(startExchange());
  });
});
