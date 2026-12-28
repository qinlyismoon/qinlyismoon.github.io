import { useLang } from "./shared";

// After money moves: one message per destination, each with its own next step.
const T = {
  en: {
    alt: "The message appears at the top of the Goals page.",
    rows: [
      { id: "free", when: "End a goal early, or delete it", msg: "$1,800 moved to Free to assign", cta: "See", next: "Not given to a goal yet. Put it toward another one, or take it out." },
      { id: "goal", when: "Move to another goal", msg: "$1,800 moved to Japan Adventure", cta: "View goal", next: "Counts toward Japan Adventure. See its new progress." },
      { id: "out", when: "Take it out", msg: "$1,800 taken out", cta: "View record", next: "No longer counted as saved. The record stays in History." },
    ],
  },
  zh: {
    alt: "提示出现在 Goals 页面顶部。",
    rows: [
      { id: "free", when: "提前结束或删除目标", msg: "$1,800 moved to Free to assign", cta: "See", next: "还没分给任何目标。可以分给别的目标，或取出来用。" },
      { id: "goal", when: "挪到别的目标", msg: "$1,800 moved to Japan Adventure", cta: "View goal", next: "算进了日本旅行，可以查看它的新进度。" },
      { id: "out", when: "取出来", msg: "$1,800 taken out", cta: "View record", next: "不再算作存款，可以用在别处；历史里留有记录。" },
    ],
  },
};

export default function MoneyAfter() {
  const t = T[useLang()];
  return (
    <div className="mm-widget mm-after">
      <img className="mm-after__phone" src="/money-map/rules/after-phone.webp" alt={t.alt} loading="lazy" />
      <div className="mm-after__rows">
        {t.rows.map((r) => (
          <div key={r.id} className="mm-after__row">
            <p className="mm-after__when">{r.when}</p>
            <div className="mm-after__toast">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5A2.5 2.5 0 0 1 6.500 5H18v3M4 7.500V17a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H4.500M20 12h-4a1.500 1.500 0 0 0 0 3h4" /></svg>
              <span>{r.msg}</span>
              <b>{r.cta}</b>
            </div>
            <p className="mm-after__next">{r.next}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
