import { publicAsset } from "../game/assets";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { suspendVillageAudio } from "../audio/useAudioDirector";
import type { BeastEncounterState } from "../engine/beastEncounter";
import { FirstExchange } from "./FirstExchange";
import {
  startExchange,
  type Exchange,
  type ExchangeAction,
} from "../engine/firstExchange";
import "./BeastCollapse.css";

type Props = Readonly<{
  phase: Exclude<BeastEncounterState["phase"], "waiting">;
  announcement: string;
  cinematicLabel: string;
  playLabel: string;
  skipLabel: string;
  controls: ReactNode;
  readyTitle: string;
  readyBody: string;
  replayLabel: string;
  fightLabel: string;
  exchange?: Exchange;
  practice: boolean;
  onExchange: (action: ExchangeAction) => void;
  onFight: () => void;
  onBack: () => void;
  muted: boolean;
  onBlackoutComplete: () => void;
  onCinematicComplete: () => void;
  onReplay: () => void;
}>;

const CINEMATIC_SOURCE = publicAsset("assets/video/mordibyte-arrival.mp4?audio=original");

export function BeastCollapse({
  phase,
  announcement,
  cinematicLabel,
  playLabel,
  skipLabel,
  controls,
  readyTitle,
  readyBody,
  replayLabel,
  fightLabel,
  exchange,
  practice,
  onExchange,
  onFight,
  onBack,
  muted,
  onBlackoutComplete,
  onCinematicComplete,
  onReplay,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const fightRef = useRef<HTMLButtonElement>(null);
  const [reducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [playbackBlocked, setPlaybackBlocked] = useState(reducedMotion);

  useEffect(suspendVillageAudio, []);

  useEffect(() => {
    if (phase !== "cinematic") return;
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion) {
      video.pause();
      skipRef.current?.focus();
      return;
    }
    void video
      .play()
      .then(() => setPlaybackBlocked(false))
      .catch(() => setPlaybackBlocked(true));
    skipRef.current?.focus();
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (phase === "ready") fightRef.current?.focus();
  }, [phase]);

  const playCinematic = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    void video
      .play()
      .then(() => setPlaybackBlocked(false))
      .catch(() => setPlaybackBlocked(true));
  };

  const replayCinematic = () => {
    setPlaybackBlocked(reducedMotion);
    onReplay();
  };

  return (
    <section
      className={`beast-collapse beast-collapse--${phase}`}
      aria-label={cinematicLabel}
      aria-modal="true"
      role="dialog"
    >
      {controls}
      <span className="sr-only" aria-live="assertive">
        {announcement}
      </span>
      <div className="beast-collapse__progress" aria-hidden="true">
        <span className="is-complete" />
        <span className={phase !== "blackout" ? "is-complete" : ""} />
        <span className={phase === "ready" ? "is-complete" : ""} />
      </div>

      {phase === "blackout" ? (
        <span
          className="beast-collapse__veil"
          aria-hidden="true"
          onAnimationEnd={onBlackoutComplete}
        />
      ) : null}

      {phase === "cinematic" ? (
        <div className="beast-collapse__cinematic">
          <video
            ref={videoRef}
            className="beast-collapse__video"
            aria-label={cinematicLabel}
            autoPlay={!reducedMotion}
            muted={muted}
            playsInline
            preload="auto"
            onEnded={onCinematicComplete}
          >
            <source src={CINEMATIC_SOURCE} type="video/mp4" />
          </video>
          <div className="beast-collapse__controls">
            {playbackBlocked ? (
              <button type="button" onClick={playCinematic}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m8 5 11 7-11 7V5Z" />
                </svg>
                <span>{playLabel}</span>
              </button>
            ) : null}
            <button ref={skipRef} type="button" onClick={onCinematicComplete}>
              <span>{skipLabel}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="m7 6 7 6-7 6V6Zm9 0h2v12h-2V6Z" />
              </svg>
            </button>
          </div>
        </div>
      ) : null}

      {phase === "ready" ? (
        <div className="beast-collapse__ready">
          <div className="beast-collapse__sigil" aria-hidden="true">
            <span />
          </div>
          <h2>{readyTitle}</h2>
          <p>{readyBody}</p>
          <div className="beast-collapse__actions">
            <button type="button" onClick={replayCinematic}>
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 8V4m0 0h4M5 4l3.1 3.1A7 7 0 1 1 5.7 15" />
              </svg>
              <span>{replayLabel}</span>
            </button>
            <button
              className="beast-collapse__fight"
              ref={fightRef}
              type="button"
              onClick={onFight}
            >
              {fightLabel}
            </button>
          </div>
        </div>
      ) : null}
      {phase === "arena" ? (
        <FirstExchange
          practice={practice}
          exchange={exchange ?? startExchange()}
          onAction={onExchange}
          onExit={onBack}
        />
      ) : null}
    </section>
  );
}
