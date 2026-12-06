import { publicAsset } from "../game/assets";
import { useEffect, useRef, type ReactNode } from "react";
import { suspendVillageAudio } from "../audio/useAudioDirector";
import type { PlazaCue } from "../game/villageCelebration";
import { t, type Language } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";
import { DuelClip } from "./FirstExchange";
import "./VillageEnding.css";

export function VillageEnding({
  phase,
  cue,
  language,
  controls,
  onOpened,
  onLeave,
}: {
  phase: "unlocking" | "celebrating";
  cue?: PlazaCue;
  language: Language;
  controls: ReactNode;
  onOpened: () => void;
  onLeave: () => void;
}) {
  const muted = useAppStore((state) => state.muted);
  const heading = useRef<HTMLHeadingElement>(null);
  const music = useRef<HTMLAudioElement>(null);
  const onPlaza = phase === "celebrating";
  const crowd = onPlaza && (cue === "cheering" || cue === "victory");
  useEffect(suspendVillageAudio, []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [onPlaza]);
  useEffect(() => {
    if (crowd && music.current?.paused && !music.current.ended) {
      void music.current.play().catch(() => undefined);
    }
  }, [muted, crowd]);
  return (
    <section
      className={`village-ending village-ending--${phase}${onPlaza && !cue ? " village-ending--waiting" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ending-heading"
    >
      {controls}
      <h2 className="sr-only" id="ending-heading" ref={heading} tabIndex={-1}>
        {t(language, onPlaza ? "ending.plaza.title" : "ending.unlock.title")}
      </h2>
      {onPlaza ? (
        <>
          <audio
            ref={music}
            src={publicAsset("audio/plaza-reunion.m4a")}
            preload="auto"
            muted={muted}
          />
          <div
            className="village-ending__announcement"
            aria-live="polite"
            aria-atomic="true"
            aria-busy={!cue}
          >
            {cue === "greeting" && (
              <p className="village-ending__greeting">
                <strong>{t(language, "ending.elder.name")}</strong>{" "}
                {t(language, "ending.elder.greeting")}
              </p>
            )}
            {cue === "cheering" && (
              <p className="sr-only">
                {t(language, "ending.plaza.description")}
              </p>
            )}
            {cue === "victory" && (
              <div className="village-ending__message">
                <h3>{t(language, "ending.win")}</h3>
                <p>{t(language, "ending.message")}</p>
                <button type="button" onClick={onLeave}>
                  {t(language, "ending.explore")}
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="village-ending__film">
          <DuelClip kind="unlock" language={language} onDone={onOpened} />
        </div>
      )}
    </section>
  );
}
