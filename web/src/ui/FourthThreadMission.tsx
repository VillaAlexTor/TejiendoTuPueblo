import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getFourthThreadContent,
  type FourthThreadContent,
} from "../data/fourthThread";
import {
  CIA_PILLARS,
  FOURTH_THREAD_INCIDENTS,
  FOURTH_THREAD_QUERY_OPTIONS,
  FOURTH_THREAD_VALUE_OPTIONS,
  type FourthThreadAction,
  type FourthThreadState,
  type FourthThreadVerification,
} from "../engine/fourthThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./FourthThreadMission.css";

type FourthThreadMissionProps = {
  language: Language;
  state: FourthThreadState;
  dispatch: Dispatch<FourthThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
};

export function FourthThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: FourthThreadMissionProps) {
  const content = getFourthThreadContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("fourth-thread", state.status),
  );

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    missionRef.current
      ?.querySelectorAll<HTMLElement>(
        ".fourth-thread-story, .fourth-thread-workspace, .fourth-thread-verify, .fourth-thread-success",
      )
      .forEach((surface) => surface.scrollTo({ top: 0, left: 0 }));
    window.requestAnimationFrame(() => {
      missionRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.phase]);

  useEffect(() => {
    const mission = missionRef.current;
    if (!mission) return undefined;
    const containFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        mission.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
      className={`fourth-thread-mission fourth-thread-mission--${state.phase}`}
      aria-labelledby="fourth-thread-title"
      aria-modal="true"
      role="dialog"
      tabIndex={-1}
    >
      <p className="sr-only" role="status" aria-live="assertive">
        {state.phase === "complete" ? content.successTitle : ""}
      </p>
      <header className="first-thread-header fourth-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="fourth-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "story" ? (
        <FourthThreadStory content={content} dispatch={dispatch} />
      ) : state.phase === "triage" ? (
        <FourthThreadTriage
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      ) : state.phase === "repair" ? (
        <FourthThreadRepair
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      ) : state.phase === "verify" ? (
        <FourthThreadVerify
          content={content}
          dispatch={dispatch}
          verification={state.verification}
        />
      ) : (
        <FourthThreadSuccess content={content} onExit={onExit} />
      )}
    </section>
  );
}

function ArchiveScene({ name }: { name: string }) {
  return (
    <figure className="archive-scene">
      <div className="archive-scene__room" aria-hidden="true">
        <span className="archive-scene__rack archive-scene__rack--left" />
        <span className="archive-scene__rack archive-scene__rack--right" />
        <span className="archive-scene__console">
          <i />
          <i />
          <i />
        </span>
        <span className="archive-scene__archivist">
          <i className="archive-scene__head" />
          <i className="archive-scene__hair" />
          <i className="archive-scene__body" />
          <i className="archive-scene__tablet" />
        </span>
        <span className="archive-scene__thread" />
      </div>
      <figcaption>{name}</figcaption>
    </figure>
  );
}

function FourthThreadStory({
  content,
  dispatch,
}: {
  content: FourthThreadContent;
  dispatch: Dispatch<FourthThreadAction>;
}) {
  return (
    <main className="fourth-thread-story">
      <section className="archive-story">
        <ArchiveScene name={content.archivistName} />
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.storyTitle}
          </h2>
          <p>{content.storyBody}</p>
          <blockquote>{content.witnessQuote}</blockquote>
        </div>
      </section>

      <section className="cia-lesson">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <div className="cia-triad">
          {CIA_PILLARS.map((pillar) => (
            <section key={pillar}>
              <span aria-hidden="true">
                <i>{content.pillars[pillar].label.slice(0, 1)}</i>
              </span>
              <div>
                <h3>{content.pillars[pillar].label}</h3>
                <p>{content.pillars[pillar].body}</p>
              </div>
            </section>
          ))}
        </div>
        <div className="cia-lesson__method">
          <div>
            <h3>{content.lessonTitle}</h3>
            <p>{content.lessonBody}</p>
          </div>
          <ol>
            {content.lessonSteps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <button
        className="first-thread-primary fourth-thread-primary"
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

function FourthThreadTriage({
  content,
  dispatch,
  language,
  state,
}: {
  content: FourthThreadContent;
  dispatch: Dispatch<FourthThreadAction>;
  language: Language;
  state: FourthThreadState;
}) {
  const error =
    state.status === "classify-every-incident"
      ? content.classifyEveryIncidentError
      : state.status === "incorrect-classification"
        ? content.incorrectClassificationError
        : undefined;

  return (
    <main className="fourth-thread-workspace">
      <form
        className="cia-triage"
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: "submit-triage" });
        }}
      >
        <header>
          <ArchiveScene name={content.archivistName} />
          <div>
            <h2 data-phase-focus tabIndex={-1}>
              {content.triageTitle}
            </h2>
            <p>{content.triageIntro}</p>
          </div>
        </header>
        <fieldset>
          <legend>{content.triageLegend}</legend>
          <div className="cia-incident-list">
            {FOURTH_THREAD_INCIDENTS.map((incidentId) => (
              <section key={incidentId} className="cia-incident">
                <div>
                  <h3>{content.incidents[incidentId].title}</h3>
                  <p>{content.incidents[incidentId].evidence}</p>
                </div>
                <div
                  className="cia-incident__choices"
                  aria-label={content.incidents[incidentId].title}
                >
                  {CIA_PILLARS.map((pillar) => (
                    <label key={pillar}>
                      <input
                        type="radio"
                        name={incidentId}
                        checked={state.classifications[incidentId] === pillar}
                        onChange={() =>
                          dispatch({ type: "classify", incidentId, pillar })
                        }
                      />
                      <span>{content.pillars[pillar].label}</span>
                    </label>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </fieldset>
        <div className="fourth-thread-action-row">
          <p role="alert" aria-live="polite">
            {error ?? ""}
          </p>
          <button className="fourth-thread-submit" type="submit">
            {content.triageAction}
          </button>
        </div>
      </form>

      <MissionTutorPanel
        key={language}
        attackId="fourth_thread_cia"
        className="fourth-thread-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          phase: state.phase,
          stage: "triage",
          classifiedIncidents: Object.keys(state.classifications).length,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function FourthThreadRepair({
  content,
  dispatch,
  language,
  state,
}: {
  content: FourthThreadContent;
  dispatch: Dispatch<FourthThreadAction>;
  language: Language;
  state: FourthThreadState;
}) {
  const error =
    state.status === "choose-query"
      ? content.chooseQueryError
      : state.status === "choose-values"
        ? content.chooseValuesError
        : state.status === "repair-incomplete"
          ? content.repairIncompleteError
          : undefined;

  return (
    <main className="fourth-thread-workspace fourth-thread-workspace--repair">
      <form
        className="archive-repair"
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: "run-verification" });
        }}
      >
        <header>
          <div>
            <h2 data-phase-focus tabIndex={-1}>
              {content.repairTitle}
            </h2>
            <p>{content.repairIntro}</p>
          </div>
          <span>{state.verificationRuns}</span>
        </header>

        <section className="archive-code" aria-labelledby="archive-code-title">
          <h3 id="archive-code-title">{content.vulnerableTitle}</h3>
          <pre>
            <code>{content.vulnerableCode}</code>
          </pre>
        </section>

        <div className="repair-builder">
          <fieldset>
            <legend>{content.queryLegend}</legend>
            <p className="repair-builder__guide">{content.queryHelp}</p>
            {FOURTH_THREAD_QUERY_OPTIONS.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="query-option"
                  checked={state.queryOption === option}
                  onChange={() => dispatch({ type: "choose-query", option })}
                />
                <span aria-hidden="true" />
                <strong>{content.queryOptions[option].label}</strong>
                <small>{content.queryOptions[option].body}</small>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>{content.valueLegend}</legend>
            <p className="repair-builder__guide">{content.valueHelp}</p>
            {FOURTH_THREAD_VALUE_OPTIONS.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="value-option"
                  checked={state.valueOption === option}
                  onChange={() => dispatch({ type: "choose-values", option })}
                />
                <span aria-hidden="true" />
                <strong>{content.valueOptions[option].label}</strong>
                <small>{content.valueOptions[option].body}</small>
              </label>
            ))}
          </fieldset>
        </div>

        {state.verification ? (
          <VerificationList
            content={content}
            verification={state.verification}
          />
        ) : null}

        <div className="fourth-thread-action-row">
          <p role="alert" aria-live="polite">
            {error ?? ""}
          </p>
          <button className="fourth-thread-submit" type="submit">
            {content.runTestsAction}
          </button>
        </div>
      </form>

      <MissionTutorPanel
        key={language}
        attackId="fourth_thread_cia"
        className="fourth-thread-tutor"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          phase: state.phase,
          stage: !state.queryOption
            ? "query"
            : !state.valueOption
              ? "values"
              : "verify",
          querySelected: Boolean(state.queryOption),
          valuesSelected: Boolean(state.valueOption),
          verificationRuns: state.verificationRuns,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function VerificationList({
  content,
  verification,
}: {
  content: FourthThreadContent;
  verification: FourthThreadVerification;
}) {
  const tests = [
    [content.verificationTests.validLogin, verification.validLogin],
    [
      content.verificationTests.untrustedInputIsData,
      verification.untrustedInputIsData,
    ],
    [
      content.verificationTests.wrongPasswordRejected,
      verification.wrongPasswordRejected,
    ],
  ] as const;
  return (
    <ul className="archive-tests">
      {tests.map(([label, passed]) => (
        <li key={label} data-passed={passed}>
          <span aria-hidden="true" />
          <p>{label}</p>
          <strong>{passed ? content.passedLabel : content.failedLabel}</strong>
        </li>
      ))}
    </ul>
  );
}

function FourthThreadVerify({
  content,
  dispatch,
  verification,
}: {
  content: FourthThreadContent;
  dispatch: Dispatch<FourthThreadAction>;
  verification: FourthThreadVerification | undefined;
}) {
  if (!verification) return null;
  return (
    <main className="fourth-thread-verify">
      <section className="verification-console">
        <span className="verification-console__seal" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.verificationTitle}
          </h2>
          <p>{content.verificationIntro}</p>
        </div>
        <VerificationList content={content} verification={verification} />
        <code>{content.verificationRule}</code>
        <button
          className="first-thread-primary fourth-thread-primary"
          type="button"
          onClick={() => dispatch({ type: "seal-archive" })}
        >
          {content.sealAction}
        </button>
      </section>
    </main>
  );
}

function FourthThreadSuccess({
  content,
  onExit,
}: {
  content: FourthThreadContent;
  onExit: () => void;
}) {
  return (
    <main className="fourth-thread-success">
      <div className="fourth-thread-success__mark" aria-hidden="true">
        <span />
      </div>
      <h2 data-phase-focus tabIndex={-1}>
        {content.successTitle}
      </h2>
      <p>{content.successBody}</p>
      <section className="fourth-thread-rule">
        <code>{content.successRule}</code>
        <p>{content.successExplanation}</p>
      </section>
      <div className="fourth-thread-rewards">
        <section>
          <div className="fourth-thread-reward-thread" aria-hidden="true" />
          <div>
            <h3>{content.threadRewardTitle}</h3>
            <p>{content.threadRewardBody}</p>
          </div>
        </section>
        <section>
          <div className="fourth-thread-reward-piece" aria-hidden="true">
            <span />
            <span />
          </div>
          <div>
            <h3>{content.puzzleRewardTitle}</h3>
            <p>{content.puzzleRewardBody}</p>
          </div>
        </section>
      </div>
      <button
        className="first-thread-primary fourth-thread-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
