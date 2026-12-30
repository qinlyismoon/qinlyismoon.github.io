import { useAppSettings } from "../../../context/AppSettingsContext";
import Arrow from "../moneymap/Arrow";
import RailNudge from "../RailNudge";
import useHorizontalRail from "../../../hooks/useHorizontalRail";
import "./color-analysis.css";

const S = "/work/color-analysis/screens/";

// One example path through the four attributes, on the prototype's own
// result cards. The seasons left at each step depend on the user's
// picks; once one season is left, the user chooses to see the report
// now or to test clarity first.
const COPY = {
  en: {
    steps: [
      { step: "Start", result: "Four attributes", left: "All 12 seasons possible", screen: "15-hub" },
      { step: "01 Temperature", result: "Warm", left: "Spring · Autumn", screen: "21-temp-done" },
      { step: "02 Value", result: "High", left: "Spring", screen: "23-value-done" },
      { step: "03 Saturation", result: "High", left: "Bright Spring", screen: "25-sat-done" },
      { step: "Report", result: "Bright Spring", left: "Or test clarity first", screen: "29-report-profile", end: true },
    ],
    caption:
      "The seasons left at each step depend on the user's picks. Once one is left, the user chooses: view the report now, or test clarity first.",
  },
  zh: {
    steps: [
      { step: "起点", result: "四个属性", left: "12 个季型都有可能", screen: "15-hub" },
      { step: "01 冷暖", result: "暖", left: "春 · 秋", screen: "21-temp-done" },
      { step: "02 明度", result: "高", left: "春", screen: "23-value-done" },
      { step: "03 彩度", result: "高", left: "Bright Spring", screen: "25-sat-done" },
      { step: "报告", result: "Bright Spring", left: "也可以先测清浊", screen: "29-report-profile", end: true },
    ],
    caption:
      "每一步还剩哪些季型，取决于用户的选择。只剩一个时，用户可以选择直接看报告，或者先测清浊。",
  },
};

export default function SeasonFlow() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  // On a phone the five steps stay in one row and swipe sideways, in
  // order, instead of wrapping into a 2-column grid.
  const rail = useHorizontalRail();
  const edge = `${rail.edges.start ? " has-more-start" : ""}${rail.edges.end ? " has-more-end" : ""}`;

  return (
    <figure className="ca-flow" aria-label={t.caption}>
      <div ref={rail.wrapRef} className={`ca-flow__wrap${edge}`}>
      <RailNudge canPrev={rail.canPrev} canNext={rail.canNext} onPrev={rail.stepPrev} onNext={rail.stepNext} />
      <ol ref={rail.scrollerRef} className="ca-flow__rail">
        {t.steps.map((step, i) => (
          <li key={step.step} className={`ca-flow__node${step.end ? " is-end" : ""}`}>
            <img
              className="ca-shot"
              src={`${S}${step.screen}.jpg`}
              alt={`${step.step}: ${step.result}`}
              loading="lazy"
            />
            <span className="ca-flow__kicker">{step.step}</span>
            <strong className="ca-flow__title">{step.result}</strong>
            <span className="ca-flow__note">{step.left}</span>
            {/* The site's shared flow arrow (thin line, open head). */}
            {i < t.steps.length - 1 ? <Arrow className="ca-flow__arrow" /> : null}
          </li>
        ))}
      </ol>
      </div>
      <figcaption>{t.caption}</figcaption>
    </figure>
  );
}
