import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getEighthThreadContent,
  type EighthThreadContent,
} from "../data/eighthThread";
import {
  BACKUP_IDS,
  INCIDENT_ACTION_IDS,
  RANSOM_EVIDENCE_IDS,
  type EighthThreadAction,
  type EighthThreadState,
} from "../engine/eighthThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./EighthThreadMission.css";

type Props = Readonly<{
  language: Language;
  state: EighthThreadState;
  dispatch: Dispatch<EighthThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function ArchiveIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M4 7h24v20H4zM8 3h16v4M4 14h24M13 20h6" />
      <path d="M10 10h2m4 0h6" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M16 3 27 7v8c0 7-4.6 11.6-11 14C9.6 26.6 5 22 5 15V7l11-4Z" />
      <path d="m10 16 4 4 8-9" />
    </svg>
  );
}

function CheckIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>;
}

function currentStep(state: EighthThreadState): number {
  if (state.phase === "evidence") return 0;
  if (state.phase === "response") return 1;
  if (state.phase === "restore") return 2;
  if (state.phase === "complete") return 3;
  return 0;
}

function feedback(content: EighthThreadContent, state: EighthThreadState) {
  const copy = {
    idle: "",
    "evidence-incomplete": content.evidenceIncomplete,
    "evidence-incorrect": content.evidenceIncorrect,
    "response-incomplete": content.responseIncomplete,
    "response-incorrect": content.responseIncorrect,
    "backup-required": content.backupRequired,
    "backup-unsafe": content.backupUnsafe,
  } as const;
  return copy[state.status];
}

export function EighthThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getEighthThreadContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("eighth-thread", state.status),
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
      className={`eighth-thread-mission eighth-thread-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="eighth-thread-title"
      tabIndex={-1}
    >
      <header className="first-thread-header eighth-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" /></svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="eighth-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <ArchiveLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <ArchiveSuccess content={content} onExit={onExit} />
      ) : (
        <ArchiveWorkspace content={content} dispatch={dispatch} language={language} state={state} />
      )}
    </section>
  );
}

function ArchiveVault({ sampleLabel }: Readonly<{ sampleLabel: string }>) {
  return (
    <div className="archive-vault" aria-hidden="true">
      <div className="archive-vault__cabinet">
        <span /><span /><span /><span /><span /><span />
      </div>
      <div className="archive-vault__door"><ArchiveIcon /><i /><b /></div>
      <div className="archive-vault__note"><i /><i /><i /><strong>8</strong></div>
      <div className="archive-vault__thread"><i /><i /><i /></div>
      <span className="archive-vault__sample">{sampleLabel}</span>
    </div>
  );
}

function ArchiveLesson({ content, dispatch }: Readonly<{
  content: EighthThreadContent;
  dispatch: Dispatch<EighthThreadAction>;
}>) {
  return (
    <main className="eighth-thread-lesson">
      <section className="archive-story">
        <ArchiveVault sampleLabel={content.sampleLabel} />
        <div>
          <h2 data-phase-focus tabIndex={-1}>{content.storyTitle}</h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="archive-principle">
        <header><h2>{content.principleTitle}</h2><p>{content.principleBody}</p></header>
        <ol>
          {content.lessonPoints.map((point, index) => (
            <li key={point}><span>{index + 1}</span><p>{point}</p></li>
          ))}
        </ol>
      </section>
      <button className="first-thread-primary eighth-thread-primary" type="button" onClick={() => dispatch({ type: "start" })}>
        <ShieldIcon /> {content.startAction}
      </button>
    </main>
  );
}

function ArchiveWorkspace({ content, dispatch, language, state }: Readonly<{
  content: EighthThreadContent;
  dispatch: Dispatch<EighthThreadAction>;
  language: Language;
  state: EighthThreadState;
}>) {
  const step = currentStep(state);
  const error = feedback(content, state);
  return (
    <main className="eighth-thread-workspace">
      <aside className="archive-progress" aria-label={content.progressTitle}>
        <div className="archive-progress__mark" aria-hidden="true"><ArchiveIcon /><span>{step}/3</span></div>
        <h2>{content.progressTitle}</h2>
        <ol>
          {content.steps.map((label, index) => {
            const complete = index < step;
            const current = index === step;
            return (
              <li className={complete ? "is-complete" : current ? "is-current" : ""} key={label}>
                <span>{complete ? <CheckIcon /> : index + 1}</span>
                <div><strong>{label}</strong><small>{complete ? content.progressComplete : current ? content.progressCurrent : content.progressPending}</small></div>
              </li>
            );
          })}
        </ol>
      </aside>

      <section className="archive-task">
        {state.phase === "evidence" ? (
          <EvidenceStep content={content} dispatch={dispatch} state={state} />
        ) : state.phase === "response" ? (
          <ResponseStep content={content} dispatch={dispatch} state={state} />
        ) : (
          <RestoreStep content={content} dispatch={dispatch} state={state} />
        )}
        {error ? <p className="archive-feedback" role="alert">{error}</p> : null}
      </section>

      <MissionTutorPanel
        key={language}
        attackId="eighth_thread_ransomware"
        className="eighth-thread-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          stage: state.phase,
          evidenceCount: state.selectedEvidence.length,
          responseCount: state.responseOrder.length,
          selectedBackup: state.selectedBackup ?? "none",
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function StepHeading({ icon, title, body }: Readonly<{ icon: ReactNode; title: string; body: string }>) {
  return <header className="archive-step-heading"><span aria-hidden="true">{icon}</span><div><h2 data-phase-focus tabIndex={-1}>{title}</h2><p>{body}</p></div></header>;
}

function Choice({ selected, label, body }: Readonly<{ selected: boolean; label: string; body: string }>) {
  return <span className={`archive-choice ${selected ? "is-selected" : ""}`}><i aria-hidden="true">{selected ? <CheckIcon /> : null}</i><span><strong>{label}</strong><small>{body}</small></span></span>;
}

function EvidenceStep({ content, dispatch, state }: Readonly<{ content: EighthThreadContent; dispatch: Dispatch<EighthThreadAction>; state: EighthThreadState }>) {
  return (
    <div className="archive-step">
      <StepHeading icon={<ArchiveIcon />} title={content.evidenceTitle} body={content.evidenceBody} />
      <div className="file-incident-strip" aria-hidden="true">{content.incidentFiles.map((file) => <span key={file}>{file}</span>)}</div>
      <fieldset className="archive-choices">
        <legend>{content.evidenceInstruction}</legend>
        {RANSOM_EVIDENCE_IDS.map((evidence) => {
          const selected = state.selectedEvidence.includes(evidence);
          const copy = content.evidence[evidence];
          return <label key={evidence}><input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-evidence", evidence })} /><Choice selected={selected} label={copy.label} body={copy.body} /></label>;
        })}
      </fieldset>
      <div className="archive-selection-count" aria-live="polite"><span>{content.evidenceSelectedLabel}</span><strong>{state.selectedEvidence.length}/3</strong></div>
      <button className="first-thread-primary eighth-thread-primary" type="button" onClick={() => dispatch({ type: "submit-evidence" })}>{content.evidenceAction}</button>
    </div>
  );
}

function ResponseStep({ content, dispatch, state }: Readonly<{ content: EighthThreadContent; dispatch: Dispatch<EighthThreadAction>; state: EighthThreadState }>) {
  const available = INCIDENT_ACTION_IDS.filter((action) => !state.responseOrder.includes(action));
  return (
    <div className="archive-step">
      <StepHeading icon={<ShieldIcon />} title={content.responseTitle} body={content.responseBody} />
      <section className="response-queue" aria-labelledby="response-queue-title">
        <header><h3 id="response-queue-title">{content.responseQueueTitle}</h3><button type="button" onClick={() => dispatch({ type: "clear-response" })}>{content.responseClearAction}</button></header>
        {state.responseOrder.length === 0 ? <p>{content.responseQueueEmpty}</p> : (
          <ol>{state.responseOrder.map((action) => <li key={action}><span>{content.responseActions[action].label}</span><button type="button" aria-label={`${content.responseRemoveAction}: ${content.responseActions[action].label}`} onClick={() => dispatch({ type: "remove-response-action", action })}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg></button></li>)}</ol>
        )}
      </section>
      <fieldset className="response-actions">
        <legend>{content.responseInstruction}</legend>
        {available.map((action) => <button key={action} type="button" onClick={() => dispatch({ type: "add-response-action", action })}><span>{content.responseActions[action].label}</span><small>{content.responseActions[action].body}</small></button>)}
      </fieldset>
      <button className="first-thread-primary eighth-thread-primary" type="button" onClick={() => dispatch({ type: "submit-response" })}>{content.responseAction}</button>
    </div>
  );
}

function RestoreStep({ content, dispatch, state }: Readonly<{ content: EighthThreadContent; dispatch: Dispatch<EighthThreadAction>; state: EighthThreadState }>) {
  return (
    <div className="archive-step">
      <StepHeading icon={<ArchiveIcon />} title={content.restoreTitle} body={content.restoreBody} />
      <fieldset className="backup-ledger">
        <legend>{content.restoreInstruction}</legend>
        {BACKUP_IDS.map((backup) => {
          const selected = state.selectedBackup === backup;
          const copy = content.backups[backup];
          return (
            <label className={selected ? "is-selected" : ""} key={backup}>
              <input type="radio" name="archive-backup" checked={selected} onChange={() => dispatch({ type: "choose-backup", backup })} />
              <span className="backup-ledger__title"><i aria-hidden="true">{selected ? <CheckIcon /> : <ArchiveIcon />}</i><strong>{copy.name}</strong></span>
              <dl>
                <div><dt>{content.backupDateLabel}</dt><dd>{copy.date}</dd></div>
                <div><dt>{content.backupLocationLabel}</dt><dd>{copy.location}</dd></div>
                <div><dt>{content.backupConnectionLabel}</dt><dd>{copy.connection}</dd></div>
                <div><dt>{content.backupVerificationLabel}</dt><dd>{copy.verification}</dd></div>
              </dl>
            </label>
          );
        })}
      </fieldset>
      <button className="first-thread-primary eighth-thread-primary" type="button" onClick={() => dispatch({ type: "submit-backup" })}>{content.restoreAction}</button>
    </div>
  );
}

function ArchiveSuccess({ content, onExit }: Readonly<{ content: EighthThreadContent; onExit: () => void }>) {
  return (
    <main className="eighth-thread-success">
      <div className="complete-weave" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => <i key={index} />)}
        <span><ArchiveIcon /><CheckIcon /></span>
      </div>
      <strong className="complete-weave__label">{content.celebrationLabel}</strong>
      <h2 data-phase-focus tabIndex={-1}>{content.successTitle}</h2>
      <p>{content.successBody}</p>
      <section><small>{content.successRule}</small><p>{content.successExplanation}</p></section>
      <aside><strong>{content.rewardTitle}</strong><p>{content.rewardBody}</p></aside>
      <button className="first-thread-primary eighth-thread-primary" type="button" onClick={onExit}>{content.successAction}</button>
    </main>
  );
}
