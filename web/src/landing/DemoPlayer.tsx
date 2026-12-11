import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import originalScript from "../../../videos/genhacks-demo/guion.es.md?url";
import spanishScript from "../../../videos/genhacks-demo/guion-narrado.es.md?url";
import { publicAsset } from "../game/assets";
import { t, type Language, type TranslationKey } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";
import { Arrow, PlayIcon } from "./Icons";

const media = publicAsset("assets/landing/");
const spanishCut = "?cut=jugable";
type Chapter = { start: number; key: TranslationKey };
const films = {
  en: {
    url: media + "demo.mp4?cut=gameplay",
    duration: 99,
    script: originalScript,
    captions: media,
    chapters: [
      { start: 0, key: "landing.chapter1" },
      { start: 22, key: "landing.chapter2" },
      { start: 61.4, key: "landing.chapterVillage" },
      { start: 77, key: "landing.chapter3" },
    ],
  },
  es: {
    url: media + "demo-es.mp4" + spanishCut,
    duration: 147,
    script: spanishScript,
    captions: media + "demo-es.",
    chapters: [
      { start: 0, key: "landing.chapterIntro" },
      { start: 37.167, key: "landing.chapter1" },
      { start: 61.733, key: "landing.chapter2" },
      { start: 102.7, key: "landing.chapterVillage" },
      { start: 126.4, key: "landing.chapter3" },
    ],
  },
} satisfies Record<
  Language,
  {
    url: string;
    duration: number;
    script: string;
    captions: string;
    chapters: Chapter[];
  }
>;

function chapterAt(chapters: readonly Chapter[], seconds: number) {
  const next = chapters.findIndex((item) => item.start > seconds);
  return next < 0 ? chapters.length - 1 : Math.max(0, next - 1);
}

function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}

function showCaptions(video: HTMLVideoElement, language: Language) {
  for (const track of Array.from(video.textTracks)) {
    track.mode = track.language === language ? "showing" : "disabled";
  }
}

export type DemoControls = { playFrom: (seconds: number) => void };

export function DemoPlayer({
  language,
  ref,
}: {
  language: Language;
  ref: Ref<DemoControls>;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const loadedLanguage = useRef(language);
  const pendingSeek = useRef<number | null>(null);
  const [opened, setOpened] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [status, setStatus] = useState<"ready" | "blocked" | "failed">("ready");
  const muted = useAppStore((state) => state.muted);
  const film = films[language];
  const captionRevision = language === "es" ? spanishCut : "";
  const playVideo = useCallback((video: HTMLVideoElement) => {
    const source = video.src;
    void video.play().catch((error: unknown) => {
      if (
        video.src === source &&
        !(error instanceof DOMException && error.name === "AbortError")
      )
        setStatus(video.error ? "failed" : "blocked");
    });
  }, []);

  function playFrom(seconds: number) {
    const video = videoRef.current;
    if (!video) return;
    setStatus("ready");
    setOpened(true);
    if (
      loadedLanguage.current !== language ||
      !video.hasAttribute("src") ||
      video.error
    ) {
      loadedLanguage.current = language;
      video.src = film.url;
    }
    if (video.readyState >= 1) {
      pendingSeek.current = null;
      video.currentTime = seconds;
    } else {
      pendingSeek.current = seconds;
    }
    // Start in the original tap so browsers that require a gesture can play audio.
    playVideo(video);
  }
  useImperativeHandle(ref, () => ({ playFrom }));
  useEffect(() => {
    const video = videoRef.current;
    if (!opened || !video || loadedLanguage.current === language) return;
    const prior = films[loadedLanguage.current];
    const previous =
      prior.chapters[
        chapterAt(prior.chapters, pendingSeek.current ?? video.currentTime)
      ];
    const index = Math.max(
      0,
      film.chapters.findIndex((item) => item.key === previous.key),
    );
    const resume = !video.paused && !video.ended;
    loadedLanguage.current = language;
    pendingSeek.current = film.chapters[index].start;
    setChapter(index);
    setStatus("ready");
    video.src = film.url;
    if (resume) playVideo(video);
  }, [film, language, opened, playVideo]);
  useEffect(() => {
    const video = videoRef.current;
    return () => video?.pause();
  }, []);

  return (
    <section id="demo" className="landing-demo" aria-labelledby="demo-title">
      <div className="landing-wrap landing-demo-layout">
        <div className="landing-demo-intro">
          <h2 id="demo-title">{t(language, "landing.demoTitle")}</h2>
          <p>{t(language, "landing.demoBody")}</p>
          <a
            className="landing-script-link"
            href={film.script}
            download="Tejiendo-tu-Pueblo-guion.es.md"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 15h6" />
            </svg>
            {t(language, "landing.script")}
          </a>
        </div>
        <div className="landing-demo-media">
          <div className="landing-player">
            <video
              ref={videoRef}
              controls={opened}
              playsInline
              preload={opened ? "metadata" : "none"}
              muted={muted}
              aria-label={t(language, "landing.videoLabel")}
              tabIndex={opened ? 0 : -1}
              onLoadedMetadata={(event) => {
                const video = event.currentTarget;
                if (pendingSeek.current !== null) {
                  video.currentTime = pendingSeek.current;
                  pendingSeek.current = null;
                }
                showCaptions(video, language);
              }}
              onPlay={() => setStatus("ready")}
              onError={() => setStatus("failed")}
              onVolumeChange={(event) => {
                const store = useAppStore.getState();
                if (event.currentTarget.muted !== store.muted)
                  store.toggleMuted();
              }}
              onTimeUpdate={(event) => {
                if (
                  loadedLanguage.current === language &&
                  pendingSeek.current === null
                )
                  setChapter(
                    chapterAt(film.chapters, event.currentTarget.currentTime),
                  );
              }}
            >
              <track
                kind="captions"
                key={film.captions + "en"}
                src={film.captions + "en.vtt" + captionRevision}
                srcLang="en"
                label={t("en", "landing.english")}
              />
              <track
                kind="captions"
                key={film.captions + "es"}
                src={film.captions + "es.vtt" + captionRevision}
                srcLang="es"
                label={t("es", "landing.spanish")}
              />
            </video>
            {!opened && (
              <button
                type="button"
                className="landing-poster"
                onClick={() => playFrom(0)}
                aria-label={t(language, "landing.watch")}
              >
                <img
                  src={media + "village.webp"}
                  width="1168"
                  height="657"
                  alt=""
                  loading="lazy"
                />
                <span className="landing-poster-play">
                  <PlayIcon />
                </span>
                <span className="landing-length">{clock(film.duration)}</span>
              </button>
            )}
          </div>
          {status !== "ready" && (
            <p className="landing-playback-status" role="status">
              {t(
                language,
                status === "failed"
                  ? "landing.videoError"
                  : "landing.pressPlay",
              )}{" "}
              {status === "failed" && (
                <a href={film.url}>
                  {t(language, "landing.videoOpen")} <Arrow />
                </a>
              )}
            </p>
          )}
          <div
            className="landing-chapters"
            role="group"
            aria-label={t(language, "landing.chapters")}
          >
            {film.chapters.map((item, index) => (
              <button
                type="button"
                key={item.key}
                aria-current={opened && index === chapter ? "time" : undefined}
                onClick={() => playFrom(item.start)}
              >
                <span className="landing-chapter-time">
                  {clock(item.start)}
                </span>
                <span>{t(language, item.key)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
