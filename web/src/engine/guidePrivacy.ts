import policy from "../../../server/internal/tutor/guide/privacy.json";

const patterns = policy.patterns.map((pattern) => new RegExp(pattern, "iu"));

export const privateGuideMessage = policy.hidden;
export const privateGuideReply = policy.reply;

export function containsGuidePrivateData(text: string) {
  return patterns.some((pattern) => pattern.test(text));
}

export function privateGuideObservation(value: unknown): boolean {
  if (typeof value === "string") return containsGuidePrivateData(value);
  if (typeof value === "number")
    return value >= 1e12 && containsGuidePrivateData(String(value));
  if (!value || typeof value !== "object") return false;
  return Object.entries(value).some(
    ([key, item]) =>
      containsGuidePrivateData(key) ||
      (typeof item === "string" &&
        containsGuidePrivateData(key + "=" + item)) ||
      privateGuideObservation(item),
  );
}
