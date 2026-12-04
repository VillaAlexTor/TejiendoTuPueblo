import { describe, expect, it } from "vitest";
import {
  FIRST_THREAD_STORAGE_KEY,
  EIGHTH_THREAD_STORAGE_KEY,
  HAMMER_PUZZLE_STORAGE_KEY,
  VILLAGE_BRIDGE_STORAGE_KEY,
  BEAST_ENCOUNTER_STORAGE_KEY,
  FIFTH_PIECE_STORAGE_KEY,
  SIXTH_PIECE_STORAGE_KEY,
  SEVENTH_PIECE_STORAGE_KEY,
  SEVENTH_THREAD_STORAGE_KEY,
  FIFTH_THREAD_STORAGE_KEY,
  FOURTH_THREAD_STORAGE_KEY,
  FOURTH_PIECE_STORAGE_KEY,
  PLAZA_CARD_STORAGE_KEY,
  SECOND_THREAD_STORAGE_KEY,
  SIXTH_THREAD_STORAGE_KEY,
  THIRD_PIECE_STORAGE_KEY,
  THIRD_THREAD_STORAGE_KEY,
  clearThreadProgressStorage,
  reconcileThreadProgressStorage,
} from "./threadProgress";

function createStorage(entries: Readonly<Record<string, string>> = {}) {
  const values = new Map(Object.entries(entries));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    removeItem: (key: string) => values.delete(key),
    snapshot: () => Object.fromEntries(values),
  };
}

describe("thread progress storage", () => {
  it("cascades a first-thread reset into the later missions", () => {
    const storage = createStorage({
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    });

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({});
  });

  it("removes the elder save when the mint-house save is missing", () => {
    const storage = createStorage({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    });

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
    });
  });

  it("removes the archive save when the elder save is missing", () => {
    const storage = createStorage({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    });

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
    });
  });

  it("removes the plaza card when the archive save is missing", () => {
    const storage = createStorage({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    });

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
    });
  });

  it("keeps an intact ordered progression", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual(entries);
  });

  it("removes the tablet piece when the sixth thread save is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
    });
  });

  it("removes the vault piece when the tablet piece save is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
    });
  });

  it("clears every thread save without touching preferences", () => {
    const storage = createStorage({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      "tejiendo-tu-pueblo:settings": "keep-me",
    });

    clearThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      "tejiendo-tu-pueblo:settings": "keep-me",
    });
  });

  it("removes the secure-bridge piece when the vault piece is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
    });
  });

  it("removes the photo-privacy piece when the secure bridge is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
    });
  });

  it("removes the seventh thread when the photo-privacy piece is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SEVENTH_THREAD_STORAGE_KEY]: "qr-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
    });
  });

  it("removes the seventh piece when the QR thread is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
      [SEVENTH_PIECE_STORAGE_KEY]: "account-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
    });
  });

  it("removes the eighth thread when the account-recovery piece is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
      [SEVENTH_THREAD_STORAGE_KEY]: "qr-complete",
      [EIGHTH_THREAD_STORAGE_KEY]: "archive-recovered",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
      [SEVENTH_THREAD_STORAGE_KEY]: "qr-complete",
    });
  });

  it("removes the hammer puzzle when the eighth thread is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
      [SEVENTH_THREAD_STORAGE_KEY]: "qr-complete",
      [SEVENTH_PIECE_STORAGE_KEY]: "account-complete",
      [HAMMER_PUZZLE_STORAGE_KEY]: "hammer-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).toEqual({
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
      [SEVENTH_THREAD_STORAGE_KEY]: "qr-complete",
      [SEVENTH_PIECE_STORAGE_KEY]: "account-complete",
    });
  });

  it("removes the village bridge when the hammer puzzle is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
      [SEVENTH_THREAD_STORAGE_KEY]: "qr-complete",
      [SEVENTH_PIECE_STORAGE_KEY]: "account-complete",
      [EIGHTH_THREAD_STORAGE_KEY]: "archive-recovered",
      [VILLAGE_BRIDGE_STORAGE_KEY]: "crossing-complete",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).not.toHaveProperty(VILLAGE_BRIDGE_STORAGE_KEY);
  });

  it("removes the beast encounter when the bridge is missing", () => {
    const entries = {
      [FIRST_THREAD_STORAGE_KEY]: "green-complete",
      [SECOND_THREAD_STORAGE_KEY]: "mint-complete",
      [THIRD_THREAD_STORAGE_KEY]: "elder-complete",
      [FOURTH_THREAD_STORAGE_KEY]: "archive-complete",
      [PLAZA_CARD_STORAGE_KEY]: "card-collected",
      [FIFTH_THREAD_STORAGE_KEY]: "inbox-complete",
      [SIXTH_THREAD_STORAGE_KEY]: "transfer-complete",
      [THIRD_PIECE_STORAGE_KEY]: "tablet-complete",
      [FOURTH_PIECE_STORAGE_KEY]: "vault-complete",
      [FIFTH_PIECE_STORAGE_KEY]: "bridge-complete",
      [SIXTH_PIECE_STORAGE_KEY]: "privacy-complete",
      [SEVENTH_THREAD_STORAGE_KEY]: "qr-complete",
      [SEVENTH_PIECE_STORAGE_KEY]: "account-complete",
      [EIGHTH_THREAD_STORAGE_KEY]: "archive-recovered",
      [HAMMER_PUZZLE_STORAGE_KEY]: "hammer-complete",
      [BEAST_ENCOUNTER_STORAGE_KEY]: "blackout",
    };
    const storage = createStorage(entries);

    reconcileThreadProgressStorage(storage);

    expect(storage.snapshot()).not.toHaveProperty(BEAST_ENCOUNTER_STORAGE_KEY);
  });
});
