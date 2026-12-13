import { publicAsset } from "../game/assets";
import { useEffect, useRef, useState } from "react";
import {
  exchangeRound,
  isDuelFilm,
  isExchangeDefeated,
  resultAction,
  type DuelFilm,
  type Exchange,
  type ExchangeAction,
} from "../engine/firstExchange";
import { t, type Language, type TranslationKey } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";
import { DuelDefeat } from "./DuelDefeat";
import "./FirstExchange.css";

type Props = {
  exchange: Exchange;
  practice: boolean;
  onAction: (action: ExchangeAction) => void;
  onExit: () => void;
};

type EvidenceFilm = "shield" | "eclipse";
const evidenceAt = { shield: 5.6, eclipse: 4.9 } as const;
type DecisionFilm = "attack" | EvidenceFilm;

const branchPoster: Partial<Record<DuelFilm | "unlock", DuelFilm>> = {
  hit: "attack",
  counter: "attack",
  shatter: "shield",
  backlash: "shield",
  restore: "eclipse",
  overwrite: "eclipse",
  unlock: "restore",
};

function posterFor(film: DuelFilm) {
  return publicAsset(`assets/video/duel-${film}.webp`);
}

// Silent, decorative action behind a decision. No playback event advances
// the encounter. Players can answer even if media decoding never starts.
function DecisionScene({
  film,
  language,
}: {
  film: DecisionFilm;
  language: Language;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(preference.matches);
    preference.addEventListener("change", change);
    return () => preference.removeEventListener("change", change);
  }, []);

  const label = t(
    language,
    playing ? "battle.pauseMotion" : "battle.resumeMotion",
  );
  function toggle() {
    const player = video.current;
    if (!player) return;
    if (player.paused) void player.play().catch(() => setFailed(true));
    else player.pause();
  }

  return (
    <>
      {reduced || failed ? (
        <img src={posterFor(film)} alt="" />
      ) : (
        <>
          <video
            ref={video}
            className="duel__loop"
            src={publicAsset(`assets/video/duel-${film}-hold.mp4`)}
            poster={posterFor(film)}
            muted
            autoPlay
            loop
            playsInline
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
          <button
            className="duel__motion"
            type="button"
            aria-label={label}
            title={label}
            onClick={toggle}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d={playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3v18l15-9z"}
              />
            </svg>
          </button>
        </>
      )}
      {film !== "attack" && <ArchiveReading language={language} film={film} />}
    </>
  );
}

function ArchiveReading({
  language,
  film,
}: {
  language: Language;
  film: EvidenceFilm;
}) {
  return (
    <p className="duel__reading">
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M3 4h18v13H3zM8 21h8m-4-4v4" />
      </svg>
      {t(
        language,
        film === "shield" ? "battle.shield.reading" : "battle.backup.reading",
      )}
    </p>
  );
}

export function DuelClip({
  kind,
  language,
  onDone,
}: {
  kind: DuelFilm | "unlock";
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
  const [portrait, setPortrait] = useState(
    () => kind === "unlock" && matchMedia("(orientation: portrait)").matches,
  );
  const landscapeFallback = useRef(false);
  const resume = useRef<{ seconds: number; playing: boolean } | null>(null);
  const film = portrait ? "unlock-portrait" : kind;
  const poster = branchPoster[kind];
  const evidence = kind === "shield" || kind === "eclipse" ? kind : null;
  const label = t(language, `battle.clip.${kind}`);
  function play() {
    void video.current
      ?.play()
      .then(() => setManual(false))
      .catch((error: Error) => {
        if (error.name !== "AbortError") setManual(true);
      });
  }
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play();
  }, []);
  useEffect(() => {
    if (kind !== "unlock") return;
    const orientation = matchMedia("(orientation: portrait)");
    function reframe() {
      const player = video.current;
      if (!player || player.ended || landscapeFallback.current) return;
      resume.current ??= {
        seconds: player.currentTime,
        playing: !player.paused,
      };
      setFailed(false);
      setPortrait(orientation.matches);
    }
    orientation.addEventListener("change", reframe);
    return () => orientation.removeEventListener("change", reframe);
  }, [kind]);
  return (
    <>
      <video
        ref={video}
        src={publicAsset(`assets/video/duel-${film}.mp4`)}
        poster={
          portrait
            ? publicAsset("assets/video/duel-unlock-portrait-start.webp")
            : poster
              ? posterFor(poster)
              : undefined
        }
        playsInline
        preload="auto"
        muted={muted}
        aria-label={label}
        onEnded={onDone}
        onLoadedMetadata={({ currentTarget }) => {
          const position = resume.current;
          if (
            !position ||
            !currentTarget.currentSrc.endsWith(`/duel-${film}.mp4`)
          )
            return;
          resume.current = null;
          currentTarget.currentTime = Math.min(
            position.seconds,
            currentTarget.duration,
          );
          if (position.playing) play();
        }}
        onError={({ currentTarget }) => {
          if (portrait) {
            landscapeFallback.current = true;
            resume.current ??= {
              seconds: currentTarget.currentTime,
              playing: !manual,
            };
            setPortrait(false);
          } else setFailed(true);
        }}
        onTimeUpdate={
          evidence
            ? (event) =>
                setReading(
                  event.currentTarget.currentTime >= evidenceAt[evidence],
                )
            : undefined
        }
      />
      {reading && evidence && (
        <ArchiveReading language={language} film={evidence} />
      )}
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

function resultView({
  beat,
  bossLives,
  failedPower,
  failedCopy,
}: Exchange):
  | { film: DuelFilm; title: TranslationKey; lesson: TranslationKey }
  | undefined {
  if (beat === "backup-result") {
    if (!failedCopy)
      return {
        film: "restore",
        title: "battle.backup.win",
        lesson: "battle.backup.lesson.safe",
      };
    return {
      film: "overwrite",
      title: "battle.backup.hit",
      lesson: `battle.backup.lesson.${failedCopy}`,
    };
  }
  if (beat === "strike-result") {
    if (!failedPower)
      return {
        film: "shatter",
        title: "battle.shield.win",
        lesson: "battle.shield.lesson.safe",
      };
    return {
      film: "backlash",
      title: "battle.shield.hit",
      lesson: `battle.shield.lesson.${failedPower}`,
    };
  }
  if (beat === "result") {
    if (bossLives === 2)
      return {
        film: "counter",
        title: "battle.counter",
        lesson: "battle.lesson.safe",
      };
    return {
      film: "hit",
      title: "battle.hit",
      lesson: "battle.lesson.risk",
    };
  }
}

const choices = {
  choice: { prefix: "battle", film: "attack" },
  "strike-choice": { prefix: "battle.shield", film: "shield" },
  "backup-choice": { prefix: "battle.backup", film: "eclipse" },
} as const;

export function FirstExchange({ exchange, practice, onAction, onExit }: Props) {
  const language = useAppStore((s) => s.language);
  const heading = useRef<HTMLHeadingElement>(null);
  const { beat, heroLives, bossLives } = exchange;
  const defeated = isExchangeDefeated(exchange);
  const decision = useRef<HTMLHeadingElement>(null);
  const previousLives = useRef(heroLives);
  const recordMistake = useAppStore((s) => s.recordTrustMistake);
  useEffect(() => {
    if (!practice && heroLives < previousLives.current) recordMistake();
    previousLives.current = heroLives;
  }, [heroLives, practice, recordMistake]);
  const clip = isDuelFilm(beat) ? beat : null;
  const choice =
    beat === "choice" || beat === "strike-choice" || beat === "backup-choice"
      ? choices[beat]
      : undefined;
  const result = defeated ? undefined : resultView(exchange);
  const next = resultAction(exchange);
  const nextLabel = {
    "take-initiative": "battle.shield.start",
    "face-eclipse": "battle.backup.start",
    "unlock-village": "battle.backup.unlock",
    retry:
      beat === "backup-result"
        ? "battle.backup.retry"
        : beat === "strike-result"
          ? "battle.shield.retry"
          : "battle.retry",
  } as const;
  useEffect(() => {
    if (!defeated) {
      (decision.current ?? heading.current)?.focus({ preventScroll: true });
    }
  }, [beat, defeated]);
  return (
    <div className={defeated ? "duel duel--defeated" : "duel"}>
      {choice && heroLives === 1 && (
        <link
          rel="preload"
          as="image"
          href={publicAsset("assets/video/duel-defeat-start.webp")}
          media="(prefers-reduced-motion: no-preference)"
        />
      )}
      <header className="duel__hud">
        <h2 ref={heading} tabIndex={-1}>
          {t(language, "battle.round").replace(
            "{round}",
            String(exchangeRound(beat)),
          )}
        </h2>
        <LifeHearts lives={heroLives} side="hero" language={language} />
        <LifeHearts lives={bossLives} side="boss" language={language} />
      </header>
      {defeated ? (
        <DuelDefeat language={language} onExit={onExit} />
      ) : (
        <div className="duel__stage">
          {clip ? (
            <DuelClip
              key={clip}
              kind={clip}
              language={language}
              onDone={() => onAction({ type: "clip-ended", clip })}
            />
          ) : choice ? (
            <DecisionScene
              key={choice.film}
              film={choice.film}
              language={language}
            />
          ) : result ? (
            <img src={posterFor(result.film)} alt="" />
          ) : null}
        </div>
      )}
      {choice && (
        <section className="duel__decision" aria-labelledby="defense-question">
          <h3 id="defense-question" tabIndex={-1} ref={decision}>
            {t(language, `${choice.prefix}.question`)}
          </h3>
          <div className="duel__options">
            {(["A", "B", "C"] as const).map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => onAction({ type: "answer", answer: letter })}
              >
                <strong>{letter}</strong>
                {t(language, `${choice.prefix}.option.${letter}`)}
              </button>
            ))}
          </div>
        </section>
      )}
      {result && next !== "exit" && (
        <section className="duel__decision" aria-live="polite">
          <h3 tabIndex={-1} ref={decision}>
            {t(language, result.title)}
          </h3>
          <p>{t(language, result.lesson)}</p>
          <button type="button" onClick={() => onAction({ type: next })}>
            {t(language, nextLabel[next])}
          </button>
        </section>
      )}
    </div>
  );
}
