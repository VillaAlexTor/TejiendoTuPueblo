import { publicAsset } from "../game/assets";
import { useEffect, useRef, useState } from "react";
import { t, type Language } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";

export function DuelDefeat({
  language,
  onExit,
}: {
  language: Language;
  onExit: () => void;
}) {
  const muted = useAppStore((state) => state.muted);
  const video = useRef<HTMLVideoElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [landed, setLanded] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    if (landed) {
      const focus = document.activeElement;
      if (focus === document.body || focus?.closest(".duel")) {
        heading.current?.focus({ preventScroll: true });
      }
      return;
    }

    const player = video.current;
    if (!player) return;
    let active = true;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => {
      if (active) setLanded(true);
    };
    const onMotionChange = () => {
      if (reduceMotion.matches) finish();
    };
    reduceMotion.addEventListener("change", onMotionChange);
    // A stalled download must still reveal the result and the way back.
    let deadline = window.setTimeout(finish, 3500);
    const onProgress = () => {
      window.clearTimeout(deadline);
      deadline = window.setTimeout(finish, 3500);
    };
    player.addEventListener("timeupdate", onProgress);
    async function playFall(player: HTMLVideoElement) {
      try {
        await player.play();
      } catch (error) {
        if (!active) return;
        if (
          error instanceof DOMException &&
          error.name === "NotAllowedError" &&
          !player.muted
        ) {
          player.muted = true;
          await player.play().catch(finish);
        } else {
          finish();
        }
      }
    }
    if (reduceMotion.matches) finish();
    else void playFall(player);
    return () => {
      active = false;
      window.clearTimeout(deadline);
      player.removeEventListener("timeupdate", onProgress);
      reduceMotion.removeEventListener("change", onMotionChange);
    };
  }, [landed]);

  return (
    <section
      className="duel__defeat"
      data-landed={landed}
      aria-label={t(language, "battle.defeat.fall")}
    >
      <img src={publicAsset("assets/video/duel-defeat.webp")} alt="" />
      {!landed && (
        <video
          ref={video}
          src={publicAsset("assets/video/duel-defeat.mp4")}
          poster={publicAsset("assets/video/duel-defeat-start.webp")}
          playsInline
          muted={muted}
          preload="auto"
          aria-hidden="true"
          onEnded={() => setLanded(true)}
          onError={() => setLanded(true)}
        />
      )}
      <div className="duel__defeat-result" aria-live="polite">
        {landed && (
          <>
            <h3 ref={heading} tabIndex={-1}>
              {t(language, "battle.defeat")}
            </h3>
            <button type="button" onClick={onExit}>
              {t(language, "game.beast.arena.back")}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
