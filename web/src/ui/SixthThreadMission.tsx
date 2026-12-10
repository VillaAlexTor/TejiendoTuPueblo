import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getSixthThreadContent,
  type SixthThreadContent,
} from "../data/sixthThread";
import type {
  SixthThreadAction,
  SixthThreadState,
} from "../engine/sixthThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./SixthThreadMission.css";

type SixthThreadMissionProps = Readonly<{
  language: Language;
  state: SixthThreadState;
  dispatch: Dispatch<SixthThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function MessageIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 5h16v11H9l-5 4V5Z" />
      <path d="M8 9h8M8 12h5" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18M7 15h4" />
    </svg>
  );
}

export function SixthThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: SixthThreadMissionProps) {
  const content = getSixthThreadContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("sixth-thread", state.feedback),
  );

  useEffect(() => {
    window.requestAnimationFrame(() => {
      missionRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.phase, state.feedback]);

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
      className={`sixth-thread-mission sixth-thread-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sixth-thread-title"
      tabIndex={-1}
    >
      <header className="first-thread-header sixth-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="sixth-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <SixthThreadLesson content={content} dispatch={dispatch} />
      ) : state.phase === "request" ? (
        <SixthThreadRequest
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      ) : state.phase === "verification" ? (
        <SixthThreadVerification content={content} dispatch={dispatch} />
      ) : (
        <SixthThreadSuccess content={content} onExit={onExit} />
      )}
    </section>
  );
}

function SixthThreadLesson({
  content,
  dispatch,
}: Readonly<{
  content: SixthThreadContent;
  dispatch: Dispatch<SixthThreadAction>;
}>) {
  return (
    <main className="sixth-thread-lesson">
      <section className="trust-story">
        <div className="trust-story__scene" aria-hidden="true">
          <span className="trust-story__phone">
            <MessageIcon />
            <i />
            <i />
          </span>
          <span className="trust-story__card">
            <CardIcon />
          </span>
          <span className="trust-story__thread" />
        </div>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.storyTitle}
          </h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="trust-principle">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <div>
          <h3>{content.lessonTitle}</h3>
          <ul>
            {content.lessonPoints.map((point) => (
              <li key={point}>
                <span aria-hidden="true" />
                <p>{point}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <button
        className="first-thread-primary sixth-thread-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        <MessageIcon /> {content.startAction}
      </button>
    </main>
  );
}

function SixthThreadRequest({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: SixthThreadContent;
  dispatch: Dispatch<SixthThreadAction>;
  language: Language;
  state: SixthThreadState;
}>) {
  return (
    <main className="sixth-thread-workspace">
      <section
        className="transfer-stage"
        aria-labelledby="transfer-request-title"
      >
        <div className="village-chat">
          <header>
            <span className="village-chat__avatar" aria-hidden="true">
              {content.senderName.slice(0, 1)}
            </span>
            <div>
              <h2 data-phase-focus tabIndex={-1}>
                {content.senderName}
              </h2>
              <p>
                {content.senderRole} · {content.chatStatus}
              </p>
            </div>
            <MessageIcon />
          </header>
          <div className="village-chat__history">
            <article>
              <p>{content.message}</p>
              <time>{content.messageTime}</time>
            </article>
          </div>
          <button
            className="inspect-action"
            type="button"
            aria-expanded={state.contactInspected}
            onClick={() => dispatch({ type: "inspect-contact" })}
          >
            {content.inspectContactAction}
          </button>
          {state.contactInspected ? (
            <aside className="inspection-note">
              <h3>{content.contactDetailTitle}</h3>
              <p>{content.contactDetailBody}</p>
            </aside>
          ) : null}
        </div>

        <section className="payment-sheet">
          <header>
            <span>
              <CardIcon />
            </span>
            <div>
              <h2 id="transfer-request-title">{content.requestTitle}</h2>
              <p>{content.sourceValue}</p>
            </div>
          </header>
          <dl>
            <div>
              <dt>{content.amountLabel}</dt>
              <dd>{content.amountValue}</dd>
            </div>
            <div>
              <dt>{content.sourceLabel}</dt>
              <dd>{content.sourceValue}</dd>
            </div>
          </dl>
          <button
            className="inspect-action"
            type="button"
            aria-expanded={state.paymentInspected}
            onClick={() => dispatch({ type: "inspect-payment" })}
          >
            {content.inspectPaymentAction}
          </button>
          {state.paymentInspected ? (
            <aside className="inspection-note">
              <h3>{content.paymentDetailTitle}</h3>
              <p>{content.paymentDetailBody}</p>
            </aside>
          ) : null}
        </section>

        {state.feedback ? (
          <section className="transfer-feedback" role="alert">
            <div>
              <h2>{content.wrongTitle}</h2>
              <p>{content.wrongBody}</p>
            </div>
            <button type="button" onClick={() => dispatch({ type: "retry" })}>
              {content.retryAction}
            </button>
          </section>
        ) : (
          <div className="transfer-decisions">
            <button
              type="button"
              onClick={() => dispatch({ type: "decide", decision: "send" })}
            >
              <CardIcon />
              {content.sendAction}
            </button>
            <button
              type="button"
              onClick={() => dispatch({ type: "decide", decision: "verify" })}
            >
              <MessageIcon />
              {content.verifyAction}
            </button>
          </div>
        )}
      </section>

      <MissionTutorPanel
        key={language}
        attackId="sixth_thread_transfer"
        className="sixth-thread-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          phase: state.phase,
          stage: state.feedback
            ? "retry"
            : state.contactInspected && state.paymentInspected
              ? "inspected"
              : "decision",
          contactInspected: state.contactInspected,
          paymentInspected: state.paymentInspected,
          amount: content.amountValue,
          clueIds: [
            state.contactInspected ? "familiar-account-continuity" : undefined,
            state.paymentInspected
              ? "plausible-supplier-destination"
              : undefined,
          ].filter(Boolean),
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function SixthThreadVerification({
  content,
  dispatch,
}: Readonly<{
  content: SixthThreadContent;
  dispatch: Dispatch<SixthThreadAction>;
}>) {
  return (
    <main className="sixth-thread-verification">
      <section className="verification-call">
        <div className="verification-call__avatar" aria-hidden="true">
          {content.senderName.slice(0, 1)}
        </div>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.verificationTitle}
          </h2>
          <p>{content.verificationBody}</p>
        </div>
        <blockquote>{content.verificationReply}</blockquote>
        <button
          className="first-thread-primary sixth-thread-primary"
          type="button"
          onClick={() => dispatch({ type: "protect-account" })}
        >
          {content.protectAction}
        </button>
      </section>
    </main>
  );
}

function SixthThreadSuccess({
  content,
  onExit,
}: Readonly<{ content: SixthThreadContent; onExit: () => void }>) {
  return (
    <main className="sixth-thread-success">
      <div className="sixth-thread-success__mark" aria-hidden="true">
        <MessageIcon />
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
      <div className="sixth-thread-reward">
        <span aria-hidden="true">
          <CardIcon />
        </span>
        <div>
          <h3>{content.threadRewardTitle}</h3>
          <p>{content.threadRewardBody}</p>
        </div>
      </div>
      <button
        className="first-thread-primary sixth-thread-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
