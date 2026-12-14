import { describe, it, expect } from "vitest";
import {
  advanceExchange,
  exchangeRound,
  isExchangeDefeated,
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
      expect(hit).toEqual({
        beat: "hit",
        mistake: answer,
        heroLives: 2,
        bossLives: 3,
      });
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

describe("the last heart", () => {
  it.each([
    ["choice", "A", 3, "hit", "result"],
    ["choice", "C", 3, "hit", "result"],
    ["strike-choice", "A", 2, "backlash", "strike-result"],
    ["strike-choice", "C", 2, "backlash", "strike-result"],
    ["audit-choice", "B", 1, "overwrite", "audit-result"],
    ["audit-choice", "A", 1, "overwrite", "audit-result"],
  ] as const)(
    "ends %s on %s and restores the same defeat from older saves",
    (beat, answer, bossLives, film, result) => {
      const before = { beat, heroLives: 1, bossLives };
      const lost = advanceExchange(before, { type: "answer", answer });
      expect(isExchangeDefeated(before)).toBe(false);
      expect(isExchangeDefeated(lost)).toBe(true);
      expect(lost).toMatchObject({ beat: result, heroLives: 0, bossLives });
      expect(readExchange({ ...lost, beat: film })).toEqual(lost);
      expect(readExchange(lost)).toEqual(lost);
      expect(resultAction(lost)).toBe("exit");
      expect(advanceExchange(lost, { type: "clip-ended", clip: film })).toBe(
        lost,
      );
      expect(advanceExchange(lost, { type: "answer", answer })).toBe(lost);
      expect(advanceExchange(lost, { type: "retry" })).toBe(lost);
    },
  );
});

describe("the infected village network", () => {
  it("changes round when the player takes the initiative and keeps it through both outcomes", () => {
    expect(exchangeRound("counter")).toBe(1);
    expect(exchangeRound("result")).toBe(1);
    for (const beat of [
      "shield",
      "strike-choice",
      "backlash",
      "shatter",
      "strike-result",
    ] as const) {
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
  it.each(["A", "C"] as const)(
    "plays the same backlash for %s, saves the reason and charges one heart",
    (answer) => {
      const failed = advanceExchange(finish(startShieldExchange(3)), {
        type: "answer",
        answer,
      });
      expect(failed).toEqual({
        beat: "backlash",
        mistake: answer,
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
      answer: "B",
    });
    expect(won).toEqual({ beat: "shatter", heroLives: 1, bossLives: 1 });
    expect(resume(won)).toEqual(won);
    const result = finish(won);
    expect(resume(result)).toEqual(result);
    expect(resultAction(result)).toBe("face-eclipse");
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
    expect(readExchange({ ...result, mistake: "B" })).toEqual(startExchange());
    expect(
      readExchange({ beat: "shield", heroLives: 0, bossLives: 2 }),
    ).toEqual(startExchange());
  });
});

describe("the village AI audit", () => {
  const broken: Exchange = {
    beat: "strike-result",
    heroLives: 2,
    bossLives: 1,
  };
  const eclipse = advanceExchange(broken, { type: "face-eclipse" });
  const choice = advanceExchange(eclipse, {
    type: "clip-ended",
    clip: "eclipse",
  });
  const resume = (s: Exchange) =>
    parseBeastEncounterState(
      serializeBeastEncounterState({ phase: "arena", exchange: s }),
    ).exchange;

  it("continues the existing shield save with the exact remaining hearts", () => {
    const previous = parseBeastEncounterState(
      JSON.stringify({
        version: 2,
        state: { phase: "arena", exchange: broken },
      }),
    );
    expect(resultAction(previous.exchange!)).toBe("face-eclipse");
    expect(eclipse).toEqual({ beat: "eclipse", heroLives: 2, bossLives: 1 });
    expect(resume(eclipse)).toEqual(eclipse);
    expect(resume(choice)).toEqual(choice);
    expect(exchangeRound(choice.beat)).toBe(3);
    expect(
      advanceExchange(eclipse, { type: "clip-ended", clip: "shatter" }),
    ).toBe(eclipse);
  });

  it.each(["A", "B"] as const)(
    "keeps the reason for choosing record %s and charges exactly one heart",
    (answer) => {
      const hurt = advanceExchange(choice, { type: "answer", answer });
      expect(hurt).toEqual({
        beat: "overwrite",
        heroLives: 1,
        bossLives: 1,
        mistake: answer,
      });
      expect(advanceExchange(hurt, { type: "answer", answer })).toBe(hurt);
      expect(resume(hurt)).toEqual(hurt);
      const result = advanceExchange(hurt, {
        type: "clip-ended",
        clip: "overwrite",
      });
      expect(resume(result)).toEqual(result);
      const retry = advanceExchange(result, { type: "retry" });
      expect(retry).toEqual({ beat: "eclipse", heroLives: 1, bossLives: 1 });
      const lost = advanceExchange(
        advanceExchange(advanceExchange(retry, { type: "clip-ended" }), {
          type: "answer",
          answer,
        }),
        { type: "clip-ended" },
      );
      expect(resume(lost)).toEqual(lost);
      expect(lost.heroLives).toBe(0);
      expect(resultAction(lost)).toBe("exit");
      expect(advanceExchange(lost, { type: "retry" })).toBe(lost);
    },
  );

  it("recovers from one heart and saves the key before it is used", () => {
    const weave = advanceExchange(
      { ...choice, heroLives: 1 },
      { type: "answer", answer: "C" },
    );
    expect(weave).toEqual({ beat: "weave", heroLives: 1, bossLives: 1 });
    expect(resume(weave)).toEqual(weave);
    expect(exchangeRound(weave.beat)).toBe(3);
    expect(resultAction(weave)).toBe("release-weave");
    expect(advanceExchange(weave, { type: "unlock-village" })).toBe(weave);
    const restored = advanceExchange(weave, { type: "release-weave" });
    expect(advanceExchange(restored, { type: "release-weave" })).toBe(restored);
    expect(restored).toEqual({ beat: "restore", heroLives: 1, bossLives: 0 });
    expect(resume(restored)).toEqual(restored);
    const result = advanceExchange(restored, {
      type: "clip-ended",
      clip: "restore",
    });
    expect(resume(result)).toEqual(result);
    expect(resultAction(result)).toBe("unlock-village");
    expect(advanceExchange(result, { type: "retry" })).toBe(result);
    expect(readExchange({ ...restored, heroLives: 0 })).toEqual(
      startExchange(),
    );
    expect(readExchange({ ...restored, bossLives: 1 })).toEqual(
      startExchange(),
    );
    expect(
      readExchange({
        beat: "overwrite",
        bossLives: 1,
        heroLives: 1,
        mistake: "C",
      }),
    ).toEqual(startExchange());
  });
});

describe("version 2 duel saves", () => {
  it.each([
    ["hit", 3, 2, "choice"],
    ["strike-result", 2, 1, "strike-choice"],
    ["backup-choice", 1, 2, "audit-choice"],
    ["overwrite", 1, 1, "audit-choice"],
    ["backup-result", 1, 0, "audit-result"],
    ["backup-result", 0, 1, "audit-result"],
  ] as const)(
    "migrates %s without changing hearts",
    (beat, bossLives, heroLives, expected) => {
      const migrated = parseBeastEncounterState(
        JSON.stringify({
          version: 2,
          state: { phase: "arena", exchange: { beat, bossLives, heroLives } },
        }),
      );
      expect(migrated.exchange).toMatchObject({
        beat: expected,
        bossLives,
        heroLives,
      });
      expect(
        parseBeastEncounterState(serializeBeastEncounterState(migrated)),
      ).toEqual(migrated);
    },
  );
});
