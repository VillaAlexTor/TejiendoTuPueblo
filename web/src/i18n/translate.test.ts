import { describe, expect, it } from "vitest";
import { getTranslationKeys, t } from "./translate";

describe("translations", () => {
  it("keeps Spanish and English keys in parity", () => {
    expect(getTranslationKeys("es")).toEqual(getTranslationKeys("en"));
  });

  it("returns the selected language", () => {
    expect(t("es", "entry.door")).toBe("Entrar por la puerta");
    expect(t("en", "entry.door")).toBe("Enter through the door");
  });
});
