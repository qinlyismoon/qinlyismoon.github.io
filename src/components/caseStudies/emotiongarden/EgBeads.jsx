import { useEffect, useRef, useState } from "react";
import { useInView, useZh } from "./motion/MotionKit";
import { Bead, Wash } from "./Marks";

/* ---------------------------------------------------------------------------
 * "Feelings on a thread" — how one row of "What you lived most" is built,
 * one layer at a time: a line, then beads, then color, then time. Every
 * row keeps what the row above had and adds one thing, on the same days,
 * so the eye reads straight down. The right column says what was added.
 * The layers arrive in that order, once, when the plate comes into view.
 * ------------------------------------------------------------------------- */

const FEEL = ["fear", "anticipation"]; // anxiety, from the sample garden
const DAYS = 30;
const CAME = [12, 19, 20, 24, 25, 27];
const HOURS = 16;

const STEPS = [
  {
    k: "line",
    title: ["A line is a month", "一条线，是一个月"],
    note: ["From the first day to the last.", "从第一天到最后一天。"],
  },
  {
    k: "beads",
    title: ["A bead is a moment", "一颗珠子，是一个时刻"],
    note: ["It sits on the day it came.", "落在它发生的那一天。"],
  },
  {
    k: "color",
    title: ["Color is the feeling", "颜色，是感受"],
    note: ["Fear and anticipation dye one bead: anxiety.", "恐惧和期待染在一起，就是焦虑。"],
  },
  {
    k: "time",
    title: ["A wash is time", "晕开的圆，是时间"],
    note: ["The longer it lasted in all, the wider it spreads.", "加起来越久，晕得越开。"],
  },
];

function Added({ step, t }) {
  if (step === "line") return <span>{t(`${DAYS} days`, `${DAYS} 天`)}</span>;
  if (step === "beads") return <span>{t(`${CAME.length} times`, `${CAME.length} 次`)}</span>;
  if (step === "color")
    return (
      <span className="eg-thread__key">
        <span>
          <Bead feel={["fear"]} />
          {t("fear", "恐惧")}
        </span>
        <span>
          <Bead feel={["anticipation"]} />
          {t("anticipation", "期待")}
        </span>
      </span>
    );
  return (
    <span className="eg-thread__time">
      <Wash feel={FEEL} r={21} />
      <span>{t(`${HOURS} h`, `${HOURS} 小时`)}</span>
    </span>
  );
}

export default function EgBeads() {
  const zh = useZh();
  const ref = useRef(null);
  const inView = useInView(ref);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (inView) setShown(true);
  }, [inView]);
  const t = (en, z) => (zh ? z : en);

  return (
    <div className="eg-motion eg-thread-wrap">
      <ol ref={ref} className={`eg-thread${shown ? " is-shown" : ""}`}>
        {STEPS.map((s, i) => (
          <li key={s.k} className={`eg-thread__row is-${s.k}`} style={{ "--row": i }}>
            <div className="eg-thread__say">
              <b>{t(...s.title)}</b>
              <span>{t(...s.note)}</span>
            </div>
            <div className="eg-thread__line" aria-hidden="true">
              {i > 0
                ? CAME.map((d, j) => (
                    <span
                      key={d}
                      className="eg-thread__bead"
                      style={{ left: `${(d / (DAYS - 1)) * 100}%`, "--j": j }}
                    >
                      <i className="eg-bead is-plain" />
                      {i > 1 ? <Bead feel={FEEL} /> : null}
                    </span>
                  ))
                : null}
            </div>
            <div className="eg-thread__added">
              <Added step={s.k} t={t} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
