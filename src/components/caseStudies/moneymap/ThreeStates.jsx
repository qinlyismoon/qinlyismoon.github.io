import { useLang } from "./shared";

// The three states every change is checked against. Each card carries the
// bug from my first build that showed the state wasn't defined yet.
const T = {
  en: {
    bugLabel: "Bug in my first build",
    added: "Added",
    states: [
      {
        id: "money",
        name: "Money",
        q: "Where is it?",
        values: ["New money", "In a goal", "Free to assign", "Taken out"],
        bugs: ["Adding more than needed made the extra disappear.", "Lowering a target below what was saved cut off the difference."],
      },
      {
        id: "goal",
        name: "Goal",
        q: "What stage is it in?",
        values: ["Active", "Paused", "Completed", "Ended"],
        bugs: ["Delete was the only way to stop a goal, so pausing, ending early and throwing it away looked the same."],
      },
      {
        id: "progress",
        name: "Progress",
        q: "Is it enough?",
        values: ["On Track", "Behind", "At Risk"],
        bugs: ["Changing a goal’s priority quietly changed its monthly amount."],
      },
    ],
  },
  zh: {
    bugLabel: "第一版里的问题",
    added: "新增",
    states: [
      {
        id: "money",
        name: "钱的状态",
        q: "钱在哪里？",
        values: ["新的钱", "在目标里", "Free to assign", "已取出"],
        bugs: ["存入超过所需时，多出来的钱直接消失了。", "把目标改到低于已存，差额被截掉了。"],
      },
      {
        id: "goal",
        name: "目标的状态",
        q: "目标在什么阶段？",
        values: ["进行中", "已暂停", "已完成", "已结束"],
        bugs: ["「删除」是停下目标的唯一方式，暂停、提前结束和彻底丢掉看起来都一样。"],
      },
      {
        id: "progress",
        name: "进度的状态",
        q: "进度够不够？",
        values: ["On Track", "Behind", "At Risk"],
        bugs: ["改优先级时，每月金额悄悄变了。"],
      },
    ],
  },
};

export default function ThreeStates() {
  const t = T[useLang()];
  return (
    <div className="mm-widget mm-three">
      {t.states.map((s, i) => (
        <div key={s.id} className={`mm-three__card mm-three__card--${s.id}`}>
          <p className="mm-three__num">{String(i + 1).padStart(2, "0")}</p>
          <p className="mm-three__name">{s.name}</p>
          <p className="mm-three__q">{s.q}</p>
          <div className="mm-three__values">
            {s.values.map((v, vi) => (
              <span key={v} className={`mm-three__v mm-three__v--${s.id}-${vi}`}>
                {v}
                {s.id === "money" && vi === 2 ? <b className="mm-three__added">{t.added}</b> : null}
              </span>
            ))}
          </div>
          <div className="mm-three__bug">
            <p className="mm-three__buglabel">{t.bugLabel}</p>
            {s.bugs.map((b) => <p key={b} className="mm-three__bugtext">{b}</p>)}
          </div>
        </div>
      ))}
    </div>
  );
}
