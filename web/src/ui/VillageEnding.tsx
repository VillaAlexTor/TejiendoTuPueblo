import { useEffect, useRef, useState, type ReactNode } from "react";
import { suspendVillageAudio } from "../audio/useAudioDirector";
import { t, type Language } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";
import { DuelClip } from "./FirstExchange";
import "./VillageEnding.css";

export function VillageEnding({
  phase,
  plazaReady,
  language,
  controls,
  onOpened,
  onLeave,
}: {
  phase: "unlocking" | "celebrating";
  plazaReady: boolean;
  language: Language;
  controls: ReactNode;
  onOpened: () => void;
  onLeave: () => void;
}) {
  const muted = useAppStore((state) => state.muted);
  const [showMessage, setShowMessage] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const music = useRef<HTMLAudioElement>(null);
  const onPlaza = phase === "celebrating";
  const visiblePlaza = onPlaza && plazaReady;
  useEffect(suspendVillageAudio, []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [onPlaza]);
  useEffect(() => {
    if (!visiblePlaza) return;
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 2200;
    const timer = window.setTimeout(() => setShowMessage(true), delay);
    return () => window.clearTimeout(timer);
  }, [visiblePlaza]);
  useEffect(() => {
    if (visiblePlaza && !muted && music.current && !music.current.ended) {
      void music.current.play().catch(() => undefined);
    }
  }, [muted, visiblePlaza]);
  return (
    <section
      className={`village-ending village-ending--${phase}${onPlaza && !plazaReady ? " village-ending--waiting" : ""}`}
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
            src="/audio/plaza-reunion.m4a"
            preload="auto"
            muted={muted}
            autoPlay={visiblePlaza}
          />
          <p className="sr-only">{t(language, "ending.plaza.description")}</p>
          <div
            className="village-ending__announcement"
            aria-live="polite"
            aria-busy={!plazaReady}
          >
            {showMessage && (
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
