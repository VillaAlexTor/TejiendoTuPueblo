export type Defense = "A" | "B" | "C";
const clipEnd = {
  attack: "choice",
  hit: "result",
  counter: "result",
  shield: "strike-choice",
  backlash: "strike-result",
  shatter: "strike-result",
  eclipse: "audit-choice",
  overwrite: "audit-result",
  restore: "audit-result",
} as const;
export type DuelFilm = keyof typeof clipEnd;
export type Exchange = Readonly<{
  beat: DuelFilm | (typeof clipEnd)[DuelFilm] | "weave";
  heroLives: number;
  bossLives: number;
  mistake?: Defense;
}>;
export type ExchangeAction =
  | { type: "clip-ended"; clip?: DuelFilm }
  | { type: "answer"; answer: Defense }
  | {
      type:
        | "retry"
        | "take-initiative"
        | "face-eclipse"
        | "release-weave"
        | "unlock-village";
    };

export function startExchange(): Exchange {
  return { beat: "attack", heroLives: 3, bossLives: 3 };
}

export function startShieldExchange(heroLives: number): Exchange {
  return { beat: "shield", heroLives, bossLives: 2 };
}

export function isDuelFilm(beat: Exchange["beat"]): beat is DuelFilm {
  return Object.hasOwn(clipEnd, beat);
}

export function isExchangeDefeated(state: Exchange): boolean {
  return state.heroLives === 0;
}

// A last hit goes straight to that round's result. Older saves can still
// refer to the ordinary hit film, in which the character gets back up.
function settleLastHit(state: Exchange): Exchange {
  return isExchangeDefeated(state) && isDuelFilm(state.beat)
    ? { ...state, beat: clipEnd[state.beat] }
    : state;
}

export function exchangeRound(beat: Exchange["beat"]): 1 | 2 | 3 {
  const decision = isDuelFilm(beat) ? clipEnd[beat] : beat;
  if (
    decision === "weave" ||
    decision === "audit-choice" ||
    decision === "audit-result"
  )
    return 3;
  return decision === "strike-choice" || decision === "strike-result" ? 2 : 1;
}

export function resultAction(
  state: Exchange,
):
  | "retry"
  | "take-initiative"
  | "face-eclipse"
  | "release-weave"
  | "unlock-village"
  | "exit" {
  if (isExchangeDefeated(state)) return "exit";
  if (state.beat === "weave") return "release-weave";
  if (state.beat === "result")
    return state.bossLives === 2 ? "take-initiative" : "retry";
  if (state.beat === "strike-result")
    return state.bossLives === 2 ? "retry" : "face-eclipse";
  if (state.beat === "audit-result")
    return state.bossLives === 0 ? "unlock-village" : "retry";
  return "exit";
}

export function advanceExchange(
  state: Exchange,
  action: ExchangeAction,
): Exchange {
  if (action.type === "clip-ended" && isDuelFilm(state.beat)) {
    if (action.clip && action.clip !== state.beat) return state;
    return { ...state, beat: clipEnd[state.beat] };
  }
  if (state.beat === "choice" && action.type === "answer") {
    return action.answer === "B"
      ? { ...state, beat: "counter", bossLives: state.bossLives - 1 }
      : settleLastHit({
          ...state,
          beat: "hit",
          mistake: action.answer,
          heroLives: state.heroLives - 1,
        });
  }
  if (state.beat === "strike-choice" && action.type === "answer") {
    return action.answer === "B"
      ? { ...state, beat: "shatter", bossLives: state.bossLives - 1 }
      : settleLastHit({
          ...state,
          beat: "backlash",
          mistake: action.answer,
          heroLives: state.heroLives - 1,
        });
  }
  if (state.beat === "audit-choice" && action.type === "answer") {
    return action.answer === "C"
      ? { beat: "weave", heroLives: state.heroLives, bossLives: 1 }
      : settleLastHit({
          beat: "overwrite",
          heroLives: state.heroLives - 1,
          bossLives: 1,
          mistake: action.answer,
        });
  }
  if (state.beat === "weave" && action.type === "release-weave")
    return { beat: "restore", heroLives: state.heroLives, bossLives: 0 };
  if (
    state.beat === "result" ||
    state.beat === "strike-result" ||
    state.beat === "audit-result"
  ) {
    if (action.type !== resultAction(state) || action.type === "unlock-village")
      return state;
    if (action.type === "face-eclipse" || state.beat === "audit-result")
      return { beat: "eclipse", heroLives: state.heroLives, bossLives: 1 };
    if (action.type === "take-initiative" || state.beat === "strike-result")
      return startShieldExchange(state.heroLives);
    return { beat: "attack", heroLives: state.heroLives, bossLives: 3 };
  }
  return state;
}

export function readExchange(value: unknown): Exchange {
  if (!value || typeof value !== "object") return startExchange();
  const { beat, heroLives, bossLives, mistake } = value as Partial<Exchange>;
  if (
    typeof heroLives !== "number" ||
    !Number.isInteger(heroLives) ||
    heroLives < 0 ||
    heroLives > 3
  )
    return startExchange();
  if (
    bossLives === 3 &&
    heroLives > 0 &&
    (beat === "attack" || beat === "choice")
  )
    return { beat, heroLives, bossLives };
  if (
    bossLives === 3 &&
    heroLives < 3 &&
    (beat === "hit" || beat === "result") &&
    (mistake === "A" ||
      mistake === "C" ||
      (heroLives === 0 && mistake === undefined))
  )
    return settleLastHit({ beat, heroLives, bossLives, mistake });
  if (
    bossLives === 2 &&
    heroLives > 0 &&
    (beat === "counter" || beat === "result")
  )
    return { beat, heroLives, bossLives };
  if (
    bossLives === 2 &&
    heroLives > 0 &&
    (beat === "shield" || beat === "strike-choice")
  )
    return { beat, heroLives, bossLives };
  if (
    bossLives === 2 &&
    heroLives < 3 &&
    (beat === "backlash" || beat === "strike-result") &&
    (mistake === "A" ||
      mistake === "C" ||
      (heroLives === 0 && mistake === undefined))
  )
    return settleLastHit({ beat, heroLives, bossLives, mistake });
  if (
    bossLives === 1 &&
    heroLives > 0 &&
    (beat === "shatter" ||
      beat === "strike-result" ||
      beat === "eclipse" ||
      beat === "audit-choice" ||
      beat === "weave")
  )
    return { beat, heroLives, bossLives };
  if (
    bossLives === 1 &&
    heroLives < 3 &&
    (beat === "overwrite" || beat === "audit-result") &&
    (mistake === "A" ||
      mistake === "B" ||
      (heroLives === 0 && mistake === undefined))
  )
    return settleLastHit({ beat, heroLives, bossLives, mistake });
  if (
    bossLives === 0 &&
    heroLives > 0 &&
    (beat === "restore" || beat === "audit-result")
  )
    return { beat, heroLives, bossLives };
  return startExchange();
}

// Version 2 asked different questions. Keep the earned hearts and key, but
// return a missed attempt to its new question instead of inventing a choice.
export function migrateExchangeV2(value: unknown): Exchange {
  if (!value || typeof value !== "object") return startExchange();
  const { beat, heroLives, bossLives } = value as Record<string, unknown>;
  const current =
    beat === "backup-choice"
      ? "audit-choice"
      : beat === "backup-result"
        ? "audit-result"
        : beat;
  let resume = current;
  if (heroLives !== 0) {
    if (bossLives === 3 && (current === "hit" || current === "result"))
      resume = "choice";
    if (
      bossLives === 2 &&
      (current === "backlash" || current === "strike-result")
    )
      resume = "strike-choice";
    if (
      bossLives === 1 &&
      (current === "overwrite" || current === "audit-result")
    )
      resume = "audit-choice";
  }
  return readExchange({ beat: resume, heroLives, bossLives });
}
