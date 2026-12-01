import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { askHintTutor, type HintTutorSource } from "../api/hintTutor";
import type { MissionTutorCopy } from "../data/tutor";
import type { Language } from "../i18n/translate";
import "./MissionTutorPanel.css";

type TutorMessage = Readonly<{
  id: string;
  role: "assistant" | "user";
  text: string;
  source?: HintTutorSource;
}>;

type MissionTutorPanelProps = Readonly<{
  attackId: string;
  className?: string;
  language: Language;
  offlineAnswers: readonly string[];
  situation: Readonly<Record<string, unknown>>;
  tutor: MissionTutorCopy;
}>;

const TUTOR_QUESTION_LIMIT = 6;
function readQuestionCount(storageKey: string) {
  try {
    const stored = Number(window.sessionStorage.getItem(storageKey));
    return Number.isInteger(stored)
      ? Math.min(Math.max(stored, 0), TUTOR_QUESTION_LIMIT)
      : 0;
  } catch {
    return 0;
  }
}

function storeQuestionCount(storageKey: string, count: number) {
  try {
    window.sessionStorage.setItem(storageKey, String(count));
  } catch {
    // The tutor remains usable when browser storage is unavailable.
  }
}

function stopMovementKey(event: KeyboardEvent<HTMLElement>) {
  if (
    [
      "w",
      "a",
      "s",
      "d",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
    ].includes(event.key.toLowerCase())
  ) {
    event.stopPropagation();
  }
}

export function MissionTutorPanel({
  attackId,
  className = "",
  language,
  offlineAnswers,
  situation,
  tutor,
}: MissionTutorPanelProps) {
  const storageKey = `weave-your-village:${attackId}-tutor-count`;
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<readonly TutorMessage[]>([
    { id: "welcome", role: "assistant", text: tutor.welcome },
  ]);
  const [followUps, setFollowUps] = useState<readonly string[]>(
    tutor.suggestions,
  );
  const [questionCount, setQuestionCount] = useState(() =>
    readQuestionCount(storageKey),
  );
  const abortRef = useRef<AbortController | undefined>(undefined);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, pending]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const reachedQuestionLimit = questionCount >= TUTOR_QUESTION_LIMIT;

  const offlineAnswer = () => {
    return (
      offlineAnswers[Math.min(questionCount, offlineAnswers.length - 1)] ??
      tutor.offlineAnswer
    );
  };

  const submitQuestion = async (question: string) => {
    const normalized = question.trim();
    if (normalized.length < 2 || pending || reachedQuestionLimit) return;

    const nextQuestionCount = Math.min(questionCount + 1, TUTOR_QUESTION_LIMIT);
    setQuestionCount(nextQuestionCount);
    storeQuestionCount(storageKey, nextQuestionCount);

    const userMessage: TutorMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: normalized,
    };
    setMessages((current) => [...current, userMessage]);
    setDraft("");
    setFollowUps([]);
    setPending(true);

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 9_000);

    try {
      const response = await askHintTutor({
        attackId,
        language,
        level: Math.min(3, nextQuestionCount),
        question: normalized,
        situation,
        signal: controller.signal,
      });
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          text: response.answer,
          source: response.source,
        },
      ]);
      setFollowUps(
        response.followUps.length > 0 ? response.followUps : tutor.suggestions,
      );
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: `offline-${Date.now()}`,
          role: "assistant",
          text: offlineAnswer(),
          source: "offline",
        },
      ]);
      setFollowUps(tutor.suggestions);
    } finally {
      window.clearTimeout(timeout);
      setPending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuestion(draft);
  };

  return (
    <aside
      className={`mission-help-panel mission-tutor ${className}`}
      aria-labelledby={`${attackId}-mission-tutor-title`}
    >
      <header className="mission-tutor__heading">
        <span className="mission-tutor__knot" aria-hidden="true">
          <i />
        </span>
        <div>
          <h2 id={`${attackId}-mission-tutor-title`}>{tutor.title}</h2>
          <p>{tutor.status}</p>
        </div>
        <span
          className="mission-tutor__budget"
          aria-label={`${tutor.questionBudgetLabel}: ${questionCount}/${TUTOR_QUESTION_LIMIT}`}
        >
          {tutor.questionBudgetLabel} {questionCount}/{TUTOR_QUESTION_LIMIT}
        </span>
      </header>

      <div
        className="mission-tutor__log"
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.map((message) => (
          <article
            className={`mission-tutor__message mission-tutor__message--${message.role}`}
            key={message.id}
          >
            <p>{message.text}</p>
            {message.source ? (
              <span
                className={`mission-tutor__source mission-tutor__source--${message.source}`}
              >
                {tutor.sources[message.source]}
              </span>
            ) : null}
          </article>
        ))}
        {pending ? (
          <div className="mission-tutor__thinking" role="status">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span className="sr-only">{tutor.thinking}</span>
          </div>
        ) : null}
      </div>

      <div className="mission-tutor__actions">
        {followUps.length > 0 && !reachedQuestionLimit ? (
          <div
            className="mission-tutor__suggestions"
            aria-label={tutor.suggestionsLabel}
          >
            {followUps.slice(0, 2).map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => setDraft(question)}
              >
                {question}
              </button>
            ))}
          </div>
        ) : null}
        <form onSubmit={handleSubmit}>
          <label className="sr-only" htmlFor={`${attackId}-tutor-question`}>
            {tutor.inputLabel}
          </label>
          <div className="mission-tutor__composer">
            <textarea
              id={`${attackId}-tutor-question`}
              disabled={reachedQuestionLimit}
              maxLength={360}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                stopMovementKey(event);
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              onKeyUp={stopMovementKey}
              placeholder={
                reachedQuestionLimit
                  ? tutor.questionLimitReached
                  : tutor.placeholder
              }
              rows={2}
              value={draft}
            />
            <button
              disabled={
                pending || reachedQuestionLimit || draft.trim().length < 2
              }
              type="submit"
              aria-label={tutor.sendAction}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="m4 5 16 7-16 7 3-7-3-7Z" />
                <path d="M7 12h8" />
              </svg>
            </button>
          </div>
          {reachedQuestionLimit ? (
            <p className="mission-tutor__limit" role="status">
              {tutor.questionLimitReached}
            </p>
          ) : null}
          <p className="mission-tutor__disclosure">{tutor.disclosure}</p>
        </form>
      </div>
    </aside>
  );
}
