import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getSeventhPieceContent,
  type SeventhPieceContent,
} from "../data/seventhPiece";
import {
  CONTAINMENT_ACTION_IDS,
  RECOVERY_PROOF_IDS,
  SESSION_EVIDENCE_IDS,
  type SeventhPieceAction,
  type SeventhPieceState,
} from "../engine/seventhPiece";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./SeventhPieceMission.css";

type Props = Readonly<{
  language: Language;
  state: SeventhPieceState;
  dispatch: Dispatch<SeventhPieceAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function DoorIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M7 28V5l18-2v25M7 28h19M20 16h2" />
      <path d="M11 8h10v17H11z" />
    </svg>
  );
}

function DeviceIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <rect x="5" y="3" width="22" height="26" rx="2" />
      <path d="M5 23h22M14 26h4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

function currentStep(state: SeventhPieceState): number {
  if (state.phase === "session") return 0;
  if (state.phase === "contain") return 1;
  if (state.phase === "verify") return 2;
  if (state.phase === "complete") return 3;
  return 0;
}

function feedback(
  content: SeventhPieceContent,
  state: SeventhPieceState,
): string {
  const copy = {
    idle: "",
    "session-incomplete": content.sessionIncomplete,
    "session-incorrect": content.sessionIncorrect,
    "contain-incomplete": content.containIncomplete,
    "contain-unsafe": content.containUnsafe,
    "verify-incomplete": content.verifyIncomplete,
    "verify-incorrect": content.verifyIncorrect,
  } as const;
  return copy[state.status];
}

export function SeventhPieceMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getSeventhPieceContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("seventh-piece", state.status),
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
      className={`seventh-piece-mission seventh-piece-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="seventh-piece-title"
      tabIndex={-1}
    >
      <header className="first-thread-header seventh-piece-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="seventh-piece-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <AccountLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <AccountSuccess content={content} onExit={onExit} />
      ) : (
        <AccountWorkspace
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      )}
    </section>
  );
}

function AccountDoorDiagram({
  sampleLabel,
}: Readonly<{ sampleLabel: string }>) {
  return (
    <div className="account-door-diagram" aria-hidden="true">
      <div className="account-door-diagram__tower">
        <i /><i /><i />
      </div>
      <div className="account-door-diagram__door">
        <span><DoorIcon /></span>
      </div>
      <div className="account-door-diagram__session account-door-diagram__session--trusted">
        <DeviceIcon /><i />
      </div>
      <div className="account-door-diagram__session account-door-diagram__session--unknown">
        <DeviceIcon /><b />
      </div>
      <div className="account-door-diagram__path" />
      <span className="account-door-diagram__sample">{sampleLabel}</span>
    </div>
  );
}

function AccountLesson({
  content,
  dispatch,
}: Readonly<{
  content: SeventhPieceContent;
  dispatch: Dispatch<SeventhPieceAction>;
}>) {
  return (
    <main className="seventh-piece-lesson">
      <section className="account-story">
        <AccountDoorDiagram sampleLabel={content.sampleLabel} />
        <div>
          <h2 data-phase-focus tabIndex={-1}>{content.storyTitle}</h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="account-principle">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <ol>
          {content.lessons.map((lesson) => (
            <li key={lesson.title}>
              <span aria-hidden="true"><DoorIcon /></span>
              <div><h3>{lesson.title}</h3><p>{lesson.body}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <button
        className="first-thread-primary seventh-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        <DeviceIcon /> {content.startAction}
      </button>
    </main>
  );
}

function AccountWorkspace({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: SeventhPieceContent;
  dispatch: Dispatch<SeventhPieceAction>;
  language: Language;
  state: SeventhPieceState;
}>) {
  const step = currentStep(state);
  const error = feedback(content, state);
  return (
    <main className="seventh-piece-workspace">
      <aside className="account-progress" aria-label={content.progressTitle}>
        <div className="account-progress__mark" aria-hidden="true">
          <DoorIcon /><span>{step}/3</span>
        </div>
        <h2>{content.progressTitle}</h2>
        <ol>
          {content.steps.map((label, index) => {
            const complete = index < step;
            const current = index === step;
            return (
              <li
                className={complete ? "is-complete" : current ? "is-current" : ""}
                key={label}
              >
                <span>{complete ? <CheckIcon /> : index + 1}</span>
                <div>
                  <strong>{label}</strong>
                  <small>{complete ? content.progressComplete : current ? content.progressCurrent : content.progressPending}</small>
                </div>
              </li>
            );
          })}
        </ol>
      </aside>

      <section className="account-task">
        {state.phase === "session" ? (
          <SessionReview content={content} dispatch={dispatch} state={state} />
        ) : state.phase === "contain" ? (
          <ContainmentStep content={content} dispatch={dispatch} state={state} />
        ) : (
          <VerificationStep content={content} dispatch={dispatch} state={state} />
        )}
        {error ? <p className="account-feedback" role="alert">{error}</p> : null}
      </section>

      <MissionTutorPanel
        key={language}
        attackId="seventh_piece_account_sessions"
        className="seventh-piece-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          stage: state.phase,
          sessionEvidenceCount: state.selectedSessionEvidence.length,
          containmentActionCount: state.selectedContainmentActions.length,
          recoveryProofCount: state.selectedRecoveryProof.length,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function StepHeading({
  icon,
  title,
  body,
}: Readonly<{ icon: ReactNode; title: string; body: string }>) {
  return (
    <header className="account-step-heading">
      <span aria-hidden="true">{icon}</span>
      <div><h2 data-phase-focus tabIndex={-1}>{title}</h2><p>{body}</p></div>
    </header>
  );
}

function ChoiceCard({
  selected,
  label,
  body,
}: Readonly<{ selected: boolean; label: string; body: string }>) {
  return (
    <span className={`account-choice ${selected ? "is-selected" : ""}`}>
      <i aria-hidden="true">{selected ? <CheckIcon /> : null}</i>
      <span><strong>{label}</strong><small>{body}</small></span>
    </span>
  );
}

function SessionPanel({
  title,
  session,
  content,
  suspicious = false,
}: Readonly<{
  title: string;
  session: SeventhPieceContent["knownSession"];
  content: SeventhPieceContent;
  suspicious?: boolean;
}>) {
  return (
    <article className={`account-session ${suspicious ? "account-session--suspicious" : ""}`}>
      <header><span aria-hidden="true"><DeviceIcon /></span><h3>{title}</h3></header>
      <dl>
        <div><dt>{content.deviceLabel}</dt><dd>{session.device}</dd></div>
        <div><dt>{content.locationLabel}</dt><dd>{session.location}</dd></div>
        <div><dt>{content.timeLabel}</dt><dd>{session.time}</dd></div>
        <div><dt>{content.activityLabel}</dt><dd>{session.activity}</dd></div>
      </dl>
    </article>
  );
}

function SessionReview({
  content,
  dispatch,
  state,
}: Readonly<{
  content: SeventhPieceContent;
  dispatch: Dispatch<SeventhPieceAction>;
  state: SeventhPieceState;
}>) {
  return (
    <div className="account-step">
      <StepHeading icon={<DeviceIcon />} title={content.sessionTitle} body={content.sessionBody} />
      <div className="account-session-comparison">
        <SessionPanel title={content.knownSessionTitle} session={content.knownSession} content={content} />
        <SessionPanel title={content.suspiciousSessionTitle} session={content.suspiciousSession} content={content} suspicious />
      </div>
      <fieldset className="account-choices account-choices--two">
        <legend>{content.sessionInstruction}</legend>
        {SESSION_EVIDENCE_IDS.map((evidence) => {
          const selected = state.selectedSessionEvidence.includes(evidence);
          const copy = content.sessionEvidence[evidence];
          return (
            <label key={evidence}>
              <input
                type="checkbox"
                checked={selected}
                onChange={() => dispatch({ type: "toggle-session-evidence", evidence })}
              />
              <ChoiceCard selected={selected} label={copy.label} body={copy.body} />
            </label>
          );
        })}
      </fieldset>
      <div className="account-selection-count" aria-live="polite">
        <span>{content.sessionSelectedLabel}</span><strong>{state.selectedSessionEvidence.length}/2</strong>
      </div>
      <button className="first-thread-primary seventh-piece-primary" type="button" onClick={() => dispatch({ type: "submit-session" })}>{content.sessionAction}</button>
    </div>
  );
}

function ContainmentStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: SeventhPieceContent;
  dispatch: Dispatch<SeventhPieceAction>;
  state: SeventhPieceState;
}>) {
  return (
    <div className="account-step">
      <StepHeading icon={<DoorIcon />} title={content.containTitle} body={content.containBody} />
      <section className="account-alert-console">
        <div><small>{content.accountLabel}</small><strong>{content.accountName}</strong></div>
        <div><small>{content.alertLabel}</small><p>{content.alertBody}</p></div>
      </section>
      <fieldset className="account-choices">
        <legend>{content.containmentInstruction}</legend>
        {CONTAINMENT_ACTION_IDS.map((action) => {
          const selected = state.selectedContainmentActions.includes(action);
          const copy = content.containmentActions[action];
          return (
            <label key={action}>
              <input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-containment-action", action })} />
              <ChoiceCard selected={selected} label={copy.label} body={copy.body} />
            </label>
          );
        })}
      </fieldset>
      <div className="account-selection-count" aria-live="polite">
        <span>{content.containmentSelectedLabel}</span><strong>{state.selectedContainmentActions.length}/3</strong>
      </div>
      <button className="first-thread-primary seventh-piece-primary" type="button" onClick={() => dispatch({ type: "submit-containment" })}>{content.containmentAction}</button>
    </div>
  );
}

function RecoveryLedger({
  title,
  rows,
  recovered = false,
}: Readonly<{
  title: string;
  rows: SeventhPieceContent["beforeRows"];
  recovered?: boolean;
}>) {
  return (
    <section className={`recovery-ledger ${recovered ? "recovery-ledger--recovered" : ""}`}>
      <header><span aria-hidden="true">{recovered ? <CheckIcon /> : <DoorIcon />}</span><h3>{title}</h3></header>
      <dl>{rows.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl>
    </section>
  );
}

function VerificationStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: SeventhPieceContent;
  dispatch: Dispatch<SeventhPieceAction>;
  state: SeventhPieceState;
}>) {
  return (
    <div className="account-step">
      <StepHeading icon={<CheckIcon />} title={content.verifyTitle} body={content.verifyBody} />
      <div className="recovery-comparison">
        <RecoveryLedger title={content.beforeTitle} rows={content.beforeRows} />
        <RecoveryLedger title={content.afterTitle} rows={content.afterRows} recovered />
      </div>
      <fieldset className="account-choices account-choices--two">
        <legend>{content.verificationInstruction}</legend>
        {RECOVERY_PROOF_IDS.map((proof) => {
          const selected = state.selectedRecoveryProof.includes(proof);
          const copy = content.recoveryProof[proof];
          return (
            <label key={proof}>
              <input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-recovery-proof", proof })} />
              <ChoiceCard selected={selected} label={copy.label} body={copy.body} />
            </label>
          );
        })}
      </fieldset>
      <button className="first-thread-primary seventh-piece-primary" type="button" onClick={() => dispatch({ type: "submit-verification" })}>{content.verificationAction}</button>
    </div>
  );
}

function AccountSuccess({
  content,
  onExit,
}: Readonly<{ content: SeventhPieceContent; onExit: () => void }>) {
  return (
    <main className="seventh-piece-success">
      <div className="account-success-mark" aria-hidden="true"><DoorIcon /><span><CheckIcon /></span></div>
      <h2 data-phase-focus tabIndex={-1}>{content.successTitle}</h2>
      <p>{content.successBody}</p>
      <section><small>{content.successRule}</small><p>{content.successExplanation}</p></section>
      <aside><strong>{content.rewardTitle}</strong><p>{content.rewardBody}</p></aside>
      <button className="first-thread-primary seventh-piece-primary" type="button" onClick={onExit}>{content.successAction}</button>
    </main>
  );
}
