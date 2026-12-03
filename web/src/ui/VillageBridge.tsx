import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getVillageBridgeContent,
  type VillageBridgeContent,
} from "../data/villageBridge";
import {
  BRIDGE_ANCHOR_COUNT,
  BRIDGE_PLANK_COUNT,
  BRIDGE_THREAD_COUNT,
  type VillageBridgeAction,
  type VillageBridgePhase,
  type VillageBridgeState,
} from "../engine/villageBridge";
import type { Language } from "../i18n/translate";
import "./VillageBridge.css";

type Props = Readonly<{
  language: Language;
  state: VillageBridgeState;
  dispatch: Dispatch<VillageBridgeAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

const PHASES: readonly Exclude<VillageBridgePhase, "complete">[] = [
  "anchors",
  "threads",
  "deck",
];

function HammerIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M3 6h21v8H3zM24 8h5v4h-5M14 14h7l-2 15h-5z" />
      <path d="M3 6 1 10l2 4" />
    </svg>
  );
}

function CheckIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>;
}

function BridgeIllustration({ state }: Readonly<{ state: VillageBridgeState }>) {
  return (
    <div className="woven-bridge" aria-hidden="true">
      <div className="woven-bridge__bank woven-bridge__bank--far">
        <span className="woven-bridge__beast"><i /><b /><em /></span>
      </div>
      <div className="woven-bridge__water"><i /><i /><i /><i /></div>
      <div className="woven-bridge__bank woven-bridge__bank--near" />
      <div className="woven-bridge__structure">
        {state.anchors.map((installed, index) => (
          <span
            key={`anchor-${index}`}
            className={`bridge-anchor bridge-anchor--${index + 1}${installed ? " is-installed" : ""}`}
          ><i /></span>
        ))}
        <div className="bridge-threads">
          {state.threads.map((installed, index) => (
            <span
              key={`thread-${index}`}
              className={`bridge-thread bridge-thread--${index + 1}${installed ? " is-installed" : ""}`}
            />
          ))}
        </div>
        <div className="bridge-planks">
          {state.planks.map((installed, index) => (
            <span
              key={`plank-${index}`}
              className={installed ? "is-installed" : undefined}
            />
          ))}
        </div>
      </div>
      <span className="woven-bridge__hammer"><HammerIcon /></span>
    </div>
  );
}

function BuildControls({
  content,
  dispatch,
  state,
}: Readonly<{
  content: VillageBridgeContent;
  dispatch: Dispatch<VillageBridgeAction>;
  state: VillageBridgeState;
}>) {
  if (state.phase === "complete") return null;
  const stage = content.stages[state.phase];
  const targets =
    state.phase === "anchors"
      ? state.anchors
      : state.phase === "threads"
        ? state.threads
        : state.planks;
  const names =
    state.phase === "anchors"
      ? content.anchorNames
      : state.phase === "threads"
        ? content.threadNames
        : content.plankNames;

  return (
    <section className={`bridge-actions bridge-actions--${state.phase}`}>
      <header>
        <h2 data-phase-focus tabIndex={-1}>{stage.title}</h2>
        <p>{stage.body}</p>
      </header>
      <div className="bridge-actions__targets">
        {targets.map((installed, index) => (
          <button
            key={names[index]}
            type="button"
            className={installed ? "is-installed" : undefined}
            disabled={installed}
            onClick={() =>
              dispatch(
                state.phase === "anchors"
                  ? { type: "install-anchor", index }
                  : state.phase === "threads"
                    ? { type: "weave-thread", index }
                    : { type: "secure-plank", index },
              )
            }
          >
            <span aria-hidden="true">
              {state.phase === "anchors" ? <HammerIcon /> : <i />}
            </span>
            <strong>{names[index]}</strong>
            <small>{installed ? content.completedLabel : stage.action}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

function BuildLedger({
  content,
  state,
}: Readonly<{
  content: VillageBridgeContent;
  state: VillageBridgeState;
}>) {
  const completeByStage = [
    state.anchors.every(Boolean),
    state.threads.every(Boolean),
    state.planks.every(Boolean),
  ];
  const activeIndex = state.phase === "complete" ? 3 : PHASES.indexOf(state.phase);
  return (
    <aside className="bridge-ledger">
      <h2>{content.stepLabel}</h2>
      <ol>
        {content.stageNames.map((name, index) => (
          <li
            key={name}
            className={completeByStage[index] ? "is-complete" : index === activeIndex ? "is-active" : undefined}
            aria-current={index === activeIndex ? "step" : undefined}
          >
            <span aria-hidden="true">{completeByStage[index] ? <CheckIcon /> : index + 1}</span>
            <strong>{name}</strong>
          </li>
        ))}
      </ol>
      <div className="bridge-ledger__materials">
        <span><HammerIcon /></span>
        <div><strong>1/1</strong><small>{content.hammerMaterialLabel}</small></div>
        <div><strong>{state.threads.filter(Boolean).length}/{BRIDGE_THREAD_COUNT}</strong><small>{content.threadMaterialLabel}</small></div>
        <div><strong>{state.planks.filter(Boolean).length}/{BRIDGE_PLANK_COUNT}</strong><small>{content.plankMaterialLabel}</small></div>
      </div>
    </aside>
  );
}

export function VillageBridge({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getVillageBridgeContent(language);
  const dialogRef = useRef<HTMLElement>(null);
  const completedTargets =
    state.anchors.filter(Boolean).length +
    state.threads.filter(Boolean).length +
    state.planks.filter(Boolean).length;
  const totalTargets = BRIDGE_ANCHOR_COUNT + BRIDGE_THREAD_COUNT + BRIDGE_PLANK_COUNT;

  useEffect(() => {
    window.requestAnimationFrame(() => {
      dialogRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.phase]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    dialog.addEventListener("keydown", trapFocus);
    return () => dialog.removeEventListener("keydown", trapFocus);
  }, []);

  return (
    <section
      ref={dialogRef}
      className={`village-bridge village-bridge--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="village-bridge-title"
      tabIndex={-1}
    >
      <header className="first-thread-header village-bridge-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" /></svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="village-bridge-title">{content.title}</h1>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      <main className="bridge-builder" aria-label={content.workbenchLabel}>
        <section className="bridge-builder__workspace">
          <header className="bridge-builder__progress">
            <span>{content.progressLabel}</span>
            <strong>{completedTargets}/{totalTargets}</strong>
          </header>
          <BridgeIllustration state={state} />
        </section>
        <BuildLedger content={content} state={state} />
        {state.phase === "complete" ? (
          <section className="bridge-complete">
            <span aria-hidden="true"><HammerIcon /></span>
            <div>
              <h2 data-phase-focus tabIndex={-1}>{content.successTitle}</h2>
              <p>{content.successBody}</p>
              <strong>{content.successCallout}</strong>
            </div>
            <button type="button" onClick={onExit}>{content.successAction}</button>
          </section>
        ) : (
          <BuildControls content={content} dispatch={dispatch} state={state} />
        )}
      </main>
      {state.phase !== "complete" ? (
        <button className="bridge-builder__reset" type="button" onClick={() => dispatch({ type: "restart" })}>
          {content.resetAction}
        </button>
      ) : null}
    </section>
  );
}
