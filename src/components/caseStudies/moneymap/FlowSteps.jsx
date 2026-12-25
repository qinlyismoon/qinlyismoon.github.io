import { Fragment } from "react";
import { useLang } from "./shared";
import Arrow from "./Arrow";

const T = {
  en: {
    focus: "Focus of this case study",
    steps: [
      { t: "Set a goal", d: "Monthly amount shown before saving" },
      { t: "Each month", d: "Goals shows what’s still needed" },
      { t: "Add money", d: "See the result, then confirm" },
      { t: "Check progress", d: "On Track · Behind · At Risk" },
      { t: "Plans change", d: "Take out, move, pause, end, edit" },
      { t: "Finish or end", d: "Leftover money goes to Free to assign" },
    ],
  },
  zh: {
    focus: "本案例重点",
    steps: [
      { t: "设定目标", d: "保存前就看到每月金额" },
      { t: "每个月", d: "Goals 页显示本月还差多少" },
      { t: "存钱", d: "先看结果，再确认" },
      { t: "看进度", d: "On Track · Behind · At Risk" },
      { t: "计划变了", d: "取钱、挪钱、暂停、结束、修改" },
      { t: "完成或结束", d: "剩下的钱进入 Free to assign" },
    ],
  },
};

/** The six steps of a goal's life; steps 5–6 (plans change) are grouped as the focus. */
export default function FlowSteps() {
  const t = T[useLang()];
  const Step = ({ s, i }) => (
    <li className="mm-steps__step">
      <span className="mm-steps__num">{i + 1}</span>
      <p className="mm-steps__title">{s.t}</p>
      <p className="mm-steps__desc">{s.d}</p>
    </li>
  );
  return (
    <div className="mm-widget mm-steps">
      <ol className="mm-steps__row">
        {t.steps.slice(0, 4).map((s, i) => (
          <Fragment key={s.t}>
            <Step s={s} i={i} />
            <Arrow className="mm-steps__arrow" />
          </Fragment>
        ))}
        <li className="mm-steps__focus">
          <p className="mm-steps__focuslabel">{t.focus}</p>
          <ol className="mm-steps__row mm-steps__row--inner">
            <Step s={t.steps[4]} i={4} />
            <Arrow className="mm-steps__arrow" />
            <Step s={t.steps[5]} i={5} />
          </ol>
        </li>
      </ol>
    </div>
  );
}
