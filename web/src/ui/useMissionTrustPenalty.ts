import { useEffect, useRef } from "react";
import { useAppStore } from "../store/useAppStore";

export function useMissionTrustPenalty(
  state: object,
  isMistake: boolean,
): void {
  const previousStateRef = useRef(state);
  const wasMistakeRef = useRef(isMistake);
  const recordTrustMistake = useAppStore(
    (appState) => appState.recordTrustMistake,
  );

  useEffect(() => {
    if (previousStateRef.current === state) return;
    previousStateRef.current = state;
    const wasMistake = wasMistakeRef.current;
    wasMistakeRef.current = isMistake;
    if (!wasMistake && isMistake) recordTrustMistake();
  }, [isMistake, recordTrustMistake, state]);
}
