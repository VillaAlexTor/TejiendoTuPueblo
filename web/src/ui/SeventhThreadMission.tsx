import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getSeventhThreadContent,
  type SeventhThreadContent,
} from "../data/seventhThread";
import {
  PAYMENT_EVIDENCE_IDS,
  QR_DECISION_IDS,
  STALL_CLUE_IDS,
  type SeventhThreadAction,
  type SeventhThreadState,
} from "../engine/seventhThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./SeventhThreadMission.css";

type Props = Readonly<{
  language: Language;
  state: SeventhThreadState;
  dispatch: Dispatch<SeventhThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function QrIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M3 3h10v10H3V3Zm16 0h10v10H19V3ZM3 19h10v10H3V19Z" />
      <path d="M7 7h2v2H7V7Zm16 0h2v2h-2V7ZM7 23h2v2H7v-2Zm12-5h4v4h-4v-4Zm6 0h4v7h-4v-7Zm-6 6h4v5h-4v-5Zm6 3h4v2h-4v-2Z" />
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

function currentStep(state: SeventhThreadState): number {
  if (state.phase === "stall") return 0;
  if (state.phase === "payment") return 1;
  if (state.phase === "decision") return 2;
  if (state.phase === "complete") return 3;
  return 0;
}

function feedback(content: SeventhThreadContent, state: SeventhThreadState) {
  const copy = {
    idle: "",
    "stall-incomplete": content.stallIncomplete,
    "stall-incorrect": content.stallIncorrect,
    "payment-incomplete": content.paymentIncomplete,
    "payment-incorrect": content.paymentIncorrect,
    "decision-required": content.decisionRequired,
    "decision-unsafe": content.decisionUnsafe,
  } as const;
  return copy[state.status];
}

export function SeventhThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getSeventhThreadContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("seventh-thread", state.status),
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
      className={`seventh-thread-mission seventh-thread-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="seventh-thread-title"
      tabIndex={-1}
    >
      <header className="first-thread-header seventh-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" /></svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="seventh-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <QrLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <QrSuccess content={content} onExit={onExit} />
      ) : (
        <QrWorkspace
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      )}
    </section>
  );
}

function MarketScene({ sampleLabel }: Readonly<{ sampleLabel: string }>) {
  return (
    <div className="qr-market-scene" aria-hidden="true">
      <div className="qr-market-scene__moon" />
      <div className="qr-market-scene__lights"><i /><i /><i /><i /><i /></div>
      <div className="qr-market-scene__canopy" />
      <div className="qr-market-scene__vendor"><i /><b /></div>
      <div className="qr-market-scene__counter"><i /><i /><i /></div>
      <div className="qr-market-scene__stand">
        <span className="qr-market-scene__under"><QrIcon /></span>
        <span className="qr-market-scene__sticker"><QrIcon /><i /></span>
      </div>
      <span className="qr-market-scene__sample">{sampleLabel}</span>
    </div>
  );
}

function QrLesson({
  content,
  dispatch,
}: Readonly<{
  content: SeventhThreadContent;
  dispatch: Dispatch<SeventhThreadAction>;
}>) {
  return (
    <main className="seventh-thread-lesson">
      <section className="qr-story">
        <MarketScene sampleLabel={content.sampleLabel} />
        <div>
          <h2 data-phase-focus tabIndex={-1}>{content.storyTitle}</h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="qr-principle">
        <header><h2>{content.principleTitle}</h2><p>{content.principleBody}</p></header>
        <ol>
          {content.lessonPoints.map((point, index) => (
            <li key={point}><span>{index + 1}</span><p>{point}</p></li>
          ))}
        </ol>
      </section>
      <button className="first-thread-primary seventh-thread-primary" type="button" onClick={() => dispatch({ type: "start" })}>
        <QrIcon /> {content.startAction}
      </button>
    </main>
  );
}

function QrWorkspace({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: SeventhThreadContent;
  dispatch: Dispatch<SeventhThreadAction>;
  language: Language;
  state: SeventhThreadState;
}>) {
  const step = currentStep(state);
  const error = feedback(content, state);
  return (
    <main className="seventh-thread-workspace">
      <aside className="qr-progress" aria-label={content.progressTitle}>
        <div className="qr-progress__mark" aria-hidden="true"><QrIcon /><span>{step}/3</span></div>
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

      <section className="qr-task">
        {state.phase === "stall" ? (
          <StallStep content={content} dispatch={dispatch} state={state} />
        ) : state.phase === "payment" ? (
          <PaymentStep content={content} dispatch={dispatch} state={state} />
        ) : (
          <DecisionStep content={content} dispatch={dispatch} state={state} />
        )}
        {error ? <p className="qr-feedback" role="alert">{error}</p> : null}
      </section>

      <MissionTutorPanel
        key={language}
        attackId="seventh_thread_qr_payment"
        className="seventh-thread-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          stage: state.phase,
          physicalEvidenceCount: state.selectedStallClues.length,
          paymentEvidenceCount: state.selectedPaymentEvidence.length,
          decision: state.decision ?? "none",
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function StepHeading({ number, title, body }: Readonly<{ number: string; title: string; body: string }>) {
  return (
    <header className="qr-step-heading">
      <span><b>{number}</b></span>
      <div><h2 data-phase-focus tabIndex={-1}>{title}</h2><p>{body}</p></div>
    </header>
  );
}

function ChoiceCard({ selected, label, body }: Readonly<{ selected: boolean; label: string; body: string }>) {
  return (
    <span className={`qr-choice-card ${selected ? "is-selected" : ""}`}>
      <i aria-hidden="true">{selected ? <CheckIcon /> : null}</i>
      <span><strong>{label}</strong><small>{body}</small></span>
    </span>
  );
}

function TamperedQr() {
  return (
    <div className="tampered-qr" aria-hidden="true">
      <span className="tampered-qr__back"><QrIcon /></span>
      <span className="tampered-qr__glue" />
      <span className="tampered-qr__front"><QrIcon /><i /></span>
    </div>
  );
}

function StallStep({ content, dispatch, state }: Readonly<{ content: SeventhThreadContent; dispatch: Dispatch<SeventhThreadAction>; state: SeventhThreadState }>) {
  return (
    <div className="qr-step">
      <StepHeading number="01" title={content.stallTitle} body={content.stallBody} />
      <div className="stall-inspection">
        <TamperedQr />
        <fieldset className="qr-choices">
          <legend>{content.stallInstruction}</legend>
          {STALL_CLUE_IDS.map((clue) => {
            const selected = state.selectedStallClues.includes(clue);
            const copy = content.stallClues[clue];
            return <label key={clue}><input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-stall-clue", clue })} /><ChoiceCard selected={selected} label={copy.label} body={copy.body} /></label>;
          })}
        </fieldset>
      </div>
      <div className="qr-selection-count" aria-live="polite"><span>{content.stallSelectedLabel}</span><strong>{state.selectedStallClues.length}/3</strong></div>
      <button className="first-thread-primary seventh-thread-primary" type="button" onClick={() => dispatch({ type: "submit-stall" })}>{content.stallAction}</button>
    </div>
  );
}

function PaymentCard({
  title,
  payment,
  content,
  scanned = false,
}: Readonly<{
  title: string;
  payment: SeventhThreadContent["expectedPayment"];
  content: SeventhThreadContent;
  scanned?: boolean;
}>) {
  return (
    <article className={`qr-payment-card ${scanned ? "qr-payment-card--scanned" : ""}`}>
      <header><span aria-hidden="true"><QrIcon /></span><h3>{title}</h3></header>
      <dl>
        <div><dt>{content.merchantLabel}</dt><dd>{payment.merchant}</dd></div>
        <div><dt>{content.recipientLabel}</dt><dd>{payment.recipient}</dd></div>
        <div><dt>{content.merchantCodeLabel}</dt><dd>{payment.merchantCode}</dd></div>
        <div><dt>{content.amountLabel}</dt><dd>{payment.amount}</dd></div>
        <div><dt>{content.reasonLabel}</dt><dd>{payment.reason}</dd></div>
      </dl>
    </article>
  );
}

function PaymentStep({ content, dispatch, state }: Readonly<{ content: SeventhThreadContent; dispatch: Dispatch<SeventhThreadAction>; state: SeventhThreadState }>) {
  return (
    <div className="qr-step">
      <StepHeading number="02" title={content.paymentTitle} body={content.paymentBody} />
      <div className="payment-comparison">
        <PaymentCard title={content.expectedTitle} payment={content.expectedPayment} content={content} />
        <PaymentCard title={content.scannedTitle} payment={content.scannedPayment} content={content} scanned />
      </div>
      <fieldset className="qr-choices qr-choices--two">
        <legend>{content.paymentInstruction}</legend>
        {PAYMENT_EVIDENCE_IDS.map((evidence) => {
          const selected = state.selectedPaymentEvidence.includes(evidence);
          const copy = content.paymentEvidence[evidence];
          return <label key={evidence}><input type="checkbox" checked={selected} onChange={() => dispatch({ type: "toggle-payment-evidence", evidence })} /><ChoiceCard selected={selected} label={copy.label} body={copy.body} /></label>;
        })}
      </fieldset>
      <button className="first-thread-primary seventh-thread-primary" type="button" onClick={() => dispatch({ type: "submit-payment" })}>{content.paymentAction}</button>
    </div>
  );
}

function DecisionStep({ content, dispatch, state }: Readonly<{ content: SeventhThreadContent; dispatch: Dispatch<SeventhThreadAction>; state: SeventhThreadState }>) {
  return (
    <div className="qr-step">
      <StepHeading number="03" title={content.decisionTitle} body={content.decisionBody} />
      <section className="qr-incident-summary">
        <TamperedQr />
        <div><strong>{content.scannedPayment.recipient}</strong><span>{content.scannedPayment.amount}</span><small>{content.scannedPayment.merchantCode}</small></div>
      </section>
      <fieldset className="qr-choices">
        <legend>{content.decisionInstruction}</legend>
        {QR_DECISION_IDS.map((decision) => {
          const selected = state.decision === decision;
          const copy = content.decisions[decision];
          return <label key={decision}><input type="radio" name="qr-decision" checked={selected} onChange={() => dispatch({ type: "choose-decision", decision })} /><ChoiceCard selected={selected} label={copy.label} body={copy.body} /></label>;
        })}
      </fieldset>
      <button className="first-thread-primary seventh-thread-primary" type="button" onClick={() => dispatch({ type: "submit-decision" })}>{content.decisionAction}</button>
    </div>
  );
}

function QrSuccess({ content, onExit }: Readonly<{ content: SeventhThreadContent; onExit: () => void }>) {
  return (
    <main className="seventh-thread-success">
      <div className="qr-success-mark" aria-hidden="true"><QrIcon /><span><CheckIcon /></span></div>
      <h2 data-phase-focus tabIndex={-1}>{content.successTitle}</h2>
      <p>{content.successBody}</p>
      <section><small>{content.successRule}</small><p>{content.successExplanation}</p></section>
      <aside><strong>{content.rewardTitle}</strong><p>{content.rewardBody}</p></aside>
      <button className="first-thread-primary seventh-thread-primary" type="button" onClick={onExit}>{content.successAction}</button>
    </main>
  );
}
