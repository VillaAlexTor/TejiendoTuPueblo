import { useEffect, useRef, type ReactNode } from "react";
import en from "../data/villageGuide/en.json";
import es from "../data/villageGuide/es.json";
import {
  VILLAGE_GUIDE_ID,
  villageGuideSuggestions,
} from "../engine/offlineGuide";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import "./VillageGuide.css";

type VillageGuideProps = {
  language: Language;
  onOpenChange: (open: boolean) => void;
  controls: ReactNode;
};

export function VillageGuide({
  language,
  onOpenChange,
  controls,
}: VillageGuideProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const copy = language === "es" ? es : en;

  useEffect(() => {
    const panel = dialog.current;
    if (panel?.open && !panel.contains(document.activeElement)) {
      panel
        .querySelector<HTMLButtonElement>(
          ".language-switch__option[aria-pressed=true]",
        )
        ?.focus();
    }
  }, [language]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () => {
      const panel = dialog.current;
      if (!viewport || !panel) return;
      panel.style.setProperty(
        "--guide-viewport-height",
        viewport.height + "px",
      );
      panel.style.setProperty(
        "--guide-viewport-top",
        viewport.offsetTop + "px",
      );
    };
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      onOpenChange(false);
    };
  }, [onOpenChange]);

  return (
    <>
      <button
        ref={launcher}
        type="button"
        className="village-guide-launcher"
        aria-haspopup="dialog"
        aria-controls="village-guide"
        onClick={() => {
          dialog.current?.showModal();
          onOpenChange(true);
          if (window.matchMedia("(pointer: fine)").matches) {
            dialog.current
              ?.querySelector("textarea")
              ?.focus({ preventScroll: true });
          }
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 3.5h18v12H11l-5 4v-4H3z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M7 9.5h2m2 0h2m2 0h2"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
        {copy.launcher}
      </button>
      <dialog
        ref={dialog}
        id="village-guide"
        className="village-guide"
        aria-labelledby={VILLAGE_GUIDE_ID + "-mission-tutor-title"}
        onClose={() => {
          onOpenChange(false);
          launcher.current?.focus({ preventScroll: true });
        }}
      >
        <MissionTutorPanel
          attackId={VILLAGE_GUIDE_ID}
          language={language}
          situation={{ stage: "plaza" }}
          offlineAnswers={[]}
          tutor={{
            ...copy.tutor,
            suggestions: villageGuideSuggestions[language],
          }}
          headingActions={
            <div className="village-guide__tools">
              {controls}
              <button
                type="button"
                className="village-guide__close"
                aria-label={copy.close}
                onClick={() => dialog.current?.close()}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    d="m5 5 10 10M15 5 5 15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              </button>
            </div>
          }
        />
      </dialog>
    </>
  );
}
