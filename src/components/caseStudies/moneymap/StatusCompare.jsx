import { Fragment, useState } from "react";
import { useLang } from "./shared";
import Arrow from "./Arrow";

// One $6,000 goal, 11 of 12 months gone: the plan expects $5,500, $3,600 is saved.
const T = {
  en: {
    goal: "Japan trip",
    meta: "Due next week",
    beforeTag: "Before",
    afterTag: "Now",
    beforeNote: "60% looks fine. But is it enough?",
    openNote: "$1,900 behind the plan, a week before it’s due.",
    reveal: "See what’s really going on",
    hide: "Back to the percentage",
    planAt: "Plan by now · $5,500",
    target: ["Target", "$6,000"],
    segs: [
      { id: "saved", k: "Saved", v: "$3,600" },
      { id: "gap", k: "Behind the plan", v: "$1,900" },
      { id: "later", k: "Left for the last month", v: "$500" },
    ],
    status: "At Risk",
    howLabel: "How the status is worked out",
    how: [
      { k: "Plan by now", f: "$6,000 × 11/12 months =", v: "$5,500" },
      { k: "Behind the plan", f: "$5,500 − $3,600 saved =", v: "$1,900" },
      { k: "Gap size", f: "$1,900 ÷ $6,000 =", v: "32%" },
    ],
    scaleLabel: "Gap size: how much less than the plan you’ve saved, as a share of the whole target. A small gap doesn’t count; the bigger it gets, the worse the status:",
    bands: [
      { id: "on", label: "On Track", range: "0–5%" },
      { id: "behind", label: "Behind", range: "5–20%" },
      { id: "risk", label: "At Risk", range: "20%+" },
    ],
    here: "This goal · 32%",
  },
  zh: {
    goal: "日本旅行",
    meta: "下周到期",
    beforeTag: "之前",
    afterTag: "现在",
    beforeNote: "60% 看起来不错，可是够吗？",
    openNote: "离到期只剩一周，却比计划落后 $1,900。",
    reveal: "看看实际情况",
    hide: "回到百分比",
    planAt: "计划此时应有 · $5,500",
    target: ["目标", "$6,000"],
    segs: [
      { id: "saved", k: "已存", v: "$3,600" },
      { id: "gap", k: "比计划落后", v: "$1,900" },
      { id: "later", k: "留给最后一个月", v: "$500" },
    ],
    status: "At Risk",
    howLabel: "状态怎么算出来",
    how: [
      { k: "计划此时应有", f: "$6,000 × 11/12 个月 =", v: "$5,500" },
      { k: "比计划落后", f: "$5,500 − 已存 $3,600 =", v: "$1,900" },
      { k: "落后幅度", f: "$1,900 ÷ 目标 $6,000 =", v: "32%" },
    ],
    scaleLabel: "落后幅度：比计划少存的钱，占整个目标的比例。差一点不算落后，差得越多状态越严重：",
    bands: [
      { id: "on", label: "On Track", range: "0–5%" },
      { id: "behind", label: "Behind", range: "5–20%" },
      { id: "risk", label: "At Risk", range: "20% 以上" },
    ],
    here: "这个目标 · 32%",
  },
};

// share of the bar for each part, before and after the reveal
const SEG_W = { saved: 60, gap: 31.7, later: 8.3 };
// status scale drawn 0–40%: 5 / 15 / 20 points wide; this goal sits at 32%
const BAND_W = { on: 12.5, behind: 37.5, risk: 50 };
const HERE = (32 / 40) * 100;

/** Same goal: first the old percentage; click to tear it open against the plan. */
export default function StatusCompare() {
  const t = T[useLang()];
  const [open, setOpen] = useState(false);
  return (
    <div className={`mm-widget mm-reveal${open ? " is-open" : ""}`}>
      <div className="mm-reveal__top">
        <div>
          <p className="mm-reveal__tag">{open ? t.afterTag : t.beforeTag}</p>
          <p className="mm-reveal__q">{open ? t.openNote : t.beforeNote}</p>
        </div>
        <button type="button" className="mm-reveal__btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          {open ? t.hide : t.reveal}
          <span aria-hidden="true">{open ? "↺" : "→"}</span>
        </button>
      </div>

      <div className="mm-reveal__card">
        <div className="mm-reveal__head">
          <p className="mm-reveal__goal">{t.goal}</p>
          {open
            ? <span className="mm-reveal__chip">{t.status}</span>
            : <span className="mm-reveal__pct">60%</span>}
        </div>
        <p className="mm-reveal__meta">{t.meta}</p>

        <div className="mm-reveal__track">
          <span className="mm-reveal__plan" style={{ left: "91.7%" }}>
            <em>{t.planAt}</em>
          </span>
          <div className="mm-reveal__bar">
            {t.segs.map((s) => (
              <span
                key={s.id}
                className={`mm-reveal__seg mm-reveal__seg--${s.id}`}
                style={{ width: `${s.id === "saved" || open ? SEG_W[s.id] : 0}%` }}
              />
            ))}
          </div>
          <div className="mm-reveal__legend">
            {t.segs.filter((s) => s.id !== "later").map((s) => (
              <div key={s.id} className={`mm-reveal__leg mm-reveal__leg--${s.id}`} style={{ width: `${SEG_W[s.id]}%` }}>
                <p>{s.k}</p>
                <strong>{s.v}</strong>
              </div>
            ))}
            <div className="mm-reveal__leg mm-reveal__leg--end">
              <p>{t.target[0]}</p>
              <strong>{t.target[1]}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="mm-reveal__more" aria-hidden={!open}>
        <div className="mm-reveal__inner">
          <p className="mm-reveal__eq">
            {t.how.map((h, i) => (
              <Fragment key={h.f}>
                {i > 0 ? <Arrow className="mm-reveal__eqarrow" /> : null}
                <span><small>{h.k}</small>{h.f} <b>{h.v}</b></span>
              </Fragment>
            ))}
          </p>

          <p className="mm-reveal__label">{t.scaleLabel}</p>
          <div className="mm-reveal__scale">
            <span className="mm-reveal__here" style={{ left: `${HERE}%` }}><em>{t.here}</em></span>
            <div className="mm-reveal__bands">
              {t.bands.map((b) => (
                <span key={b.id} className={`mm-reveal__band mm-reveal__band--${b.id}`} style={{ width: `${BAND_W[b.id]}%` }} />
              ))}
            </div>
            <div className="mm-reveal__bandlegend">
              {t.bands.map((b) => (
                <div key={b.id} style={{ width: `${BAND_W[b.id]}%` }} className={`mm-reveal__bl mm-reveal__bl--${b.id}`}>
                  <strong>{b.label}</strong>
                  <p>{b.range}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
