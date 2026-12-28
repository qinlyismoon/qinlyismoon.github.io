import { useEffect, useMemo, useRef, useState } from "react";
import {
  CodeBlock,
  DemoFrame,
  Swap,
  EMO,
  clamp,
  rng,
  useAutoplay,
  useReducedMotion,
  useWidth,
  useZh,
} from "./MotionKit";
import WeatherPanel from "./WeatherPanel";

/* ---------------------------------------------------------------------------
 * "Look closer" — pick a stretch of days, then step into it.
 * Refined: releasing leaves the stretch waiting on the chart with a summary
 * and a "Look closer →" button. Edges drag, the middle slides, Esc or a
 * click elsewhere lets it go; nothing changes until confirmed. Confirming
 * zooms the chart into the stretch (cubic-bezier(.33,.08,.2,1), 640ms).
 * Early version (watercolour): a separate strip under the chart; every
 * move of the drag re-cut the chart at once, with no way to adjust.
 * ------------------------------------------------------------------------- */

const FEEL = ["joy", "trust", "fear", "sadness", "anger"];
const N = 56;
const VH = 226;
const LW = 18;
const TOP = 12;
const ROW_H = 37;
const PEAK = 33;
const MIN = 3;
const START = new Date(2026, 8, 7); // Sep 7
const ZH_NAME = { joy: "喜悦", trust: "信任", fear: "恐惧", sadness: "悲伤", anger: "愤怒" };

function makeData() {
  const r = rng("eg-brush");
  const raw = FEEL.map((_, k) =>
    Array.from({ length: N }, (_, d) => {
      const wave = Math.max(0, Math.sin((d + k * 7) / (4 + k * 0.8)) + (r() - 0.45) * 0.8);
      return r() < 0.2 ? 0 : +(wave * (1.1 + r() * 1.3)).toFixed(1);
    }),
  );
  const sm = raw.map((row) =>
    row.map((v, i) => (row[i - 1] ?? v) * 0.25 + v * 0.5 + (row[i + 1] ?? v) * 0.25),
  );
  const g = Math.max(0.5, ...sm.flat());
  const moments = Array.from({ length: N }, (_, d) =>
    FEEL.reduce((s, _, k) => s + (raw[k][d] > 0 ? 1 : 0), 0) + (r() < 0.3 ? 1 : 0),
  );
  return { raw, sm, g, moments };
}

// cubic-bezier(.33,.08,.2,1) — the app's eMove
function bez(x1, y1, x2, y2) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const d = sx(t) - x;
      const dx = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(d) < 1e-5 || !dx) break;
      t -= d / dx;
    }
    return sy(clamp(t, 0, 1));
  };
}
const eMove = bez(0.33, 0.08, 0.2, 1);

const fmtD = (i, zh) => {
  const t = new Date(START);
  t.setDate(t.getDate() + Math.round(i));
  return zh
    ? `${t.getMonth() + 1}月${t.getDate()}日`
    : t.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const CODE = `
/* select, then confirm: releasing leaves the stretch waiting on the chart
   with its summary and a "Look closer" button. Edges can be dragged, the
   middle slides, Esc or a click elsewhere lets it go. Nothing outside the
   chart changes until confirmed. */
const zone = e => {
  if (!pend) return null;
  const x = pxOf(e);
  if (Math.abs(x - pend.x0) < 9) return 'a';
  if (Math.abs(x - pend.x1) < 9) return 'b';
  if (x > pend.x0 && x < pend.x1) return 'm';
  return null;
};
hov.onpointermove = e => {
  const i = pick(e);
  if (mode === 'a') a = Math.min(i, z);
  else if (mode === 'b') z = Math.max(i, a);
  else { const len = z - a; a = clamp(i - off, 0, n - 1 - len); z = a + len; }
  pend = { ...pend, ...paintB(a, z, false) };
};

// confirmed: the chart glides into the stretch
ridgeGo(T, band);   // eMove = cubic-bezier(.33,.08,.2,1), 640ms
`;

export default function BrushDemo() {
  const zh = useZh();
  const reduce = useReducedMotion();
  const [early, setEarly] = useState(false);
  const { raw, sm, g, moments } = useMemo(makeData, []);
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const VW = useWidth(wrapRef) || 640;
  const pw = VW - LW * 2;

  // view = visible day range (floats while zooming)
  const [view, setView] = useState({ d0: 0, d1: N - 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const [zoomed, setZoomed] = useState(false);
  const [sel, setSel] = useState(null); // { a, z, ready }
  const [band, setBand] = useState(null); // { a, z, o } fading band after zoom
  const anim = useRef(0);

  const X = (i, v = view) => LW + ((i - v.d0) / (v.d1 - v.d0)) * pw;

  const goTo = (T, from = viewRef.current, fade = null) => {
    cancelAnimationFrame(anim.current);
    if (reduce) {
      setView(T);
      setBand(null);
      return;
    }
    const t0 = performance.now();
    const step = (now) => {
      const p = clamp((now - t0) / 640, 0, 1);
      const e = eMove(p);
      setView({ d0: from.d0 + (T.d0 - from.d0) * e, d1: from.d1 + (T.d1 - from.d1) * e });
      setBand(fade ? { ...fade, o: 1 - e } : null);
      if (p < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  const sumUp = (a, z) => {
    let mm = 0;
    for (let d = a; d <= z; d += 1) mm += moments[d];
    const t = FEEL.map((_, k) => {
      let q = 0;
      for (let d = a; d <= z; d += 1) q += raw[k][d];
      return q;
    });
    const top = t.indexOf(Math.max(...t));
    return { mm, top: t[top] > 0 ? FEEL[top] : null };
  };

  const confirm = (s = sel) => {
    if (!s || s.z - s.a + 1 < MIN) return;
    setSel(null);
    setZoomed(true);
    setRange({ a: s.a, z: s.z });
    goTo({ d0: s.a, d1: s.z }, { d0: 0, d1: N - 1 }, { a: s.a, z: s.z });
  };
  const back = () => {
    setZoomed(false);
    setRange(null);
    goTo({ d0: 0, d1: N - 1 });
  };

  // Autoplay: pick a stretch, wait, look closer, come back.
  const script = useRef(0);
  const SPANS = [
    [8, 19],
    [30, 41],
    [17, 26],
  ];
  const stopAuto = useAutoplay(
    wrapRef,
    () => {
      const phase = script.current % 3;
      const [a, z] = SPANS[Math.floor(script.current / 3) % SPANS.length];
      if (phase === 0) setSel({ a, z, ready: true });
      if (phase === 1) confirm({ a, z });
      if (phase === 2) back();
      script.current += 1;
    },
    1900,
    !reduce,
  );

  // ---- refined: brush on the chart ------------------------------------
  const drag = useRef(null);
  const pxOf = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * VW;
  };
  const pick = (e) => clamp(Math.round(((pxOf(e) - LW) / pw) * (N - 1)), 0, N - 1);
  const half = pw / (N - 1) / 2;
  const edges = (s) => ({
    x0: Math.max(LW, X(s.a, { d0: 0, d1: N - 1 }) - half),
    x1: Math.min(LW + pw, X(s.z, { d0: 0, d1: N - 1 }) + half),
  });
  const zone = (e) => {
    if (!sel) return null;
    const x = pxOf(e);
    const { x0, x1 } = edges(sel);
    if (Math.abs(x - x0) < 9) return "a";
    if (Math.abs(x - x1) < 9) return "b";
    if (x > x0 && x < x1) return "m";
    return null;
  };

  const onDown = (e) => {
    if (early || zoomed) return;
    if (e.target.closest(".eg-brush__label")) return;
    stopAuto();
    e.currentTarget.setPointerCapture(e.pointerId);
    const i = pick(e);
    const m = zone(e);
    if (m) {
      drag.current = { mode: m, off: i - sel.a, i0: i };
      return;
    }
    drag.current = { mode: "new", b0: i };
    setSel({ a: i, z: i, ready: false });
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) {
      if (!early && !zoomed && svgRef.current) {
        const m = zone(e);
        e.currentTarget.style.cursor = m === "a" || m === "b" ? "ew-resize" : m === "m" ? "grab" : "crosshair";
      }
      return;
    }
    const i = pick(e);
    setSel((s) => {
      if (!s) return s;
      let { a, z } = s;
      if (d.mode === "new") {
        a = Math.min(d.b0, i);
        z = Math.max(d.b0, i);
      } else if (d.mode === "a") a = Math.min(i, z);
      else if (d.mode === "b") z = Math.max(i, a);
      else {
        const len = z - a;
        a = clamp(i - d.off, 0, N - 1 - len);
        z = a + len;
      }
      return { a, z, ready: false };
    });
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    setSel((s) => (s ? { ...s, ready: true } : s));
  };

  // Esc or a click outside lets the waiting stretch go.
  useEffect(() => {
    if (!sel || !sel.ready) return undefined;
    const key = (e) => e.key === "Escape" && setSel(null);
    const out = (e) => {
      if (!wrapRef.current?.contains(e.target)) setSel(null);
    };
    window.addEventListener("keydown", key);
    document.addEventListener("pointerdown", out, true);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", out, true);
    };
  }, [sel]);

  // ---- early version: a separate strip, live re-cut ---------------------
  const stripRef = useRef(null);
  const sdrag = useRef(null);
  const stripDay = (e) => {
    const r = stripRef.current.getBoundingClientRect();
    return clamp(Math.round(((e.clientX - r.left) / r.width) * (N - 1)), 0, N - 1);
  };
  const [stripSel, setStripSel] = useState(null);
  const liveCut = (a, z) => {
    setStripSel({ a, z });
    // every move re-cuts the chart at once
    setView(z > a ? { d0: a, d1: z } : { d0: 0, d1: N - 1 });
  };

  const onCompare = (on) => {
    stopAuto();
    cancelAnimationFrame(anim.current);
    setEarly(on);
    setSel(null);
    setBand(null);
    setZoomed(false);
    setRange(null);
    setStripSel(null);
    setView({ d0: 0, d1: N - 1 });
  };

  // ---- drawing --------------------------------------------------------
  const lo = Math.max(0, Math.floor(view.d0) - 1);
  const hi = Math.min(N - 1, Math.ceil(view.d1) + 1);
  const paths = FEEL.map((_, k) => {
    const y = TOP + (k + 1) * ROW_H;
    const yy = (i) => y - (sm[k][i] / g) * PEAK;
    let d = `M${X(lo)},${y} L${X(lo)},${yy(lo)}`;
    for (let i = lo + 1; i <= hi; i += 1) {
      const qx = X(i - 1);
      const px = X(i);
      const mx = (qx + px) / 2;
      d += ` C${mx},${yy(i - 1)} ${mx},${yy(i)} ${px},${yy(i)}`;
    }
    return `${d} L${X(hi)},${y} Z`;
  });

  const span = view.d1 - view.d0;
  // keep ticks at least ~64px apart, on whole-week steps when zoomed out
  const perDay = pw / Math.max(1, span);
  const tickStep = [1, 2, 3, 7, 14, 21].find((st) => st * perDay >= 64) ?? 28;
  const ticks = [];
  for (let i = Math.ceil(view.d0 / tickStep) * tickStep; i <= view.d1 + 0.01; i += tickStep) ticks.push(i);

  const selBox = sel && !early ? edges(sel) : null;
  const nd = sel ? sel.z - sel.a + 1 : 0;
  const ok = nd >= MIN;
  const s2 = sel ? sumUp(sel.a, sel.z) : null;
  const name = (e) => (zh ? ZH_NAME[e] : EMO[e].n.toLowerCase());

  // The weather belongs to the days on show: everything, or the stretch
  // once it is confirmed (early version: every step of the drag).
  const [range, setRange] = useState(null);
  const live = early ? (stripSel && stripSel.z > stripSel.a ? stripSel : null) : range;
  const [ra, rz] = live ? [live.a, live.z] : [0, N - 1];
  const hours = Object.fromEntries(
    FEEL.map((e, k) => [e, raw[k].slice(ra, rz + 1).reduce((s, v) => s + v, 0)]),
  );
  const slots = live
    ? [{ text: String(rz - ra + 1), w: 1.3, right: true }, { text: zh ? "天" : "days", w: zh ? 1.1 : 2.3 }]
    : zh
      ? [{ text: "整段", w: 2.1, right: true }, { text: "时间", w: 2.1 }]
      : [{ text: "Whole", w: 3, right: true }, { text: "period", w: 3.1 }];

  return (
    <div className="eg-motion">
      <DemoFrame
        watch={
          zh
            ? "留意：松手后这段日子停在图上；点“看近一点”，图表推近，天气也变成这一段的。"
            : "Watch the pick wait on the chart. Press Look closer, and the chart zooms in with the weather following."
        }
        compare={{
          before: zh
            ? "早期版本：图下面单独一条选择栏，每拖一步，图表和天气都立刻重切，选好后也没法微调。"
            : "Early version: a separate strip under the chart; every step of the drag re-cuts the chart and the weather, with no adjusting after.",
        }}
        onCompare={onCompare}
      >
        <div ref={wrapRef} className={`eg-brush${early ? " is-early" : ""}`}>
          <div className="eg-brush__bar">
            <span className="eg-brush__range">
              {fmtD(view.d0, zh)} — {fmtD(view.d1, zh)}
            </span>
            {zoomed && !early ? (
              <button type="button" className="eg-brush__back" onClick={() => { stopAuto(); back(); }}>
                {zh ? "← 全部日子" : "← All days"}
              </button>
            ) : null}
          </div>
          <div className="eg-brush__chart">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${VW} ${VH}`}
              role="img"
              aria-label={zh ? "情绪起伏线，可以选中一段日子" : "Feelings over time; select a stretch of days"}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              style={{ touchAction: early || zoomed ? "auto" : "none" }}
            >
              <defs>
                <clipPath id="eg-brush-clip">
                  <rect x={LW} y="0" width={pw} height={VH} />
                </clipPath>
              </defs>
              <g clipPath="url(#eg-brush-clip)">
                {band ? (
                  <rect
                    x={X(band.a) - half}
                    width={X(band.z) - X(band.a) + half * 2}
                    y="4"
                    height={VH - 30}
                    className="eg-brush__band"
                    style={{ opacity: band.o * 0.9 }}
                  />
                ) : null}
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
              </g>
              {selBox ? (
                <rect
                  x={selBox.x0}
                  width={Math.max(2, selBox.x1 - selBox.x0)}
                  y="4"
                  height={VH - 30}
                  className="eg-brush__sel"
                />
              ) : null}
              {ticks.map((i) => (
                <text key={i} x={X(i)} y={VH - 6} textAnchor="middle" className="eg-ridge__ax">
                  {fmtD(i, zh)}
                </text>
              ))}
            </svg>
            {selBox ? (
              <div
                className={`eg-brush__label${sel.ready ? " is-ready" : ""}`}
                style={{
                  left: `${clamp(((selBox.x0 + selBox.x1) / 2 / VW) * 100, 22, 78)}%`,
                }}
              >
                <span>
                  {fmtD(sel.a, zh)} — {fmtD(sel.z, zh)} · {nd} {zh ? "天" : nd === 1 ? "day" : "days"}
                  {ok ? ` · ${s2.mm} ${zh ? "个片刻" : "moments"}` : ""}
                  {ok && s2.top ? (zh ? ` · 多是${name(s2.top)}` : ` · mostly ${name(s2.top)}`) : ""}
                </span>
                {sel.ready ? (
                  ok ? (
                    <button type="button" onClick={() => { stopAuto(); confirm(); }}>
                      {zh ? "看近一点 →" : "Look closer →"}
                    </button>
                  ) : (
                    <i>{zh ? `至少选 ${MIN} 天` : `Pick at least ${MIN} days`}</i>
                  )
                ) : null}
              </div>
            ) : null}
          </div>
          {early ? (
            <div
              ref={stripRef}
              className="eg-brush__strip"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                const i = stripDay(e);
                sdrag.current = i;
                liveCut(i, i);
              }}
              onPointerMove={(e) => {
                if (sdrag.current == null) return;
                const i = stripDay(e);
                liveCut(Math.min(sdrag.current, i), Math.max(sdrag.current, i));
              }}
              onPointerUp={() => {
                sdrag.current = null;
              }}
            >
              {moments.map((m, i) => (
                <i key={i} style={{ height: `${20 + m * 16}%` }} />
              ))}
              {stripSel ? (
                <span
                  style={{
                    left: `${(stripSel.a / (N - 1)) * 100}%`,
                    width: `${((stripSel.z - stripSel.a) / (N - 1)) * 100}%`,
                  }}
                />
              ) : null}
              <em>{zh ? "拖动选择日子" : "drag to choose days"}</em>
            </div>
          ) : null}
        </div>
        <WeatherPanel hours={hours} slots={slots} at={live ? 1 : 0} early={early} />
      </DemoFrame>
      <CodeBlock title="brush · select, then confirm" code={CODE} mark={[8, 9, 10, 15, 16, 17, 22]} />
    </div>
  );
}
