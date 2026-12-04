import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getFifthThreadContent,
  type FifthThreadContent,
} from "../data/fifthThread";
import {
  FIFTH_THREAD_EMAIL_IDS,
  getCurrentFifthThreadEmail,
  type EmailClassification,
  type FifthThreadAction,
  type FifthThreadState,
} from "../engine/fifthThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./FifthThreadMission.css";

type FifthThreadMissionProps = Readonly<{
  language: Language;
  state: FifthThreadState;
  dispatch: Dispatch<FifthThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

export function FifthThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: FifthThreadMissionProps) {
  const content = getFifthThreadContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust(
      "fifth-thread",
      state.feedback?.correct === false ? "classification-incorrect" : undefined,
    ),
  );

  useEffect(() => {
    window.requestAnimationFrame(() => {
      missionRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.phase, state.currentIndex]);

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
      if (event.shiftKey && document.activeElement === first) {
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
      className={`fifth-thread-mission fifth-thread-mission--${state.phase}`}
      aria-labelledby="fifth-thread-title"
      aria-modal="true"
      role="dialog"
      tabIndex={-1}
    >
      <header className="first-thread-header fifth-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="fifth-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <FifthThreadLesson content={content} dispatch={dispatch} />
      ) : state.phase === "review" ? (
        <FifthThreadInbox
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      ) : (
        <FifthThreadSuccess content={content} onExit={onExit} />
      )}
    </section>
  );
}

function MailGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function FifthThreadLesson({
  content,
  dispatch,
}: Readonly<{
  content: FifthThreadContent;
  dispatch: Dispatch<FifthThreadAction>;
}>) {
  return (
    <main className="fifth-thread-lesson">
      <section className="phishing-story">
        <div className="phishing-story__signal" aria-hidden="true">
          <span>
            <MailGlyph />
          </span>
          <i />
          <i />
          <i />
        </div>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.storyTitle}
          </h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="phishing-principle">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <div>
          <h3>{content.recommendationsTitle}</h3>
          <ol>
            {content.recommendations.map((recommendation, index) => (
              <li key={recommendation}>
                <span aria-hidden="true">{index + 1}</span>
                <p>{recommendation}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <button
        className="first-thread-primary fifth-thread-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        <MailGlyph /> {content.startAction}
      </button>
    </main>
  );
}

function DecisionIcon({
  classification,
}: {
  classification: EmailClassification;
}) {
  return classification === "legitimate" ? (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m5 12 4 4L19 6" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function FifthThreadInbox({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: FifthThreadContent;
  dispatch: Dispatch<FifthThreadAction>;
  language: Language;
  state: FifthThreadState;
}>) {
  const emailId = getCurrentFifthThreadEmail(state);
  if (!emailId) return null;
  const email = content.emails[emailId];
  const feedback =
    state.feedback?.emailId === emailId ? state.feedback : undefined;

  return (
    <main className="fifth-thread-workspace">
      <section className="mail-review" aria-labelledby="mail-review-title">
        <header className="mail-browser-bar">
          <span className="mail-browser-bar__lights" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <div>{content.mailAddress}</div>
        </header>
        <div className="mail-app-bar">
          <span>
            <MailGlyph />
          </span>
          <div>
            <h2 id="mail-review-title" data-phase-focus tabIndex={-1}>
              {content.inboxTitle}
            </h2>
            <p>{content.inboxSubtitle}</p>
          </div>
          <strong>
            {content.progressLabel} {state.completedEmailIds.length}/
            {FIFTH_THREAD_EMAIL_IDS.length}
          </strong>
        </div>
        <div className="mail-app">
          <nav aria-label={content.inboxSubtitle}>
            {FIFTH_THREAD_EMAIL_IDS.map((id, index) => (
              <span
                className={index === state.currentIndex ? "is-current" : ""}
                data-complete={state.completedEmailIds.includes(id)}
                data-index={index + 1}
                key={id}
              >
                <i aria-hidden="true" /> {content.messageLabel} {index + 1}
              </span>
            ))}
          </nav>
          <article
            className="mail-message"
            data-feedback={
              feedback?.correct === false
                ? "retry"
                : feedback?.correct
                  ? "correct"
                  : "idle"
            }
          >
            <header>
              <div>
                <span>{content.fromLabel}</span>
                <strong>{email.senderName}</strong>
                <code>{email.senderAddress}</code>
              </div>
              <time>{email.received}</time>
            </header>
            <dl>
              <div>
                <dt>{content.subjectLabel}</dt>
                <dd>{email.subject}</dd>
              </div>
            </dl>
            <div className="mail-message__body">
              {email.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {email.attachment ? (
              <div className="mail-attachment">
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M8 12.5 14.5 6a3 3 0 0 1 4.2 4.2l-8.1 8.1a5 5 0 0 1-7.1-7.1l8-8" />
                </svg>
                <div>
                  <small>{content.attachmentLabel}</small>
                  <strong>{email.attachment}</strong>
                </div>
              </div>
            ) : null}
          </article>
        </div>

        {feedback ? (
          <section
            className="mail-feedback"
            data-correct={feedback.correct}
            role="status"
          >
            <DecisionIcon
              classification={
                feedback.correct
                  ? email.correctClassification
                  : feedback.selected
              }
            />
            <div>
              <h3>
                {feedback.correct
                  ? content.correctTitle
                  : content.incorrectTitle}
              </h3>
              <p>{email.explanation}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                dispatch({ type: feedback.correct ? "advance" : "retry" })
              }
            >
              {feedback.correct ? content.nextAction : content.retryAction}
            </button>
          </section>
        ) : (
          <div className="mail-decisions">
            <button
              type="button"
              onClick={() =>
                dispatch({ type: "classify", classification: "suspicious" })
              }
            >
              <DecisionIcon classification="suspicious" />{" "}
              {content.suspiciousAction}
            </button>
            <button
              type="button"
              onClick={() =>
                dispatch({ type: "classify", classification: "legitimate" })
              }
            >
              <DecisionIcon classification="legitimate" />{" "}
              {content.legitimateAction}
            </button>
          </div>
        )}
      </section>

      <MissionTutorPanel
        key={language}
        attackId="fifth_thread_phishing"
        className="fifth-thread-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          phase: state.phase,
          stage: "message-review",
          messageNumber: state.currentIndex + 1,
          completedReviews: state.completedEmailIds.length,
          hasAttachment: Boolean(email.attachment),
          emailId,
          senderDomain: email.tutorEvidence.senderDomain,
          clueIds: email.tutorEvidence.signals,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function FifthThreadSuccess({
  content,
  onExit,
}: Readonly<{ content: FifthThreadContent; onExit: () => void }>) {
  return (
    <main className="fifth-thread-success">
      <div className="fifth-thread-success__mark" aria-hidden="true">
        <MailGlyph />
        <span />
      </div>
      <h2 data-phase-focus tabIndex={-1}>
        {content.successTitle}
      </h2>
      <p>{content.successBody}</p>
      <section>
        <code>{content.successRule}</code>
        <p>{content.successExplanation}</p>
      </section>
      <div className="fifth-thread-reward">
        <span aria-hidden="true">
          <MailGlyph />
        </span>
        <div>
          <h3>{content.threadRewardTitle}</h3>
          <p>{content.threadRewardBody}</p>
        </div>
      </div>
      <button
        className="first-thread-primary fifth-thread-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
