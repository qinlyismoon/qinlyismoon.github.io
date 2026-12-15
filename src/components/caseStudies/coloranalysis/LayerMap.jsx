import { useAppSettings } from "../../../context/AppSettingsContext";
import "./color-analysis.css";

const S = "/work/color-analysis/screens/";

// Exploded view of the three layers, built from real prototype screens:
// 01 the conversation (bottom), 02 a task card floating where it sits in
// the chat (just above the input bar), 03 a full-screen task on top.
const COPY = {
  en: {
    layers: [
      { n: "03", title: "Full-screen task", body: "Camera and drape test. Opens from a card, covers the screen, then returns to the chat." },
      { n: "02", title: "Task card", body: "Short inputs, such as confirming details. Sits inside the chat, just above the input bar." },
      { n: "01", title: "Conversation", body: "The AI stylist explains the purpose, tracks progress, and sums up each step." },
    ],
    alt: "Three stacked layers: conversation, task card, full-screen task",
  },
  zh: {
    layers: [
      { n: "03", title: "全屏任务", body: "拍照和色布测试。从卡片打开、占满屏幕，完成后回到对话。" },
      { n: "02", title: "任务卡片", body: "简短输入，比如确认个人信息。在对话里，停在输入框上方。" },
      { n: "01", title: "对话", body: "AI 造型师说明目的、推进进度、总结每一步。" },
    ],
    alt: "三层叠放：对话、任务卡片、全屏任务",
  },
};

export default function LayerMapWidget() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  return (
    <figure className="ca-stack" aria-label={t.alt}>
      <div className="ca-stack__stage" aria-hidden="true">
        <div className="ca-stack__planes">
          <div className="ca-stack__plane ca-stack__plane--1">
            <img src={`${S}02-chat-start.jpg`} alt="" loading="lazy" />
          </div>
          <div className="ca-stack__plane ca-stack__plane--2">
            <img className="ca-stack__card" src={`${S}layer-card.png`} alt="" loading="lazy" />
          </div>
          <div className="ca-stack__plane ca-stack__plane--3">
            <img src={`${S}07-camera.jpg`} alt="" loading="lazy" />
          </div>
        </div>
      </div>
      <ol className="ca-stack__labels">
        {t.layers.map((layer) => (
          <li key={layer.n} className={`ca-stack__label ca-stack__label--${layer.n}`}>
            <span className="ca-stack__n">{layer.n}</span>
            <strong>{layer.title}</strong>
            <span className="ca-stack__body">{layer.body}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
