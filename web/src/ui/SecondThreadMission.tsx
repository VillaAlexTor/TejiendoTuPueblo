import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getSecondThreadContent,
  type SecondThreadContent,
} from "../data/secondThread";
import type {
  SecondThreadAction,
  SecondThreadState,
} from "../engine/secondThread";
import type { Language } from "../i18n/translate";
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
  return 2;
}

export function SecondThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: SecondThreadMissionProps) {
  const content = getSecondThreadContent(language);
  const missionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    missionRef.current?.focus({ preventScroll: true });
  }, [state.phase]);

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
      ) : (
        <SecondThreadWorkspace
          content={content}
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
          <h2>{content.lessonTitle}</h2>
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
  content,
  state,
  dispatch,
}: {
  content: SecondThreadContent;
  state: SecondThreadState;
  dispatch: Dispatch<SecondThreadAction>;
}) {
  const step = investigationStep(state);
  const activeHint = content.hints[Math.min(step, content.hints.length - 1)];

  return (
    <main className="second-thread-workspace">
      <aside className="cookie-brief">
        <div>
          <h2>{content.workspaceTitle}</h2>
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
        <aside className="cookie-hint">
          <h3>{content.hintTitle}</h3>
          <p>{activeHint}</p>
        </aside>
      </aside>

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
        <article className="pantry-page">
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
          {!state.cookieInspected ? (
            <button
              className="pantry-inspect"
              type="button"
              onClick={() => dispatch({ type: "inspect-cookie" })}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" />
              </svg>
              {content.inspectAction}
            </button>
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

      <section className="cookie-tools" aria-label={content.storageTitle}>
        <header>
          <div>
            <h2>{content.storageTitle}</h2>
            <p>{content.storageDescription}</p>
          </div>
          <span className="cookie-tools__signal" aria-hidden="true" />
        </header>
        {state.cookieInspected ? (
          <>
            <div className="cookie-table" role="table">
              <div role="row">
                <span role="columnheader">{content.cookieNameLabel}</span>
                <span role="columnheader">{content.cookieValueLabel}</span>
              </div>
              <div role="row">
                <code role="cell">{content.cookieName}</code>
                <code role="cell">{state.cookieValue}</code>
              </div>
            </div>
            {!state.decodedValue ? (
              <button
                className="cookie-tool-action"
                type="button"
                onClick={() => dispatch({ type: "decode-cookie" })}
              >
                {content.decodeAction}
              </button>
            ) : (
              <div className="cookie-decoder">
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
                  rows={5}
                  spellCheck={false}
                  aria-invalid={state.status === "invalid-json"}
                  onChange={(event) =>
                    dispatch({ type: "edit-cookie", value: event.target.value })
                  }
                />
                <p>{content.editorHint}</p>
                {state.status === "invalid-json" ? (
                  <p className="cookie-decoder__error" role="alert">
                    {content.invalidJSON}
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
            )}
          </>
        ) : (
          <div className="cookie-tools__empty" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        )}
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
        <h2>{content.successTitle}</h2>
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
