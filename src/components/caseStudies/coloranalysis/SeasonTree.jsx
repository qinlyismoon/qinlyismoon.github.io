import { useState } from "react";
import { useAppSettings } from "../../../context/AppSettingsContext";
import "./color-analysis.css";

// The 12-season decision tree from the prototype's own rules
// (seasonDecisionTree.ts, matching the expert's table). Drawn as a tree
// in merged cells: each column is one attribute, read left to right, and
// a cell spans every row below it. The 6 combinations with no season are
// shown as dashed rows, so you can see why some paths settle early.

// none: this combination has no season.
// note: the secondary evidence that splits an identical pair.
const ROWS = [
  { p: ["warm", "high", "high", "clear"], en: "Bright Spring", zh: "亮春" },
  { p: ["warm", "high", "high", "muted"], none: true },
  { p: ["warm", "high", "low", "clear"], en: "Light Spring", zh: "浅春" },
  { p: ["warm", "high", "low", "muted"], en: "Soft Spring", zh: "柔春" },
  { p: ["warm", "low", "high", "clear"], none: true },
  { p: ["warm", "low", "high", "muted"], en: "Bright Autumn", zh: "亮秋" },
  { p: ["warm", "low", "low", "clear"], none: true },
  { p: ["warm", "low", "low", "muted"], en: "Soft Autumn", zh: "柔秋", note: "depthNormal", tie: "depth" },
  { p: ["warm", "low", "low", "muted"], en: "Deep Autumn", zh: "深秋", note: "depthDeep", tie: "depth" },
  { p: ["cool", "high", "high", "clear"], en: "Bright Summer", zh: "亮夏" },
  { p: ["cool", "high", "high", "muted"], none: true },
  { p: ["cool", "high", "low", "clear"], en: "Light Summer", zh: "浅夏", note: "votes21", tie: "votes" },
  { p: ["cool", "high", "low", "clear"], en: "Pale Winter", zh: "浅冬", note: "votes30", tie: "votes" },
  { p: ["cool", "high", "low", "muted"], en: "Soft Summer", zh: "柔夏" },
  { p: ["cool", "low", "high", "clear"], en: "Bright Winter", zh: "亮冬" },
  { p: ["cool", "low", "high", "muted"], none: true },
  { p: ["cool", "low", "low", "clear"], en: "Deep Winter", zh: "深冬" },
  { p: ["cool", "low", "low", "muted"], none: true },
];

const COPY = {
  en: {
    heads: ["01 Temperature", "02 Value", "03 Saturation", "04 Clarity", "Season · tap to trace"],
    short: ["Temp.", "Value", "Sat.", "Clarity", "Season · tap"],
    v: [
      { warm: "Warm", cool: "Cool" },
      { high: "High", low: "Low" },
      { high: "High", low: "Low" },
      { clear: "Clear", muted: "Muted" },
    ],
    none: "No season",
    noneShort: "None",
    notes: {
      depthNormal: "Value: normal Low",
      depthDeep: "Value: deep Low",
      votes21: "Cool in 2 of 3",
      votes30: "Cool in 3 of 3",
    },
  },
  zh: {
    heads: ["01 冷暖", "02 明度", "03 彩度", "04 清浊", "季型 · 点选查看路径"],
    short: ["冷暖", "明度", "彩度", "清浊", "季型 · 点选"],
    v: [
      { warm: "暖", cool: "冷" },
      { high: "高", low: "低" },
      { high: "高", low: "低" },
      { clear: "清", muted: "浊" },
    ],
    none: "这种组合不存在",
    noneShort: "不存在",
    notes: {
      depthNormal: "明度：正常的低",
      depthDeep: "明度：偏深的低",
      votes21: "冷暖：2 冷 1 暖",
      votes30: "冷暖：3 次都冷",
    },
  },
};

// Merge runs of rows that share the same path prefix into one cell.
function cellsFor(level) {
  const out = [];
  ROWS.forEach((r, i) => {
    const k = r.p.slice(0, level + 1).join("/");
    const last = out[out.length - 1];
    if (last && last.k === k) last.span += 1;
    else out.push({ k, start: i, span: 1, val: r.p[level], none: true });
    out[out.length - 1].none = out[out.length - 1].none && !!r.none;
  });
  return out;
}
const LEVELS = [0, 1, 2, 3].map(cellsFor);

export default function SeasonTree() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  const [sel, setSel] = useState(0);
  const selKey = ROWS[sel].p.join("/");

  return (
    <figure className="ca-tree">
      <div className="ca-tree__scroll">
        <div className="ca-tree__grid" style={{ gridTemplateRows: `auto repeat(${ROWS.length}, minmax(2.4rem, auto))` }}>
          {t.heads.map((h, i) => (
            <span key={h} className={`ca-tree__head${i === 4 ? " is-pick" : ""}`} style={{ gridColumn: i + 1, gridRow: 1 }}>
              <span className="ca-tree__head-full">{h}</span>
              <span className="ca-tree__head-short">{t.short[i]}</span>
            </span>
          ))}

          {LEVELS.map((cells, level) =>
            cells.map((c) => {
              const hot = selKey.startsWith(c.k);
              const dead = c.none;
              return (
                <span
                  key={`${level}-${c.k}-${c.start}`}
                  className={`ca-tree__cell${dead ? " is-none" : ""}${hot ? " is-hot" : ""}`}
                  style={{ gridColumn: level + 1, gridRow: `${c.start + 2} / span ${c.span}` }}
                >
                  {t.v[level][c.val]}
                </span>
              );
            }),
          )}

          {ROWS.map((r, i) =>
            r.none ? (
              <span key={`none-${i}`} className="ca-tree__season is-none" style={{ gridColumn: 5, gridRow: i + 2 }}>
                <span className="ca-tree__head-full">{t.none}</span>
                <span className="ca-tree__head-short">{t.noneShort}</span>
              </span>
            ) : (
            <button
              key={r.en}
              type="button"
              className={`ca-tree__season${i === sel ? " is-hot" : ""}`}
              style={{ gridColumn: 5, gridRow: i + 2 }}
              onClick={() => setSel(i)}
              aria-pressed={i === sel}
            >
              <span className="ca-tree__radio" aria-hidden="true" />
              <span className="ca-tree__name">{language === "zh" ? r.zh : r.en}</span>
              {language === "zh" ? <span className="ca-tree__en">{r.en}</span> : null}
              {r.note ? <span className="ca-tree__note">{t.notes[r.note]}</span> : null}
            </button>
            ),
          )}
        </div>
      </div>
    </figure>
  );
}
