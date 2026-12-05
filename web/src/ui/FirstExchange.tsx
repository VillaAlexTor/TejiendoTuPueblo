import { useEffect, useRef, useState } from "react";
import {
  exchangeRound,
  isDuelFilm,
  resultAction,
  type DuelFilm,
  type Exchange,
  type ExchangeAction,
} from "../engine/firstExchange";
import { t, type Language } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";
import "./FirstExchange.css";

type Props = {
  exchange: Exchange;
  practice: boolean;
  onAction: (action: ExchangeAction) => void;
  onExit: () => void;
};

function SessionReading({ language }: { language: Language }) {
  return (
    <p className="duel__reading">
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M3 4h18v13H3zM8 21h8m-4-4v4" />
      </svg>
      {t(language, "battle.shield.reading")}
    </p>
  );
}

function DuelClip({
  kind,
  language,
  onDone,
}: {
  kind: DuelFilm;
  language: Language;
  onDone: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const muted = useAppStore((s) => s.muted);
  const [manual, setManual] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [failed, setFailed] = useState(false);
  const [reading, setReading] = useState(false);
  const label = t(language, `battle.clip.${kind}`);
  function play() {
    void video.current
      ?.play()
      .then(() => setManual(false))
      .catch(() => setManual(true));
  }
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play();
  }, []);
  return (
    <>
      <video
        ref={video}
        src={`/assets/video/duel-${kind}.mp4`}
        playsInline
        preload="auto"
        muted={muted}
        aria-label={label}
        onEnded={onDone}
        onError={() => setFailed(true)}
        onTimeUpdate={
          kind === "shield"
            ? (event) => setReading(event.currentTarget.currentTime >= 5.6)
            : undefined
        }
      />
      {reading && <SessionReading language={language} />}
      <div className="duel__media-controls">
        {failed && <span role="status">{label}</span>}
        {manual && !failed && (
          <button type="button" onClick={play}>
            {t(language, "battle.play")}
          </button>
        )}
        <button type="button" onClick={onDone}>
          {t(language, failed ? "battle.continue" : "battle.skip")}
        </button>
      </div>
    </>
  );
}

function LifeHearts({
  lives,
  side,
  language,
}: {
  lives: number;
  side: "hero" | "boss";
  language: Language;
}) {
  return (
    <div className={`duel__lives duel__lives--${side}`}>
      <span>{t(language, `battle.${side}`)}</span>
      <span
        role="img"
        className="duel__hearts"
        aria-label={t(language, "battle.lives.count").replace(
          "{count}",
          String(lives),
        )}
      >
        {[1, 2, 3].map((slot) => (
          <svg
            key={slot}
            aria-hidden="true"
            viewBox="0 0 24 22"
            data-full={slot <= lives}
          >
            <path d="M12 19.7 3.7 11.5C-2.1 5.6 5.7-2 11 3.4L12 4.5l1-1.1C18.3-2 26.1 5.6 20.3 11.5Z" />
          </svg>
        ))}
      </span>
    </div>
  );
}

export function FirstExchange({ exchange, practice, onAction, onExit }: Props) {
  const language = useAppStore((s) => s.language);
  const heading = useRef<HTMLHeadingElement>(null);
  const { beat, heroLives, bossLives } = exchange;
  const decision = useRef<HTMLHeadingElement>(null);
  const previousLives = useRef(heroLives);
  const recordMistake = useAppStore((s) => s.recordTrustMistake);
  useEffect(() => {
    if (!practice && heroLives < previousLives.current) recordMistake();
    previousLives.current = heroLives;
  }, [heroLives, practice, recordMistake]);
  const clip = isDuelFilm(beat) ? beat : null;
  const strikeChoice = beat === "strike-choice";
  const strikeResult = beat === "strike-result";
  const still = strikeChoice
    ? "shield"
    : beat === "choice"
      ? "attack"
      : strikeResult
        ? exchange.failedPower
          ? "backlash"
          : "shatter"
        : bossLives === 2
          ? "counter"
          : "hit";
  const next = resultAction(exchange);
  useEffect(() => {
    (decision.current ?? heading.current)?.focus({ preventScroll: true });
  }, [beat]);
  return (
    <div className="duel">
      <header className="duel__hud">
        <h2 ref={heading} tabIndex={-1}>
          {t(language, "battle.round").replace("{round}", String(exchangeRound(beat)))}
        </h2>
        <LifeHearts lives={heroLives} side="hero" language={language} />
        <LifeHearts lives={bossLives} side="boss" language={language} />
      </header>
      <div className="duel__stage">
        {clip ? (
          <DuelClip
            key={clip}
            kind={clip}
            language={language}
            onDone={() => onAction({ type: "clip-ended", clip })}
          />
        ) : (
          <>
            <img src={`/assets/video/duel-${still}.webp`} alt="" />
            {strikeChoice && <SessionReading language={language} />}
          </>
        )}
      </div>
      {(beat === "choice" || strikeChoice) && (
        <section className="duel__decision" aria-labelledby="defense-question">
          <h3 id="defense-question" tabIndex={-1} ref={decision}>
            {t(
              language,
              strikeChoice ? "battle.shield.question" : "battle.question",
            )}
          </h3>
          <div className="duel__options">
            {(["A", "B", "C"] as const).map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => onAction({ type: "answer", answer: letter })}
              >
                <strong>{letter}</strong>
                {t(
                  language,
                  strikeChoice
                    ? `battle.shield.option.${letter}`
                    : `battle.option.${letter}`,
                )}
              </button>
            ))}
          </div>
        </section>
      )}
      {(beat === "result" || strikeResult) && (
        <section className="duel__decision" aria-live="polite">
          <h3 tabIndex={-1} ref={decision}>
            {t(
              language,
              strikeResult
                ? heroLives === 0
                  ? "battle.shield.defeat"
                  : exchange.failedPower
                    ? "battle.shield.hit"
                    : "battle.shield.win"
                : bossLives === 2
                  ? "battle.counter"
                  : heroLives === 0
                    ? "battle.defeat"
                    : "battle.hit",
            )}
          </h3>
          <p>
            {t(
              language,
              strikeResult
                ? exchange.failedPower
                  ? `battle.shield.lesson.${exchange.failedPower}`
                  : "battle.shield.lesson.safe"
                : bossLives === 2
                  ? "battle.lesson.safe"
                  : "battle.lesson.risk",
            )}
          </p>
          <button
            type="button"
            onClick={() =>
              next === "exit" ? onExit() : onAction({ type: next })
            }
          >
            {t(
              language,
              next === "exit"
                ? "game.beast.arena.back"
                : next === "take-initiative"
                  ? "battle.shield.start"
                  : strikeResult
                    ? "battle.shield.retry"
                    : "battle.retry",
            )}
          </button>
        </section>
      )}
    </div>
  );
}
