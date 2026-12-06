import { lazy, Suspense, useEffect, useState, type MouseEvent } from "react";
import { LandingPage } from "./landing/LandingPage";
import { t } from "./i18n/translate";
import { useAppStore } from "./store/useAppStore";

const Game = lazy(() => import("./App"));

function isGameAddress() {
  const query = new URLSearchParams(window.location.search);
  return query.has("play") || (import.meta.env.DEV && query.has("preview"));
}

export function Website() {
  const [playing, setPlaying] = useState(isGameAddress);
  const language = useAppStore((state) => state.language);

  useEffect(() => {
    const followHistory = () => {
      const open = isGameAddress();
      if (!open) useAppStore.getState().returnHome();
      setPlaying(open);
    };
    window.addEventListener("popstate", followHistory);
    return () => window.removeEventListener("popstate", followHistory);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t(language, "app.title");
  }, [language]);

  const enterGame = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    window.history.pushState(null, "", event.currentTarget.href);
    setPlaying(true);
    window.scrollTo(0, 0);
  };

  return playing ? (
    <Suspense
      fallback={
        <main className="site-opening" role="status">
          {t(language, "landing.loading")}
        </main>
      }
    >
      <Game />
    </Suspense>
  ) : (
    <LandingPage onEnter={enterGame} />
  );
}
