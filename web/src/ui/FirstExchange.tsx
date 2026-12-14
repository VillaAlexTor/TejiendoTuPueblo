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
import { NetworkMap, ProtectedLog, Speech } from "./DuelEvidence";
import "./FirstExchange.css";

type Props = {
  exchange: Exchange;
  practice: boolean;
  onAction: (action: ExchangeAction) => void;
  onExit: () => void;
};

type DecisionFilm = "attack" | "shield" | "eclipse";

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
    </>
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
  const [portrait, setPortrait] = useState(
    () => kind === "unlock" && matchMedia("(orientation: portrait)").matches,
  );
  const landscapeFallback = useRef(false);
  const resume = useRef<{ seconds: number; playing: boolean } | null>(null);
  const film = portrait ? "unlock-portrait" : kind;
  const poster = branchPoster[kind];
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
      />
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

const choices = {
  choice: { prefix: "battle.password", film: "attack" },
  "strike-choice": { prefix: "battle.network", film: "shield" },
  "audit-choice": { prefix: "battle.audit", film: "eclipse" },
} as const;

const outcomes = {
  result: { prefix: "battle.password", win: "counter", loss: "hit" },
  "strike-result": {
    prefix: "battle.network",
    win: "shatter",
    loss: "backlash",
  },
  "audit-result": { prefix: "battle.audit", win: "restore", loss: "overwrite" },
} as const;

const nextLabel = {
  "take-initiative": "battle.network.start",
  "face-eclipse": "battle.audit.start",
  "release-weave": "battle.audit.release",
  "unlock-village": "battle.audit.unlock",
} as const;

export function FirstExchange({ exchange, practice, onAction, onExit }: Props) {
  const language = useAppStore((s) => s.language);
  const heading = useRef<HTMLHeadingElement>(null);
  const { beat, heroLives, bossLives, mistake } = exchange;
  const arena = useRef<HTMLDivElement>(null);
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
    beat === "choice" || beat === "strike-choice" || beat === "audit-choice"
      ? choices[beat]
      : undefined;
  const result =
    beat === "result" || beat === "strike-result" || beat === "audit-result"
      ? outcomes[beat]
      : undefined;
  const next = resultAction(exchange);
  const buttonLabel =
    next === "exit"
      ? undefined
      : next === "retry"
        ? result
          ? (`${result.prefix}.retry` as const)
          : undefined
        : nextLabel[next];
  useEffect(() => {
    arena.current?.scrollTo(0, 0);
    if (!defeated) {
      (decision.current ?? heading.current)?.focus({ preventScroll: true });
    }
  }, [beat, defeated]);
  return (
    <div ref={arena} className={defeated ? "duel duel--defeated" : "duel"}>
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
          ) : beat === "weave" ? (
            <img src={posterFor("eclipse")} alt="" />
          ) : result ? (
            <img src={posterFor(mistake ? result.loss : result.win)} alt="" />
          ) : null}
        </div>
      )}
      {choice && (
        <section
          className="duel__decision duel__challenge"
          aria-labelledby="defense-question"
        >
          <div className="duel__evidence" id="duel-evidence">
            {beat === "audit-choice" && (
              <Speech
                language={language}
                speaker="ai"
                line="battle.audit.advice"
              />
            )}
            <Speech
              language={language}
              speaker="boss"
              line={`${choice.prefix}.threat`}
            />
            {beat === "strike-choice" && <NetworkMap language={language} />}
            {beat === "audit-choice" && <ProtectedLog language={language} />}
          </div>
          <div>
            <h3
              id="defense-question"
              tabIndex={-1}
              ref={decision}
              aria-describedby="duel-evidence"
            >
              {t(language, `${choice.prefix}.question`)}
            </h3>
            <div className="duel__options">
              {(["A", "B", "C"] as const).map((letter) => (
                <button
                  key={letter}
                  type="button"
                  data-option={letter}
                  onClick={() => onAction({ type: "answer", answer: letter })}
                >
                  <strong>{letter}</strong>
                  {t(language, `${choice.prefix}.option.${letter}`)}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
      {next !== "exit" && buttonLabel && (
        <section
          className="duel__decision duel__result"
          aria-live="polite"
          data-outcome={mistake ? "miss" : "win"}
        >
          <div className="duel__lines">
            {beat === "weave" ? (
              <>
                <h3 tabIndex={-1} ref={decision}>
                  {t(language, "battle.audit.correct")}
                </h3>
                <Speech
                  language={language}
                  speaker="ai"
                  line="battle.audit.correction"
                />
                <Speech
                  language={language}
                  speaker="boss"
                  line="battle.audit.reply"
                />
                <Speech
                  language={language}
                  speaker="hero"
                  line="battle.audit.hero"
                />
                <Speech
                  language={language}
                  speaker="ai"
                  line="battle.audit.ready"
                />
              </>
            ) : (
              result && (
                <>
                  <h3 tabIndex={-1} ref={decision}>
                    {t(language, `${result.prefix}.${mistake ? "hit" : "win"}`)}
                  </h3>
                  {!mistake && beat === "result" && (
                    <Speech
                      language={language}
                      speaker="boss"
                      line="battle.password.reply"
                    />
                  )}
                  {!mistake && beat === "strike-result" && (
                    <>
                      <Speech
                        language={language}
                        speaker="boss"
                        line="battle.network.reply"
                      />
                      <Speech
                        language={language}
                        speaker="hero"
                        line="battle.network.hero"
                      />
                    </>
                  )}
                </>
              )
            )}
          </div>
          <div className="duel__followup">
            {result && (
              <p className="duel__lesson">
                {t(
                  language,
                  `${result.prefix}.lesson.${mistake ?? "safe"}` as TranslationKey,
                )}
              </p>
            )}
            <button type="button" onClick={() => onAction({ type: next })}>
              {t(language, buttonLabel)}
              <svg
                viewBox="0 0 16 16"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="m5 3 5 5-5 5" />
              </svg>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
