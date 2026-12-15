import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  CodeBlock,
  DemoFrame,
  MOVE,
  useAutoplay,
  useFlipList,
  useReducedMotion,
  useZh,
} from "./MotionKit";

/* ---------------------------------------------------------------------------
 * "A week of weather" — each day's moments read as weather.
 * Refined: picking a day slides the marker along the week, the date rolls
 * in the direction of time, every share glides to its new value (600 ms,
 * cubic out) and the legend re-sorts by share — rows pass like cards.
 * Early version (watercolour): the date text and the numbers were swapped
 * in place, and the legend kept a fixed order.
 * ------------------------------------------------------------------------- */

const START = new Date(2026, 10, 2); // Mon Nov 2
const WX = [
  { k: "clear", en: "Clear", zh: "晴", c: "#D8B25C" },
  { k: "rain", en: "Rain", zh: "雨", c: "#7E98BA" },
  { k: "mist", en: "Mist", zh: "雾", c: "#A7B2A8" },
  { k: "wind", en: "Wind", zh: "风", c: "#BF8E7E" },
];
// Seven days of weather shares (each day sums to 100).
const DAYS = [
  [62, 18, 12, 8],
  [40, 35, 15, 10],
  [12, 58, 22, 8],
  [8, 30, 44, 18],
  [26, 12, 20, 42],
  [48, 10, 30, 12],
  [70, 6, 14, 10],
];

const dateOf = (i) => {
  const t = new Date(START);
  t.setDate(t.getDate() + i);
  return t;
};
const wkShort = (t, zh) =>
  zh ? "周" + "日一二三四五六"[t.getDay()] : t.toLocaleDateString("en-US", { weekday: "short" });
const monthDay = (t, zh) =>
  zh ? `${t.getMonth() + 1}月${t.getDate()}日` : t.toLocaleDateString("en-US", { month: "long", day: "numeric" });

const CODE = `
/* a date label that rolls like a ticker: the old value leaves upward,
   the new one rises in (dir -1 reverses for earlier days).
   day and month are two slots; each rolls only when its own value changes */
function tick(box, text, dir = 1){
  const cur = box.querySelector('.tk:not(.out)');
  const nx = document.createElement('span');
  nx.className = 'tk'; nx.textContent = text;
  nx.style.transform = \`translateY(\${dir * 100}%)\`;
  box.appendChild(nx); cur.classList.add('out');
  requestAnimationFrame(() => {
    cur.style.transform = \`translateY(\${-dir * 100}%)\`;
    nx.style.transform = 'translateY(0)';
  });
  setTimeout(() => cur.remove(), 420);
}

/* weathers in order of share, largest first: the legend lists it first */
const KS = WKEYS.slice().sort((a, b) => T.w[b] - T.w[a]);
const want = KS.map(k => lg.querySelector(\`.wl[data-k="\${k}"]\`));
const before = new Map(rows.map(x => [x, x.getBoundingClientRect().top]));
want.forEach(x => lg.appendChild(x));
want.forEach(x => { const d = before.get(x) - x.getBoundingClientRect().top;
                    if (d) passMove(x, d); });
KS.forEach(k => tween($('#wv-' + k), T.w[k] * 100));   // 600ms, cubic out
`;

/** Rolling label: keeps the leaving copy for 420 ms while the new one rises. */
function Ticker({ text, dir, animate }) {
  const [items, setItems] = useState([{ id: 0, text, state: "in" }]);
  const idRef = useRef(0);
  useEffect(() => {
    setItems((cur) => {
      const live = cur.find((c) => c.state !== "out");
      if (live && live.text === text) return cur;
      if (!animate) return [{ id: ++idRef.current, text, state: "in" }];
      const id = ++idRef.current;
      return [
        ...cur.filter((c) => c.state !== "out").map((c) => ({ ...c, state: "out", dir })),
        { id, text, state: "enter", dir },
      ];
    });
  }, [text, dir, animate]);
  useEffect(() => {
    if (!items.some((c) => c.state === "enter")) return undefined;
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        setItems((cur) => cur.map((c) => (c.state === "enter" ? { ...c, state: "in" } : c))),
      ),
    );
    const t = window.setTimeout(() => setItems((cur) => cur.filter((c) => c.state !== "out")), 420);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [items]);
  return (
    <span className="eg-tick">
      {items.map((c) => (
        <span
          key={c.id}
          className={`eg-tick__tk is-${c.state}`}
          style={{
            transform:
              c.state === "enter"
                ? `translateY(${c.dir * 100}%)`
                : c.state === "out"
                  ? `translateY(${-c.dir * 100}%)`
                  : "translateY(0)",
            opacity: c.state === "in" ? 1 : 0,
          }}
        >
          {c.text}
        </span>
      ))}
    </span>
  );
}

/** A number that glides to its value (cubic out, 600 ms). */
function Glide({ value, animate }) {
  const ref = useRef(null);
  const from = useRef(value);
  // Layout effect + no React children: React never writes the text, so
  // the final value can't flash in before the glide starts.
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const start = from.current;
    from.current = value;
    if (!animate || Math.abs(value - start) < 0.5) {
      node.textContent = `${Math.round(value)}%`;
      return undefined;
    }
    const t0 = performance.now();
    let raf = 0;
    const f = (now) => {
      const u = Math.min(1, (now - t0) / 600);
      const e = 1 - Math.pow(1 - u, 3);
      node.textContent = `${Math.round(start + (value - start) * e)}%`;
      if (u < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [value, animate]);
  return <b ref={ref} />;
}

export default function WeatherDemo() {
  const zh = useZh();
  const reduce = useReducedMotion();
  const [early, setEarly] = useState(false);
  const [day, setDay] = useState(2);
  const [dir, setDir] = useState(1);
  const wrapRef = useRef(null);
  const animate = !early && !reduce;

  const shares = DAYS[day];
  // Refined: largest share first. Early: fixed order.
  const order = useMemo(
    () =>
      early
        ? WX.map((w) => w.k)
        : WX.map((w, i) => ({ k: w.k, v: shares[i], i }))
            .sort((a, b) => b.v - a.v || a.i - b.i)
            .map((r) => r.k),
    [early, shares],
  );
  const { refFor, capture } = useFlipList(order, { animate });

  const dayRef = useRef(day);
  dayRef.current = day;
  const pickDay = (next) => {
    const cur = dayRef.current;
    if (next === cur || next < 0 || next >= DAYS.length) return;
    capture();
    dayRef.current = next;
    setDir(next > cur ? 1 : -1);
    setDay(next);
  };

  // Autoplay walks the week back and forth.
  const walk = useRef(1);
  const stopAuto = useAutoplay(
    wrapRef,
    () => {
      const d = dayRef.current;
      if (d + walk.current < 0 || d + walk.current >= DAYS.length) walk.current *= -1;
      pickDay(d + walk.current);
    },
    1700,
    !reduce,
  );
  const user = (next) => {
    stopAuto();
    pickDay(next);
  };

  const onCompare = (on) => {
    stopAuto();
    setEarly(on);
    window.setTimeout(() => pickDay(dayRef.current < DAYS.length - 1 ? dayRef.current + 1 : dayRef.current - 1), 60);
  };

  const t = dateOf(day);
  // Ring segments in legend order (refined: largest first, from the top).
  const GAP = 0.9;
  let acc = 0;
  const ring = order.map((k) => {
    const i = WX.findIndex((w) => w.k === k);
    const v = shares[i];
    const sg = { k, c: WX[i].c, len: Math.max(0, v - GAP), acc };
    acc += v;
    return sg;
  });

  return (
    <div className="eg-motion">
      <DemoFrame
        watch={
          zh
            ? "留意：选中框滑到新的一天，日期里只有变了的那一位会滚动，圆环和比例滑到新值，图例按占比重新排序。"
            : "Watch the marker slide to the new day: only the part of the date that changes rolls, the ring and shares glide, and the legend re-sorts by share."
        }
        compare={{
          before: zh
            ? "早期版本：日期和数字直接换成新值，圆环跳到新比例，图例顺序固定不变。"
            : "Early version: the date and numbers are swapped in place, the ring jumps, and the legend keeps a fixed order.",
        }}
        onCompare={onCompare}
        controls={<span className="eg-demo__cue">{zh ? "点一天，或用两端的箭头" : "Tap a day, or use the arrows"}</span>}
      >
        <div ref={wrapRef} className={`eg-wk${animate ? "" : " is-snap"}`}>
          <div className="eg-wk__week" role="group" aria-label={zh ? "这一周" : "This week"}>
            <button
              type="button"
              className="eg-wk__arrow"
              aria-label={zh ? "前一天" : "Earlier day"}
              disabled={day === 0}
              onClick={() => user(day - 1)}
            >
              ‹
            </button>
            <div className="eg-wk__days">
              <span
                className="eg-wk__marker"
                aria-hidden="true"
                style={{
                  transform: `translateX(${day * 100}%)`,
                  transition: animate ? `transform .6s ${MOVE}` : "none",
                }}
              />
              {DAYS.map((_, i) => {
                const d = dateOf(i);
                return (
                  <button
                    key={i}
                    type="button"
                    className="eg-wk__day"
                    aria-pressed={i === day}
                    aria-label={monthDay(d, zh)}
                    onClick={() => user(i)}
                  >
                    <span className="eg-wk__wd">{wkShort(d, zh)}</span>
                    <span className="eg-wk__n">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="eg-wk__arrow"
              aria-label={zh ? "后一天" : "Later day"}
              disabled={day === DAYS.length - 1}
              onClick={() => user(day + 1)}
            >
              ›
            </button>
          </div>

          <div className="eg-wk__card">
            {/* The app's weather ring: largest weather starts at the top;
                segments slide to their new share. The date pill sits inside:
                day and month are two slots, and each rolls only when its own
                value changes. */}
            <div className="eg-wk__ring">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="50" className="eg-wk__ring-track" pathLength="100" />
                {ring.map((sg) => (
                  <circle
                    key={sg.k}
                    cx="60"
                    cy="60"
                    r="50"
                    pathLength="100"
                    className="eg-wk__ring-seg"
                    stroke={sg.c}
                    strokeDasharray={`${sg.len} ${100 - sg.len}`}
                    strokeDashoffset={-sg.acc}
                  />
                ))}
              </svg>
              <span className="eg-wk__pill" aria-label={monthDay(t, zh)}>
                {zh ? (
                  <>
                    <span className="eg-wk__slot eg-wk__slot--m"><Ticker text={`${t.getMonth() + 1}月`} dir={dir} animate={animate} /></span>
                    <span className="eg-wk__slot eg-wk__slot--d"><Ticker text={`${t.getDate()}日`} dir={dir} animate={animate} /></span>
                  </>
                ) : (
                  <>
                    <span className="eg-wk__slot eg-wk__slot--d"><Ticker text={String(t.getDate())} dir={dir} animate={animate} /></span>
                    <span className="eg-wk__slot eg-wk__slot--m"><Ticker text={t.toLocaleDateString("en-GB", { month: "short" }).toLowerCase()} dir={dir} animate={animate} /></span>
                  </>
                )}
              </span>
            </div>
            <div className="eg-wk__legend">
              {order.map((k) => {
                const i = WX.findIndex((w) => w.k === k);
                const w = WX[i];
                return (
                  <div key={k} ref={refFor(k)} className="eg-wk__row">
                    <span className="eg-wk__name">
                      <i style={{ background: w.c }} />
                      {zh ? w.zh : w.en}
                    </span>
                    <span className="eg-wk__track">
                      <span className="eg-wk__bar" style={{ width: `${shares[i]}%`, background: w.c }} />
                    </span>
                    <Glide value={shares[i]} animate={animate} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DemoFrame>
      <CodeBlock title="tick() · weather legend" code={CODE} mark={[8, 11, 12, 18, 20, 21, 22, 23, 24]} />
    </div>
  );
}
