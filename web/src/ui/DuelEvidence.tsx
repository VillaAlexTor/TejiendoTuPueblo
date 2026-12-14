import { t, type Language, type TranslationKey } from "../i18n/translate";

type Speaker = "hero" | "boss" | "ai";
export function Speech({
  language,
  speaker,
  line,
}: {
  language: Language;
  speaker: Speaker;
  line: TranslationKey;
}) {
  return (
    <p className={`duel__speech duel__speech--${speaker}`}>
      <strong>{t(language, `battle.speaker.${speaker}`)}</strong>{" "}
      <q>{t(language, line)}</q>
    </p>
  );
}

const places = ["shop", "workshop", "square", "school", "pharmacy"] as const;

export function NetworkMap({ language }: { language: Language }) {
  return (
    <figure className="duel__map">
      <figcaption>{t(language, "battle.network.reading")}</figcaption>
      <div
        className="duel__routes"
        role="img"
        aria-label={t(language, "battle.network.map")}
      >
        {places.map((place) => (
          <span key={place} className={`duel__place duel__place--${place}`}>
            <svg aria-hidden="true" viewBox="0 0 32 30">
              <path d="M2 14 16 3l14 11M6 12v15h20V12" />
              {place === "shop" || place === "workshop" ? (
                <path d="M16 13v5m0 4v.4" />
              ) : (
                <path d="m11 18 4 4 7-8" />
              )}
            </svg>
            {t(language, `battle.network.${place}`)}
          </span>
        ))}
        {(["A", "B", "C"] as const).map((letter) => (
          <span key={letter} className={`duel__link duel__link--${letter}`}>
            <b>{letter}</b>
          </span>
        ))}
      </div>
    </figure>
  );
}

const events = ["shop", "workshop", "cut", "scan"] as const;

export function ProtectedLog({ language }: { language: Language }) {
  return (
    <figure className="duel__log">
      <figcaption>{t(language, "battle.audit.reading")}</figcaption>
      <ol>
        {events.map((event) => (
          <li key={event}>
            <time>{t(language, `battle.audit.time.${event}`)}</time>
            {t(language, `battle.audit.${event}`)}
          </li>
        ))}
      </ol>
    </figure>
  );
}
