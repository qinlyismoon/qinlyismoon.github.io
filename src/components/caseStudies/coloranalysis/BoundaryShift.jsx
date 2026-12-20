import { useState } from "react";
import { useAppSettings } from "../../../context/AppSettingsContext";
import "./color-analysis.css";

// Where judgment sat between the model and the user: my first FigJam
// board vs the final flow. Toggle to compare; changed stages carry a
// one-line reason in the final view.
const COPY = {
  en: {
    modes: { initial: "Initial idea · FigJam", final: "Final" },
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
        why: "Thickness reads were wrong; the model wasn't confident.",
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
    modes: { initial: "最初想法 · FigJam", final: "最终" },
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
        why: "粗细会读错，模型也没把握。",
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

function Lines({ items }) {
  if (!items.length) return <span className="ca-line__empty">—</span>;
  return (
    <ul className="ca-line__items">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function BoundaryShift() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  const [mode, setMode] = useState("initial");

  return (
    <figure className={`ca-line is-${mode}`} aria-label={t.captions[mode]}>
      <div className="ca-line__toggle" role="tablist">
        {["initial", "final"].map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={`ca-line__tab${mode === m ? " is-active" : ""}`}
            onClick={() => setMode(m)}
          >
            {t.modes[m]}
          </button>
        ))}
      </div>

      {mode === "initial" ? (
        <div className="ca-line__board">
          <img
            src="/work/color-analysis/framework.jpg"
            alt={t.boardAlt}
            loading="lazy"
          />
        </div>
      ) : null}

      <div className="ca-line__grid" key={mode}>
        <span className="ca-line__head" />
        <span className="ca-line__head ca-line__head--ai"><i aria-hidden="true" />{t.ai}</span>
        <span className="ca-line__head ca-line__head--user"><i aria-hidden="true" />{t.user}</span>
        {t.stages.map((stage, i) => (
          <div
            key={stage.id}
            className="ca-line__row"
            style={{ "--ca-line-delay": `${i * 60}ms` }}
          >
            <span className="ca-line__stage">
              {stage.name}
              {mode === "final" ? <small className="ca-line__why">{stage.why}</small> : null}
            </span>
            <span className="ca-line__cell ca-line__cell--ai">
              <Lines items={stage[mode].ai} />
            </span>
            <span className="ca-line__cell ca-line__cell--user">
              <Lines items={stage[mode].user} />
            </span>
          </div>
        ))}
      </div>

      <figcaption>{t.captions[mode]}</figcaption>
    </figure>
  );
}
