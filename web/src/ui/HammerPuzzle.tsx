import { useEffect, useRef, type Dispatch, type ReactNode } from "react";
import {
  getHammerPuzzleContent,
  type HammerPuzzleContent,
} from "../data/hammerPuzzle";
import {
  HAMMER_PIECE_IDS,
  HAMMER_SLOT_ORDER,
  type HammerPieceId,
  type HammerPuzzleAction,
  type HammerPuzzleState,
} from "../engine/hammerPuzzle";
import { shouldPenalizeTrust } from "../engine/missionTrust";
import type { Language } from "../i18n/translate";
import { useMissionTrustPenalty } from "./useMissionTrustPenalty";
import "./HammerPuzzle.css";

type Props = Readonly<{
  language: Language;
  state: HammerPuzzleState;
  dispatch: Dispatch<HammerPuzzleAction>;
  onExit: () => void;
  controls?: ReactNode;
}>;

function HammerIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32">
      <path d="M4 6h20v8H4zM24 8h5v4h-5M14 14h7l-2 15h-5z" />
      <path d="M4 6 1 10l3 4" />
    </svg>
  );
}

function CheckIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 4 4L19 6" /></svg>;
}

export function HammerPuzzle({
  language,
  state,
  dispatch,
  onExit,
  controls,
}: Props) {
  const content = getHammerPuzzleContent(language);
  const puzzleRef = useRef<HTMLElement>(null);
  useMissionTrustPenalty(
    state,
    shouldPenalizeTrust("hammer-puzzle", state.status),
  );

  useEffect(() => {
    window.requestAnimationFrame(() => {
      puzzleRef.current
        ?.querySelector<HTMLElement>("[data-phase-focus]")
        ?.focus({ preventScroll: true });
    });
  }, [state.phase]);

  useEffect(() => {
    const puzzle = puzzleRef.current;
    if (!puzzle) return undefined;
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        puzzle.querySelectorAll<HTMLElement>(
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
    puzzle.addEventListener("keydown", trapFocus);
    return () => puzzle.removeEventListener("keydown", trapFocus);
  }, []);

  return (
    <section
      ref={puzzleRef}
      className={`hammer-puzzle hammer-puzzle--${state.phase}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hammer-puzzle-title"
      tabIndex={-1}
    >
      <header className="first-thread-header hammer-puzzle-header">
        <button className="first-thread-exit" type="button" onClick={onExit}>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6" /></svg>
          <span>{content.exitAction}</span>
        </button>
        <div className="first-thread-heading">
          <h1 id="hammer-puzzle-title">{content.title}</h1>
        </div>
        <div className="first-thread-controls">{controls}</div>
      </header>

      {state.phase === "complete" ? (
        <HammerSuccess content={content} onExit={onExit} />
      ) : (
        <HammerWorkbench content={content} dispatch={dispatch} state={state} />
      )}
    </section>
  );
}

function PieceShape({ piece }: Readonly<{ piece: HammerPieceId }>) {
  return <span className={`hammer-fragment hammer-fragment--${piece}`} aria-hidden="true"><i /><b /></span>;
}

function HammerBoard({
  content,
  dispatch,
  state,
  complete = false,
}: Readonly<{
  content: HammerPuzzleContent;
  dispatch?: Dispatch<HammerPuzzleAction>;
  state: HammerPuzzleState;
  complete?: boolean;
}>) {
  return (
    <div className={`hammer-board ${complete ? "is-complete" : ""}`} aria-label={content.workbenchLabel}>
      <div className="hammer-board__threads" aria-hidden="true"><i /><i /><i /><i /></div>
      {HAMMER_SLOT_ORDER.map((expectedPiece, slot) => {
        const placedPiece = state.slots[slot];
        const label = placedPiece
          ? `${content.removeAction}: ${content.pieceNames[placedPiece]}`
          : `${content.placeAction} ${content.slotNames[expectedPiece]}`;
        return (
          <button
            key={expectedPiece}
            className={`hammer-slot hammer-slot--${expectedPiece} ${placedPiece ? "is-filled" : ""}`}
            type="button"
            aria-label={label}
            disabled={complete}
            onClick={() => {
              if (!dispatch) return;
              dispatch(
                placedPiece
                  ? { type: "remove-piece", slot }
                  : { type: "place-selected", slot },
              );
            }}
          >
            {placedPiece ? <PieceShape piece={placedPiece} /> : <span aria-hidden="true" />}
          </button>
        );
      })}
      <span className="hammer-board__knot" aria-hidden="true"><HammerIcon /></span>
    </div>
  );
}

function HammerWorkbench({
  content,
  dispatch,
  state,
}: Readonly<{
  content: HammerPuzzleContent;
  dispatch: Dispatch<HammerPuzzleAction>;
  state: HammerPuzzleState;
}>) {
  const placedCount = state.slots.filter(Boolean).length;
  const availablePieces = HAMMER_PIECE_IDS.filter((piece) => !state.slots.includes(piece));
  const error = state.status === "select-piece"
    ? content.selectError
    : state.status === "wrong-slot"
      ? content.wrongSlotError
      : "";
  return (
    <main className="hammer-workbench">
      <section className="hammer-workbench__stage">
        <header>
          <div>
            <h2 data-phase-focus tabIndex={-1}>{content.instructionTitle}</h2>
            <p>{content.instructionBody}</p>
          </div>
          <strong><span>{content.progressLabel}</span>{placedCount}/8</strong>
        </header>
        <HammerBoard content={content} dispatch={dispatch} state={state} />
      </section>

      <aside className="hammer-tray">
        <header><h2>{content.trayTitle}</h2><p>{content.trayBody}</p></header>
        <div className="hammer-tray__selection" aria-live="polite">
          <span>{content.selectedLabel}</span>
          <strong>{state.selectedPiece ? content.pieceNames[state.selectedPiece] : content.noSelection}</strong>
        </div>
        <div className="hammer-tray__pieces">
          {availablePieces.map((piece) => (
            <button
              key={piece}
              className={state.selectedPiece === piece ? "is-selected" : ""}
              type="button"
              aria-pressed={state.selectedPiece === piece}
              onClick={() => dispatch({ type: "select-piece", piece })}
            >
              <PieceShape piece={piece} />
              <span>{content.pieceNames[piece]}</span>
            </button>
          ))}
        </div>
        {error ? <p className="hammer-puzzle__error" role="alert">{error}</p> : null}
        <button className="hammer-puzzle__reset" type="button" onClick={() => dispatch({ type: "restart" })}>
          {content.resetAction}
        </button>
      </aside>
    </main>
  );
}

function HammerSuccess({ content, onExit }: Readonly<{ content: HammerPuzzleContent; onExit: () => void }>) {
  const completeState: HammerPuzzleState = {
    phase: "complete",
    slots: HAMMER_SLOT_ORDER,
    status: "idle",
  };
  return (
    <main className="hammer-success">
      <div className="hammer-success__artifact"><HammerBoard content={content} state={completeState} complete /></div>
      <section>
        <span aria-hidden="true"><CheckIcon /></span>
        <h2 data-phase-focus tabIndex={-1}>{content.successTitle}</h2>
        <p>{content.successBody}</p>
        <div><strong>{content.hammerName}</strong><small>{content.hammerPurpose}</small></div>
        <button className="first-thread-primary hammer-puzzle__primary" type="button" onClick={onExit}>
          <HammerIcon /> {content.successAction}
        </button>
      </section>
    </main>
  );
}
