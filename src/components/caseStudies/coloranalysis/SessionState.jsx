import { useAppSettings } from "../../../context/AppSettingsContext";
import "./color-analysis.css";

const S = "/work/color-analysis/screens/";

// The input bar's two states, cropped from the prototype: white starts a
// new conversation (feed, outfits); purple means the user is inside a
// session — here, the color analysis.
const COPY = {
  en: {
    states: [
      { file: "input-new", label: "White", body: "The next message starts a new conversation." },
      { file: "input-session", label: "Purple", body: "Inside a session; messages stay with the color analysis." },
    ],
  },
  zh: {
    states: [
      { file: "input-new", label: "白色", body: "下一条消息开始新一轮对话。" },
      { file: "input-session", label: "紫色", body: "正在一个对话里，消息都留在色彩测试中。" },
    ],
  },
};

export default function SessionState() {
  const { language } = useAppSettings();
  const t = COPY[language] ?? COPY.en;
  return (
    <figure className="ca-session">
      {t.states.map((state) => (
        <div key={state.file} className="ca-session__row">
          <img src={`${S}${state.file}.png`} alt="" loading="lazy" />
          <span className="ca-session__label">{state.label}</span>
          <span className="ca-session__body">{state.body}</span>
        </div>
      ))}
    </figure>
  );
}
