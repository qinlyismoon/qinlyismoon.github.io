import { useLang } from "./shared";

// Three parallel groups: the question people had, and the problem in the app behind it.
const T = {
  en: [
    { id: "goal", name: "Goal", q: "What happens if I stop?", seen: "Stopping a goal mostly means deleting it." },
    { id: "money", name: "Money", q: "Where does the extra count?", seen: "Extra money doesn’t belong to any goal." },
    { id: "progress", name: "Progress", q: "Am I saving enough?", seen: "Only a percentage, and the monthly amount changes unexplained." },
  ],
  zh: [
    { id: "goal", name: "目标", q: "我停下来会怎样？", seen: "想停下一个目标，基本只能删除。" },
    { id: "money", name: "钱", q: "多出来的钱算在哪？", seen: "多出来的钱，不属于任何目标。" },
    { id: "progress", name: "进度", q: "我这样存够不够？", seen: "只有百分比，每月金额变了也不说明。" },
  ],
};

export default function ThreeStates() {
  const t = T[useLang()];
  return (
    <div className="mm-widget mm-trio">
      {t.map((s) => (
        <div key={s.id} className="mm-trio__card">
          <p className="mm-trio__name">{s.name}</p>
          <p className="mm-trio__q">{s.q}</p>
          <p className="mm-trio__seen">{s.seen}</p>
        </div>
      ))}
    </div>
  );
}
