import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type MouseEventHandler,
} from "react";
import { CHARACTER_ASSETS, publicAsset } from "../game/assets";
import {
  createSixthThreadState,
  sixthThreadReducer,
} from "../engine/sixthThread";
import en from "../data/sixthThread/en.json";
import es from "../data/sixthThread/es.json";
import { t, type Language } from "../i18n/translate";
import { Arrow, PlayIcon } from "./Icons";

type Localized = { language: Language };

function openRequest() {
  return sixthThreadReducer(createSixthThreadState(), { type: "start" });
}

function SchoolTrip({ language }: Localized) {
  const [state, dispatch] = useReducer(
    sixthThreadReducer,
    undefined,
    openRequest,
  );
  const verified = state.phase === "verification";
  return (
    <div
      className="landing-wrap landing-transfer"
      role="group"
      aria-labelledby="trip-title"
    >
      <div>
        <h3 id="trip-title">{t(language, "landing.tripTitle")}</h3>
        <p>{t(language, "landing.tripQuestion")}</p>
      </div>
      <div>
        <div className="landing-choices">
          {(["verify", "send"] as const).map((decision) => (
            <button
              key={decision}
              type="button"
              aria-pressed={decision === "verify" ? verified : !!state.feedback}
              onClick={() => {
                dispatch({ type: "restart" });
                dispatch({ type: "start" });
                dispatch({ type: "decide", decision });
              }}
            >
              {t(
                language,
                decision === "verify" ? "landing.tripCheck" : "landing.tripPay",
              )}
            </button>
          ))}
        </div>
        <p role="status">
          {(verified || state.feedback) &&
            t(language, verified ? "landing.tripSafe" : "landing.tripRisk")}
        </p>
      </div>
    </div>
  );
}

export function MaraPreview({ language }: Localized) {
  // A fresh instance of the campaign decision, independent of the saved village.
  const [state, dispatch] = useReducer(
    sixthThreadReducer,
    undefined,
    openRequest,
  );
  const [hint, showHint] = useState(false);
  const story = language === "es" ? es : en;
  const verified = state.phase === "verification";
  const answered = verified || !!state.feedback;
  const panel = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  useEffect(() => {
    if (interacted.current) panel.current?.focus({ preventScroll: true });
  }, [answered]);

  return (
    <section id="mara" className="landing-mara" aria-labelledby="mara-title">
      <div className="landing-wrap landing-decision">
        <div className="landing-scenario">
          <h2 id="mara-title">{t(language, "landing.maraTitle")}</h2>
          <p>{t(language, "landing.maraWhy")}</p>
          <p>{t(language, "landing.maraTry")}</p>
        </div>
        <div
          className="landing-chat"
          ref={panel}
          tabIndex={-1}
          role="group"
          aria-label={story.chatTitle}
        >
          <div className="landing-contact">
            <span aria-hidden="true">{story.senderName.charAt(0)}</span>
            <div>
              <strong>{story.senderName}</strong>
              <small>{story.senderRole}</small>
            </div>
            <time>{story.messageTime}</time>
          </div>
          <div className="landing-chat-body">
            <div aria-live="polite" aria-atomic="true">
              {answered ? (
                <div className="landing-feedback" key="reply">
                  <h3>
                    {t(
                      language,
                      verified ? "landing.maraRight" : "landing.maraWrong",
                    )}
                  </h3>
                  <p>
                    {t(
                      language,
                      verified ? "landing.maraCall" : "landing.maraSent",
                    )}
                  </p>
                </div>
              ) : (
                <p className="landing-message">
                  {t(language, "landing.maraMessage")}
                </p>
              )}
            </div>
            {answered ? (
              <button
                className="landing-again"
                type="button"
                onClick={() => {
                  showHint(false);
                  dispatch({ type: "restart" });
                  dispatch({ type: "start" });
                }}
              >
                {t(language, "landing.retry")}
              </button>
            ) : (
              <>
                <div className="landing-choices">
                  {(["send", "verify"] as const).map((decision) => (
                    <button
                      key={decision}
                      type="button"
                      onClick={() => {
                        interacted.current = true;
                        dispatch({ type: "decide", decision });
                      }}
                    >
                      {decision === "send"
                        ? story.sendAction
                        : t(language, "landing.maraVerify")}
                    </button>
                  ))}
                </div>
                <button
                  className="landing-clue"
                  type="button"
                  aria-controls="mara-clue"
                  aria-expanded={hint}
                  onClick={() => showHint(!hint)}
                >
                  {t(language, hint ? "landing.hideHint" : "landing.hint")}
                </button>
                <p id="mara-clue" hidden={!hint}>
                  {story.hints[0]}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
      {answered && <SchoolTrip language={language} />}
    </section>
  );
}

export function ScenePreview({
  path,
  language,
  finale = false,
}: Localized & { path: string; finale?: boolean }) {
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const url = publicAsset("assets/" + path);
  const poster = (finale ? url.replace(/-hold$/, "") : url) + ".webp";
  useEffect(() => {
    const node = player.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let started = false;
    function pause() {
      node.pause();
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) pause();
        else if (
          !started &&
          !reduced.matches &&
          entry.intersectionRatio >= 0.35
        ) {
          started = true;
          void node.play().catch(() => {});
        }
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(node);
    reduced.addEventListener("change", pause);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", pause);
      pause();
    };
  }, []);
  const label = t(
    language,
    playing ? "landing.pauseScene" : "landing.playScene",
  );
  return (
    <div className="landing-scene">
      <video
        ref={player}
        src={url + ".mp4"}
        poster={poster}
        aria-hidden="true"
        playsInline
        muted
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      {!failed && (
        <button
          type="button"
          title={label}
          aria-label={label}
          onClick={() => {
            const node = player.current!;
            if (node.paused) void node.play().catch(() => setFailed(true));
            else node.pause();
          }}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M5 4h5v16H5zM14 4h5v16h-5z" />
            </svg>
          ) : (
            <PlayIcon />
          )}
        </button>
      )}
    </div>
  );
}

export function ProjectStory({
  language,
  source,
}: Localized & { source: string }) {
  return (
    <section
      id="genhacks"
      className="landing-project"
      aria-labelledby="genhacks-title"
    >
      <div className="landing-wrap landing-project-layout">
        <div>
          <h2 id="genhacks-title">{t(language, "landing.projectTitle")}</h2>
          <figure className="landing-creator">
            <img
              src={CHARACTER_ASSETS.base}
              loading="lazy"
              alt=""
              width="768"
              height="864"
            />
            <figcaption>
              <strong>{t(language, "landing.creator")}</strong>
              <span>{t(language, "landing.creatorRole")}</span>
            </figcaption>
          </figure>
          <p>{t(language, "landing.projectBody")}</p>
          <p>{t(language, "landing.projectEvent")}</p>
          <a href="https://genhacks-open.devpost.com/">
            {t(language, "landing.track")} <Arrow direction="up-right" />
          </a>
        </div>
        <div className="landing-notes">
          {(["ai", "tech", "impact"] as const).map((item) => (
            <details key={item} open={item === "ai"}>
              <summary>{t(language, `landing.${item}Title`)}</summary>
              <p>{t(language, `landing.${item}Body`)}</p>
              <a
                href={
                  item === "impact"
                    ? "#mara"
                    : source +
                      (item === "ai"
                        ? "/blob/main/docs/guide-evaluation.md"
                        : "/blob/main/CREDITS.md")
                }
              >
                {t(language, `landing.${item}Link`)}{" "}
                <Arrow direction="up-right" />
              </a>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalInvite({
  language,
  onEnter,
}: Localized & { onEnter: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <section className="landing-finale" aria-labelledby="invite-title">
      <div className="landing-wrap landing-finale-frame">
        <div>
          <h2 id="invite-title">{t(language, "landing.finaleTitle")}</h2>
          <p>{t(language, "landing.finaleBody")}</p>
          <a className="landing-start" href="?play" onClick={onEnter}>
            {t(language, "landing.start")} <Arrow />
          </a>
        </div>
        <ScenePreview
          path="video/duel-shield-hold"
          language={language}
          finale
        />
      </div>
    </section>
  );
}
