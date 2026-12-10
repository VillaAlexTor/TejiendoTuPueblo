import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { askHintTutor, type HintTutorSource } from "../api/hintTutor";
import {
  containsGuidePrivateData,
  privateGuideMessage,
} from "../engine/guidePrivacy";
import {
  guideHintLevel,
  guideScope,
  guideStage,
  offlineGuideAnswer,
  VILLAGE_GUIDE_ID,
  recentGuideTurns,
  type GuideMessage,
} from "../engine/offlineGuide";
import type { MissionTutorCopy } from "../data/tutor";
import type { Language } from "../i18n/translate";
import "./MissionTutorPanel.css";

type TutorMessage = GuideMessage &
  Readonly<{
    id: string;
    source?: HintTutorSource;
  }>;

type MissionTutorPanelProps = Readonly<{
  attackId: string;
  className?: string;
  language: Language;
  offlineAnswers: readonly string[];
  situation: Readonly<Record<string, unknown>>;
  tutor: MissionTutorCopy;
  headingActions?: ReactNode;
}>;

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

export function MissionTutorPanel(props: MissionTutorPanelProps) {
  return (
    <GuideConversation key={props.attackId + ":" + props.language} {...props} />
  );
}

function GuideConversation({
  attackId,
  className = "",
  language,
  offlineAnswers,
  situation,
  tutor,
  headingActions,
}: MissionTutorPanelProps) {
  const [draft, setDraft] = useState("");
  const [pendingScope, setPendingScope] = useState<string>();
  const [messages, setMessages] = useState<readonly TutorMessage[]>([
    { id: "welcome", role: "assistant", text: tutor.welcome },
  ]);
  const [suggested, setSuggested] = useState<{
    scope: string;
    questions: readonly string[];
  }>();
  const abortRef = useRef<AbortController | undefined>(undefined);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextTurn = useRef(0);
  const scope = guideScope(situation);
  const pending = pendingScope === scope;
  const followUps =
    suggested?.scope === scope ? suggested.questions : tutor.suggestions;

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, pending]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = undefined;
    };
  }, [scope]);

  const submitQuestion = async (question: string) => {
    const normalized = question.trim();
    if (normalized.length < 2 || abortRef.current) return;
    const history = recentGuideTurns(messages, scope);
    const hintLevel = attackId === VILLAGE_GUIDE_ID ? 0 : guideHintLevel(normalized, messages, scope);
    const level = Math.max(1, hintLevel);

    const privateTurn = containsGuidePrivateData(normalized);
    const turnId = ++nextTurn.current;
    const userMessage: TutorMessage = {
      id: `user-${turnId}`,
      role: "user",
      text: privateTurn ? privateGuideMessage[language] : normalized,
      privateTurn,
      scope,
      hintLevel,
    };
    setMessages((current) => [...current, userMessage]);
    setDraft("");
    setSuggested({ scope, questions: [] });
    setPendingScope(scope);

    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 9_000);

    try {
      const response = await askHintTutor({
        attackId,
        language,
        level,
        history,
        question: normalized,
        situation,
        signal: controller.signal,
      });
      if (abortRef.current !== controller) return;
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${turnId}`,
          role: "assistant",
          text: response.answer,
          source: response.source,
          scope,
          hintLevel,
        },
      ]);
      setSuggested({
        scope,
        questions:
          response.followUps.length > 0
            ? response.followUps
            : tutor.suggestions,
      });
    } catch {
      if (abortRef.current !== controller) return;
      setMessages((current) => [
        ...current,
        {
          id: `offline-${turnId}`,
          role: "assistant",
          text: offlineGuideAnswer({
            question: normalized,
            history,
            level,
            stage: guideStage(situation),
            mission: attackId,
            language,
            hints: offlineAnswers,
            generalHint: tutor.offlineAnswer,
          }),
          source: "offline",
          scope,
          hintLevel,
        },
      ]);
      setSuggested({ scope, questions: tutor.suggestions });
    } finally {
      window.clearTimeout(timeout);
      if (abortRef.current === controller) {
        abortRef.current = undefined;
      }
      if (!abortRef.current) setPendingScope(undefined);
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
        {headingActions}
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
        {followUps.length > 0 ? (
          <div
            className="mission-tutor__suggestions"
            aria-label={tutor.suggestionsLabel}
          >
            {followUps.slice(0, 2).map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => {
                  setDraft(question);
                  inputRef.current?.focus();
                }}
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
              ref={inputRef}
              id={`${attackId}-tutor-question`}
              maxLength={360}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                stopMovementKey(event);
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              onKeyUp={stopMovementKey}
              placeholder={tutor.placeholder}
              rows={2}
              value={draft}
            />
            <button
              disabled={pending || draft.trim().length < 2}
              type="submit"
              aria-label={tutor.sendAction}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="m4 5 16 7-16 7 3-7-3-7Z" />
                <path d="M7 12h8" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
}
