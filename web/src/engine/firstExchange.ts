export type Defense = "A" | "B" | "C";
const clipEnd = {
  attack: "choice",
  hit: "result",
  counter: "result",
  shield: "strike-choice",
  backlash: "strike-result",
  shatter: "strike-result",
  eclipse: "backup-choice",
  overwrite: "backup-result",
  restore: "backup-result",
} as const;
export type DuelFilm = keyof typeof clipEnd;
export type Exchange = Readonly<{
  beat: DuelFilm | (typeof clipEnd)[DuelFilm];
  heroLives: number;
  bossLives: number;
  failedPower?: "A" | "B";
  failedCopy?: "B" | "C";
}>;
export type ExchangeAction =
  | { type: "clip-ended"; clip?: DuelFilm }
  | { type: "answer"; answer: Defense }
  | { type: "retry" | "take-initiative" | "face-eclipse" | "unlock-village" };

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
  if (decision === "backup-choice" || decision === "backup-result") return 3;
  return decision === "strike-choice" || decision === "strike-result" ? 2 : 1;
}

export function resultAction(
  state: Exchange,
): "retry" | "take-initiative" | "face-eclipse" | "unlock-village" | "exit" {
  if (isExchangeDefeated(state)) return "exit";
  if (state.beat === "result")
    return state.bossLives === 2 ? "take-initiative" : "retry";
  if (state.beat === "strike-result")
    return state.bossLives === 2 ? "retry" : "face-eclipse";
  if (state.beat === "backup-result")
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
          heroLives: state.heroLives - 1,
        });
  }
  if (state.beat === "strike-choice" && action.type === "answer") {
    return action.answer === "C"
      ? { ...state, beat: "shatter", bossLives: state.bossLives - 1 }
      : settleLastHit({
          ...state,
          beat: "backlash",
          failedPower: action.answer,
          heroLives: state.heroLives - 1,
        });
  }
  if (state.beat === "backup-choice" && action.type === "answer") {
    return action.answer === "A"
      ? { beat: "restore", heroLives: state.heroLives, bossLives: 0 }
      : settleLastHit({
          beat: "overwrite",
          heroLives: state.heroLives - 1,
          bossLives: 1,
          failedCopy: action.answer,
        });
  }
  if (
    state.beat === "result" ||
    state.beat === "strike-result" ||
    state.beat === "backup-result"
  ) {
    if (action.type !== resultAction(state) || action.type === "unlock-village")
      return state;
    if (action.type === "face-eclipse" || state.beat === "backup-result")
      return { beat: "eclipse", heroLives: state.heroLives, bossLives: 1 };
    if (action.type === "take-initiative" || state.beat === "strike-result")
      return startShieldExchange(state.heroLives);
    return { ...state, beat: "attack" };
  }
  return state;
}

export function readExchange(value: unknown): Exchange {
  if (!value || typeof value !== "object") return startExchange();
  const { beat, heroLives, bossLives, failedPower, failedCopy } =
    value as Partial<Exchange>;
  if (
    typeof heroLives !== "number" ||
    !Number.isInteger(heroLives) ||
    heroLives < 0 ||
    heroLives > 3
  )
    return startExchange();
  if (
    bossLives === 3 &&
    ((heroLives > 0 && (beat === "attack" || beat === "choice")) ||
      (heroLives < 3 && (beat === "hit" || beat === "result")))
  )
    return settleLastHit({ beat, heroLives, bossLives });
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
    (failedPower === "A" || failedPower === "B")
  )
    return settleLastHit({ beat, heroLives, bossLives, failedPower });
  if (
    bossLives === 1 &&
    heroLives > 0 &&
    (beat === "shatter" ||
      beat === "strike-result" ||
      beat === "eclipse" ||
      beat === "backup-choice")
  )
    return { beat, heroLives, bossLives };
  if (
    bossLives === 1 &&
    heroLives < 3 &&
    (beat === "overwrite" || beat === "backup-result") &&
    (failedCopy === "B" || failedCopy === "C")
  )
    return settleLastHit({ beat, heroLives, bossLives, failedCopy });
  if (
    bossLives === 0 &&
    heroLives > 0 &&
    (beat === "restore" || beat === "backup-result")
  )
    return { beat, heroLives, bossLives };
  return startExchange();
}
