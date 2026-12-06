import answers from "../../../server/internal/tutor/guide/answers.json";
import type { Language } from "../i18n/translate";

function normalized(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const entries = answers.map((entry) => ({
  ...entry,
  words: entry.words.map(normalized),
}));
const followUp =
  /^(why|how so|can you explain|an example|give me an example|por que|como asi|un ejemplo|dame un ejemplo|explicame)( eso| please| por favor)?$/;
const wantsDirection =
  /\b(help|hint|first|next|stuck|inspect|start|ayuda|pista|primero|siguiente|atasc\w*|revisar|empiezo|inspeccionar|hago ahora)\b/;

export function offlineGuideAnswer(options: {
  question: string;
  previousQuestion?: string;
  mission: string;
  language: Language;
  hints: readonly string[];
  generalHint: string;
}): string {
  const { mission, language, hints, generalHint } = options;
  const question = normalized(options.question);
  const terms =
    " " +
    (followUp.test(question) && options.previousQuestion
      ? normalized(options.previousQuestion)
      : question) +
    " ";
  // Longer phrases win ties such as a greeting alongside a specific question.
  let best: (typeof entries)[number] | undefined;
  let bestScore = 0;
  for (const entry of entries) {
    if (entry.mission && entry.mission !== mission) continue;
    const matches = entry.words.filter((word) =>
      terms.includes(" " + word + " "),
    );
    const score = matches.length
      ? Math.max(...matches.map((word) => word.length)) +
        (entry.mission ? 12 : 0)
      : 0;
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  if (best) return best[language];
  if (wantsDirection.test(question)) return hints[0] ?? generalHint;
  return entries.find((entry) => entry.id === "unknown")![language];
}
