import { useLang } from "./shared";

const T = {
  en: {
    goal: "Japan trip",
    facts: ["Target $6,000", "Saved $1,500", "9 months left"],
    screens: ["Create / edit", "Goals list", "Goal detail, after a priority change"],
    before: "Before",
    now: "Now",
    beforeVals: ["$545", "$610", "$480"],
    beforeSub: "each screen used its own math",
    beforeVerdict: "Three numbers for one goal. Which one do I save?",
    nowVals: ["$500", "$500", "$500"],
    nowSub: "$4,500 left ÷ 9 months",
    nowVerdict: "One number everywhere. A change only moves it when the money or the date changes.",
    note: "Illustrative numbers. The priority bug was real in my first build.",
  },
  zh: {
    goal: "日本旅行",
    facts: ["目标 $6,000", "已存 $1,500", "还剩 9 个月"],
    screens: ["新建 / 编辑页", "Goals 列表", "目标详情（改优先级后）"],
    before: "之前",
    now: "现在",
    beforeVals: ["$545", "$610", "$480"],
    beforeSub: "每个页面各算各的",
    beforeVerdict: "同一个目标，三个数字：我到底该存多少？",
    nowVals: ["$500", "$500", "$500"],
    nowSub: "还差 $4,500 ÷ 剩 9 个月",
    nowVerdict: "到哪都是同一个数。只有钱或日期变了，它才会变。",
    note: "示意数字；改优先级会改变每月金额，是我第一版里真实存在的问题。",
  },
};

/** One goal, seen on three screens at the same moment: before, three numbers; now, one. */
export default function AmountCompare() {
  const t = T[useLang()];
  const Row = ({ label, vals, sub, verdict, steady }) => (
    <>
      <div className={`mm-amount__row${steady ? " is-steady" : ""}`}>
        <p className="mm-amount__label">{label}</p>
        {vals.map((v, i) => (
          <span key={i} className="mm-amount__val">
            {v}<small>/mo</small>
            <em>{sub}</em>
          </span>
        ))}
      </div>
      <p className={`mm-amount__verdict${steady ? " is-steady" : ""}`}>{verdict}</p>
    </>
  );
  return (
    <div className="mm-widget mm-amount">
      <div className="mm-amount__goal">
        <strong>{t.goal}</strong>
        {t.facts.map((f) => <span key={f}>{f}</span>)}
      </div>
      <div className="mm-amount__row mm-amount__row--head">
        <p className="mm-amount__label" />
        {t.screens.map((s) => <span key={s} className="mm-amount__stage">{s}</span>)}
      </div>
      <Row label={t.before} vals={t.beforeVals} sub={t.beforeSub} verdict={t.beforeVerdict} />
      <Row label={t.now} vals={t.nowVals} sub={t.nowSub} verdict={t.nowVerdict} steady />
      <p className="mm-amount__note">{t.note}</p>
    </div>
  );
}
