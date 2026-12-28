import { useLang } from "./shared";

function Table({ cols, rows, name }) {
  return (
    <div className={`mm-widget mm-stages mm-stages--${name}`}>
      <div className="mm-stages__row mm-stages__row--head">
        {cols.map((c) => <span key={c}>{c}</span>)}
      </div>
      {rows.map((r) => (
        <div key={r.id} className={`mm-stages__row mm-stages__row--${r.id}`}>
          {r.cells.map((c, i) => (
            <span key={cols[i]} className={i === 0 ? "mm-stages__stage" : r.open === i ? "mm-stages__open" : ""}>{c}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

// Findings: what the person wants to do → what that means for the goal and the record.
const STAGES = {
  en: {
    cols: ["The person wants to…", "The goal", "Monthly saving", "What’s already saved"],
    rows: [
      { id: "adjust", cells: ["Change the date or target", "Stays Active", "Recalculated", "Counts toward this goal"] },
      { id: "shift", cells: ["Fund a more important goal first", "Both stay Active", "Recalculated for both", "Part counts toward the other"] },
      { id: "paused", open: 1, cells: ["Take a few months off", "Paused", "Not for now", "Counts toward this goal"] },
      { id: "done", open: 1, cells: ["Use it: the goal is reached", "Completed", "None", "Spent from their own account"] },
      { id: "ended", open: 1, cells: ["Drop it before it’s reached", "Ended early or deleted", "None", "Needs a new use"] },
    ],
  },
  zh: {
    cols: ["用户想做什么", "目标变成", "每月要存的", "已经存下的钱"],
    rows: [
      { id: "adjust", cells: ["改日期或金额", "还是进行中", "重新计算", "算在这个目标名下"] },
      { id: "shift", cells: ["先完成更重要的目标", "两个都还在进行中", "两边重新计算", "一部分算到那个目标"] },
      { id: "paused", open: 1, cells: ["这几个月先不存", "已暂停", "暂时不用存", "算在这个目标名下"] },
      { id: "done", open: 1, cells: ["已经达成，准备花掉", "已达成", "不用再存", "从自己的账户用掉"] },
      { id: "ended", open: 1, cells: ["没达成，但不打算存了", "提前结束或删除", "不用再存", "需要重新安排"] },
    ],
  },
};

// Design: actions by purpose, side by side.
const OPTIONS = {
  en: {
    cols: ["Action", "Good for", "The goal", "What’s already saved"],
    rows: [
      { id: "shift", cells: ["Move", "Another goal matters more now", "Both stay", "Part counts toward that goal"] },
      { id: "paused", cells: ["Pause", "Money is tight, but I’ll be back", "Stays, marked Paused", "Counts toward this goal"] },
      { id: "ended", cells: ["End early", "Dropping it, but keep the record", "Stays, marked Ended", "Becomes Free to assign"] },
      { id: "remove", cells: ["Delete", "Dropping it, no record needed", "Leaves the list", "Becomes Free to assign"] },
    ],
  },
  zh: {
    cols: ["操作", "适合什么时候", "目标", "已经存下的钱"],
    rows: [
      { id: "shift", cells: ["挪动", "优先级变了，先存更重要的", "两个都保留", "一部分算到那个目标"] },
      { id: "paused", cells: ["暂停", "最近手头紧，之后还想继续", "保留，显示「已暂停」", "还算在这个目标名下"] },
      { id: "ended", cells: ["提前结束", "没达成就不存了，留个记录", "保留，显示「已结束」", "变成 Free to assign"] },
      { id: "remove", cells: ["删除", "没达成就不存了，不留记录", "从列表里消失", "变成 Free to assign"] },
    ],
  },
};

export default function GoalStages() {
  return <Table name="stages" {...STAGES[useLang()]} />;
}

export function StopOptions() {
  return <Table name="options" {...OPTIONS[useLang()]} />;
}
