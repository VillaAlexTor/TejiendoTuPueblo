import { useEffect, useRef, useState } from "react";
import { useAudioDirector } from "./audio/useAudioDirector";
import { GameCanvas } from "./game/GameCanvas";
import { BRAND_ASSETS } from "./game/assets";
import { t } from "./i18n/translate";
import { useAppStore } from "./store/useAppStore";
import "./App.css";

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 10v4h4l5 4V6L8 10H4Z" />
      {muted ? (
        <path d="m17 9 4 6m0-6-4 6" />
      ) : (
        <path d="M16 9.4a4 4 0 0 1 0 5.2M18.7 7a7 7 0 0 1 0 10" />
      )}
    </svg>
  );
}

function ThreadLogo() {
  const language = useAppStore((state) => state.language);

  return (
    <h1 className="thread-logo" aria-label={t(language, "app.title")}>
      <svg
        className="thread-logo__loops"
        viewBox="0 0 320 160"
        aria-hidden="true"
      >
        <path
          className="thread-loop thread-loop--magenta"
          d="M44 82C9 35 34 8 87 32c44 20 60 81 102 96 51 18 105-4 104-48"
        />
        <path
          className="thread-loop thread-loop--turquoise"
          d="M50 39c48-38 104-10 91 37-12 41-69 41-81 78"
        />
        <path
          className="thread-loop thread-loop--saffron"
          d="M94 137c25-44 76-50 111-21 35 30 79 10 92-23"
        />
      </svg>
      <span className="thread-logo__word thread-logo__word--top">
        {t(language, "logo.top")}
      </span>
      <span className="thread-logo__word thread-logo__word--bottom">
        {t(language, "logo.bottom")}
      </span>
    </h1>
  );
}

function HeaderControls() {
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const muted = useAppStore((state) => state.muted);
  const toggleMuted = useAppStore((state) => state.toggleMuted);

  return (
    <div className="header-controls">
      <div
        className="language-switch"
        role="group"
        aria-label={t(language, "menu.language")}
      >
        <button
          type="button"
          className="language-switch__option"
          aria-pressed={language === "es"}
          onClick={() => setLanguage("es")}
        >
          {t(language, "language.es.short")}
        </button>
        <button
          type="button"
          className="language-switch__option"
          aria-pressed={language === "en"}
          onClick={() => setLanguage("en")}
        >
          {t(language, "language.en.short")}
        </button>
      </div>
      <span className="control-divider" aria-hidden="true" />
      <button
        className="sound-toggle"
        type="button"
        aria-label={t(language, muted ? "sound.unmute" : "sound.mute")}
        aria-pressed={muted}
        onClick={toggleMuted}
      >
        <SoundIcon muted={muted} />
      </button>
    </div>
  );
}

function SocialLinks() {
  const language = useAppStore((state) => state.language);

  return (
    <div
      className="social-links"
      role="group"
      aria-label={t(language, "social.label")}
    >
      <span className="social-mark" role="img" aria-label="GitHub">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 .8a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.3.8-.6v-2.2c-3.4.7-4.1-1.4-4.1-1.4-.5-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.8.1-.8 1.3.1 1.9 1.3 1.9 1.3 1.1 1.9 2.8 1.4 3.5 1.1.1-.8.4-1.4.8-1.7-2.7-.3-5.5-1.3-5.5-6A4.7 4.7 0 0 1 5.8 8c-.1-.3-.5-1.6.1-3.3 0 0 1-.3 3.4 1.3a11.7 11.7 0 0 1 6.2 0c2.4-1.6 3.4-1.3 3.4-1.3.6 1.7.2 3 .1 3.3a4.7 4.7 0 0 1 1.3 3.3c0 4.7-2.8 5.7-5.5 6 .5.4.8 1.2.8 2.4v3.6c0 .3.2.7.8.6A11.4 11.4 0 0 0 12 .8Z" />
        </svg>
      </span>
      <span className="social-mark" role="img" aria-label="Discord">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M19.7 5.3A18 18 0 0 0 15.4 4l-.5 1a15.4 15.4 0 0 0-5.8 0l-.5-1a17.8 17.8 0 0 0-4.3 1.3C1.6 9.4.9 13.4 1.3 17.4a17.3 17.3 0 0 0 5.3 2.7l1.3-1.8a11 11 0 0 1-2-.9l.5-.4a12.5 12.5 0 0 0 11.2 0l.5.4a11 11 0 0 1-2 .9l1.3 1.8a17.3 17.3 0 0 0 5.3-2.7c.5-4.6-.8-8.6-3-12.1ZM8.3 15.1c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm7.4 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z" />
        </svg>
      </span>
      <span className="social-mark" role="img" aria-label="TikTok">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12.5 0h3.9c.1 1.5.6 3.1 1.8 4.2a7.1 7.1 0 0 0 4.2 1.8v4a11.7 11.7 0 0 1-5.9-1.9v8.8a7.9 7.9 0 0 1-1.4 3.9 7.8 7.8 0 0 1-6.2 3.2 7.7 7.7 0 0 1-4-1 7.8 7.8 0 0 1-3.8-5.9v-1.6a7.8 7.8 0 0 1 9.1-6.9v4.4a3.5 3.5 0 0 0-4.5 2.2c-.2.5-.2 1-.1 1.6a3.5 3.5 0 0 0 3.6 3.1 3.5 3.5 0 0 0 3-1.7c.2-.4.4-.7.4-1.2.1-1.9.1-3.8.1-5.7V0Z" />
        </svg>
      </span>
    </div>
  );
}

function TitleScreen({ onEnterSound }: { onEnterSound: () => void }) {
  const language = useAppStore((state) => state.language);
  const startGame = useAppStore((state) => state.startGame);
  const [entering, setEntering] = useState(false);
  const worldRef = useRef<HTMLDivElement>(null);
  const entryTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(entryTimer.current);
    },
    [],
  );

  const enterThroughDoor = () => {
    if (entering) return;

    onEnterSound();

    const door =
      worldRef.current?.querySelector<HTMLButtonElement>(".door-entry");
    const doorRect = door?.getBoundingClientRect();

    if (doorRect && worldRef.current) {
      const shiftX =
        window.innerWidth / 2 - (doorRect.left + doorRect.width / 2);
      const shiftY =
        window.innerHeight / 2 - (doorRect.top + doorRect.height / 2);

      worldRef.current.style.setProperty("--door-shift-x", `${shiftX}px`);
      worldRef.current.style.setProperty("--door-shift-y", `${shiftY}px`);
      worldRef.current.style.setProperty(
        "--door-shift-x-16",
        `${shiftX * 0.16}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-y-16",
        `${shiftY * 0.16}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-x-58",
        `${shiftX * 0.58}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-y-58",
        `${shiftY * 0.58}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-x-84",
        `${shiftX * 0.84}px`,
      );
      worldRef.current.style.setProperty(
        "--door-shift-y-84",
        `${shiftY * 0.84}px`,
      );
    }

    setEntering(true);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    entryTimer.current = window.setTimeout(
      startGame,
      reducedMotion ? 320 : 1320,
    );
  };

  return (
    <section
      className={`title-screen${entering ? " title-screen--entering" : ""}`}
      aria-labelledby="title-screen-heading"
    >
      <img className="sky-layer" src={BRAND_ASSETS.sky} alt="" />
      <div className="sky-wash" aria-hidden="true" />
      <HeaderControls />

      <div className="title-layout">
        <div className="title-copy">
          <div id="title-screen-heading">
            <ThreadLogo />
          </div>
          <p className="title-tagline">{t(language, "app.tagline")}</p>
          <p className="entry-instruction">
            {t(language, "entry.instruction")}
          </p>
          <SocialLinks />
        </div>

        <div className="floating-world" ref={worldRef}>
          <div className="floating-world__glow" />
          <div className="floating-world__art" aria-hidden="true">
            <img
              className="floating-world__image floating-world__image--closed"
              src={BRAND_ASSETS.floatingHome}
              alt=""
            />
            <img
              className="floating-world__image floating-world__image--open"
              src={BRAND_ASSETS.floatingHomeOpen}
              alt=""
            />
          </div>
          <button
            className="door-entry"
            type="button"
            aria-label={t(language, "entry.door")}
            disabled={entering}
            onClick={enterThroughDoor}
          >
            <span className="sr-only">{t(language, "entry.door")}</span>
          </button>
          <span className="floating-world__shadow" />
        </div>
      </div>
      <div className="entry-curtain" aria-hidden="true" />
    </section>
  );
}

function GamePreview() {
  const language = useAppStore((state) => state.language);
  const returnHome = useAppStore((state) => state.returnHome);

  return (
    <section className="game-preview" aria-labelledby="preview-title">
      <img className="sky-layer" src={BRAND_ASSETS.sky} alt="" />
      <div className="sky-wash" aria-hidden="true" />
      <HeaderControls />
      <GameCanvas />
      <div className="preview-panel">
        <p className="preview-status">{t(language, "preview.status")}</p>
        <h2 id="preview-title">{t(language, "preview.title")}</h2>
        <p>{t(language, "preview.body")}</p>
        <button className="secondary-action" type="button" onClick={returnHome}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          {t(language, "preview.back")}
        </button>
      </div>
    </section>
  );
}

function App() {
  const started = useAppStore((state) => state.started);
  const { playEntrySounds } = useAudioDirector({ started });

  return (
    <main className="app-shell">
      {started ? (
        <GamePreview />
      ) : (
        <TitleScreen onEnterSound={playEntrySounds} />
      )}
    </main>
  );
}

export default App;
