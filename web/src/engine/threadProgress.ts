export const FIRST_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:first-thread:v1";
export const SECOND_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:second-thread:v1";
export const THIRD_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:third-thread:v1";
export const FOURTH_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:fourth-thread:v1";
export const PLAZA_CARD_STORAGE_KEY = "tejiendo-tu-pueblo:plaza-card:v1";
export const FIFTH_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:fifth-thread:v1";
export const SIXTH_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:sixth-thread:v1";
export const THIRD_PIECE_STORAGE_KEY = "tejiendo-tu-pueblo:third-piece:v1";
export const FOURTH_PIECE_STORAGE_KEY = "tejiendo-tu-pueblo:fourth-piece:v1";
export const FIFTH_PIECE_STORAGE_KEY = "tejiendo-tu-pueblo:fifth-piece:v1";
export const SIXTH_PIECE_STORAGE_KEY = "tejiendo-tu-pueblo:sixth-piece:v1";
export const SEVENTH_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:seventh-thread:v1";
export const SEVENTH_PIECE_STORAGE_KEY = "tejiendo-tu-pueblo:seventh-piece:v1";
export const EIGHTH_THREAD_STORAGE_KEY = "tejiendo-tu-pueblo:eighth-thread:v1";
export const HAMMER_PUZZLE_STORAGE_KEY = "tejiendo-tu-pueblo:hammer-puzzle:v1";
export const VILLAGE_BRIDGE_STORAGE_KEY = "tejiendo-tu-pueblo:village-bridge:v1";
export const BEAST_ENCOUNTER_STORAGE_KEY = "tejiendo-tu-pueblo:beast-encounter:v1";

export const VILLAGE_POSITION_KEY = "tejiendo-tu-pueblo:position:v1";
export const OPEN_MISSION_KEY = "tejiendo-tu-pueblo:open-mission:v1";

export const THREAD_PROGRESS_STORAGE_KEYS = Object.freeze([
  FIRST_THREAD_STORAGE_KEY,
  SECOND_THREAD_STORAGE_KEY,
  THIRD_THREAD_STORAGE_KEY,
  FOURTH_THREAD_STORAGE_KEY,
  PLAZA_CARD_STORAGE_KEY,
  FIFTH_THREAD_STORAGE_KEY,
  SIXTH_THREAD_STORAGE_KEY,
  THIRD_PIECE_STORAGE_KEY,
  FOURTH_PIECE_STORAGE_KEY,
  FIFTH_PIECE_STORAGE_KEY,
  SIXTH_PIECE_STORAGE_KEY,
  SEVENTH_THREAD_STORAGE_KEY,
  SEVENTH_PIECE_STORAGE_KEY,
  EIGHTH_THREAD_STORAGE_KEY,
  HAMMER_PUZZLE_STORAGE_KEY,
  VILLAGE_BRIDGE_STORAGE_KEY,
  BEAST_ENCOUNTER_STORAGE_KEY,
]);

export type ThreadProgressStorage = Pick<Storage, "getItem" | "removeItem">;

export function reconcileThreadProgressStorage(
  storage: ThreadProgressStorage,
): void {
  for (
    let index = 0;
    index < THREAD_PROGRESS_STORAGE_KEYS.length - 1;
    index += 1
  ) {
    if (storage.getItem(THREAD_PROGRESS_STORAGE_KEYS[index]) !== null) continue;
    if (index === 0) {
      storage.removeItem(VILLAGE_POSITION_KEY);
      storage.removeItem(OPEN_MISSION_KEY);
    }
    THREAD_PROGRESS_STORAGE_KEYS.slice(index + 1).forEach((key) =>
      storage.removeItem(key),
    );
    return;
  }
}

export function clearThreadProgressStorage(
  storage: Pick<Storage, "removeItem">,
): void {
  for (const key of [...THREAD_PROGRESS_STORAGE_KEYS, OPEN_MISSION_KEY, VILLAGE_POSITION_KEY]) storage.removeItem(key);
}
