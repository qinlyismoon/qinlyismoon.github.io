import { useLang } from "./shared";

// Goal stages, and what each one means for the other two states.
const T = {
  en: {
    cols: ["Stage", "Asks for money each month", "Where the money is", "Progress status"],
    rows: [
      { id: "active", s: "Active", ask: "Yes", money: "In the goal", prog: "On Track · Behind · At Risk" },
      { id: "paused", s: "Paused", ask: "No", money: "Stays in the goal", prog: "Not judged" },
      { id: "done", s: "Completed", ask: "No", money: "Stays in the goal", prog: "Not judged" },
      { id: "ended", s: "Ended", ask: "No", money: "Moves to Free to assign", prog: "Not judged" },
      { id: "deleted", s: "Deleted", ask: "—", money: "Moved to Free to assign first", prog: "Goal is gone" },
    ],
  },
  zh: {
    cols: ["阶段", "每月要求存钱", "钱在哪", "进度状态"],
    rows: [
      { id: "active", s: "进行中", ask: "要", money: "在目标里", prog: "On Track · Behind · At Risk" },
      { id: "paused", s: "已暂停", ask: "不要", money: "留在目标里", prog: "不判断" },
      { id: "done", s: "已完成", ask: "不要", money: "留在目标里", prog: "不判断" },
      { id: "ended", s: "已结束", ask: "不要", money: "进入 Free to assign", prog: "不判断" },
      { id: "deleted", s: "删除", ask: "—", money: "先移到 Free to assign", prog: "目标消失" },
    ],
  },
};

export default function GoalStages() {
  const t = T[useLang()];
  return (
    <div className="mm-widget mm-stages">
      <div className="mm-stages__row mm-stages__row--head">
        {t.cols.map((c) => <span key={c}>{c}</span>)}
      </div>
      {t.rows.map((r) => (
        <div key={r.id} className={`mm-stages__row mm-stages__row--${r.id}`}>
          <span className="mm-stages__stage">{r.s}</span>
          <span>{r.ask}</span>
          <span>{r.money}</span>
          <span>{r.prog}</span>
        </div>
      ))}
    </div>
  );
}
