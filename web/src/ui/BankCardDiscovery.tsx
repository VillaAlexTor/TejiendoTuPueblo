import { useEffect, useRef } from "react";
import { PLAZA_CARD_DETAILS } from "../data/plazaCard";
import { t, type Language } from "../i18n/translate";

type BankCardDiscoveryProps = Readonly<{
  language: Language;
  onClose: () => void;
}>;

export function BankCardDiscovery({
  language,
  onClose,
}: BankCardDiscoveryProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className="bank-card-reveal" role="presentation">
      <section
        className="bank-card-reveal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bank-card-reveal-title"
        aria-describedby="bank-card-reveal-description"
      >
        <span className="bank-card-reveal__rays" aria-hidden="true" />
        <div className="bank-card-reveal__copy">
          <h2 id="bank-card-reveal-title">
            {t(language, "game.card.reveal.title")}
          </h2>
          <p id="bank-card-reveal-description">
            {t(language, "game.card.reveal.body")}
          </p>
        </div>

        <div className="bank-card" aria-label={t(language, "game.card.aria")}>
          <div className="bank-card__masthead">
            <span className="bank-card__mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <strong>{t(language, "game.card.bank")}</strong>
            <span>{t(language, "game.card.training")}</span>
          </div>
          <span className="bank-card__chip" aria-hidden="true" />
          <p
            className="bank-card__number"
            aria-label={t(language, "game.card.number")}
          >
            {PLAZA_CARD_DETAILS.number}
          </p>
          <dl className="bank-card__details">
            <div>
              <dt>{t(language, "game.card.holder")}</dt>
              <dd>{t(language, "game.card.holder.value")}</dd>
            </div>
            <div>
              <dt>{t(language, "game.card.expiry")}</dt>
              <dd>{PLAZA_CARD_DETAILS.expiry}</dd>
            </div>
            <div>
              <dt>{t(language, "game.card.security")}</dt>
              <dd>{PLAZA_CARD_DETAILS.securityCode}</dd>
            </div>
          </dl>
        </div>

        <p className="bank-card-reveal__notice">
          {t(language, "game.card.notice")}
        </p>
        <button
          ref={closeButtonRef}
          className="bank-card-reveal__continue"
          type="button"
          onClick={onClose}
        >
          {t(language, "game.card.continue")}
        </button>
      </section>
    </div>
  );
}
