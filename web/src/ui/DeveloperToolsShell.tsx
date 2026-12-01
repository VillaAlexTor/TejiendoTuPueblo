import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import type { DevToolsContent } from "../data/devTools";
import { DEVTOOLS_TABS, type DevToolsTab } from "../engine/devTools";
import "./DeveloperToolsShell.css";

type DeveloperToolsShellProps = {
  idPrefix: string;
  copy: DevToolsContent;
  open: boolean;
  activeTab: DevToolsTab;
  targetTab: DevToolsTab;
  closedMessage: string;
  inactiveMessage?: string;
  onTabChange: (tab: DevToolsTab) => void;
  onClose: () => void;
  children: ReactNode;
  accentColor?: string;
  className?: string;
};

export function DeveloperToolsShell({
  idPrefix,
  copy,
  open,
  activeTab,
  targetTab,
  closedMessage,
  inactiveMessage,
  onTabChange,
  onClose,
  children,
  accentColor = "#70e88c",
  className = "",
}: DeveloperToolsShellProps) {
  const style = { "--devtools-accent": accentColor } as CSSProperties;

  const moveTabFocus = (
    event: KeyboardEvent<HTMLButtonElement>,
    tab: DevToolsTab,
  ) => {
    const currentIndex = DEVTOOLS_TABS.indexOf(tab);
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % DEVTOOLS_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        (currentIndex - 1 + DEVTOOLS_TABS.length) % DEVTOOLS_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = DEVTOOLS_TABS.length - 1;
    }
    if (nextIndex === undefined) return;
    event.preventDefault();
    const nextTab = DEVTOOLS_TABS[nextIndex];
    onTabChange(nextTab);
    window.requestAnimationFrame(() =>
      document.getElementById(`${idPrefix}-tab-${nextTab}`)?.focus(),
    );
  };

  if (!open) {
    return (
      <aside
        className={`developer-tools developer-tools--closed ${className}`}
        style={style}
      >
        <div className="developer-tools__closed-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M8 5H5v14h3M16 5h3v14h-3M10 9l4 3-4 3" />
          </svg>
        </div>
        <h2>{copy.title}</h2>
        <p>{closedMessage}</p>
      </aside>
    );
  }

  return (
    <section
      className={`developer-tools ${className}`}
      style={style}
      aria-label={copy.title}
    >
      <div className="developer-tools__titlebar">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M8 5H5v14h3M16 5h3v14h-3M10 9l4 3-4 3" />
        </svg>
        <strong>{copy.title}</strong>
        <button
          type="button"
          className="developer-tools__close"
          aria-label={copy.closeAction}
          onClick={onClose}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div className="developer-tools__tabs" role="tablist">
        {DEVTOOLS_TABS.map((tab) => (
          <button
            key={tab}
            id={`${idPrefix}-tab-${tab}`}
            type="button"
            role="tab"
            aria-controls={`${idPrefix}-panel`}
            aria-selected={activeTab === tab}
            tabIndex={activeTab === tab ? 0 : -1}
            data-target={tab === targetTab ? "true" : undefined}
            onClick={() => onTabChange(tab)}
            onKeyDown={(event) => moveTabFocus(event, tab)}
          >
            {copy.tabs[tab]}
          </button>
        ))}
      </div>

      <div
        id={`${idPrefix}-panel`}
        className="developer-tools__panel"
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-${activeTab}`}
      >
        {activeTab === targetTab ? (
          children
        ) : (
          <div className="developer-tools__placeholder">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M5 5h14v14H5zM8 9h8M8 13h5" />
            </svg>
            <p>{inactiveMessage ?? copy.inactivePanel}</p>
          </div>
        )}
      </div>
    </section>
  );
}
