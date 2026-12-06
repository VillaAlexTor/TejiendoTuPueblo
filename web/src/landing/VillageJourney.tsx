import { useEffect, useRef, useState } from "react";
import { publicAsset } from "../game/assets";
import { t, type Language } from "../i18n/translate";
import "./VillageJourney.css";

const stops = [
  { name: "plaza", image: "village.webp" },
  { name: "crossing", image: "journey-bridge.webp" },
  { name: "arena", image: "journey-duel.webp" },
] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function VillageJourney({ language }: { language: Language }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const jump = useRef<(index: number) => void>(() => {});
  const selected = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const journey = section.current!;
    const frame = stage.current!;
    const art = picture.current!;
    const cover = journey.closest<HTMLElement>(".landing-page")!;
    const header = cover.querySelector<HTMLElement>(".landing-header")!;
    const hero = cover.querySelector<HTMLElement>(".landing-hero")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let start = 0,
      distance = 0,
      pageRange = 1,
      heroHeight = 1;
    let tick = 0,
      lastProgress = -1,
      lastHero = -1;
    let staticView = false;

    function draw(progress: number) {
      if (progress === lastProgress) return;
      lastProgress = progress;
      for (let i = 1; i < stops.length; i++) {
        const position = clamp(progress * (stops.length - 1) - i + 1);
        art.style.setProperty(
          "--wipe-" + i,
          (-5 + position * 110).toFixed(2) + "%",
        );
        art.style.setProperty(
          "--seam-" + i,
          String(position > 0 && position < 1 ? 1 : 0),
        );
      }
      const index = Math.round(progress * (stops.length - 1));
      if (index !== selected.current) {
        selected.current = index;
        setActive(index);
      }
    }
    function update() {
      tick = 0;
      const y = window.scrollY;
      header.style.setProperty(
        "--reading-progress",
        String(clamp(y / pageRange)),
      );
      const departure = reduce.matches ? 0 : clamp(y / heroHeight);
      if (departure !== lastHero) {
        lastHero = departure;
        hero.style.setProperty(
          "--island-rise",
          (-40 * departure).toFixed(1) + "px",
        );
        hero.style.setProperty(
          "--sky-drift",
          (22 * departure).toFixed(1) + "px",
        );
      }
      if (!staticView) draw(clamp((y - start) / distance));
    }
    function schedule() {
      if (!tick) tick = window.requestAnimationFrame(update);
    }
    function measure() {
      // If zoomed text would put controls below the fold, use the same direct selector as reduced motion.
      const top = header.offsetHeight;
      staticView =
        reduce.matches || frame.offsetHeight + top + 8 > window.innerHeight;
      journey.dataset.layout = staticView ? "direct" : "scroll";
      start = window.scrollY + journey.getBoundingClientRect().top - top;
      distance = Math.max(1, journey.offsetHeight - frame.offsetHeight);
      pageRange = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      heroHeight = Math.max(1, hero.offsetHeight);
      if (staticView) draw(selected.current / (stops.length - 1));
      schedule();
    }
    jump.current = (index) => {
      if (staticView) draw(index / (stops.length - 1));
      else
        window.scrollTo({
          top: start + (index / (stops.length - 1)) * distance,
          behavior: "smooth",
        });
    };
    const observer = new ResizeObserver(measure);
    for (const element of [cover, frame, header]) observer.observe(element);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    reduce.addEventListener("change", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      reduce.removeEventListener("change", measure);
      window.cancelAnimationFrame(tick);
    };
  }, []);

  const stop = stops[active];
  return (
    <section
      className="landing-journey"
      id="journey"
      aria-labelledby="journey-title"
      ref={section}
    >
      <div className="journey-stage" ref={stage}>
        <div className="landing-wrap journey-layout">
          <div className="journey-intro">
            <h2 id="journey-title">{t(language, "landing.journeyTitle")}</h2>
            <div
              className="journey-stops"
              role="group"
              aria-label={t(language, "landing.journeyNav")}
            >
              {stops.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  aria-current={active === index ? "step" : undefined}
                  aria-controls="journey-scene"
                  onClick={() => jump.current(index)}
                >
                  <span className="journey-marker" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {t(language, `landing.${item.name}`)}
                </button>
              ))}
            </div>
          </div>
          <figure className="journey-scene" id="journey-scene">
            <div
              className="journey-picture"
              ref={picture}
              role="img"
              aria-label={t(language, `landing.${stop.name}Photo`)}
            >
              {stops.map((item, index) => (
                <div
                  className={`journey-layer journey-layer--${index}`}
                  key={item.name}
                  aria-hidden="true"
                >
                  <img
                    src={publicAsset("assets/landing/" + item.image)}
                    width="1168"
                    height="657"
                    loading="lazy"
                    alt=""
                  />
                </div>
              ))}
              <i className="journey-seam journey-seam--1" aria-hidden="true" />
              <i className="journey-seam journey-seam--2" aria-hidden="true" />
            </div>
            <figcaption aria-live="polite" aria-atomic="true">
              {t(language, `landing.${stop.name}Note`)}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
