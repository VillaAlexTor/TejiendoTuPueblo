import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getSixthPieceContent,
  type SixthPieceContent,
} from "../data/sixthPiece";
import {
  CLONE_ACTION_IDS,
  CLONE_EVIDENCE_IDS,
  PHOTO_CLUE_IDS,
  POST_AUDIENCE_IDS,
  POST_PROTECTION_IDS,
  POST_TIMING_IDS,
  type SixthPieceAction,
  type SixthPieceState,
} from "../engine/sixthPiece";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./SixthPieceMission.css";

type Props = Readonly<{
  language: Language;
  state: SixthPieceState;
  dispatch: Dispatch<SixthPieceAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function PhotoIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <rect x="3" y="6" width="26" height="21" rx="2" />
      <path d="m5 23 7-8 5 5 4-4 6 7M11 6l2-3h6l2 3" />
      <circle cx="23" cy="12" r="3" />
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

function currentStep(state: SixthPieceState): number {
  if (state.phase === "photo") return 0;
  if (state.phase === "post") return 1;
  if (state.phase === "clone") return 2;
  if (state.phase === "complete") return 3;
  return 0;
}

function feedback(content: SixthPieceContent, state: SixthPieceState): string {
  const copy = {
    idle: "",
    "photo-incomplete": content.photoIncomplete,
    "photo-incorrect": content.photoIncorrect,
    "post-incomplete": content.postIncomplete,
    "post-unsafe": content.postUnsafe,
    "clone-incomplete": content.cloneIncomplete,
    "clone-incorrect": content.cloneIncorrect,
  } as const;
  return copy[state.status];
}

export function SixthPieceMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getSixthPieceContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("sixth-piece", state.status),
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
      className={`sixth-piece-mission sixth-piece-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sixth-piece-title"
      tabIndex={-1}
    >
      <header className="first-thread-header sixth-piece-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="sixth-piece-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <PrivacyLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <PrivacySuccess content={content} onExit={onExit} />
      ) : (
        <PrivacyWorkspace
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      )}
    </section>
  );
}

function PhotoScene({
  compact = false,
  sampleLabel,
}: Readonly<{ compact?: boolean; sampleLabel: string }>) {
  return (
    <div className={`privacy-photo ${compact ? "privacy-photo--compact" : ""}`} aria-hidden="true">
      <div className="privacy-photo__sun" />
      <div className="privacy-photo__cloud privacy-photo__cloud--one" />
      <div className="privacy-photo__cloud privacy-photo__cloud--two" />
      <div className="privacy-photo__hill" />
      <div className="privacy-photo__house">
        <span>18</span>
        <i />
      </div>
      <div className="privacy-photo__nova">
        <i className="privacy-photo__hair" />
        <i className="privacy-photo__face" />
        <i className="privacy-photo__shirt" />
        <b>N</b>
      </div>
      <div className="privacy-photo__cat" />
      <div className="privacy-photo__plant" />
      <div className="privacy-photo__note">8–15</div>
      <div className="privacy-photo__pin">⌖</div>
      <span className="privacy-photo__sample">{sampleLabel}</span>
      <div className="privacy-photo__frame-corner privacy-photo__frame-corner--tl" />
      <div className="privacy-photo__frame-corner privacy-photo__frame-corner--br" />
    </div>
  );
}

function PrivacyLesson({
  content,
  dispatch,
}: Readonly<{
  content: SixthPieceContent;
  dispatch: Dispatch<SixthPieceAction>;
}>) {
  return (
    <main className="sixth-piece-lesson">
      <section className="privacy-scene-card">
        <PhotoScene sampleLabel={content.photoSampleLabel} />
        <div className="privacy-scene-card__story">
          <h2 data-phase-focus tabIndex={-1}>{content.storyTitle}</h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="privacy-principle">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <ol>
          {content.lessons.map((lesson, index) => (
            <li key={lesson.title}>
              <span>{index + 1}</span>
              <div><h3>{lesson.title}</h3><p>{lesson.body}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <button
        className="first-thread-primary sixth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        <PhotoIcon /> {content.startAction}
      </button>
    </main>
  );
}

function PrivacyWorkspace({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: SixthPieceContent;
  dispatch: Dispatch<SixthPieceAction>;
  language: Language;
  state: SixthPieceState;
}>) {
  const step = currentStep(state);
  const error = feedback(content, state);
  return (
    <main className="sixth-piece-workspace">
      <aside className="privacy-progress" aria-label={content.progressTitle}>
        <div className="privacy-progress__mark" aria-hidden="true">
          <PhotoIcon /><span>{step}/3</span>
        </div>
        <h2>{content.progressTitle}</h2>
        <ol>
          {content.steps.map((label, index) => {
            const complete = index < step;
            const current = index === step;
            return (
              <li className={complete ? "is-complete" : current ? "is-current" : ""} key={label}>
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

      <section className="privacy-task">
        {state.phase === "photo" ? (
          <PhotoReview content={content} dispatch={dispatch} state={state} />
        ) : state.phase === "post" ? (
          <PostReview content={content} dispatch={dispatch} state={state} />
        ) : (
          <CloneReview content={content} dispatch={dispatch} state={state} />
        )}
        {error ? <p className="privacy-feedback" role="alert">{error}</p> : null}
      </section>

      <MissionTutorPanel
        attackId="sixth_piece_photo_privacy"
        className="sixth-piece-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          stage: state.phase,
          selectedPhotoDetails: state.selectedClues.length,
          selectedProtections: state.selectedProtections.length,
          audience: state.audience ?? "none",
          timing: state.timing ?? "none",
          selectedProfileEvidence: state.selectedCloneEvidence.length,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function StepHeading({ number, title, body }: Readonly<{ number: string; title: string; body: string }>) {
  return (
    <header className="privacy-step-heading">
      <span><b>{number}</b></span>
      <div><h2 data-phase-focus tabIndex={-1}>{title}</h2><p>{body}</p></div>
    </header>
  );
}

function PhotoReview({ content, dispatch, state }: Readonly<{ content: SixthPieceContent; dispatch: Dispatch<SixthPieceAction>; state: SixthPieceState }>) {
  return (
    <div className="privacy-step">
      <StepHeading number="01" title={content.photoTitle} body={content.photoBody} />
      <div className="photo-evidence-board">
        <PhotoScene sampleLabel={content.photoSampleLabel} />
        <fieldset className="photo-hotspots">
          <legend>{content.photoInstruction}</legend>
          {PHOTO_CLUE_IDS.map((clue) => {
            const selected = state.selectedClues.includes(clue);
            return (
              <label className={`photo-hotspot photo-hotspot--${clue} ${selected ? "is-selected" : ""}`} key={clue}>
                <input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-clue", clue })} />
                <span className="photo-hotspot__marker" aria-hidden="true">{selected ? <CheckIcon /> : "+"}</span>
                <span className="photo-hotspot__copy"><strong>{content.clueCopy[clue].label}</strong><small>{content.clueCopy[clue].body}</small></span>
              </label>
            );
          })}
        </fieldset>
      </div>
      <div className="privacy-selection-count" aria-live="polite">
        <span>{content.photoSelectedLabel}</span><strong>{state.selectedClues.length}/4</strong>
      </div>
      <button className="first-thread-primary sixth-piece-primary" type="button" onClick={() => dispatch({ type: "submit-photo" })}>{content.photoAction}</button>
    </div>
  );
}

function OptionCard({ selected, label, body }: Readonly<{ selected: boolean; label: string; body?: string }>) {
  return <span className={`privacy-option-card ${selected ? "is-selected" : ""}`}><i aria-hidden="true">{selected ? <CheckIcon /> : null}</i><span><strong>{label}</strong>{body ? <small>{body}</small> : null}</span></span>;
}

function PostReview({ content, dispatch, state }: Readonly<{ content: SixthPieceContent; dispatch: Dispatch<SixthPieceAction>; state: SixthPieceState }>) {
  return (
    <div className="privacy-step">
      <StepHeading number="02" title={content.postTitle} body={content.postBody} />
      <section className="post-preview">
        <PhotoScene compact sampleLabel={content.photoSampleLabel} />
        <div><strong>{content.postAuthor}</strong><p>{content.postCaption}</p></div>
      </section>
      <fieldset className="privacy-options privacy-options--two">
        <legend>{content.protectionInstruction}</legend>
        {POST_PROTECTION_IDS.map((protection) => {
          const selected = state.selectedProtections.includes(protection);
          const copy = content.protectionCopy[protection];
          return <label key={protection}><input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-protection", protection })} /><OptionCard selected={selected} label={copy.label} body={copy.body} /></label>;
        })}
      </fieldset>
      <div className="privacy-publish-grid">
        <fieldset className="privacy-options">
          <legend>{content.audienceTitle}</legend>
          {POST_AUDIENCE_IDS.map((audience) => <label key={audience}><input type="radio" name="privacy-audience" checked={state.audience === audience} onChange={() => dispatch({ type: "choose-audience", audience })} /><OptionCard selected={state.audience === audience} label={content.audienceOptions[audience]} /></label>)}
        </fieldset>
        <fieldset className="privacy-options">
          <legend>{content.timingTitle}</legend>
          {POST_TIMING_IDS.map((timing) => <label key={timing}><input type="radio" name="privacy-timing" checked={state.timing === timing} onChange={() => dispatch({ type: "choose-timing", timing })} /><OptionCard selected={state.timing === timing} label={content.timingOptions[timing]} /></label>)}
        </fieldset>
      </div>
      <button className="first-thread-primary sixth-piece-primary" type="button" onClick={() => dispatch({ type: "submit-post" })}>{content.postAction}</button>
    </div>
  );
}

function AccountCard({ title, content, account, suspicious = false }: Readonly<{ title: string; content: SixthPieceContent; account: SixthPieceContent["knownAccount"]; suspicious?: boolean }>) {
  return (
    <article className={`profile-card ${suspicious ? "profile-card--suspicious" : ""}`}>
      <header><span className="profile-card__avatar" aria-hidden="true">N</span><div><small>{title}</small><strong>{account.handle}</strong></div></header>
      <dl><div><dt>{content.handleLabel}</dt><dd>{account.handle}</dd></div><div><dt>{content.createdLabel}</dt><dd>{account.created}</dd></div><div><dt>{content.historyLabel}</dt><dd>{account.history}</dd></div></dl>
    </article>
  );
}

function CloneReview({ content, dispatch, state }: Readonly<{ content: SixthPieceContent; dispatch: Dispatch<SixthPieceAction>; state: SixthPieceState }>) {
  return (
    <div className="privacy-step">
      <StepHeading number="03" title={content.cloneTitle} body={content.cloneBody} />
      <div className="profile-comparison">
        <AccountCard title={content.knownAccountTitle} content={content} account={content.knownAccount} />
        <AccountCard title={content.suspiciousAccountTitle} content={content} account={content.suspiciousAccount} suspicious />
      </div>
      <fieldset className="privacy-options privacy-options--two">
        <legend>{content.cloneEvidenceInstruction}</legend>
        {CLONE_EVIDENCE_IDS.map((evidence) => {
          const selected = state.selectedCloneEvidence.includes(evidence);
          const copy = content.cloneEvidenceCopy[evidence];
          return <label key={evidence}><input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-clone-evidence", evidence })} /><OptionCard selected={selected} label={copy.label} body={copy.body} /></label>;
        })}
      </fieldset>
      <fieldset className="privacy-options">
        <legend>{content.cloneActionInstruction}</legend>
        {CLONE_ACTION_IDS.map((action) => {
          const selected = state.cloneAction === action;
          const copy = content.cloneActionCopy[action];
          return <label key={action}><input type="radio" name="clone-action" checked={selected} onChange={() => dispatch({ type: "choose-clone-action", action })} /><OptionCard selected={selected} label={copy.label} body={copy.body} /></label>;
        })}
      </fieldset>
      <button className="first-thread-primary sixth-piece-primary" type="button" onClick={() => dispatch({ type: "submit-clone" })}>{content.cloneSubmitAction}</button>
    </div>
  );
}

function PrivacySuccess({ content, onExit }: Readonly<{ content: SixthPieceContent; onExit: () => void }>) {
  return (
    <main className="sixth-piece-success">
      <div className="privacy-finish" aria-hidden="true"><PhotoScene compact sampleLabel={content.photoSampleLabel} /><span><CheckIcon /></span></div>
      <h2 data-phase-focus tabIndex={-1}>{content.successTitle}</h2>
      <p>{content.successBody}</p>
      <section><small>{content.successRule}</small><p>{content.successExplanation}</p></section>
      <aside><strong>{content.rewardTitle}</strong><p>{content.rewardBody}</p></aside>
      <button className="first-thread-primary sixth-piece-primary" type="button" onClick={onExit}>{content.successAction}</button>
    </main>
  );
}
