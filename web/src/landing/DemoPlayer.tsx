import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import scriptUrl from "../../../videos/genhacks-demo/guion.es.md?url";
import { publicAsset } from "../game/assets";
import { t, type Language } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";
import { Arrow, PlayIcon } from "./Icons";

const media = publicAsset("assets/landing/");
const demoUrl = media + "demo.mp4?cut=gameplay";
const chapters = [
  { start: 0, time: "0:00", key: "landing.chapter1" },
  { start: 22, time: "0:22", key: "landing.chapter2" },
  { start: 61.4, time: "1:01", key: "landing.chapterVillage" },
  { start: 77, time: "1:17", key: "landing.chapter3" },
] as const;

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
  const pendingSeek = useRef<number | null>(null);
  const [opened, setOpened] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [status, setStatus] = useState<"ready" | "blocked" | "failed">("ready");
  const muted = useAppStore((state) => state.muted);

  function playFrom(seconds: number) {
    const video = videoRef.current;
    if (!video) return;
    setStatus("ready");
    setOpened(true);
    if (!video.hasAttribute("src") || video.error) video.src = demoUrl;
    if (video.readyState >= 1) {
      pendingSeek.current = null;
      video.currentTime = seconds;
    } else {
      pendingSeek.current = seconds;
    }
    // Start in the original tap so browsers that require a gesture can play audio.
    void video.play().catch((error: unknown) => {
      if (!(error instanceof DOMException) || error.name !== "AbortError") {
        setStatus(video.error ? "failed" : "blocked");
      }
    });
  }
  useImperativeHandle(ref, () => ({ playFrom }));
  useEffect(() => {
    if (opened && videoRef.current) showCaptions(videoRef.current, language);
  }, [language, opened]);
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
            href={scriptUrl}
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
              preload="none"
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
                const time = event.currentTarget.currentTime;
                let current = 0;
                for (
                  let i = 1;
                  i < chapters.length && time >= chapters[i].start;
                  i++
                )
                  current = i;
                setChapter(current);
              }}
            >
              <track
                kind="captions"
                src={media + "en.vtt"}
                srcLang="en"
                label={t("en", "landing.english")}
              />
              <track
                kind="captions"
                src={media + "es.vtt"}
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
                <span className="landing-length">1:39</span>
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
                <a href={demoUrl}>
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
            {chapters.map((item, index) => (
              <button
                type="button"
                key={item.key}
                aria-current={opened && index === chapter ? "time" : undefined}
                onClick={() => playFrom(item.start)}
              >
                <span className="landing-chapter-time">{item.time}</span>
                <span>{t(language, item.key)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
