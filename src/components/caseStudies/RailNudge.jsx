import { useAppSettings } from "../../context/AppSettingsContext";
import { NextIcon, PrevIcon } from "../shared/DockIcons";

const LABELS = {
  en: { prev: "Scroll left", next: "Scroll right" },
  zh: { prev: "向左查看", next: "向右查看" },
};

/** Icon-only prev/next for an overflowing rail. Hidden when that side
 *  has nothing left to see, and never shown as words. */
export default function RailNudge({ canPrev, canNext, onPrev, onNext }) {
  const { language } = useAppSettings();
  const labels = LABELS[language === "zh" ? "zh" : "en"];

  return (
    <>
      {canPrev ? (
        <button
          type="button"
          className="vibe-detail__tool rail-nudge rail-nudge--prev"
          aria-label={labels.prev}
          onClick={onPrev}
        >
          <PrevIcon className="vibe-detail__tool-icon" />
        </button>
      ) : null}
      {canNext ? (
        <button
          type="button"
          className="vibe-detail__tool rail-nudge rail-nudge--next"
          aria-label={labels.next}
          onClick={onNext}
        >
          <NextIcon className="vibe-detail__tool-icon" />
        </button>
      ) : null}
    </>
  );
}
