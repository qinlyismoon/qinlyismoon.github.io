import { useState } from "react";
import { useAppSettings } from "../../../context/AppSettingsContext";
import "./color-analysis.css";

// Where judgment sat between the model and the user: my first FigJam
// board vs the final flow. Toggle to compare; changed stages carry a
// one-line reason in the final view.
const COPY = {
  en: {
    modes: { initial: "1 · Initial idea (FigJam)", final: "2 · Final" },
    next: "See the final split →",
    legendNew: "New after testing",
    legendRemoved: "Dropped after testing",
    back: "← Back to the initial idea",
    ai: "AI does",
    user: "User does",
    boardAlt: "My first FigJam board: Color Analysis Feature Logic, AI steps on top, user steps below",
    captions: {
      initial: "My first board: the model carried most of the judgments; the user mostly checked them.",
      final: "After testing: the model reads and suggests; the user confirms and decides.",
    },
    stages: [
      {
        id: "photo",
        name: "Photo",
        initial: { ai: ["Quality check", "AI-processed portrait"], user: ["Three guided photos"] },
        final: { ai: ["Quality check"], user: ["One front photo"] },
        why: "One clear photo was enough.",
      },
      {
        id: "features",
        name: "Natural features",
        initial: {
          ai: ["Pre-fills hair color, amount, thickness, eye color, skin tone"],
          user: ["Accepts or revises"],
        },
        final: { ai: ["Pre-fills hair color, eye color, skin depth"], user: ["Confirms each", "Picks hair density"] },
        why: "With the model at the time, thickness confidence was ~0.55; the rest above 0.9.",
      },
      {
        id: "direction",
        name: "Season direction",
        initial: { ai: ["Guesses a season up front", "Picks the test groups"], user: [] },
        final: { ai: [], user: ["Each pick narrows the seasons"] },
        why: "A guessed season gave people nothing to check.",
      },
      {
        id: "drapes",
        name: "Drape comparison",
        initial: {
          ai: ["Checks picks against its guess", "Adds a third pair if they differ"],
          user: ["Compares two pairs per attribute"],
        },
        final: { ai: ["Hints which side looks better"], user: ["Decides every pair"] },
        why: "A hint helps; the choice stays with people.",
      },
    ],
  },
  zh: {
    modes: { initial: "1 · 最初想法（FigJam）", final: "2 · 最终" },
    next: "查看最终分工 →",
    legendNew: "测试后新加",
    legendRemoved: "测试后去掉",
    back: "← 回到最初想法",
    ai: "AI 负责",
    user: "用户负责",
    boardAlt: "我最初的 FigJam 白板：Color Analysis Feature Logic，上方是 AI 的步骤，下方是用户的步骤",
    captions: {
      initial: "最初的白板：大部分判断由模型承担，用户主要负责核对。",
      final: "测试之后：模型负责读取和建议，用户负责确认和决定。",
    },
    stages: [
      {
        id: "photo",
        name: "照片",
        initial: { ai: ["质量检测", "AI 处理人像"], user: ["按引导拍三张照片"] },
        final: { ai: ["质量检测"], user: ["一张正脸照"] },
        why: "一张清晰正脸就够了。",
      },
      {
        id: "features",
        name: "原生特征",
        initial: { ai: ["预填发色、发量、粗细、瞳色、肤色"], user: ["接受或修改"] },
        final: { ai: ["预填发色、瞳色、肤色深浅"], user: ["逐项确认", "选择发量"] },
        why: "当时的模型对粗细的置信度约 0.55，其他几项在 0.9 以上。",
      },
      {
        id: "direction",
        name: "季型方向",
        initial: { ai: ["先猜一个季型", "挑选测试组"], user: [] },
        final: { ai: [], user: ["每次选择都在缩小季型"] },
        why: "先猜的季型，用户无从核对。",
      },
      {
        id: "drapes",
        name: "色布对比",
        initial: { ai: ["拿用户的选择对照它的猜测", "不一致时加测第三组"], user: ["每个属性对比两组"] },
        final: { ai: ["提示哪一边更好看"], user: ["每一组都由自己决定"] },
        why: "提示可以帮忙，选择留给用户。",
      },
    ],
  },
};

// In the final view each box shows the change in place: new items carry
// a dot, items dropped after testing stay struck through and faded.
function Lines({ items, before, diff }) {
  const removed = diff ? before.filter((item) => !items.includes(item)) : [];
  if (!items.length && !removed.length) return <span className="ca-line__empty">—</span>;
  return (
    <ul className="ca-line__items">
      {items.map((item) => (
        <li key={item} className={diff && !before.includes(item) ? "is-new" : undefined}>
          {item}
        </li>
      ))}
      {removed.map((item) => (
        <li key={`x-${item}`} className="is-removed">
          <s>{item}</s>
        </li>
      ))}
    </ul>
  );
}

export default function BoundaryShift() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  const [mode, setMode] = useState("initial");
  // Switching keeps the reader's place: the rows stay where they are and
  // only their content changes, so there is no scroll on switch.
  const switchTo = (m) => setMode(m);

  return (
    <figure className={`ca-line is-${mode}`} aria-label={t.captions[mode]}>
      {/* The FigJam board stays in both views, so switching changes only
          the table below and every row keeps its place. */}
      <div className="ca-line__board">
        <img src="/work/color-analysis/framework.jpg" alt={t.boardAlt} loading="lazy" />
      </div>

      {/* Sticky bar: the switch stays in reach while the long initial
          view (board + table) scrolls past. */}
      <div className="ca-line__bar">
      <div className="ca-line__toggle" role="tablist">
        {["initial", "final"].map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={`ca-line__tab${mode === m ? " is-active" : ""}`}
            onClick={() => switchTo(m)}
          >
            {t.modes[m]}
          </button>
        ))}
      </div>
      </div>


      <div className="ca-line__grid">
        <span className="ca-line__head" />
        <span className="ca-line__head ca-line__head--ai">
          {/* Same idea as Money Map's lanes: an icon per actor. */}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" />
            <path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
          </svg>
          {t.ai}
        </span>
        <span className="ca-line__head ca-line__head--user">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="3.6" />
            <path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" />
          </svg>
          {t.user}
        </span>
        {t.stages.map((stage, i) => {
          // Both views live in every cell, stacked in one grid area: the
          // cell is as tall as the taller of the two, so switching never
          // changes the height; the views cross-fade.
          const layers = (side) =>
            ["initial", "final"].map((m) => (
              <span
                key={m}
                className={`ca-line__layer${mode === m ? " is-shown" : ""}`}
                aria-hidden={mode !== m}
              >
                <Lines items={stage[m][side]} before={stage.initial[side]} diff={m === "final"} />
              </span>
            ));
          const emptyIn = (side, m) =>
            !stage[m][side].length && !(m === "final" && stage.initial[side].length);
          return (
            <div
              key={stage.id}
              className="ca-line__row"
              style={{ "--ca-line-delay": `${i * 60}ms` }}
            >
              <span className="ca-line__stage">
                {stage.name}
                <small className="ca-line__why" aria-hidden={mode !== "final"}>
                  {stage.why}
                </small>
              </span>
              <span className={`ca-line__cell ca-line__cell--ai${emptyIn("ai", mode) ? " is-empty" : ""}`}>
                {layers("ai")}
              </span>
              <span className={`ca-line__cell ca-line__cell--user${emptyIn("user", mode) ? " is-empty" : ""}`}>
                {layers("user")}
              </span>
            </div>
          );
        })}
      </div>

      {/* Always laid out (faded in the initial view) so the height holds. */}
      <p className="ca-line__legend" aria-hidden={mode !== "final"}>
        <span><i className="ca-line__dot" aria-hidden="true" />{t.legendNew}</span>
        <span><s>{t.legendRemoved}</s></span>
      </p>

      <figcaption className="ca-line__captions">
        {["initial", "final"].map((m) => (
          <span key={m} className={`ca-line__layer${mode === m ? " is-shown" : ""}`} aria-hidden={mode !== m}>
            {t.captions[m]}
          </span>
        ))}
      </figcaption>

      {/* End of the view: the next step is one obvious click. Both labels
          share one grid cell, so the button keeps one width and place. */}
      <button
        type="button"
        className={`ca-line__next${mode === "initial" ? " is-primary" : ""}`}
        onClick={() => switchTo(mode === "initial" ? "final" : "initial")}
      >
        <span className={`ca-line__layer${mode === "initial" ? " is-shown" : ""}`} aria-hidden={mode !== "initial"}>
          {t.next}
        </span>
        <span className={`ca-line__layer${mode === "final" ? " is-shown" : ""}`} aria-hidden={mode !== "final"}>
          {t.back}
        </span>
      </button>
    </figure>
  );
}
