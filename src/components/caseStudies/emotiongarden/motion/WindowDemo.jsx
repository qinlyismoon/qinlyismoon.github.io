import { useEffect, useMemo, useRef, useState } from "react";
import {
  CodeBlock,
  DemoFrame,
  EMO,
  clamp,
  ease,
  lerp,
  rng,
  useAutoplay,
  useReducedMotion,
  useWidth,
  useZh,
} from "./MotionKit";

/* ---------------------------------------------------------------------------
 * Slide the window — a small garden on a canvas.
 * Refined: every flower and every hill sits at a day position p, and one
 * shared map turns p into x: x = inset + span * (a + b * p). Dragging only
 * moves that map; a new target mid-drag keeps chasing with the speed it
 * has (k = 1 − e^(−dt/90)).
 * Early version (v77 log): each step of a drag regenerated the hills and
 * redrew the flowers, so the garden flickered while you dragged.
 * ------------------------------------------------------------------------- */

const DAYS = 120;
const LEN = 30;
const ROWS = 3;
const H = 230;
const STRIP_H = 34;
const EPOCH = new Date(2026, 7, 1); // Aug 1
const PALETTE = ["joy", "trust", "fear", "surprise", "sadness", "anger", "anticipation", "disgust"];

function makeGarden() {
  const r = rng("eg-window");
  const items = [];
  for (let d = 0; d < DAYS; d += 1) {
    const n = r() < 0.18 ? 0 : 1 + Math.floor(r() * 2.2);
    for (let j = 0; j < n; j += 1) {
      items.push({
        p: d + 0.15 + r() * 0.7,
        row: Math.floor(r() * ROWS),
        e: PALETTE[Math.floor(r() * PALETTE.length)],
        size: 0.6 + r() * 0.6,
        len: 0.55 + r() * 0.45,
        ph: r() * 6.28,
        lean: (r() - 0.5) * 0.35,
      });
    }
  }
  return items.sort((a, b) => a.row - b.row || a.p - b.p);
}

// Hills behind the beds, placed in day space so they can scroll with the map.
function makeHills(seed, from = 0, to = DAYS) {
  const r = rng(seed);
  const hills = [];
  for (let d = from - 10; d < to + 10; d += 6 + r() * 8) {
    hills.push({ p: d, w: 10 + r() * 14, h: 16 + r() * 22, tone: r() });
  }
  return hills;
}

const dayLabel = (d, zh) => {
  const t = new Date(EPOCH);
  t.setDate(t.getDate() + Math.round(d));
  return zh
    ? `${t.getMonth() + 1}月${t.getDate()}日`
    : t.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const CODE = `
/* one shared map from day to x: x = inset + span*(a + b*p).
   Any change of window (slide, stretch, jump) tweens a and b,
   so every flower, the axis and anything leaving move as one
   picture — never a redraw */
function curMap(now){
  if(!S.tw) return S.map;
  const e = ease(clamp((now - S.tw.t0) / 750, 0, 1));
  return { a: lerp(S.tw.a0, S.tw.a1, e), b: lerp(S.tw.b0, S.tw.b1, e) };
}

// each frame, each flower
const ix = it.inset + it.span * (M.a + M.b * it.p);

/* a new target while still moving (dragging the timeline):
   don't restart the ease, keep chasing with the speed it has */
const k = 1 - Math.exp(-dt / 90);
a = R.a + (A.T.a - R.a) * k;
b = R.b + (A.T.b - R.b) * k;
`;

export default function WindowDemo() {
  const zh = useZh();
  const reduce = useReducedMotion();
  const [early, setEarly] = useState(false);
  const [from, setFrom] = useState(40);
  const items = useMemo(makeGarden, []);
  const hills = useMemo(() => makeHills("eg-hills"), []);

  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const width = useWidth(wrapRef);

  // Animation state lives in a ref: the canvas is drawn every frame.
  const A = useRef({ map: null, cur: null, target: null, born: 0, last: 0, hillSeed: "0" });
  const earlyRef = useRef(early);
  earlyRef.current = early;

  // New window: refined keeps chasing it; early jumps, regrows, re-rolls hills.
  useEffect(() => {
    const s = A.current;
    const T = { a: -from / LEN, b: 1 / LEN };
    s.target = T;
    if (!s.map || reduce) {
      s.map = T;
      s.cur = T;
      return;
    }
    if (earlyRef.current) {
      s.map = T;
      s.cur = T;
      s.born = performance.now();
      s.hillSeed = `h${from}`;
    }
  }, [from, reduce]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !width) return undefined;
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(width * DPR);
    cv.height = Math.round(H * DPR);
    const x = cv.getContext("2d");
    let raf = 0;

    const draw = (now) => {
      const s = A.current;
      const dt = Math.min(100, Math.max(0, now - (s.last || now)));
      s.last = now;
      let M = s.cur || s.map || { a: -40 / LEN, b: 1 / LEN };
      if (!earlyRef.current && s.target) {
        const k = 1 - Math.exp(-dt / 90);
        M = { a: lerp(M.a, s.target.a, k), b: lerp(M.b, s.target.b, k) };
        if (Math.abs(M.a - s.target.a) < 1e-4) M = s.target;
      }
      s.cur = M;

      const W = width;
      const inset = W < 560 ? 18 : 34;
      const span = W - inset * 2;
      const t = reduce ? 0 : now / 1000;
      const slot = span * M.b;
      const grow = earlyRef.current && s.born ? ease((now - s.born) / 420) : 1;
      const X = (p) => inset + span * (M.a + M.b * p);

      x.setTransform(DPR, 0, 0, DPR, 0, 0);
      x.clearRect(0, 0, W, H);

      // hills: refined ride the map; early are re-rolled for each window
      const hs = earlyRef.current ? makeHills(s.hillSeed, -M.a / M.b, -M.a / M.b + LEN) : hills;
      const base = 196;
      hs.forEach((hl) => {
        const cx = X(hl.p);
        const hw = hl.w * slot * 0.5;
        if (cx + hw < 0 || cx - hw > W) return;
        x.fillStyle = hl.tone > 0.5 ? "rgba(126,143,114,.10)" : "rgba(126,143,114,.16)";
        x.beginPath();
        x.moveTo(cx - hw, base);
        x.quadraticCurveTo(cx, base - hl.h * 2.2, cx + hw, base);
        x.fill();
      });

      // beds
      const rowY = (r) => 70 + r * 52;
      x.strokeStyle = "rgba(59,58,53,.16)";
      x.setLineDash([3, 3]);
      for (let r = 0; r < ROWS; r += 1) {
        x.beginPath();
        x.moveTo(inset - 6, rowY(r));
        x.lineTo(W - inset + 6, rowY(r));
        x.stroke();
      }
      x.setLineDash([]);

      // flowers — one map for all of them
      x.save();
      x.beginPath();
      x.rect(inset - 14, 0, span + 28, H - 34);
      x.clip();
      for (const it of items) {
        const ix = X(it.p);
        const out = Math.max(inset - ix, ix - (inset + span), 0);
        const fade = clamp(1 - out / 26, 0, 1);
        if (fade <= 0) continue;
        const R = clamp(slot * 0.34, 2.6, 11) * it.size * grow;
        const L = clamp(slot * 0.9, 14, 40) * it.len * (0.35 + 0.65 * grow);
        const sway = Math.sin(t * 1.1 + it.ph) * 0.05 + it.lean;
        const y0 = rowY(it.row);
        const hx = ix + Math.sin(sway) * L;
        const hy = y0 - Math.cos(sway) * L;
        x.globalAlpha = fade;
        x.strokeStyle = "rgba(110,120,96,.7)";
        x.lineWidth = 1.1;
        x.beginPath();
        x.moveTo(ix, y0);
        x.quadraticCurveTo(ix, y0 - L * 0.55, hx, hy);
        x.stroke();
        x.fillStyle = EMO[it.e].c[1];
        x.beginPath();
        x.arc(hx, hy, R, 0, 6.29);
        x.fill();
        x.fillStyle = EMO[it.e].k[2];
        x.beginPath();
        x.arc(hx, hy, Math.max(1, R * 0.32), 0, 6.29);
        x.fill();
      }
      x.restore();
      x.globalAlpha = 1;

      // axis — ticks ride the same map
      x.font = '11px "Hanken Grotesk", system-ui, sans-serif';
      x.fillStyle = "rgba(59,58,53,.55)";
      x.textAlign = "center";
      for (let d = 0; d <= DAYS; d += 7) {
        const tx = X(d);
        if (tx < inset - 2 || tx > inset + span + 2) continue;
        x.fillRect(tx, H - 30, 1, 4);
        x.fillText(dayLabel(d, zh), tx, H - 14);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [width, items, hills, reduce, zh]);

  // Strip: the whole 120 days, with a draggable 30-day window.
  const stripRef = useRef(null);
  const dragging = useRef(false);
  const dragOff = useRef(0);
  const dirRef = useRef(1);

  // Autoplay drags the window back and forth, a day at a time.
  const stepAuto = () =>
    setFrom((f) => {
      let next = f + dirRef.current;
      if (next < 0 || next > DAYS - LEN) {
        dirRef.current *= -1;
        next = f + dirRef.current;
      }
      return next;
    });
  const stopAuto = useAutoplay(wrapRef, stepAuto, 140, !reduce);

  const dayAt = (clientX) => {
    const r = stripRef.current.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * DAYS;
  };
  const onDown = (e) => {
    stopAuto();
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const d = dayAt(e.clientX);
    const inside = d >= from && d <= from + LEN;
    dragOff.current = inside ? d - from : LEN / 2;
    if (!inside) setFrom(clamp(Math.round(d - LEN / 2), 0, DAYS - LEN));
  };
  const onMove = (e) => {
    if (!dragging.current) return;
    setFrom(clamp(Math.round(dayAt(e.clientX) - dragOff.current), 0, DAYS - LEN));
  };
  const onUp = () => {
    dragging.current = false;
  };

  return (
    <div className="eg-motion">
      <DemoFrame
        watch={zh ? "留意：拖动时，花、山丘和坐标轴作为一幅画面一起滑动。" : "Watch the flowers, hills and axis slide as one picture while you drag."}
        compare={{
          before: zh
            ? "早期版本：每拖一步，山丘重新生成、花重新画一遍，画面在闪。"
            : "Early version: each step of the drag regenerates the hills and redraws the flowers — the garden flickers.",
        }}
        onCompare={(on) => {
          stopAuto();
          setEarly(on);
        }}
        controls={<span className="eg-demo__cue">{zh ? "拖动下方的时间窗口" : "Drag the window on the strip"}</span>}
      >
        <div ref={wrapRef} className="eg-window">
          <canvas ref={canvasRef} style={{ width: "100%", height: H }} aria-hidden="true" />
          <div
            ref={stripRef}
            className="eg-window__strip"
            style={{ height: STRIP_H }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            role="slider"
            aria-label={zh ? "时间窗口" : "Time window"}
            aria-valuemin={0}
            aria-valuemax={DAYS - LEN}
            aria-valuenow={from}
            tabIndex={0}
            onKeyDown={(e) => {
              stopAuto();
              if (e.key === "ArrowLeft") setFrom((f) => clamp(f - 3, 0, DAYS - LEN));
              if (e.key === "ArrowRight") setFrom((f) => clamp(f + 3, 0, DAYS - LEN));
            }}
          >
            {items.map((it, i) =>
              i % 2 ? null : (
                <i
                  key={i}
                  style={{
                    left: `${(it.p / DAYS) * 100}%`,
                    bottom: `${6 + it.row * 8}px`,
                    background: EMO[it.e].c[1],
                  }}
                />
              ),
            )}
            <span
              className="eg-window__win"
              style={{ left: `${(from / DAYS) * 100}%`, width: `${(LEN / DAYS) * 100}%` }}
            />
          </div>
        </div>
      </DemoFrame>
      <CodeBlock title="curMap() · ridgeDrive()" code={CODE} mark={[7, 8, 12, 16, 17, 18]} />
    </div>
  );
}
