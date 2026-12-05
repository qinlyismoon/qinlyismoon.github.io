import { useAppSettings } from "../../../context/AppSettingsContext";

// The prototype's feeling set: the Mood Meter's two questions (energy,
// pleasantness) place a feeling in a quadrant; four feelings per
// quadrant, 16 in all. The quadrant sets the color; a feeling with a
// designed 3D form shows its shape. Data mirrors the Dec 2026 review.
const ROWS = [
  [
    { q: "hu", en: "Anger", zh: "愤怒", shape: { en: "flame", zh: "火焰" } },
    { q: "hu", en: "Fear", zh: "害怕" },
    { q: "hp", en: "Happiness", zh: "开心", shape: { en: "star", zh: "星星" } },
    { q: "hp", en: "Excitement", zh: "兴奋" },
  ],
  [
    { q: "hu", en: "Irritation", zh: "烦躁", shape: { en: "shards", zh: "碎片" } },
    { q: "hu", en: "Nervousness", zh: "紧张" },
    { q: "hp", en: "Anticipation", zh: "期待" },
    { q: "hp", en: "Pride", zh: "自豪" },
  ],
  [
    { q: "lu", en: "Boredom", zh: "无聊" },
    { q: "lu", en: "Disappointment", zh: "失望" },
    { q: "lp", en: "Contentment", zh: "满足" },
    { q: "lp", en: "Relaxation", zh: "放松", shape: { en: "cloud", zh: "云朵" } },
  ],
  [
    { q: "lu", en: "Sadness", zh: "难过", shape: { en: "drop", zh: "水滴" } },
    { q: "lu", en: "Loneliness", zh: "孤独" },
    { q: "lp", en: "Ease", zh: "自在" },
    { q: "lp", en: "Calm", zh: "平静" },
  ],
];

const COPY = {
  en: {
    high: "High energy",
    low: "Low energy",
    unpleasant: "Unpleasant",
    pleasant: "Pleasant",
    legend: "Filled: has a 3D form (5 of 16)",
    aria: "The 16 feelings in the prototype, arranged by energy and pleasantness",
  },
  zh: {
    high: "能量高",
    low: "能量低",
    unpleasant: "不愉快",
    pleasant: "愉快",
    legend: "填色：已有 3D 形体（16 个中的 5 个）",
    aria: "原型里的 16 种情绪，按能量和愉悦度排列",
  },
};

export default function FeelingGrid() {
  const { language } = useAppSettings();
  const lang = language === "zh" ? "zh" : "en";
  const t = COPY[lang];

  return (
    <figure className="th-grid" aria-label={t.aria}>
      <div className="th-grid__frame">
        <span className="th-grid__axis th-grid__axis--top">↑ {t.high}</span>
        <span className="th-grid__axis th-grid__axis--left">{t.unpleasant}</span>
        <div className="th-grid__cells">
          {ROWS.flat().map((cell) => (
            <div
              key={cell.en}
              className={`th-grid__cell th-grid__cell--${cell.q}${
                cell.shape ? " is-formed" : ""
              }`}
            >
              <span className="th-grid__name">{cell[lang]}</span>
              {cell.shape ? (
                <span className="th-grid__shape">{cell.shape[lang]}</span>
              ) : null}
            </div>
          ))}
        </div>
        <span className="th-grid__axis th-grid__axis--right">{t.pleasant} →</span>
        <span className="th-grid__axis th-grid__axis--bottom">{t.low}</span>
      </div>
      <figcaption className="th-grid__legend">{t.legend}</figcaption>
    </figure>
  );
}
