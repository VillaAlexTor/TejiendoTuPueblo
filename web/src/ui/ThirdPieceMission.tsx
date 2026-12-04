import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getThirdPieceContent,
  type ThirdPieceContent,
} from "../data/thirdPiece";
import {
  DEVICE_PERMISSIONS,
  type DeviceLockChoice,
  type ThirdPieceAction,
  type ThirdPieceState,
} from "../engine/thirdPiece";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./ThirdPieceMission.css";

type Props = Readonly<{
  language: Language;
  state: ThirdPieceState;
  dispatch: Dispatch<ThirdPieceAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

const LOCK_CHOICES: readonly DeviceLockChoice[] = [
  "short-pin",
  "simple-pattern",
  "long-pin",
];

function ShieldIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 3 4.5 6v5.4c0 4.6 3.1 7.7 7.5 9.6 4.4-1.9 7.5-5 7.5-9.6V6L12 3Z" />
      <path d="m8.5 12 2.2 2.2 4.8-5" />
    </svg>
  );
}

export function ThirdPieceMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getThirdPieceContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("third-piece", state.status),
  );

  useEffect(() => {
    window.requestAnimationFrame(() => {
      missionRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.phase]);

  useEffect(() => {
    const mission = missionRef.current;
    if (!mission) return undefined;
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        mission.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    mission.addEventListener("keydown", trapFocus);
    return () => mission.removeEventListener("keydown", trapFocus);
  }, []);

  return (
    <section
      ref={missionRef}
      className={`third-piece-mission third-piece-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="third-piece-title"
      tabIndex={-1}
    >
      <header className="first-thread-header third-piece-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="third-piece-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <Lesson content={content} dispatch={dispatch} />
      ) : state.phase === "settings" ? (
        <Settings
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      ) : (
        <Success content={content} onExit={onExit} />
      )}
    </section>
  );
}

function Lesson({
  content,
  dispatch,
}: Readonly<{
  content: ThirdPieceContent;
  dispatch: Dispatch<ThirdPieceAction>;
}>) {
  return (
    <main className="third-piece-lesson">
      <section className="tablet-story">
        <div className="tablet-visual" aria-hidden="true">
          <span className="tablet-visual__camera" />
          <span className="tablet-visual__screen">
            <ShieldIcon />
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
        <div>
          <p className="third-piece-eyebrow">{content.tabletTitle}</p>
          <h2 data-phase-focus tabIndex={-1}>
            {content.storyTitle}
          </h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="device-principle">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <ol>
          {content.lessons.map((lesson, index) => (
            <li key={lesson.title}>
              <span aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{lesson.title}</h3>
                <p>{lesson.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <button
        className="first-thread-primary third-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        <ShieldIcon /> {content.startAction}
      </button>
    </main>
  );
}

function Settings({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: ThirdPieceContent;
  dispatch: Dispatch<ThirdPieceAction>;
  language: Language;
  state: ThirdPieceState;
}>) {
  const permissionsSecure = DEVICE_PERMISSIONS.every(
    (permission) => !state.permissions[permission],
  );
  const checks = [
    state.systemUpdated,
    state.lockChoice === "long-pin",
    permissionsSecure,
    state.backupEnabled,
  ];

  return (
    <main className="third-piece-workspace">
      <aside className="device-checklist">
        <div className="device-checklist__tablet" aria-hidden="true">
          <ShieldIcon />
          <span>{checks.filter(Boolean).length}/4</span>
        </div>
        <h2>{content.checklistTitle}</h2>
        <ul>
          {content.lessons.map((lesson, index) => (
            <li
              className={checks[index] ? "is-complete" : ""}
              key={lesson.title}
            >
              <span aria-hidden="true">{checks[index] ? "✓" : index + 1}</span>
              <div>
                <strong>{lesson.title}</strong>
                <small>
                  {checks[index] ? content.completeLabel : content.pendingLabel}
                </small>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      <section
        className="tablet-settings"
        aria-labelledby="tablet-settings-title"
      >
        <header>
          <div>
            <p>{content.tabletTitle}</p>
            <h2 id="tablet-settings-title" data-phase-focus tabIndex={-1}>
              {content.tabletSubtitle}
            </h2>
          </div>
          <ShieldIcon />
        </header>

        <article className="setting-card">
          <div>
            <h3>{content.updateTitle}</h3>
            <p>{content.updateBody}</p>
            <small>{content.updateVersion}</small>
          </div>
          <button
            type="button"
            disabled={state.systemUpdated}
            onClick={() => dispatch({ type: "install-update" })}
          >
            {state.systemUpdated ? content.updatedLabel : content.updateAction}
          </button>
        </article>

        <fieldset className="setting-card setting-card--choice">
          <legend>{content.lockTitle}</legend>
          <p>{content.lockBody}</p>
          <div className="lock-options">
            {LOCK_CHOICES.map((choice) => (
              <label key={choice}>
                <input
                  type="radio"
                  name="device-lock"
                  checked={state.lockChoice === choice}
                  onChange={() =>
                    dispatch({ type: "choose-lock", lockChoice: choice })
                  }
                />
                <span>
                  <strong>{content.lockOptions[choice].label}</strong>
                  <small>{content.lockOptions[choice].body}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="setting-card setting-card--permissions">
          <legend>{content.permissionsTitle}</legend>
          <p>{content.permissionsBody}</p>
          <strong className="app-name">{content.appName}</strong>
          <div>
            {DEVICE_PERMISSIONS.map((permission) => (
              <label key={permission}>
                <span>
                  {content.permissionLabels[permission]}
                  <small>
                    {state.permissions[permission]
                      ? content.permissionAllowed
                      : content.permissionBlocked}
                  </small>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={state.permissions[permission]}
                  onChange={() =>
                    dispatch({ type: "toggle-permission", permission })
                  }
                />
              </label>
            ))}
          </div>
        </fieldset>

        <article className="setting-card setting-card--backup">
          <div>
            <h3>{content.backupTitle}</h3>
            <p>{content.backupBody}</p>
          </div>
          <label>
            <span>{content.backupToggle}</span>
            <input
              type="checkbox"
              role="switch"
              checked={state.backupEnabled}
              onChange={() => dispatch({ type: "toggle-backup" })}
            />
          </label>
        </article>

        {state.status === "needs-review" ? (
          <p className="third-piece-error" role="alert">
            {content.needsReviewError}
          </p>
        ) : null}
        <button
          className="first-thread-primary third-piece-primary"
          type="button"
          onClick={() => dispatch({ type: "submit" })}
        >
          <ShieldIcon /> {content.reviewAction}
        </button>
      </section>

      <MissionTutorPanel
        attackId="third_piece_device_basics"
        className="third-piece-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          stage: !state.systemUpdated
            ? "update"
            : state.lockChoice !== "long-pin"
              ? "lock"
              : !permissionsSecure
                ? "permissions"
                : !state.backupEnabled
                  ? "backup"
                  : "review",
          systemUpdated: state.systemUpdated,
          lockConfigured: state.lockChoice !== undefined,
          permissionCount: DEVICE_PERMISSIONS.filter(
            (permission) => state.permissions[permission],
          ).length,
          backupEnabled: state.backupEnabled,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function Success({
  content,
  onExit,
}: Readonly<{ content: ThirdPieceContent; onExit: () => void }>) {
  return (
    <main className="third-piece-success">
      <div className="piece-reward" aria-hidden="true">
        <i />
        <span>
          <ShieldIcon />
        </span>
        <i />
      </div>
      <h2 data-phase-focus tabIndex={-1}>
        {content.successTitle}
      </h2>
      <p>{content.successBody}</p>
      <section>
        <small>{content.successRule}</small>
        <p>{content.successExplanation}</p>
      </section>
      <aside>
        <strong>{content.rewardTitle}</strong>
        <p>{content.rewardBody}</p>
      </aside>
      <button
        className="first-thread-primary third-piece-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
