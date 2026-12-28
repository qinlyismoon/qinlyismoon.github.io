import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EMO, MOVE, useReducedMotion, useZh } from "./MotionKit";

/* ---------------------------------------------------------------------------
 * The weather beside the feelings chart. In the app the two are one panel:
 * the reading head sets the day, a confirmed stretch sets the period, and
 * the weather follows. Each feeling belongs to one weather.
 * Refined: the date rolls, ring and shares glide, the largest weather
 * moves to the top. Early version: values swapped in place, fixed order.
 * ------------------------------------------------------------------------- */

const WX = [
  { k: "clear", en: "Clear", zh: "晴", c: "#D8B25C", em: ["joy", "trust", "anticipation"] },
  { k: "rain", en: "Rain", zh: "雨", c: "#7E98BA", em: ["sadness"] },
  { k: "mist", en: "Mist", zh: "雾", c: "#A7B2A8", em: ["fear", "surprise"] },
  { k: "wind", en: "Wind", zh: "风", c: "#BF8E7E", em: ["anger", "disgust"] },
];

export const WEATHER_CODE = `
/* the chart sets the day; the weather follows it */
const show = i => { CL.day = i; tx = X(i); fill(i); setWx(); };
const target = () => CL.day != null && dc[CL.day] ? dc[CL.day] : c;   // c = whole period

/* weathers in order of share, largest first: the legend lists it first */
const KS = WKEYS.slice().sort((a, b) => T.w[b] - T.w[a]);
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

/** A number that glides to its value (cubic out, 600 ms). If the target
 *  changes mid-way it carries on from the number on screen. */
function Glide({ value, animate }) {
  const ref = useRef(null);
  const shown = useRef(value);
  // Layout effect + no React children: React never writes the text, so
  // the final value can't flash in before the glide starts.
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const put = (v) => {
      shown.current = v;
      node.textContent = `${Math.round(v)}%`;
    };
    const start = shown.current;
    if (!animate || Math.abs(value - start) < 0.5) {
      put(value);
      return undefined;
    }
    const t0 = performance.now();
    let raf = 0;
    const f = (now) => {
      const u = Math.min(1, Math.max(0, (now - t0) / 600));
      put(start + (value - start) * (1 - Math.pow(1 - u, 3)));
      if (u < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [value, animate]);
  return <b ref={ref} />;
}

/** Rows slide to their new rank; a change mid-move starts from where the
 *  row is on screen, so sweeping quickly across days never jumps. */
function useRankSlide(order, animate) {
  const refs = useRef({});
  const tops = useRef({});
  const key = order.join();
  useLayoutEffect(() => {
    order.forEach((k) => {
      const el = refs.current[k];
      if (!el) return;
      const top = el.offsetTop;
      const last = tops.current[k];
      tops.current[k] = top;
      if (last == null || last === top) return;
      const tf = getComputedStyle(el).transform;
      const mid = tf && tf !== "none" ? new DOMMatrixReadOnly(tf).m42 : 0;
      el.getAnimations().forEach((a) => {
        a.onfinish = null;
        a.cancel();
      });
      el.style.zIndex = "";
      el.style.backgroundColor = "";
      if (!animate) return;
      const d = last + mid - top;
      el.style.zIndex = d > 0 ? 3 : 2;
      el.style.backgroundColor = "var(--eg-paper)";
      const a = el.animate([{ transform: `translateY(${d}px)` }, { transform: "translateY(0)" }], {
        duration: 600,
        easing: MOVE,
      });
      a.onfinish = () => {
        el.style.zIndex = "";
        el.style.backgroundColor = "";
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, animate]);
  return (k) => (node) => {
    refs.current[k] = node;
  };
}

/**
 * hours: { feeling: hours } for the day or stretch in focus.
 * slots: two short texts for the centre pill, each { text, w (em), right }.
 * at: a number that grows with time, so the date rolls the right way.
 */
export default function WeatherPanel({ hours, slots, at = 0, early = false }) {
  const zh = useZh();
  const reduce = useReducedMotion();
  const animate = !early && !reduce;
  const total = Object.values(hours).reduce((s, v) => s + v, 0);
  const share = WX.map((w) =>
    total > 0 ? (w.em.reduce((s, e) => s + (hours[e] ?? 0), 0) / total) * 100 : 0,
  );
  const order = early
    ? WX.map((w) => w.k)
    : WX.map((w, i) => ({ k: w.k, v: share[i], i }))
        .sort((a, b) => b.v - a.v || a.i - b.i)
        .map((r) => r.k);
  const refFor = useRankSlide(order, animate);

  const [dir, setDir] = useState(1);
  const [lastAt, setLastAt] = useState(at);
  if (at !== lastAt) {
    setLastAt(at);
    setDir(at > lastAt ? 1 : -1);
  }

  const GAP = 0.9;
  let acc = 0;
  const ring = order.map((k) => {
    const i = WX.findIndex((w) => w.k === k);
    const seg = { k, c: WX[i].c, len: Math.max(0, share[i] - GAP), acc };
    acc += share[i];
    return seg;
  });

  return (
    <div className={`eg-wk${animate ? "" : " is-snap"}`}>
      <div className="eg-wk__card">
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
          <span className="eg-wk__pill" aria-label={slots.map((s) => s.text).join(" ")}>
            {slots.map((s, i) => (
              <span
                key={i}
                className={`eg-wk__slot${s.right ? " is-right" : ""}`}
                style={{ width: `${s.w}em` }}
              >
                <Ticker text={s.text} dir={dir} animate={animate} />
              </span>
            ))}
          </span>
        </div>
        <div className="eg-wk__legend">
          {order.map((k) => {
            const i = WX.findIndex((w) => w.k === k);
            const w = WX[i];
            return (
              <div key={k} ref={refFor(k)} className={`eg-wk__row${share[i] < 0.5 ? " is-empty" : ""}`}>
                <span className="eg-wk__name">
                  {zh ? w.zh : w.en}
                  <span className="eg-wk__feel">
                    {w.em
                      .filter((e) => e in hours)
                      .map((e) => (
                        <i key={e} style={{ background: EMO[e].c[1] }} />
                      ))}
                  </span>
                </span>
                <span className="eg-wk__track">
                  <span className="eg-wk__bar" style={{ width: `${share[i]}%`, background: w.c }} />
                </span>
                <Glide value={share[i]} animate={animate} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
