import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getThirdThreadContent,
  type ThirdThreadContent,
} from "../data/thirdThread";
import {
  THIRD_THREAD_DEFENSES,
  THIRD_THREAD_INPUT_MAX_LENGTH,
  THIRD_THREAD_SALT,
  THIRD_THREAD_TARGET_HASH,
  hashThirdThreadCandidate,
  type ThirdThreadAction,
  type ThirdThreadState,
} from "../engine/thirdThread";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { MissionTutorPanel } from "./MissionTutorPanel";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./ThirdThreadMission.css";

type ThirdThreadMissionProps = {
  language: Language;
  state: ThirdThreadState;
  dispatch: Dispatch<ThirdThreadAction>;
  onExit: () => void;
  controls?: ReactNode;
};

export function ThirdThreadMission({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: ThirdThreadMissionProps) {
  const content = getThirdThreadContent(language);
  const missionRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("third-thread", state.status),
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

    const containFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        mission.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
      className={`third-thread-mission third-thread-mission--${state.phase}`}
      aria-labelledby="third-thread-title"
      aria-modal="true"
      role="dialog"
      tabIndex={-1}
    >
      <p className="sr-only" role="status" aria-live="assertive">
        {state.phase === "complete" ? content.successTitle : ""}
      </p>
      <header className="first-thread-header third-thread-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="m15 6-6 6 6 6" />
          </svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="third-thread-title">{content.missionTitle}</h1>
          <span>{content.difficulty}</span>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "story" ? (
        <ThirdThreadStory content={content} dispatch={dispatch} />
      ) : state.phase === "challenge" ? (
        <ThirdThreadWorkbench
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      ) : state.phase === "defense" ? (
        <ThirdThreadDefense
          content={content}
          dispatch={dispatch}
          language={language}
          state={state}
        />
      ) : (
        <ThirdThreadSuccess content={content} onExit={onExit} />
      )}
    </section>
  );
}

function CaveWitness({ name }: { name: string }) {
  return (
    <figure className="cave-witness">
      <div className="cave-witness__scene" aria-hidden="true">
        <span className="cave-witness__rock cave-witness__rock--left" />
        <span className="cave-witness__rock cave-witness__rock--right" />
        <span className="cave-witness__mouth" />
        <span className="cave-witness__thread" />
        <span className="cave-witness__elder">
          <i className="cave-witness__head" />
          <i className="cave-witness__beard" />
          <i className="cave-witness__body" />
          <i className="cave-witness__staff" />
        </span>
      </div>
      <figcaption>{name}</figcaption>
    </figure>
  );
}

function ThirdThreadStory({
  content,
  dispatch,
}: {
  content: ThirdThreadContent;
  dispatch: Dispatch<ThirdThreadAction>;
}) {
  return (
    <main className="third-thread-story">
      <section className="elder-story">
        <CaveWitness name={content.elderName} />
        <div className="elder-story__copy">
          <h2 data-phase-focus tabIndex={-1}>
            {content.storyTitle}
          </h2>
          <p>{content.storyBody}</p>
          <blockquote>{content.witnessQuote}</blockquote>
        </div>
      </section>

      <section className="hash-lesson">
        <header>
          <h2>{content.principleTitle}</h2>
          <p>{content.principleBody}</p>
        </header>
        <div className="hash-lesson__steps">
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
        className="first-thread-primary third-thread-primary"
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

function ThirdThreadWorkbench({
  content,
  state,
  dispatch,
  language,
}: {
  content: ThirdThreadContent;
  state: ThirdThreadState;
  dispatch: Dispatch<ThirdThreadAction>;
  language: Language;
}) {
  const error =
    state.status === "enter-candidate"
      ? content.chooseCandidateError
      : state.status === "hash-unavailable"
        ? content.hashUnavailableError
        : state.status === "mismatch"
          ? content.mismatchError
          : undefined;

  return (
    <main className="third-thread-workbench">
      <section className="hash-evidence" aria-labelledby="hash-evidence-title">
        <div className="hash-evidence__heading">
          <CaveWitness name={content.elderName} />
          <div>
            <h2 id="hash-evidence-title" data-phase-focus tabIndex={-1}>
              {content.workbenchTitle}
            </h2>
            <p>{content.workbenchIntro}</p>
          </div>
        </div>
        <dl>
          <div>
            <dt>{content.accountLabel}</dt>
            <dd>{content.accountValue}</dd>
          </div>
          <div>
            <dt>{content.saltLabel}</dt>
            <dd>{THIRD_THREAD_SALT}</dd>
          </div>
          <div>
            <dt>{content.formatLabel}</dt>
            <dd>{content.formatValue}</dd>
          </div>
          <div className="hash-evidence__target">
            <dt>{content.hashLabel}</dt>
            <dd>{THIRD_THREAD_TARGET_HASH}</dd>
          </div>
        </dl>
        <aside>
          <h3>{content.clueTitle}</h3>
          <p>{content.clueBody}</p>
        </aside>
      </section>

      <form
        className="hash-candidates"
        onSubmit={(event) => {
          event.preventDefault();
          const candidate = state.candidateInput.trim();
          if (!candidate) {
            dispatch({ type: "compare-hash", candidate });
            return;
          }
          void hashThirdThreadCandidate(candidate)
            .then((hash) => dispatch({ type: "compare-hash", candidate, hash }))
            .catch(() => dispatch({ type: "compare-hash", candidate }));
        }}
      >
        <div className="hash-candidate-entry">
          <label htmlFor="third-thread-candidate">
            {content.candidateLabel}
          </label>
          <input
            id="third-thread-candidate"
            type="text"
            value={state.candidateInput}
            placeholder={content.candidatePlaceholder}
            maxLength={THIRD_THREAD_INPUT_MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="third-thread-candidate-hint"
            onChange={(event) =>
              dispatch({ type: "edit-candidate", value: event.target.value })
            }
          />
          <p id="third-thread-candidate-hint">{content.candidateHint}</p>
        </div>
        <button className="third-thread-compare" type="submit">
          {content.compareAction}
        </button>
        <p className="hash-candidates__error" role="alert" aria-live="polite">
          {error ?? ""}
        </p>
      </form>

      <div className="third-thread-guidance">
        <aside className="hash-attempts" aria-labelledby="hash-attempts-title">
          <h2 id="hash-attempts-title">{content.attemptsLabel}</h2>
          {state.attemptedCandidates.length === 0 ? (
            <p>{content.noAttempts}</p>
          ) : (
            <ol>
              {state.attemptedCandidates.map((attempt) => (
                <li key={attempt.candidate}>
                  <code>{attempt.candidate}</code>
                  <small>{content.attemptedHashLabel}</small>
                  <span>{attempt.hash}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
        <MissionTutorPanel
          key={language}
          attackId="third_thread_hash"
          language={language}
          offlineAnswers={content.hints}
          situation={{
            phase: state.phase,
            stage: "candidate",
            attempts: state.attemptedCandidates.length,
          }}
          tutor={content.tutor}
        />
      </div>
    </main>
  );
}

function ThirdThreadDefense({
  content,
  state,
  dispatch,
  language,
}: {
  content: ThirdThreadContent;
  state: ThirdThreadState;
  dispatch: Dispatch<ThirdThreadAction>;
  language: Language;
}) {
  const error =
    state.status === "choose-two-defenses"
      ? content.chooseTwoDefensesError
      : state.status === "wrong-defense"
        ? content.wrongDefenseError
        : undefined;

  return (
    <main className="third-thread-defense">
      <section className="defense-brief">
        <CaveWitness name={content.elderName} />
        <div>
          <h2 data-phase-focus tabIndex={-1}>
            {content.defenseTitle}
          </h2>
          <p>{content.defenseIntro}</p>
          <dl>
            <div>
              <dt>{content.defenseMatchedLabel}</dt>
              <dd>{state.candidateInput}</dd>
            </div>
          </dl>
        </div>
      </section>

      <form
        className="defense-plan"
        onSubmit={(event) => {
          event.preventDefault();
          dispatch({ type: "submit-defense" });
        }}
      >
        <fieldset>
          <legend>{content.defenseLegend}</legend>
          <div className="defense-plan__options">
            {THIRD_THREAD_DEFENSES.map((defense) => (
              <label key={defense.id}>
                <input
                  type="checkbox"
                  checked={state.selectedDefenses.includes(defense.id)}
                  onChange={() =>
                    dispatch({
                      type: "toggle-defense",
                      defenseId: defense.id,
                    })
                  }
                />
                <span aria-hidden="true" />
                <strong>{content.defenses[defense.id]}</strong>
              </label>
            ))}
          </div>
        </fieldset>
        <button className="third-thread-compare" type="submit">
          {content.defenseAction}
        </button>
        <p className="hash-candidates__error" role="alert" aria-live="polite">
          {error ?? ""}
        </p>
      </form>
      <MissionTutorPanel
        key={language}
        attackId="third_thread_hash"
        language={language}
        offlineAnswers={content.hints}
        situation={{
          phase: state.phase,
          stage: "defense",
          selections: state.selectedDefenses.length,
        }}
        tutor={content.tutor}
      />
    </main>
  );
}

function ThirdThreadSuccess({
  content,
  onExit,
}: {
  content: ThirdThreadContent;
  onExit: () => void;
}) {
  return (
    <main className="third-thread-success">
      <div className="third-thread-success__mark" aria-hidden="true">
        <span />
      </div>
      <h2 data-phase-focus tabIndex={-1}>
        {content.successTitle}
      </h2>
      <p>{content.successBody}</p>

      <section className="third-thread-rule">
        <span>{content.successRule}</span>
        <p>{content.successExplanation}</p>
      </section>

      <div className="third-thread-rewards">
        <section>
          <div className="reward-thread" aria-hidden="true" />
          <div>
            <h3>{content.threadRewardTitle}</h3>
            <p>{content.threadRewardBody}</p>
          </div>
        </section>
        <section>
          <div className="reward-puzzle" aria-hidden="true">
            <span />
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
        className="first-thread-primary third-thread-primary"
        type="button"
        onClick={onExit}
      >
        {content.successAction}
      </button>
    </main>
  );
}
