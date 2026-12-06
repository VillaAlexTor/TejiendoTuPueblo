import { useEffect, useRef, useState, type ReactNode } from "react";
import { PLAZA_CARD_DETAILS } from "../data/plazaCard";
import { t, type Language } from "../i18n/translate";

type BankCardDiscoveryProps = Readonly<{
  controls: ReactNode;
  language: Language;
  onClose: () => void;
}>;

export function BankCardDiscovery({
  controls,
  language,
  onClose,
}: BankCardDiscoveryProps) {
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">(
    "idle",
  );

  useEffect(() => {
    closeButtonRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const focusable = Array.from(
          panelRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ) ?? [],
        );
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
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const copyCard = async () => {
    const text = [
      t(language, "game.card.bank"),
      `${t(language, "game.card.number")}: ${PLAZA_CARD_DETAILS.number}`,
      `${t(language, "game.card.expiry")}: ${PLAZA_CARD_DETAILS.expiry}`,
      `${t(language, "game.card.security")}: ${PLAZA_CARD_DETAILS.securityCode}`,
      `${t(language, "game.card.holder")}: ${t(language, "game.card.holder.value")}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };

  return (
    <section
      ref={panelRef}
      className="bank-card-reveal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-card-reveal-title"
      aria-describedby="bank-card-reveal-description"
    >
      {controls}
      <div className="bank-card-reveal__panel">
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

        <div className="bank-card-reveal__actions">
          <button
            ref={closeButtonRef}
            className="bank-card-reveal__copy-action"
            type="button"
            onClick={() => void copyCard()}
          >
            {t(language, "game.card.copy")}
          </button>
          <button
            className="bank-card-reveal__continue"
            type="button"
            onClick={onClose}
          >
            {t(language, "game.card.continue")}
          </button>
        </div>
        <p className="bank-card-reveal__copy-status" role="status">
          {copyStatus === "copied"
            ? t(language, "game.card.copied")
            : copyStatus === "failed"
              ? t(language, "game.card.copy.failed")
              : ""}
        </p>
      </div>
    </section>
  );
}
