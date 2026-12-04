import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import { getDevToolsContent } from "../data/devTools";
import { getFirstThreadContent } from "../data/firstThread";
import {
  FIRST_THREAD_FILE_IDS,
  FIRST_THREAD_FRAGMENT_IDS,
  canOpenFirstThreadFile,
  getNextFirstThreadFragment,
  type FirstThreadAction,
  type FirstThreadFileId,
  type FirstThreadFragmentId,
  type FirstThreadState,
} from "../engine/firstThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { DeveloperToolsShell } from "./DeveloperToolsShell";
import "./FirstThreadMission.css";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";

type FirstThreadMissionProps = {
  language: Language;
  state: FirstThreadState;
  dispatch: Dispatch<FirstThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
};

const SOURCE_FILE_IDS = FIRST_THREAD_FILE_IDS.filter(
  (fileId): fileId is Exclude<FirstThreadFileId, "page"> => fileId !== "page",
);

export function FirstThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: FirstThreadMissionProps) {
  const content = getFirstThreadContent(language);
  const devTools = getDevToolsContent(language);
  const missionRef = useRef<HTMLElement>(null);
  const browserRef = useRef<HTMLElement>(null);
  const inspectMenuRef = useRef<HTMLDivElement>(null);
  const inspectMenuButtonRef = useRef<HTMLButtonElement>(null);
  const longPressTimerRef = useRef<number | undefined>(undefined);
  const [inspectMenu, setInspectMenu] = useState<
    Readonly<{ x: number; y: number }> | undefined
  >();
  const nextFragment = getNextFirstThreadFragment(state);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("first-thread", state.pathStatus) ||
      Object.values(state.fragmentEntryStatus).some((status) =>
        shouldPenalizeTrust("first-thread", status),
      ),
  );

  useEffect(() => {
    missionRef.current?.scrollTo({ top: 0, left: 0 });
    window.requestAnimationFrame(() => {
      if (state.phase === "inspect") {
        browserRef.current?.focus({ preventScroll: true });
        return;
      }
      missionRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.phase]);

  useEffect(() => {
    if (!inspectMenu) return undefined;
    inspectMenuButtonRef.current?.focus({ preventScroll: true });

    const dismissMenu = (event: PointerEvent) => {
      if (!inspectMenuRef.current?.contains(event.target as Node)) {
        setInspectMenu(undefined);
        window.requestAnimationFrame(() =>
          browserRef.current?.focus({ preventScroll: true }),
        );
      }
    };
    document.addEventListener("pointerdown", dismissMenu);
    return () => document.removeEventListener("pointerdown", dismissMenu);
  }, [inspectMenu]);

  useEffect(() => () => window.clearTimeout(longPressTimerRef.current), []);

  const showInspectMenu = (x: number, y: number) => {
    const menuWidth = 176;
    const menuHeight = 56;
    setInspectMenu({
      x: Math.max(8, Math.min(x, window.innerWidth - menuWidth - 8)),
      y: Math.max(8, Math.min(y, window.innerHeight - menuHeight - 8)),
    });
  };

  useEffect(() => {
    const mission = missionRef.current;
    if (!mission) return undefined;

    mission.focus({ preventScroll: true });

    const containFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        mission.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter(
        (element) =>
          !element.closest("[inert]") && element.getClientRects().length > 0,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        mission.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === mission)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    mission.addEventListener("keydown", containFocus);
    return () => mission.removeEventListener("keydown", containFocus);
  }, []);

  return (
    <section
      ref={missionRef}
      className={`first-thread-mission first-thread-mission--${state.phase}`}
      aria-labelledby="first-thread-title"
      aria-modal="true"
      role="dialog"
      tabIndex={-1}
      onKeyDownCapture={(event) => {
        if (event.key === "Escape" && inspectMenu) {
          event.preventDefault();
          event.stopPropagation();
          setInspectMenu(undefined);
          browserRef.current?.focus({ preventScroll: true });
        }
      }}
    >
      <p className="sr-only" role="status" aria-live="assertive">
        {state.phase === "complete" ? content.successTitle : ""}
      </p>
      <header className="first-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="first-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <FirstThreadLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <FirstThreadSuccess content={content} onExit={onExit} />
      ) : (
        <main className="first-thread-workspace">
          <aside className="mission-brief-panel">
            <h2 data-phase-focus tabIndex={-1}>
              {content.workspaceTitle}
            </h2>
            <p>{content.missionBrief}</p>
            <FragmentTray content={content} state={state} dispatch={dispatch} />
          </aside>

          <div className="first-thread-stage">
            <section
              ref={browserRef}
              className="mission-browser"
              aria-expanded={inspectMenu ? true : undefined}
              aria-haspopup={!state.inspectorOpen ? "menu" : undefined}
              aria-label={content.inspectTargetLabel}
              aria-live="polite"
              tabIndex={0}
              onContextMenu={(event) => {
                if (state.inspectorOpen) return;
                event.preventDefault();
                showInspectMenu(event.clientX, event.clientY);
              }}
              onPointerDown={(event) => {
                if (event.pointerType !== "touch" || state.inspectorOpen) {
                  return;
                }
                window.clearTimeout(longPressTimerRef.current);
                longPressTimerRef.current = window.setTimeout(
                  () => showInspectMenu(event.clientX, event.clientY),
                  550,
                );
              }}
              onPointerMove={() =>
                window.clearTimeout(longPressTimerRef.current)
              }
              onPointerUp={() => window.clearTimeout(longPressTimerRef.current)}
              onPointerCancel={() =>
                window.clearTimeout(longPressTimerRef.current)
              }
              onKeyDown={(event) => {
                const requestsContextMenu =
                  event.key === "ContextMenu" ||
                  (event.shiftKey && event.key === "F10");
                if (!requestsContextMenu || state.inspectorOpen) return;
                event.preventDefault();
                const bounds = event.currentTarget.getBoundingClientRect();
                showInspectMenu(
                  bounds.left + bounds.width / 2,
                  bounds.top + 96,
                );
              }}
            >
              <div className="mission-browser__chrome">
                <span aria-hidden="true" />
                <span aria-hidden="true" />
                <span aria-hidden="true" />
                <div>{content.browserAddress}</div>
              </div>
              <NoticeboardPage
                content={content}
                showInspectInstruction={!state.inspectorOpen}
              />
            </section>

            <DeveloperToolsShell
              idPrefix="first-thread-devtools"
              className="first-thread-devtools"
              copy={devTools}
              open={state.inspectorOpen}
              activeTab={state.activeDevToolsTab}
              targetTab="sources"
              inactiveMessage={content.devToolsPlaceholder}
              accentColor="#6de58a"
              onTabChange={(tab) =>
                dispatch({ type: "select-devtools-tab", tab })
              }
              onClose={() => {
                dispatch({ type: "close-inspector" });
                window.requestAnimationFrame(() =>
                  browserRef.current?.focus({ preventScroll: true }),
                );
              }}
            >
              <FirstThreadSourcesPanel
                content={content}
                state={state}
                dispatch={dispatch}
              />
            </DeveloperToolsShell>
          </div>

          {inspectMenu ? (
            <div
              ref={inspectMenuRef}
              className="inspection-context-menu"
              role="menu"
              style={{ left: inspectMenu.x, top: inspectMenu.y }}
            >
              <button
                ref={inspectMenuButtonRef}
                type="button"
                role="menuitem"
                onClick={() => {
                  setInspectMenu(undefined);
                  dispatch({ type: "open-inspector" });
                  window.requestAnimationFrame(() =>
                    document
                      .getElementById("first-thread-devtools-tab-elements")
                      ?.focus(),
                  );
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M8 5H5v14h3M16 5h3v14h-3M10 9l4 3-4 3" />
                </svg>
                <span>{content.inspectAction}</span>
              </button>
            </div>
          ) : null}

          <div
            className="first-thread-tutor-region"
            inert={state.inspectorOpen ? true : undefined}
          >
            <MissionTutorPanel
              key={language}
              attackId="first_thread_browser"
              language={language}
              offlineAnswers={nextFragment ? content.hints[nextFragment] : []}
              situation={{
                activeFile: state.activeFile,
                collectedFragments: state.collectedFragments,
                inspectorOpen: state.inspectorOpen,
                nextFragment,
              }}
              tutor={content.tutor}
            />
          </div>
        </main>
      )}
    </section>
  );
}

type Content = ReturnType<typeof getFirstThreadContent>;

function FirstThreadLesson({
  content,
  dispatch,
}: {
  content: Content;
  dispatch: Dispatch<FirstThreadAction>;
}) {
  return (
    <main className="first-thread-lesson">
      <section className="lesson-story">
        <div className="lesson-house" aria-hidden="true">
          <span className="lesson-house__roof" />
          <span className="lesson-house__window lesson-house__window--left" />
          <span className="lesson-house__window lesson-house__window--right" />
          <span className="lesson-house__door" />
          <span className="lesson-house__thread" />
        </div>
        <div>
          <p>{content.story}</p>
          <aside className="lesson-principle">
            <h2>{content.principleTitle}</h2>
            <p>{content.principleBody}</p>
          </aside>
        </div>
      </section>

      <section className="lesson-browser-flow">
        <div>
          <h2>{content.lessonTitle}</h2>
          <p>{content.lessonBody}</p>
        </div>
        <ol>
          {content.requestFlow.map((step, index) => (
            <li key={step}>
              <span>{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
        <dl>
          {content.fileRoles.map((role) => (
            <div key={role.label}>
              <dt>{role.label}</dt>
              <dd>{role.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <button
        className="first-thread-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        {content.startAction}
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>
    </main>
  );
}

function FragmentTray({
  content,
  state,
  dispatch,
}: {
  content: Content;
  state: FirstThreadState;
  dispatch: Dispatch<FirstThreadAction>;
}) {
  const [entries, setEntries] = useState<Record<FirstThreadFragmentId, string>>(
    {
      client: "",
      side: "",
      public: "",
    },
  );

  return (
    <div className="fragment-tray" aria-label={content.progressLabel}>
      <h3>
        {content.progressLabel}
        <span>{state.collectedFragments.length}/3</span>
      </h3>
      <p>{content.fragmentInstructions}</p>
      <ol>
        {FIRST_THREAD_FRAGMENT_IDS.map((fragmentId, index) => {
          const found = state.collectedFragments.includes(fragmentId);
          const errorId = `first-thread-fragment-${fragmentId}-error`;
          const inputId = `first-thread-fragment-${fragmentId}`;
          return (
            <li
              key={fragmentId}
              className={found ? "fragment-slot--found" : undefined}
            >
              <span aria-hidden="true">{found ? index + 1 : "?"}</span>
              {found ? (
                <div className="fragment-slot__remembered">
                  <code>{content.fragmentLabels[fragmentId]}</code>
                  <small>{content.rememberedAction}</small>
                </div>
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    dispatch({
                      type: "submit-fragment",
                      fragmentId,
                      value: entries[fragmentId],
                    });
                  }}
                >
                  <label htmlFor={inputId}>
                    {content.fragmentInputLabel} {index + 1}
                  </label>
                  <div>
                    <input
                      id={inputId}
                      type="text"
                      value={entries[fragmentId]}
                      aria-describedby={
                        state.fragmentEntryStatus[fragmentId] === "invalid"
                          ? errorId
                          : undefined
                      }
                      aria-invalid={
                        state.fragmentEntryStatus[fragmentId] === "invalid"
                      }
                      autoComplete="off"
                      placeholder={content.fragmentPlaceholder}
                      spellCheck={false}
                      onChange={(event) => {
                        setEntries((current) => ({
                          ...current,
                          [fragmentId]: event.target.value,
                        }));
                        dispatch({
                          type: "clear-fragment-error",
                          fragmentId,
                        });
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!entries[fragmentId].trim()}
                    >
                      {content.rememberAction}
                    </button>
                  </div>
                  {state.fragmentEntryStatus[fragmentId] === "invalid" ? (
                    <small id={errorId} role="alert">
                      {content.fragmentError}
                    </small>
                  ) : null}
                </form>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function NoticeboardPage({
  content,
  showInspectInstruction,
}: {
  content: Content;
  showInspectInstruction: boolean;
}) {
  return (
    <article className="noticeboard-page">
      <header>
        <span className="noticeboard-page__mark" aria-hidden="true" />
        <strong>{content.page.title}</strong>
      </header>
      <div className="noticeboard-page__intro">
        <h2>{content.page.heading}</h2>
        <p>{content.page.body}</p>
      </div>
      {showInspectInstruction ? (
        <aside className="noticeboard-inspect-tip">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M8 5H5v14h3M16 5h3v14h-3M10 9l4 3-4 3" />
          </svg>
          <p>{content.inspectInstruction}</p>
        </aside>
      ) : null}
      <ul>
        {content.page.notices.map((notice) => (
          <li key={notice}>{notice}</li>
        ))}
      </ul>
      <footer>{content.page.footer}</footer>
    </article>
  );
}

function FirstThreadSourcesPanel({
  content,
  state,
  dispatch,
}: {
  content: Content;
  state: FirstThreadState;
  dispatch: Dispatch<FirstThreadAction>;
}) {
  const activeFile = state.activeFile === "page" ? undefined : state.activeFile;

  return (
    <div className="first-thread-sources">
      <nav className="sources-navigator" aria-label={content.sourcesTreeLabel}>
        <h2>{content.sourcesTreeLabel}</h2>
        <div className="sources-tree-label sources-tree-label--root">
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="m5 3 5 5-5 5" />
          </svg>
          <span>{content.pageRootLabel}</span>
        </div>
        <div className="sources-tree-label sources-tree-label--origin">
          <svg aria-hidden="true" viewBox="0 0 20 20">
            <circle cx="10" cy="10" r="7" />
            <path d="M3 10h14M10 3c2 2 3 4.2 3 7s-1 5-3 7M10 3c-2 2-3 4.2-3 7s1 5 3 7" />
          </svg>
          <span>{content.sourceOrigin}</span>
        </div>
        <div className="sources-file-list">
          {SOURCE_FILE_IDS.map((fileId) => {
            const available = canOpenFirstThreadFile(state, fileId);
            if (!available) return null;
            return (
              <button
                key={fileId}
                type="button"
                aria-current={state.activeFile === fileId ? "page" : undefined}
                onClick={() => dispatch({ type: "open-file", fileId })}
              >
                <span className="mission-file-icon" aria-hidden="true" />
                <span>{fileId}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <section className="sources-editor" aria-label={content.editorLabel}>
        {activeFile ? (
          <>
            <header>
              <span className="mission-file-icon" aria-hidden="true" />
              <strong>{activeFile}</strong>
            </header>
            <SourceViewer
              content={content}
              fileId={activeFile}
              state={state}
              dispatch={dispatch}
            />
          </>
        ) : (
          <div className="sources-editor__empty">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M5 3h9l5 5v13H5zM14 3v5h5M8 13h8M8 17h6" />
            </svg>
            <p>{content.selectFileInstruction}</p>
          </div>
        )}
      </section>
    </div>
  );
}

function SourceViewer({
  content,
  fileId,
  state,
  dispatch,
}: {
  content: Content;
  fileId: Exclude<FirstThreadFileId, "page">;
  state: FirstThreadState;
  dispatch: Dispatch<FirstThreadAction>;
}) {
  const source = content.files[fileId];
  const [pathEntry, setPathEntry] = useState("");
  const pathErrorId = "first-thread-path-error";
  const pathErrorRef = useRef<HTMLParagraphElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      viewerRef.current
        ?.querySelector<HTMLElement>('[data-pending-fragment="true"]')
        ?.scrollIntoView({ block: "center", inline: "nearest" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [fileId, state.collectedFragments]);

  useEffect(() => {
    if (state.pathStatus === "invalid") {
      pathErrorRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [state.pathStatus]);

  return (
    <div ref={viewerRef} className="source-viewer">
      <p>{source.description}</p>
      <ol>
        {source.lines.map((line, index) => {
          const collected = line.fragmentId
            ? state.collectedFragments.includes(line.fragmentId)
            : false;
          return (
            <li
              key={`${index}-${line.text}`}
              data-pending-fragment={
                line.fragmentId && !collected ? "true" : undefined
              }
              className={[
                line.fragmentId ? "source-line--clue" : "",
                line.path ? "source-line--path" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span>{index + 1}</span>
              <code>{line.text}</code>
              {line.path ? (
                <form
                  className="source-path"
                  onSubmit={(event) => {
                    event.preventDefault();
                    dispatch({ type: "open-public-path", path: pathEntry });
                  }}
                >
                  <label htmlFor="first-thread-public-path">
                    {content.pathLabel}
                  </label>
                  <div>
                    <input
                      id="first-thread-public-path"
                      type="text"
                      value={pathEntry}
                      aria-describedby={
                        state.pathStatus === "invalid" ? pathErrorId : undefined
                      }
                      aria-invalid={state.pathStatus === "invalid"}
                      autoComplete="off"
                      placeholder={content.pathPlaceholder}
                      spellCheck={false}
                      onChange={(event) => setPathEntry(event.target.value)}
                    />
                    <button type="submit">{content.openPathAction}</button>
                  </div>
                  {state.pathStatus === "invalid" ? (
                    <p ref={pathErrorRef} id={pathErrorId} role="alert">
                      {content.pathError}
                    </p>
                  ) : null}
                </form>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function FirstThreadSuccess({
  content,
  onExit,
}: {
  content: Content;
  onExit: () => void;
}) {
  return (
    <main className="first-thread-success">
      <div className="restored-emblem" aria-hidden="true">
        <span className="restored-emblem__thread restored-emblem__thread--top" />
        <span className="restored-emblem__thread restored-emblem__thread--left" />
        <span className="restored-emblem__thread restored-emblem__thread--right" />
        <span className="restored-emblem__fragment restored-emblem__fragment--top">
          <i />
        </span>
        <span className="restored-emblem__fragment restored-emblem__fragment--left">
          <i />
        </span>
        <span className="restored-emblem__fragment restored-emblem__fragment--right">
          <i />
        </span>
        <span className="restored-emblem__knot">
          <i />
        </span>
      </div>
      <div>
        <h2 data-phase-focus tabIndex={-1}>
          {content.successTitle}
        </h2>
        <p>{content.successBody}</p>
      </div>
      <div className="assembled-rule">
        <span>{content.assembledLabel}</span>
        <code>
          {FIRST_THREAD_FRAGMENT_IDS.map(
            (fragmentId) => content.fragmentLabels[fragmentId],
          ).join("")}
        </code>
        <p>{content.successRule}</p>
      </div>
      <button className="first-thread-primary" type="button" onClick={onExit}>
        {content.successAction}
      </button>
    </main>
  );
}
