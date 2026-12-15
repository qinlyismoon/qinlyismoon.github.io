import { useAppSettings } from "../../../context/AppSettingsContext";
import "./color-analysis.css";

const S = "/work/color-analysis/screens/";

// Replaces the capability table: each row is paired with the real
// prototype screen where that decision shows up.
const COPY = {
  en: {
    tested: "Tested",
    model: "Model",
    decision: "Decision",
    aiShare: "AI involvement",
    rows: [
      {
        screen: "07-camera",
        title: "Photo",
        tested: "Front + two 45° sides vs. one front photo",
        model: "One clear front photo was enough for a first read",
        decision: "Single framed shot",
        level: 3,
      },
      {
        screen: "10-hair",
        title: "Hair, eye, skin depth",
        tested: "Read from the photo",
        model: "Mostly reliable; dye, contacts, lighting shift it",
        decision: "AI pre-fills, user confirms",
        level: 2,
      },
      {
        screen: "13-density",
        title: "Hair density",
        tested: "Volume and strand thickness",
        model: "Volume right, thickness wrong; low confidence",
        decision: "Left to the user",
        level: 0,
      },
      {
        screen: "18-drape-b-ai",
        title: "Drape comparison",
        tested: "Which side suits better",
        model: "Useful as a hint only",
        decision: "AI suggests, user decides",
        level: 1,
      },
    ],
    scale: ["User decides", "AI hints", "AI pre-fills", "AI handles"],
    caption: "Model capability, then the split between AI and the user — each on the screen where it lands.",
  },
  zh: {
    tested: "测试",
    model: "模型表现",
    decision: "设计决定",
    aiShare: "AI 参与",
    rows: [
      {
        screen: "07-camera",
        title: "照片",
        tested: "正脸加两张 45° 侧脸，对比一张正脸",
        model: "一张清晰正脸就够做初步判断",
        decision: "只保留一张带轮廓的正脸照",
        level: 3,
      },
      {
        screen: "10-hair",
        title: "发色、瞳色、肤色深浅",
        tested: "从照片读取",
        model: "大体可靠；染发、美瞳、光线会让它偏移",
        decision: "AI 预填，用户确认",
        level: 2,
      },
      {
        screen: "13-density",
        title: "发量",
        tested: "发量多少和发丝粗细",
        model: "发量对、粗细会错；模型可信度偏低",
        decision: "交给用户填写",
        level: 0,
      },
      {
        screen: "18-drape-b-ai",
        title: "色布对比",
        tested: "哪一边更适合",
        model: "只适合作为提示",
        decision: "AI 建议，用户决定",
        level: 1,
      },
    ],
    scale: ["用户决定", "AI 提示", "AI 预填", "AI 处理"],
    caption: "先看模型能力，再决定 AI 和用户怎么分工——每一项都对应它落在的那个界面。",
  },
};

export default function CapabilityCards() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  return (
    <figure className="ca-cap" aria-label={t.caption}>
      <ol className="ca-cap__grid">
        {t.rows.map((row) => (
          <li key={row.screen} className="ca-cap__card">
            <img
              className="ca-shot"
              src={`${S}${row.screen}.jpg`}
              alt={row.title}
              loading="lazy"
            />
            <strong className="ca-cap__title">{row.title}</strong>
            <span className="ca-cap__k">{t.tested}</span>
            <span className="ca-cap__v">{row.tested}</span>
            <span className="ca-cap__k">{t.model}</span>
            <span className="ca-cap__v">{row.model}</span>
            <span className="ca-cap__label ca-cap__rule">{t.decision}</span>
            <span className="ca-cap__value">{row.decision}</span>
            <span className="ca-cap__ai" aria-label={`${t.aiShare}: ${t.scale[row.level]}`}>
              <span className="ca-cap__ai-label">{t.aiShare}</span>
              <span className="ca-cap__meter" aria-hidden="true">
                {[1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`ca-cap__tick${i <= row.level ? " is-on" : ""}`}
                  />
                ))}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <figcaption>{t.caption}</figcaption>
    </figure>
  );
}
