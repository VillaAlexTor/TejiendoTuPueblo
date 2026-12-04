import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  getSecondThreadContent,
  type SecondThreadContent,
} from "../data/secondThread";
import { getDevToolsContent, type DevToolsContent } from "../data/devTools";
import type {
  SecondThreadAction,
  SecondThreadState,
} from "../engine/secondThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { DeveloperToolsShell } from "./DeveloperToolsShell";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./SecondThreadMission.css";

type SecondThreadMissionProps = {
  language: Language;
  state: SecondThreadState;
  dispatch: Dispatch<SecondThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
};

function investigationStep(state: SecondThreadState): number {
  if (!state.cookieInspected) return 0;
  if (!state.decodedValue) return 1;
  if (!state.encodedValue) return 2;
  return 3;
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

export function SecondThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: SecondThreadMissionProps) {
  const content = getSecondThreadContent(language);
  const devTools = getDevToolsContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("second-thread", state.status),
  );

  useEffect(() => {
    window.requestAnimationFrame(() => {
      missionRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.decoderOpen, state.phase]);

  useEffect(() => {
    const mission = missionRef.current;
    if (!mission) return undefined;

    const containFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        mission.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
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
      className={`second-thread-mission second-thread-mission--${state.phase}`}
      aria-labelledby="second-thread-title"
      aria-modal="true"
      role="dialog"
      tabIndex={-1}
    >
      <p className="sr-only" role="status" aria-live="assertive">
        {state.phase === "complete" ? content.successTitle : ""}
      </p>
      <header className="first-thread-header second-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="second-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <SecondThreadLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <SecondThreadSuccess content={content} onExit={onExit} />
      ) : state.decoderOpen ? (
        <SecondThreadDecoder
          content={content}
          dispatch={dispatch}
          state={state}
        />
      ) : (
        <SecondThreadWorkspace
          language={language}
          content={content}
          devTools={devTools}
          dispatch={dispatch}
          state={state}
        />
      )}
    </section>
  );
}

function SecondThreadLesson({
  content,
  dispatch,
}: {
  content: SecondThreadContent;
  dispatch: Dispatch<SecondThreadAction>;
}) {
  return (
    <main className="second-thread-lesson">
      <section className="cookie-story">
        <div className="cookie-story__house" aria-hidden="true">
          <span className="cookie-story__roof" />
          <span className="cookie-story__body" />
          <span className="cookie-story__door" />
          <span className="cookie-story__thread" />
          <span className="cookie-story__label">{`{ }`}</span>
        </div>
        <div>
          <p>{content.story}</p>
          <aside>
            <h2>{content.principleTitle}</h2>
            <p>{content.principleBody}</p>
          </aside>
        </div>
      </section>

      <section className="cookie-flow">
        <header>
          <h2 data-phase-focus tabIndex={-1}>
            {content.lessonTitle}
          </h2>
          <p>{content.lessonBody}</p>
        </header>
        <ol>
          {content.lessonSteps.map((step, index) => (
            <li key={step.title}>
              <span>{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <button
        className="first-thread-primary second-thread-primary"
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

function SecondThreadWorkspace({
  language,
  content,
  devTools,
  state,
  dispatch,
}: {
  language: Language;
  content: SecondThreadContent;
  devTools: DevToolsContent;
  state: SecondThreadState;
  dispatch: Dispatch<SecondThreadAction>;
}) {
  const step = investigationStep(state);
  const [inspectMenu, setInspectMenu] = useState<
    Readonly<{ x: number; y: number }> | undefined
  >();
  const inspectMenuRef = useRef<HTMLDivElement>(null);
  const inspectButtonRef = useRef<HTMLButtonElement>(null);
  const pantryPageRef = useRef<HTMLElement>(null);
  const longPressTimerRef = useRef<number | undefined>(undefined);

  const showInspectMenu = (x: number, y: number) => {
    setInspectMenu({
      x: Math.min(x, window.innerWidth - 190),
      y: Math.min(y, window.innerHeight - 72),
    });
  };

  useEffect(() => {
    if (!inspectMenu) return undefined;
    inspectButtonRef.current?.focus();
    const dismiss = (event: PointerEvent) => {
      if (!inspectMenuRef.current?.contains(event.target as Node)) {
        setInspectMenu(undefined);
        window.requestAnimationFrame(() => pantryPageRef.current?.focus());
      }
    };
    const dismissWithKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setInspectMenu(undefined);
        window.requestAnimationFrame(() => pantryPageRef.current?.focus());
      }
    };
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("keydown", dismissWithKeyboard);
    return () => {
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("keydown", dismissWithKeyboard);
    };
  }, [inspectMenu]);

  useEffect(() => () => window.clearTimeout(longPressTimerRef.current), []);

  return (
    <main className="second-thread-workspace">
      <aside className="cookie-brief">
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.workspaceTitle}
          </h2>
          <p>{content.missionBrief}</p>
        </div>
        <ol aria-label={content.progressLabel}>
          {content.steps.map((label, index) => (
            <li
              key={label}
              className={
                index < step
                  ? "is-complete"
                  : index === step
                    ? "is-current"
                    : undefined
              }
            >
              <span>{index < step ? "✓" : index + 1}</span>
              {label}
            </li>
          ))}
        </ol>
      </aside>

      <div className="second-thread-stage">
        <section className="pantry-browser" aria-live="polite">
          <div className="pantry-browser__chrome">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <div>{content.browserAddress}</div>
            <button
              type="button"
              disabled={state.status !== "saved"}
              onClick={() => dispatch({ type: "refresh" })}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
              </svg>
              <span>{content.refreshAction}</span>
            </button>
          </div>
          <article
            ref={pantryPageRef}
            className="pantry-page"
            aria-label={content.inspectInstruction}
            tabIndex={0}
            onContextMenu={(event) => {
              event.preventDefault();
              showInspectMenu(event.clientX, event.clientY);
            }}
            onPointerDown={(event) => {
              if (event.pointerType !== "touch") return;
              window.clearTimeout(longPressTimerRef.current);
              longPressTimerRef.current = window.setTimeout(
                () => showInspectMenu(event.clientX, event.clientY),
                550,
              );
            }}
            onPointerMove={() => window.clearTimeout(longPressTimerRef.current)}
            onPointerUp={() => window.clearTimeout(longPressTimerRef.current)}
            onPointerCancel={() =>
              window.clearTimeout(longPressTimerRef.current)
            }
            onKeyDown={(event) => {
              const requestsContextMenu =
                event.key === "ContextMenu" ||
                (event.shiftKey && event.key === "F10");
              if (!requestsContextMenu) return;
              event.preventDefault();
              const bounds = event.currentTarget.getBoundingClientRect();
              showInspectMenu(bounds.left + bounds.width / 2, bounds.top + 96);
            }}
          >
            <header>
              <span className="pantry-page__mark" aria-hidden="true" />
              <strong>{content.pageTitle}</strong>
            </header>
            <div className="pantry-page__cabinet" aria-hidden="true">
              <span className="cabinet-door cabinet-door--left" />
              <span className="cabinet-door cabinet-door--right" />
              <span className="cabinet-lock">
                <i />
              </span>
            </div>
            <h2>{content.pageHeading}</h2>
            <p>{content.pageBody}</p>
            <dl>
              <div>
                <dt>{content.roleLabel}</dt>
                <dd>{content.guestRole}</dd>
              </div>
              <div>
                <dt>{content.lockedLabel}</dt>
                <dd aria-label={content.lockedLabel}>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <rect x="5" y="10" width="14" height="10" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                </dd>
              </div>
            </dl>
            {!state.devToolsOpen ? (
              <p className="pantry-inspection-tip">
                {content.inspectInstruction}
              </p>
            ) : null}
            {state.status === "saved" ? (
              <p className="cookie-status cookie-status--saved" role="status">
                {content.savedMessage}
              </p>
            ) : state.status === "denied" ? (
              <p className="cookie-status cookie-status--error" role="alert">
                {content.deniedMessage}
              </p>
            ) : null}
          </article>
        </section>

        <DeveloperToolsShell
          idPrefix="second-thread-devtools"
          className="second-thread-devtools"
          copy={devTools}
          open={state.devToolsOpen}
          activeTab={state.activeDevToolsTab}
          targetTab="application"
          inactiveMessage={content.devToolsPlaceholder}
          accentColor="#70e88c"
          onTabChange={(tab) => dispatch({ type: "select-devtools-tab", tab })}
          onClose={() => {
            dispatch({ type: "close-devtools" });
            window.requestAnimationFrame(() =>
              pantryPageRef.current?.focus({ preventScroll: true }),
            );
          }}
        >
          <ApplicationPanel
            content={content}
            dispatch={dispatch}
            state={state}
          />
        </DeveloperToolsShell>
      </div>

      <div
        className="second-thread-tutor-region"
        inert={state.devToolsOpen ? true : undefined}
      >
        <MissionTutorPanel
          key={language}
          attackId="second_thread_cookie"
          className="second-thread-tutor"
          language={language}
          offlineAnswers={content.hints}
          situation={{
            stage: ["cookie", "decode", "encode", "paste"][step],
            cookieInspected: state.cookieInspected,
            decoded: Boolean(state.decodedValue),
            encoded: Boolean(state.encodedValue),
            saved: state.status === "saved",
          }}
          tutor={content.tutor}
        />
      </div>

      {inspectMenu ? (
        <div
          ref={inspectMenuRef}
          className="cookie-context-menu"
          role="menu"
          style={{ left: inspectMenu.x, top: inspectMenu.y }}
        >
          <button
            ref={inspectButtonRef}
            type="button"
            role="menuitem"
            onClick={() => {
              setInspectMenu(undefined);
              dispatch({ type: "open-devtools" });
              window.requestAnimationFrame(() =>
                document
                  .getElementById("second-thread-devtools-tab-elements")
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
    </main>
  );
}

function ApplicationPanel({
  content,
  state,
  dispatch,
}: {
  content: SecondThreadContent;
  state: SecondThreadState;
  dispatch: Dispatch<SecondThreadAction>;
}) {
  const cookieSize = new TextEncoder().encode(
    `${content.cookieName}${state.cookieValue}`,
  ).length;

  return (
    <div className="application-panel">
      <nav className="devtools-tree" aria-label={content.storageRootLabel}>
        <h2>{content.storageRootLabel}</h2>
        <span>{content.localStorageLabel}</span>
        <span>{content.sessionStorageLabel}</span>
        <button
          className="devtools-tree__branch"
          type="button"
          aria-expanded={state.cookiesExpanded}
          onClick={() => dispatch({ type: "toggle-cookies" })}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d="m5 3 5 5-5 5" />
          </svg>
          {content.cookiesLabel}
        </button>
        {state.cookiesExpanded ? (
          <button
            className="devtools-tree__origin"
            type="button"
            aria-current={state.cookieOriginSelected ? "page" : undefined}
            onClick={() => dispatch({ type: "select-cookie-origin" })}
          >
            {content.cookieOrigin}
          </button>
        ) : null}
      </nav>

      <div className="devtools-storage">
        <header>
          <h2>{content.storageTitle}</h2>
          <p>{content.storageDescription}</p>
        </header>
        {state.cookieOriginSelected ? (
          <>
            <div className="devtools-table-wrap">
              <table className="devtools-cookie-table">
                <caption>{content.cookieTableLabel}</caption>
                <thead>
                  <tr>
                    <th scope="col">{content.cookieNameLabel}</th>
                    <th scope="col">{content.cookieValueLabel}</th>
                    <th scope="col">{content.cookieDomainLabel}</th>
                    <th scope="col">{content.cookiePathLabel}</th>
                    <th scope="col">{content.cookieExpiresLabel}</th>
                    <th scope="col">{content.cookieSizeLabel}</th>
                    <th scope="col">{content.cookieHttpOnlyLabel}</th>
                    <th scope="col">{content.cookieSecureLabel}</th>
                    <th scope="col">{content.cookieSameSiteLabel}</th>
                    <th scope="col">{content.cookiePriorityLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr aria-selected={state.cookieInspected}>
                    <td>
                      <button
                        className="devtools-cookie-select"
                        type="button"
                        aria-pressed={state.cookieInspected}
                        onClick={() => dispatch({ type: "select-cookie" })}
                      >
                        {content.cookieName}
                      </button>
                    </td>
                    <td>{state.cookieValue}</td>
                    <td>{content.cookieDomain}</td>
                    <td>{content.cookiePath}</td>
                    <td>{content.cookieExpires}</td>
                    <td>{cookieSize}</td>
                    <td>{content.cookieHttpOnly}</td>
                    <td>{content.cookieSecure}</td>
                    <td>{content.cookieSameSite}</td>
                    <td>{content.cookiePriority}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {state.cookieInspected ? (
              <CookieTransferPanel
                content={content}
                dispatch={dispatch}
                state={state}
              />
            ) : (
              <p className="devtools-select-cookie">
                {content.selectCookieInstruction}
              </p>
            )}
          </>
        ) : (
          <p className="devtools-select-cookie">
            {content.selectCookieInstruction}
          </p>
        )}
      </div>
    </div>
  );
}

function CookieTransferPanel({
  content,
  state,
  dispatch,
}: {
  content: SecondThreadContent;
  state: SecondThreadState;
  dispatch: Dispatch<SecondThreadAction>;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="cookie-detail">
      <div>
        <label htmlFor="second-thread-cookie-source">
          {content.cookieValueLabel}
        </label>
        <textarea
          id="second-thread-cookie-source"
          readOnly
          rows={2}
          value={state.cookieValue}
          onFocus={(event) => event.currentTarget.select()}
        />
      </div>
      <div className="cookie-detail__actions">
        <button
          className="cookie-tool-action"
          type="button"
          onClick={() => {
            void copyText(state.cookieValue).then(setCopied);
          }}
        >
          {content.copyCookieAction}
        </button>
        <button
          className="cookie-tool-action cookie-tool-action--secondary"
          type="button"
          onClick={() => dispatch({ type: "open-decoder" })}
        >
          {content.openDecoderAction}
        </button>
      </div>
      {copied ? (
        <p className="cookie-copy-status" role="status">
          {content.copiedMessage}
        </p>
      ) : null}
      {state.encodedValue ? (
        <div className="cookie-paste-back">
          <label htmlFor="second-thread-cookie-draft">
            {content.cookieDraftLabel}
          </label>
          <textarea
            id="second-thread-cookie-draft"
            rows={3}
            spellCheck={false}
            value={state.cookieDraft}
            aria-invalid={state.status === "invalid-base64"}
            onChange={(event) =>
              dispatch({
                type: "edit-cookie-draft",
                value: event.target.value,
              })
            }
          />
          <p>{content.cookieDraftHint}</p>
          {state.status === "invalid-base64" ? (
            <p className="cookie-decoder__error" role="alert">
              {content.invalidBase64}
            </p>
          ) : null}
          <button
            className="cookie-tool-action"
            type="button"
            onClick={() => dispatch({ type: "save-cookie" })}
          >
            {content.saveAction}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SecondThreadDecoder({
  content,
  state,
  dispatch,
}: {
  content: SecondThreadContent;
  state: SecondThreadState;
  dispatch: Dispatch<SecondThreadAction>;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <main className="second-thread-decoder">
      <section className="decoder-browser" aria-labelledby="decoder-title">
        <div className="decoder-browser__chrome">
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <div>{content.decoderAddress}</div>
          <button
            type="button"
            onClick={() => dispatch({ type: "close-decoder" })}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m15 6-6 6 6 6" />
            </svg>
            {content.returnToPantryAction}
          </button>
        </div>

        <header className="decoder-intro">
          <span className="decoder-intro__mark" aria-hidden="true">
            64
          </span>
          <div>
            <p>{content.decoderPageTitle}</p>
            <h2 id="decoder-title" data-phase-focus tabIndex={-1}>
              {content.decoderHeading}
            </h2>
            <p>{content.decoderBody}</p>
          </div>
        </header>

        <div className="decoder-workbench">
          <section>
            <label htmlFor="second-thread-decoder-input">
              {content.decoderInputLabel}
            </label>
            <textarea
              id="second-thread-decoder-input"
              rows={6}
              spellCheck={false}
              placeholder={content.decoderInputPlaceholder}
              value={state.decoderInput}
              aria-invalid={state.status === "invalid-base64"}
              onChange={(event) =>
                dispatch({
                  type: "edit-decoder-input",
                  value: event.target.value,
                })
              }
            />
            {state.status === "invalid-base64" ? (
              <p className="decoder-error" role="alert">
                {content.invalidBase64}
              </p>
            ) : null}
            <button
              className="cookie-tool-action"
              type="button"
              onClick={() => dispatch({ type: "decode-cookie" })}
            >
              {content.decodeAction}
            </button>
          </section>

          <section>
            <div>
              <h3>{content.decodedTitle}</h3>
              <p>{content.decodedDescription}</p>
            </div>
            <label htmlFor="second-thread-cookie-editor">
              {content.editorLabel}
            </label>
            <textarea
              id="second-thread-cookie-editor"
              value={state.editorValue}
              rows={6}
              spellCheck={false}
              disabled={!state.decodedValue}
              aria-invalid={state.status === "invalid-json"}
              onChange={(event) =>
                dispatch({ type: "edit-cookie", value: event.target.value })
              }
            />
            <p>{content.editorHint}</p>
            {state.status === "invalid-json" ? (
              <p className="decoder-error" role="alert">
                {content.invalidJSON}
              </p>
            ) : null}
            <button
              className="cookie-tool-action"
              type="button"
              disabled={!state.decodedValue}
              onClick={() => dispatch({ type: "encode-cookie" })}
            >
              {content.encodeAction}
            </button>
          </section>
        </div>

        {state.encodedValue ? (
          <section className="decoder-result" aria-live="polite">
            <label htmlFor="second-thread-encoded-result">
              {content.encodedLabel}
            </label>
            <textarea
              id="second-thread-encoded-result"
              readOnly
              rows={3}
              value={state.encodedValue}
              onFocus={(event) => event.currentTarget.select()}
            />
            <div>
              <button
                className="cookie-tool-action"
                type="button"
                onClick={() => {
                  void copyText(state.encodedValue).then(setCopied);
                }}
              >
                {content.copyEncodedAction}
              </button>
              <button
                className="cookie-tool-action cookie-tool-action--secondary"
                type="button"
                onClick={() => dispatch({ type: "close-decoder" })}
              >
                {content.returnToPantryAction}
              </button>
            </div>
            {copied ? (
              <p className="cookie-copy-status" role="status">
                {content.copiedEncodedMessage}
              </p>
            ) : null}
          </section>
        ) : null}
      </section>
    </main>
  );
}

function SecondThreadSuccess({
  content,
  onExit,
}: {
  content: SecondThreadContent;
  onExit: () => void;
}) {
  return (
    <main className="second-thread-success">
      <div className="mint-knot" aria-hidden="true">
        <span className="mint-knot__loop mint-knot__loop--left" />
        <span className="mint-knot__loop mint-knot__loop--right" />
        <span className="mint-knot__label">{`{ }`}</span>
      </div>
      <div>
        <h2 data-phase-focus tabIndex={-1}>
          {content.successTitle}
        </h2>
        <p>{content.successBody}</p>
      </div>
      <section className="second-thread-rule">
        <span>{content.assembledLabel}</span>
        <code>{content.successRule}</code>
        <p>{content.successExplanation}</p>
      </section>
      <button
        className="first-thread-primary second-thread-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
