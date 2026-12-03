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
]);

export type ThreadProgressStorage = Pick<Storage, "getItem" | "removeItem">;

export function reconcileThreadProgressStorage(
  storage: ThreadProgressStorage,
): void {
  if (storage.getItem(FIRST_THREAD_STORAGE_KEY) === null) {
    storage.removeItem(SECOND_THREAD_STORAGE_KEY);
    storage.removeItem(THIRD_THREAD_STORAGE_KEY);
    storage.removeItem(FOURTH_THREAD_STORAGE_KEY);
    storage.removeItem(PLAZA_CARD_STORAGE_KEY);
    storage.removeItem(FIFTH_THREAD_STORAGE_KEY);
    storage.removeItem(SIXTH_THREAD_STORAGE_KEY);
    storage.removeItem(THIRD_PIECE_STORAGE_KEY);
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(SECOND_THREAD_STORAGE_KEY) === null) {
    storage.removeItem(THIRD_THREAD_STORAGE_KEY);
    storage.removeItem(FOURTH_THREAD_STORAGE_KEY);
    storage.removeItem(PLAZA_CARD_STORAGE_KEY);
    storage.removeItem(FIFTH_THREAD_STORAGE_KEY);
    storage.removeItem(SIXTH_THREAD_STORAGE_KEY);
    storage.removeItem(THIRD_PIECE_STORAGE_KEY);
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(THIRD_THREAD_STORAGE_KEY) === null) {
    storage.removeItem(FOURTH_THREAD_STORAGE_KEY);
    storage.removeItem(PLAZA_CARD_STORAGE_KEY);
    storage.removeItem(FIFTH_THREAD_STORAGE_KEY);
    storage.removeItem(SIXTH_THREAD_STORAGE_KEY);
    storage.removeItem(THIRD_PIECE_STORAGE_KEY);
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(FOURTH_THREAD_STORAGE_KEY) === null) {
    storage.removeItem(PLAZA_CARD_STORAGE_KEY);
    storage.removeItem(FIFTH_THREAD_STORAGE_KEY);
    storage.removeItem(SIXTH_THREAD_STORAGE_KEY);
    storage.removeItem(THIRD_PIECE_STORAGE_KEY);
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(PLAZA_CARD_STORAGE_KEY) === null) {
    storage.removeItem(FIFTH_THREAD_STORAGE_KEY);
    storage.removeItem(SIXTH_THREAD_STORAGE_KEY);
    storage.removeItem(THIRD_PIECE_STORAGE_KEY);
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(FIFTH_THREAD_STORAGE_KEY) === null) {
    storage.removeItem(SIXTH_THREAD_STORAGE_KEY);
    storage.removeItem(THIRD_PIECE_STORAGE_KEY);
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(SIXTH_THREAD_STORAGE_KEY) === null) {
    storage.removeItem(THIRD_PIECE_STORAGE_KEY);
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(THIRD_PIECE_STORAGE_KEY) === null) {
    storage.removeItem(FOURTH_PIECE_STORAGE_KEY);
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
    return;
  }

  if (storage.getItem(FOURTH_PIECE_STORAGE_KEY) === null) {
    storage.removeItem(FIFTH_PIECE_STORAGE_KEY);
  }
}

export function clearThreadProgressStorage(
  storage: Pick<Storage, "removeItem">,
): void {
  THREAD_PROGRESS_STORAGE_KEYS.forEach((key) => storage.removeItem(key));
}
