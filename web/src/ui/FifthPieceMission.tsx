import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getFifthPieceContent,
  type FifthPieceContent,
} from "../data/fifthPiece";
import {
  CERTIFICATE_EVIDENCE_IDS,
  CONNECTION_OPTION_IDS,
  DOWNGRADE_ACTION_IDS,
  RELAY_FIX_IDS,
  type FifthPieceAction,
  type FifthPieceState,
} from "../engine/fifthPiece";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./FifthPieceMission.css";

type Props = Readonly<{
  language: Language;
  state: FifthPieceState;
  dispatch: Dispatch<FifthPieceAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function ShieldLockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M16 3 27 7v8c0 7-4.4 11.7-11 14-6.6-2.3-11-7-11-14V7l11-4Z" />
      <rect x="11" y="14" width="10" height="8" rx="1" />
      <path d="M13 14v-2a3 3 0 0 1 6 0v2M16 17v2" />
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

function PacketIcon({ sealed = false }: Readonly<{ sealed?: boolean }>) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 24">
      <path d="M2 5 16 1l14 4v14l-14 4L2 19V5Z" />
      <path d="m2 5 14 5 14-5M16 10v13" />
      {sealed ? <path d="M12 10V8a4 4 0 0 1 8 0v2" /> : null}
    </svg>
  );
}

function currentGate(state: FifthPieceState): number {
  if (state.phase === "address") return 0;
  if (state.phase === "certificate") return 1;
  if (state.phase === "downgrade") return 2;
  if (state.phase === "repair") return 3;
  if (state.phase === "complete") return 4;
  return 0;
}

function feedback(content: FifthPieceContent, state: FifthPieceState) {
  const copy = {
    "address-required": content.addressRequired,
    "address-unsafe": content.addressUnsafe,
    "certificate-incomplete": content.certificateIncomplete,
    "certificate-incorrect": content.certificateIncorrect,
    "downgrade-required": content.downgradeRequired,
    "downgrade-unsafe": content.downgradeUnsafe,
    "repair-incomplete": content.repairIncomplete,
    "repair-incorrect": content.repairIncorrect,
    idle: "",
  } as const;
  return copy[state.status];
}

export function FifthPieceMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getFifthPieceContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("fifth-piece", state.status),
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
      className={`fifth-piece-mission fifth-piece-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fifth-piece-title"
      tabIndex={-1}
    >
      <header className="first-thread-header fifth-piece-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="fifth-piece-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <BridgeLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <BridgeSuccess content={content} onExit={onExit} />
      ) : (
        <BridgeWorkspace
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      )}
    </section>
  );
}

function BridgeLesson({
  content,
  dispatch,
}: Readonly<{
  content: FifthPieceContent;
  dispatch: Dispatch<FifthPieceAction>;
}>) {
  return (
    <main className="fifth-piece-lesson">
      <section className="bridge-scene">
        <div className="packet-bridge" aria-hidden="true">
          <div className="packet-bridge__tower packet-bridge__tower--left">
            <ShieldLockIcon />
          </div>
          <div className="packet-bridge__road packet-bridge__road--http">
            <span className="packet packet--open">
              <PacketIcon />
            </span>
            <i />
            <i />
          </div>
          <div className="packet-bridge__road packet-bridge__road--https">
            <span className="packet packet--sealed">
              <PacketIcon sealed />
            </span>
            <i />
            <i />
            <i />
          </div>
          <div className="packet-bridge__tower packet-bridge__tower--right">
            <ShieldLockIcon />
          </div>
        </div>
        <div className="bridge-scene__story">
          <h2 data-phase-focus tabIndex={-1}>
            {content.storyTitle}
          </h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="bridge-principle">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <ol>
          {content.lessons.map((lesson, index) => (
            <li key={lesson.title}>
              <span>{index + 1}</span>
              <div>
                <h3>{lesson.title}</h3>
                <p>{lesson.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <button
        className="first-thread-primary fifth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        <ShieldLockIcon /> {content.startAction}
      </button>
    </main>
  );
}

function BridgeWorkspace({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: FifthPieceContent;
  dispatch: Dispatch<FifthPieceAction>;
  language: Language;
  state: FifthPieceState;
}>) {
  const gate = currentGate(state);
  const error = feedback(content, state);
  return (
    <main className="fifth-piece-workspace">
      <aside className="bridge-progress" aria-label={content.progressTitle}>
        <div className="bridge-progress__mark" aria-hidden="true">
          <ShieldLockIcon />
          <span>{Math.min(gate, 4)}/4</span>
        </div>
        <h2>{content.progressTitle}</h2>
        <ol>
          {content.steps.map((label, index) => {
            const complete = index < gate;
            const current = index === gate;
            return (
              <li
                className={
                  complete ? "is-complete" : current ? "is-current" : ""
                }
                key={label}
              >
                <span>{complete ? <CheckIcon /> : index + 1}</span>
                <div>
                  <strong>{label}</strong>
                  <small>
                    {complete
                      ? content.progressComplete
                      : current
                        ? content.progressCurrent
                        : content.progressPending}
                  </small>
                </div>
              </li>
            );
          })}
        </ol>
      </aside>

      <section className="bridge-task">
        {state.phase === "address" ? (
          <AddressStep content={content} dispatch={dispatch} state={state} />
        ) : state.phase === "certificate" ? (
          <CertificateStep
            content={content}
            dispatch={dispatch}
            state={state}
          />
        ) : state.phase === "downgrade" ? (
          <DowngradeStep
            content={content}
            dispatch={dispatch}
            state={state}
          />
        ) : (
          <RepairStep content={content} dispatch={dispatch} state={state} />
        )}
        {error ? (
          <p className="bridge-feedback" role="alert">
            {error}
          </p>
        ) : null}
      </section>

      <MissionTutorPanel
        attackId="fifth_piece_secure_bridge"
        className="fifth-piece-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          stage: state.phase,
          selectedConnection: state.selectedConnection ?? "none",
          certificateEvidenceCount: state.selectedEvidence.length,
          downgradeAction: state.downgradeAction ?? "none",
          selectedFixCount: state.selectedFixes.length,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function StepHeading({
  number,
  title,
  body,
}: Readonly<{ number: string; title: string; body: string }>) {
  return (
    <header className="bridge-step__heading">
      <span>
        <b>{number}</b>
      </span>
      <div>
        <h2 data-phase-focus tabIndex={-1}>
          {title}
        </h2>
        <p>{body}</p>
      </div>
    </header>
  );
}

function AddressStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: FifthPieceContent;
  dispatch: Dispatch<FifthPieceAction>;
  state: FifthPieceState;
}>) {
  return (
    <div className="bridge-step address-step">
      <StepHeading number="01" title={content.addressTitle} body={content.addressBody} />
      <fieldset>
        <legend>{content.addressInstruction}</legend>
        <div className="connection-candidates">
          {CONNECTION_OPTION_IDS.map((option) => {
            const selected = state.selectedConnection === option;
            const copy = content.addressOptions[option];
            return (
              <label className={selected ? "is-selected" : ""} key={option}>
                <input
                  type="radio"
                  name="connection-road"
                  checked={selected}
                  onChange={() =>
                    dispatch({ type: "choose-connection", option })
                  }
                />
                <span className="candidate-browser">
                  <span className="candidate-browser__bar">
                    <i />
                    <i />
                    <i />
                    <strong>{copy.label}</strong>
                  </span>
                  <code>{copy.address}</code>
                  <dl>
                    <div>
                      <dt>{content.transportLabel}</dt>
                      <dd>{copy.transport}</dd>
                    </div>
                    <div>
                      <dt>{content.identityLabel}</dt>
                      <dd>{copy.identity}</dd>
                    </div>
                  </dl>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <button
        className="first-thread-primary fifth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "submit-address" })}
      >
        {content.addressAction}
      </button>
    </div>
  );
}

function CertificateStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: FifthPieceContent;
  dispatch: Dispatch<FifthPieceAction>;
  state: FifthPieceState;
}>) {
  return (
    <div className="bridge-step certificate-step">
      <StepHeading
        number="02"
        title={content.certificateTitle}
        body={content.certificateBody}
      />
      <section className="certificate-panel">
        <div className="certificate-panel__seal" aria-hidden="true">
          <ShieldLockIcon />
        </div>
        <div>
          <h3>{content.certificatePanelTitle}</h3>
          <dl>
            <div>
              <dt>{content.certificateSubjectLabel}</dt>
              <dd>{content.certificateSubject}</dd>
            </div>
            <div>
              <dt>{content.certificateIssuerLabel}</dt>
              <dd>{content.certificateIssuer}</dd>
            </div>
            <div>
              <dt>{content.certificateValidityLabel}</dt>
              <dd>{content.certificateValidity}</dd>
            </div>
          </dl>
        </div>
      </section>
      <fieldset className="certificate-evidence">
        <legend>{content.certificateInstruction}</legend>
        {CERTIFICATE_EVIDENCE_IDS.map((evidence) => {
          const selected = state.selectedEvidence.includes(evidence);
          return (
            <label className={selected ? "is-selected" : ""} key={evidence}>
              <input
                type="checkbox"
                checked={selected}
                onChange={() =>
                  dispatch({ type: "toggle-evidence", evidence })
                }
              />
              <span>
                <strong>{content.certificateEvidence[evidence].label}</strong>
                <small>{content.certificateEvidence[evidence].body}</small>
              </span>
            </label>
          );
        })}
      </fieldset>
      <button
        className="first-thread-primary fifth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "submit-certificate" })}
      >
        {content.certificateAction}
      </button>
    </div>
  );
}

function DowngradeStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: FifthPieceContent;
  dispatch: Dispatch<FifthPieceAction>;
  state: FifthPieceState;
}>) {
  return (
    <div className="bridge-step downgrade-step">
      <StepHeading
        number="03"
        title={content.downgradeTitle}
        body={content.downgradeBody}
      />
      <section className="request-trace">
        <h3>{content.traceTitle}</h3>
        <dl>
          <div className="request-trace__secure">
            <dt>{content.pageRequestLabel}</dt>
            <dd>{content.pageRequest}</dd>
          </div>
          <div className="request-trace__warning">
            <dt>{content.formRequestLabel}</dt>
            <dd>{content.formRequest}</dd>
          </div>
          <div>
            <dt>{content.payloadLabel}</dt>
            <dd>{content.payloadValue}</dd>
          </div>
        </dl>
      </section>
      <fieldset className="downgrade-options">
        <legend>{content.downgradeInstruction}</legend>
        {DOWNGRADE_ACTION_IDS.map((action) => (
          <label
            className={state.downgradeAction === action ? "is-selected" : ""}
            key={action}
          >
            <input
              type="radio"
              name="downgrade-response"
              checked={state.downgradeAction === action}
              onChange={() => dispatch({ type: "choose-downgrade", action })}
            />
            <span>
              <strong>{content.downgradeActions[action].label}</strong>
              <small>{content.downgradeActions[action].body}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <button
        className="first-thread-primary fifth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "submit-downgrade" })}
      >
        {content.downgradeAction}
      </button>
    </div>
  );
}

function RepairStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: FifthPieceContent;
  dispatch: Dispatch<FifthPieceAction>;
  state: FifthPieceState;
}>) {
  return (
    <div className="bridge-step repair-step">
      <StepHeading number="04" title={content.repairTitle} body={content.repairBody} />
      <fieldset className="repair-grid">
        <legend>{content.repairInstruction}</legend>
        {RELAY_FIX_IDS.map((fix) => {
          const selected = state.selectedFixes.includes(fix);
          return (
            <label className={selected ? "is-selected" : ""} key={fix}>
              <input
                type="checkbox"
                checked={selected}
                onChange={() => dispatch({ type: "toggle-fix", fix })}
              />
              <span className="repair-grid__icon" aria-hidden="true">
                <ShieldLockIcon />
              </span>
              <span>
                <strong>{content.relayFixes[fix].label}</strong>
                <small>{content.relayFixes[fix].body}</small>
              </span>
            </label>
          );
        })}
      </fieldset>
      <button
        className="first-thread-primary fifth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "submit-repair" })}
      >
        {content.repairAction}
      </button>
    </div>
  );
}

function BridgeSuccess({
  content,
  onExit,
}: Readonly<{ content: FifthPieceContent; onExit: () => void }>) {
  return (
    <main className="fifth-piece-success">
      <div className="secure-packet-finish" aria-hidden="true">
        <span>
          <PacketIcon sealed />
        </span>
        <i />
        <i />
        <i />
        <div>
          <ShieldLockIcon />
        </div>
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
        className="first-thread-primary fifth-piece-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
