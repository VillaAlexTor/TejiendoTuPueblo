import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEventHandler,
} from "react";
import { BRAND_ASSETS, publicAsset } from "../game/assets";
import { THREAD_COLORS } from "../game/threadColors";
import { t, type Language } from "../i18n/translate";
import { useAppStore } from "../store/useAppStore";
import { SoundIcon } from "../ui/SoundIcon";
import { demoLength } from "./demoFilms";
import { DemoPlayer, type DemoControls } from "./DemoPlayer";
import {
  MaraPreview,
  ProjectStory,
  ScenePreview,
  FinalInvite,
} from "./LandingStory";
import { VillageJourney } from "./VillageJourney";
import { Arrow, PlayIcon } from "./Icons";
import "./LandingPage.css";
import "./LandingStory.css";

const threadNumbers = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const logoUrl = publicAsset("favicon.svg");
const sourceUrl = "https://github.com/VillaAlexTor/TejiendoTuPueblo";

function ThreadIndex({ language }: { language: Language }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const number = threadNumbers[active];
  function navigate(event: KeyboardEvent<HTMLButtonElement>, position: number) {
    let next = position;
    if (event.key === "ArrowRight")
      next = (position + 1) % threadNumbers.length;
    else if (event.key === "ArrowLeft")
      next = (position + threadNumbers.length - 1) % threadNumbers.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = threadNumbers.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }
  const threadLabel = (n: number) =>
    t(language, "landing.threadNumber").replace("{n}", String(n));
  return (
    <section
      className="landing-threads"
      id="threads"
      aria-labelledby="threads-title"
    >
      <div className="landing-wrap">
        <div className="landing-threads-intro">
          <h2 id="threads-title">{t(language, "landing.threadTitle")}</h2>
          <p>{t(language, "landing.threadIntro")}</p>
        </div>
        <div
          className="landing-thread-list"
          role="tablist"
          aria-label={t(language, "landing.threadList")}
        >
          {threadNumbers.map((n, index) => (
            <button
              type="button"
              key={n}
              role="tab"
              id={`thread-tab-${n}`}
              aria-controls={`thread-panel-${n}`}
              aria-selected={active === index}
              tabIndex={active === index ? 0 : -1}
              aria-label={
                threadLabel(n) + " · " + t(language, `landing.thread${n}`)
              }
              ref={(node) => {
                tabs.current[index] = node;
              }}
              style={
                {
                  "--thread-color":
                    "#" +
                    THREAD_COLORS[index].base.toString(16).padStart(6, "0"),
                } as CSSProperties
              }
              onClick={() => setActive(index)}
              onKeyDown={(event) => navigate(event, index)}
            >
              <span className="landing-knot" aria-hidden="true">
                <i />
              </span>
              <span>{String(n).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        {threadNumbers.map((n) => (
          <div
            key={n}
            role="tabpanel"
            id={`thread-panel-${n}`}
            aria-labelledby={`thread-tab-${n}`}
            tabIndex={0}
            hidden={number !== n}
            className="landing-thread-detail"
          >
            <div>
              <h3>{t(language, `landing.thread${n}`)}</h3>
              <p>{t(language, `landing.thread${n}Body`)}</p>
            </div>
            {number === n && (
              <ScenePreview path={`landing/thread-${n}`} language={language} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function LandingPage({
  onEnter,
}: {
  onEnter: MouseEventHandler<HTMLAnchorElement>;
}) {
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const muted = useAppStore((state) => state.muted);
  const toggleMuted = useAppStore((state) => state.toggleMuted);
  const demo = useRef<DemoControls>(null);
  const hero = useRef<HTMLElement>(null);
  const title = t(language, "app.title");
  useEffect(() => {
    // Static hosting serves one HTML shell. Its section IDs exist after React mounts.
    const section = document.getElementById(window.location.hash.slice(1));
    section?.scrollIntoView({ behavior: "instant" });
  }, []);
  return (
    <div className="landing-page" id="cover">
      <a className="landing-skip" href="#main-content">
        {t(language, "landing.skip")}
      </a>
      <header className="landing-header">
        <div className="landing-wrap landing-header-inner">
          <a
            href="#cover"
            className="landing-wordmark"
            aria-label={t(language, "landing.home")}
          >
            <img src={logoUrl} width="35" height="35" alt="" />
            <span>{title}</span>
          </a>
          <nav aria-label={t(language, "landing.nav")} className="landing-nav">
            <a href="#journey">{t(language, "landing.tour")}</a>
            <a href="#demo">{t(language, "landing.navDemo")}</a>
            <a href="#threads">{t(language, "landing.navThreads")}</a>
            <a href="#genhacks">{t(language, "landing.event")}</a>
          </nav>
          <div className="landing-actions">
            <div
              className="landing-languages"
              role="group"
              aria-label={t(language, "menu.language")}
            >
              {(["en", "es"] as const).map((item) => (
                <button
                  type="button"
                  key={item}
                  lang={item}
                  aria-pressed={language === item}
                  aria-label={t(
                    item,
                    item === "en" ? "landing.english" : "landing.spanish",
                  )}
                  onClick={() => setLanguage(item)}
                >
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="landing-sound"
              aria-pressed={muted}
              onClick={toggleMuted}
              aria-label={t(language, muted ? "sound.unmute" : "sound.mute")}
            >
              <SoundIcon muted={muted} />
            </button>
            <a className="landing-enter" href="?play" onClick={onEnter}>
              {t(language, "landing.enter")} <Arrow />
            </a>
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section
          className="landing-hero"
          ref={hero}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const node = hero.current!;
            const offset = (event.clientX / node.clientWidth - 0.5) * 2;
            node.style.setProperty("--breeze", offset.toFixed(2));
          }}
          onPointerLeave={() => hero.current?.style.removeProperty("--breeze")}
          aria-labelledby="cover-title"
          style={
            { "--cover-sky": `url("${BRAND_ASSETS.sky}")` } as CSSProperties
          }
        >
          <div className="landing-atmosphere" aria-hidden="true" />
          <span className="landing-shadow" aria-hidden="true" />
          <div className="landing-wrap landing-hero-grid">
            <div className="landing-hero-copy">
              <h1 id="cover-title">
                {t(language, "landing.titleTop")}{" "}
                <em>{t(language, "landing.titleBottom")}</em>
              </h1>
              <p>{t(language, "landing.intro")}</p>
              <div className="landing-hero-actions">
                <a
                  href="#demo"
                  className="landing-watch"
                  onClick={(event) => {
                    if (
                      !event.metaKey &&
                      !event.ctrlKey &&
                      !event.shiftKey &&
                      !event.altKey
                    )
                      demo.current?.playFrom(0);
                  }}
                >
                  <PlayIcon />
                  <span>{t(language, "landing.watch")}</span>
                  <small>{demoLength(language)}</small>
                </a>
                <a className="landing-explore" href="#mara">
                  {t(language, "landing.try")} <Arrow direction="down" />
                </a>
              </div>
            </div>
            <a
              href="?play"
              onClick={onEnter}
              className="landing-island"
              aria-label={t(language, "landing.enterIsland")}
            >
              <span className="landing-island-art">
                <img
                  src={publicAsset("assets/landing/island.webp")}
                  width="900"
                  height="771"
                  fetchPriority="high"
                  alt=""
                />
                <img
                  className="landing-open-door"
                  src={publicAsset("assets/landing/island-open.webp")}
                  width="900"
                  height="771"
                  alt=""
                />
                <span className="landing-lock-glint" aria-hidden="true" />
              </span>
              <span className="landing-island-caption">
                {t(language, "landing.islandLabel")}{" "}
                <Arrow direction="up-right" />
              </span>
            </a>
          </div>
          <svg
            className="landing-strands"
            aria-hidden="true"
            viewBox="0 0 1440 76"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M-10 67C278 75 467 61 710 37S1185 2 1450 43"
              stroke="#166f68"
            />
            <path
              d="M-10 56C226 70 518 73 790 46s453-30 660-18"
              stroke="#c49131"
            />
            <path
              d="M-10 73C235 73 524 48 725 43s458 6 725-27"
              stroke="#b34c75"
            />
          </svg>
        </section>
        <MaraPreview language={language} />
        <VillageJourney language={language} />
        <ThreadIndex language={language} />
        <DemoPlayer ref={demo} language={language} />
        <ProjectStory language={language} source={sourceUrl} />
        <FinalInvite language={language} onEnter={onEnter} />
      </main>
      <footer className="landing-footer">
        <div className="landing-wrap landing-footer-inner">
          <a href="#cover" className="landing-wordmark">
            <img src={logoUrl} width="30" height="30" alt="" />
            <span>{title}</span>
          </a>
          <div>
            <a href="https://genhacks-open.devpost.com/">
              {t(language, "landing.event")}
            </a>
            <a href={sourceUrl}>
              {t(language, "landing.source")} <Arrow direction="up-right" />
            </a>
            <a href={sourceUrl + "/blob/main/CREDITS.md"}>
              {t(language, "landing.credits")}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
