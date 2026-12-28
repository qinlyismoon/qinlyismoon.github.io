import { useEffect, useMemo, useRef, useState } from "react";
import {
  CodeBlock,
  DemoFrame,
  EMO,
  clamp,
  rng,
  useAutoplay,
  useReducedMotion,
  useWidth,
  useZh,
} from "./MotionKit";
import WeatherPanel, { WEATHER_CODE } from "./WeatherPanel";

/* ---------------------------------------------------------------------------
 * "A reading head that glides" — the feelings-over-time ridgeline.
 * Days are discrete, but the head between them is continuous: the line
 * eases toward the day under the pointer (cx += (tx − cx) · 0.2 per frame),
 * a dot rides each ridge (smoothstep between days), and the label is
 * built once — moving only changes its numbers; an empty feeling folds
 * its row away. "Snap" shows the jump-and-rebuild alternative.
 * ------------------------------------------------------------------------- */

const FEEL = ["joy", "trust", "fear", "sadness", "anger"];
const N = 28;
// The chart is drawn at its real pixel width (viewBox = box), so text and
// dots keep their size on a phone instead of shrinking with the picture.
const VH = 236;
const LW = 18;
const TOP = 14;
const ROW_H = 38;
const PEAK = 34;
const START = new Date(2026, 10, 3); // Nov 3

function makeData() {
  const r = rng("eg-ridge");
  const raw = FEEL.map((_, k) =>
    Array.from({ length: N }, (_, d) => {
      const wave = Math.max(0, Math.sin((d + k * 5) / (3 + k * 0.6)) + (r() - 0.45) * 0.9);
      return r() < 0.22 ? 0 : +(wave * (1.2 + r() * 1.4)).toFixed(1);
    }),
  );
  const sm = raw.map((row) =>
    row.map((v, i) => (row[i - 1] ?? v) * 0.25 + v * 0.5 + (row[i + 1] ?? v) * 0.25),
  );
  const g = Math.max(0.5, ...sm.flat());
  return { raw, sm, g };
}

const fmtDay = (i, zh) => {
  const t = new Date(START);
  t.setDate(t.getDate() + i);
  return zh
    ? `${t.getMonth() + 1}月${t.getDate()}日`
    : t.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};

const CODE = `
/* a reading head moving through time: the line glides from day to day
   (never jumps), a dot rides each ridge at its height, the label travels
   with the line and only its numbers change */
const paint = () => {
  raf = 0;
  cx = cx == null ? tx : cx + (tx - cx) * .2;
  if (Math.abs(tx - cx) < .25) cx = tx;
  const f = clamp((cx - LW) / pw * (n - 1), 0, n - 1);
  dots.forEach((d, k) => {
    const [y] = yAt(k, f);
    d.setAttribute('cx', cx); d.setAttribute('cy', y);
  });
  if (cx !== tx) raf = requestAnimationFrame(paint);
};

// between two days: smoothstep, so the dot follows the curve
const yAt = (k, f) => {
  const a = Math.floor(f), b = Math.min(n - 1, a + 1), t = f - a,
        u = t * t * (3 - 2 * t), v = sm[k][a] + (sm[k][b] - sm[k][a]) * u;
  return [y - v / gmax * peak, v];
};
`;

export default function ReadingHeadDemo() {
  const zh = useZh();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState("glide");
  const [day, setDay] = useState(null);
  const { raw, sm, g } = useMemo(makeData, []);
  const wrapRef = useRef(null);
  const VW = useWidth(wrapRef) || 640;
  const pw = VW - LW * 2;
  const X = (i) => LW + (i / (N - 1)) * pw;

  const svgRef = useRef(null);
  const lineRef = useRef(null);
  const dotRefs = useRef([]);
  const tipRef = useRef(null);
  const head = useRef({ cx: null, tx: null, raf: 0 });
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const yAt = (k, f) => {
    const y = TOP + (k + 1) * ROW_H;
    const a = Math.floor(f);
    const b = Math.min(N - 1, a + 1);
    const t = f - a;
    const u = t * t * (3 - 2 * t);
    const v = sm[k][a] + (sm[k][b] - sm[k][a]) * u;
    return y - (v / g) * PEAK;
  };

  const paths = useMemo(
    () =>
      FEEL.map((_, k) => {
        const y = TOP + (k + 1) * ROW_H;
        const yy = (i) => y - (sm[k][i] / g) * PEAK;
        let d = `M${X(0)},${y} L${X(0)},${yy(0)}`;
        for (let i = 1; i < N; i += 1) {
          const qx = X(i - 1);
          const px = X(i);
          const mx = (qx + px) / 2;
          d += ` C${mx},${yy(i - 1)} ${mx},${yy(i)} ${px},${yy(i)}`;
        }
        return `${d} L${X(N - 1)},${y} Z`;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sm, g, VW],
  );

  // Paint the head: glide (refined) or jump (early version).
  const paint = () => {
    const h = head.current;
    h.raf = 0;
    if (h.tx == null) return;
    const glide = modeRef.current === "glide" && !reduce;
    h.cx = h.cx == null || !glide ? h.tx : h.cx + (h.tx - h.cx) * 0.2;
    if (Math.abs(h.tx - h.cx) < 0.25) h.cx = h.tx;
    const f = clamp(((h.cx - LW) / pw) * (N - 1), 0, N - 1);
    lineRef.current?.setAttribute("x1", h.cx);
    lineRef.current?.setAttribute("x2", h.cx);
    dotRefs.current.forEach((d, k) => {
      if (!d) return;
      d.setAttribute("cx", h.cx);
      d.setAttribute("cy", yAt(k, f));
      d.style.opacity = raw[k][Math.round(f)] > 0 ? 1 : 0;
    });
    if (tipRef.current) tipRef.current.style.left = `${(h.cx / VW) * 100}%`;
    if (h.cx !== h.tx) h.raf = requestAnimationFrame(paint);
  };

  const show = (i) => {
    const h = head.current;
    h.tx = X(i);
    if (h.cx == null) h.cx = h.tx;
    setDay(i);
    if (!h.raf) h.raf = requestAnimationFrame(paint);
  };

  useEffect(() => () => cancelAnimationFrame(head.current.raf), []);
  useEffect(() => {
    if (day == null) return;
    head.current.cx = null;
    show(day);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [VW]);

  const stopAuto = useAutoplay(
    wrapRef,
    () => {
      const r = Math.random();
      const cur = day ?? 4;
      const next = clamp(cur + (r < 0.5 ? 2 + Math.floor(r * 8) : -1 - Math.floor(r * 4)), 0, N - 1);
      show(next === cur ? (cur + 3) % N : next);
    },
    900,
    !reduce,
  );

  const pick = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * VW;
    return clamp(Math.round(((sx - LW) / pw) * (N - 1)), 0, N - 1);
  };

  // Switching versions: switch the rule, then sweep a few days so the
  // difference shows at once.
  const sweep = useRef([]);
  const onCompare = (on) => {
    stopAuto();
    setMode(on ? "snap" : "glide");
    sweep.current.forEach(window.clearTimeout);
    const start = day ?? 3;
    const dir = start > N / 2 ? -1 : 1;
    sweep.current = Array.from({ length: 6 }, (_, i) =>
      window.setTimeout(() => show(clamp(start + dir * (i + 1) * 2, 0, N - 1)), 60 + i * 160),
    );
  };

  // Refined: every feeling keeps its row (empty ones fold). Early version
  // (watercolour): only feelings present that day, re-sorted by value.
  // While the card fades out it keeps the last day, so rows don't fold away.
  const lastDay = useRef(0);
  if (day != null) lastDay.current = day;
  const tipDay = lastDay.current;
  const all = FEEL.map((e, k) => ({ e, k, v: raw[k][tipDay] }));
  const rows = mode === "snap" ? all.filter((r) => r.v > 0).sort((a, b) => b.v - a.v) : all;

  // The weather follows the head: that day, or the whole period at rest.
  const hours = Object.fromEntries(
    FEEL.map((e, k) => [e, day == null ? raw[k].reduce((s, v) => s + v, 0) : raw[k][day]]),
  );
  const date = new Date(START);
  date.setDate(date.getDate() + (day ?? 0));
  const slots =
    day == null
      ? zh
        ? [{ text: "整段", w: 2.1, right: true }, { text: "时间", w: 2.1 }]
        : [{ text: "Whole", w: 3, right: true }, { text: "period", w: 3.1 }]
      : zh
        ? [{ text: `${date.getMonth() + 1}月`, w: 2.3, right: true }, { text: `${date.getDate()}日`, w: 2.2 }]
        : [
            { text: String(date.getDate()), w: 1.3, right: true },
            { text: date.toLocaleDateString("en-GB", { month: "short" }).toLowerCase(), w: 2 },
          ];

  const rest = () => {
    const h = head.current;
    h.tx = null;
    h.cx = null;
    setDay(null);
  };

  return (
    <div className="eg-motion">
      <DemoFrame
        watch={zh ? "留意：竖线滑到哪天，下面的天气就跟着变成哪天；移开后，回到整段时间。" : "Watch the weather below follow the line to each day. Move away and it returns to the whole period."}
        compare={{
          before: zh ? "早期版本：竖线一天一跳，标签每天重排；天气的数字直接换掉，图例顺序固定。" : "Early version: the line jumps and the label re-sorts every day; the weather swaps its numbers in place, in a fixed order.",
        }}
        onCompare={onCompare}
      >
        <div
          ref={wrapRef}
          className={`eg-ridge${mode === "snap" ? " is-snap" : ""}`}
          onPointerEnter={stopAuto}
          onPointerDown={(e) => {
            stopAuto();
            show(pick(e));
          }}
          onPointerMove={(e) => show(pick(e))}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") rest();
          }}
        >
          <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} role="img" aria-label={zh ? "情绪起伏线" : "Feelings over time"}>
            {FEEL.map((e, k) => (
              <path
                key={e}
                d={paths[k]}
                fill={EMO[e].c[1]}
                fillOpacity=".55"
                stroke={EMO[e].k[2]}
                strokeOpacity=".7"
                strokeWidth="1"
              />
            ))}
            <line
              ref={lineRef}
              x1="-9"
              x2="-9"
              y1="6"
              y2={VH - 24}
              className="eg-ridge__line"
              style={{ opacity: day == null ? 0 : 0.5 }}
            />
            <g style={{ opacity: day == null || mode === "snap" ? 0 : 1 }}>
              {FEEL.map((e, k) => (
                <circle
                  key={e}
                  ref={(n) => {
                    dotRefs.current[k] = n;
                  }}
                  r="3.6"
                  cx="-9"
                  cy="-9"
                  fill={EMO[e].k[2]}
                  stroke="#F7F7F5"
                  strokeWidth="1.6"
                  className="eg-ridge__dot"
                />
              ))}
            </g>
            {[0, Math.floor((N - 1) / 2), N - 1].map((i) => (
              <text
                key={i}
                x={X(i)}
                y={VH - 4}
                textAnchor={i === 0 ? "start" : i === N - 1 ? "end" : "middle"}
                className="eg-ridge__ax"
              >
                {fmtDay(i, zh)}
              </text>
            ))}
          </svg>
          {/* Glide: one label, built once — rows fold, numbers change.
              Snap: keyed by day, so it is torn down and rebuilt each time. */}
          <div
            ref={tipRef}
            key={mode === "snap" ? `d${day}` : "tip"}
            className={`eg-ridge__tip${day == null ? "" : " is-on"}${
              day != null && X(day) > VW * 0.6 ? " is-left" : ""
            }`}
            style={mode === "snap" && day != null ? { left: `${(X(day) / VW) * 100}%` } : undefined}
          >
            <p className="eg-ridge__date">{fmtDay(tipDay, zh)}</p>
            {rows.map(({ e, v }) => (
              <div key={e} className={`eg-ridge__row${v > 0 ? "" : " is-zero"}`}>
                <div>
                  <i style={{ background: EMO[e].k[1] }} />
                  <b>{v > 0 ? `${v.toFixed(1)} h` : ""}</b>
                  <span>{zh ? { joy: "喜悦", trust: "信任", fear: "恐惧", sadness: "悲伤", anger: "愤怒" }[e] : EMO[e].n.toLowerCase()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <WeatherPanel hours={hours} slots={slots} at={day ?? -1} early={mode === "snap"} />
      </DemoFrame>
      <CodeBlock title="renderClimate() · reading head" code={CODE} mark={[6, 7, 8, 11, 13, 19]} />
      <CodeBlock title="setWx() · weather" code={WEATHER_CODE} mark={[2, 3, 6, 7, 8, 9]} />
    </div>
  );
}
