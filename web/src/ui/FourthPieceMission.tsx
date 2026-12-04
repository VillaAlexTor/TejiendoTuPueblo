import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getFourthPieceContent,
  type FourthPieceContent,
} from "../data/fourthPiece";
import {
  PASSPHRASE_WORD_IDS,
  RECOVERY_OPTIONS,
  VAULT_ACCOUNT_IDS,
  type FourthPieceAction,
  type FourthPieceState,
} from "../engine/fourthPiece";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./FourthPieceMission.css";

type Props = Readonly<{
  language: Language;
  state: FourthPieceState;
  dispatch: Dispatch<FourthPieceAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function KeyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <circle cx="8" cy="12" r="4" />
      <path d="M12 12h9M17 12v3M20 12v2" />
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

function currentStep(state: FourthPieceState): number {
  if (state.phase === "audit") return 0;
  if (state.phase === "passphrase") return 1;
  if (state.phase === "mfa") return 2;
  if (state.phase === "complete") return 4;
  return 0;
}

function feedback(content: FourthPieceContent, state: FourthPieceState) {
  const copy = {
    "audit-incomplete": content.auditIncomplete,
    "audit-incorrect": content.auditIncorrect,
    "passphrase-incomplete": content.passphraseIncomplete,
    "passphrase-personal": content.passphrasePersonal,
    "mfa-code-incorrect": content.mfaCodeIncorrect,
    "recovery-required": content.recoveryRequired,
    "recovery-unsafe": content.recoveryUnsafe,
    idle: "",
  } as const;
  return copy[state.status];
}

export function FourthPieceMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getFourthPieceContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("fourth-piece", state.status),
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
      className={`fourth-piece-mission fourth-piece-mission--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fourth-piece-title"
      tabIndex={-1}
    >
      <header className="first-thread-header fourth-piece-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="fourth-piece-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "lesson" ? (
        <VaultLesson content={content} dispatch={dispatch} />
      ) : state.phase === "complete" ? (
        <VaultSuccess content={content} onExit={onExit} />
      ) : (
        <VaultWorkspace
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      )}
    </section>
  );
}

function VaultLesson({
  content,
  dispatch,
}: Readonly<{
  content: FourthPieceContent;
  dispatch: Dispatch<FourthPieceAction>;
}>) {
  return (
    <main className="fourth-piece-lesson">
      <section className="vault-scene">
        <div className="vault-door" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <span>
            <KeyIcon />
          </span>
        </div>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.storyTitle}
          </h2>
          <p>{content.storyBody}</p>
        </div>
      </section>
      <section className="vault-principle">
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
        className="first-thread-primary fourth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "start" })}
      >
        <KeyIcon /> {content.startAction}
      </button>
    </main>
  );
}

function VaultWorkspace({
  content,
  dispatch,
  language,
  state,
}: Readonly<{
  content: FourthPieceContent;
  dispatch: Dispatch<FourthPieceAction>;
  language: Language;
  state: FourthPieceState;
}>) {
  const step = currentStep(state);
  const error = feedback(content, state);
  return (
    <main className="fourth-piece-workspace">
      <aside className="vault-progress" aria-label={content.progressTitle}>
        <div className="vault-progress__lock" aria-hidden="true">
          <KeyIcon />
          <span>{Math.min(step, 4)}/4</span>
        </div>
        <h2>{content.progressTitle}</h2>
        <ol>
          {content.steps.map((label, index) => {
            const complete =
              index < step ||
              (state.phase === "mfa" &&
                index === 2 &&
                state.mfaCode.length === 6);
            const current =
              index === step || (state.phase === "mfa" && index === 3);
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

      <section className="vault-task">
        {state.phase === "audit" ? (
          <AuditStep content={content} dispatch={dispatch} state={state} />
        ) : state.phase === "passphrase" ? (
          <PassphraseStep content={content} dispatch={dispatch} state={state} />
        ) : (
          <MfaStep content={content} dispatch={dispatch} state={state} />
        )}
        {error ? (
          <p className="vault-feedback" role="alert">
            {error}
          </p>
        ) : null}
      </section>

      <MissionTutorPanel
        attackId="fourth_piece_password_vault"
        className="fourth-piece-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          stage: state.phase,
          selectedAccountCount: state.selectedAccounts.length,
          selectedWordCount: state.selectedWords.length,
          codeLength: state.mfaCode.length,
          recoverySelected: state.recoveryChoice !== undefined,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function AuditStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: FourthPieceContent;
  dispatch: Dispatch<FourthPieceAction>;
  state: FourthPieceState;
}>) {
  return (
    <div className="vault-step">
      <header>
        <span className="vault-step__number">01</span>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.auditTitle}
          </h2>
          <p>{content.auditBody}</p>
        </div>
      </header>
      <fieldset>
        <legend>{content.auditInstruction}</legend>
        <div className="account-audit-grid">
          {VAULT_ACCOUNT_IDS.map((accountId) => {
            const selected = state.selectedAccounts.includes(accountId);
            const details = content.accountDetails[accountId];
            return (
              <label className={selected ? "is-selected" : ""} key={accountId}>
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() =>
                    dispatch({ type: "toggle-account", accountId })
                  }
                />
                <strong>{content.accountLabels[accountId]}</strong>
                <dl>
                  <div>
                    <dt>{content.fingerprintLabel}</dt>
                    <dd>{details.fingerprint}</dd>
                  </div>
                  <div>
                    <dt>{content.lastChangedLabel}</dt>
                    <dd>{details.changed}</dd>
                  </div>
                </dl>
              </label>
            );
          })}
        </div>
      </fieldset>
      <button
        className="first-thread-primary fourth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "submit-audit" })}
      >
        {content.auditAction}
      </button>
    </div>
  );
}

function PassphraseStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: FourthPieceContent;
  dispatch: Dispatch<FourthPieceAction>;
  state: FourthPieceState;
}>) {
  return (
    <div className="vault-step passphrase-step">
      <header>
        <span className="vault-step__number">02</span>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.passphraseTitle}
          </h2>
          <p>{content.passphraseBody}</p>
        </div>
      </header>
      <p className="passphrase-rule">{content.passphraseRule}</p>
      <div className="word-bank" aria-label={content.selectedWordsLabel}>
        {PASSPHRASE_WORD_IDS.map((wordId) => {
          const selected = state.selectedWords.includes(wordId);
          return (
            <button
              type="button"
              aria-pressed={selected}
              className={selected ? "is-selected" : ""}
              onClick={() => dispatch({ type: "toggle-word", wordId })}
              key={wordId}
            >
              {content.wordLabels[wordId]}
            </button>
          );
        })}
      </div>
      <div className="passphrase-preview">
        <small>{content.selectedWordsLabel}</small>
        <strong>
          {state.selectedWords.length
            ? state.selectedWords
                .map((wordId) => content.wordLabels[wordId])
                .join(" · ")
            : "—"}
        </strong>
      </div>
      <button
        className="first-thread-primary fourth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "submit-passphrase" })}
      >
        {content.passphraseAction}
      </button>
    </div>
  );
}

function MfaStep({
  content,
  dispatch,
  state,
}: Readonly<{
  content: FourthPieceContent;
  dispatch: Dispatch<FourthPieceAction>;
  state: FourthPieceState;
}>) {
  return (
    <div className="vault-step mfa-step">
      <header>
        <span className="vault-step__number">03</span>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.mfaTitle}
          </h2>
          <p>{content.mfaBody}</p>
        </div>
      </header>
      <section className="authenticator-card">
        <div className="authenticator-mark" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div>
          <small>{content.authenticatorTitle}</small>
          <strong>{content.authenticatorAccount}</strong>
          <output>{content.authenticatorCode}</output>
        </div>
      </section>
      <label className="mfa-code-field">
        <span>{content.codeLabel}</span>
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder={content.codePlaceholder}
          value={state.mfaCode}
          onChange={(event) =>
            dispatch({ type: "set-mfa-code", value: event.target.value })
          }
        />
      </label>
      <fieldset className="recovery-options">
        <legend>{content.recoveryTitle}</legend>
        <p>{content.recoveryBody}</p>
        {RECOVERY_OPTIONS.map((option) => (
          <label
            className={state.recoveryChoice === option ? "is-selected" : ""}
            key={option}
          >
            <input
              type="radio"
              name="recovery-location"
              checked={state.recoveryChoice === option}
              onChange={() => dispatch({ type: "choose-recovery", option })}
            />
            <span>
              <strong>{content.recoveryOptions[option].label}</strong>
              <small>{content.recoveryOptions[option].body}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <button
        className="first-thread-primary fourth-piece-primary"
        type="button"
        onClick={() => dispatch({ type: "submit-mfa" })}
      >
        {content.mfaAction}
      </button>
    </div>
  );
}

function VaultSuccess({
  content,
  onExit,
}: Readonly<{ content: FourthPieceContent; onExit: () => void }>) {
  return (
    <main className="fourth-piece-success">
      <div className="vault-open" aria-hidden="true">
        <span>
          <KeyIcon />
        </span>
        <i />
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
        className="first-thread-primary fourth-piece-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
