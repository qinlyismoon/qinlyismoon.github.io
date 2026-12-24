import { useEffect, useRef } from "react";
import { EMO, useZh } from "./MotionKit";
import "./compare.css";

/* ---------------------------------------------------------------------------
 * Before / after, at a glance. For each interaction detail: the early
 * experience (✗) and the refined one (✓), each as a small looping sketch
 * with one line of text, then one line on why. The hands-on demo follows.
 * ------------------------------------------------------------------------- */

const COPY = {
  window: {
    before: [
      "Each step of the drag regenerated the hills and redrew the flowers, so the garden flickered.",
      "每拖一步，山丘重新生成、花重画一遍，画面一直在闪。",
    ],
    after: [
      "Flowers, hills and dates slide together as one picture.",
      "花、山丘和日期作为一幅画面一起滑动。",
    ],
    try: [
      "Drag the window on the strip, or just watch it play.",
      "拖动下方条上的时间窗口，或者先看它自动播放。",
    ],
    why: [
      "While you drag, your eye follows the same flowers. A flicker loses them.",
      "拖动时，眼睛跟着同一批花；画面一闪，就找不到刚才看的那一朵。",
    ],
  },
  reading: {
    before: [
      "The line jumped from day to day, and the card re-sorted its rows every day.",
      "竖线一天一跳，浮窗每天重新排序，行的位置一直在换。",
    ],
    after: [
      "The line glides, a dot rides each curve, and every feeling keeps its row.",
      "竖线平滑滑过，圆点沿着曲线走，每种感受固定在自己那一行。",
    ],
    try: [
      "Move across the chart, or just watch it play.",
      "在图上左右移动，或者先看它自动播放。",
    ],
    why: [
      "With rows in fixed places, you compare days by glancing at the numbers.",
      "行的位置固定，扫一眼数字就能对比不同的日子。",
    ],
  },
  brush: {
    before: [
      "A separate strip below the chart; every step of the drag re-cut the chart.",
      "图下单独一条选择栏，拖一步，图表就重切一次。",
    ],
    after: [
      "The pick waits on the chart with a summary, then zooms in when you confirm.",
      "选区先停在图上给出摘要，确认后再平滑推近。",
    ],
    try: [
      "Drag across the chart to pick some days, then press Look closer. In the early version, drag on the strip below the chart.",
      "在图上拖出一段日子，再点「看近一点」。切到早期版本时，在图下方的条上拖动。",
    ],
    why: [
      "You see what you picked before you step in, and can still adjust it.",
      "先看清选了什么，再决定进去；没进去之前，还能随时调整。",
    ],
  },
  pass: {
    before: [
      "When the ranking changed, the list was redrawn and rows appeared in new places.",
      "排名一变，整个列表重画，行直接出现在新位置。",
    ],
    after: [
      "Each row slides to its new rank; the rising one passes in front.",
      "每一行滑到新的名次，上升的那行从前面经过。",
    ],
    try: [
      "Switch between Longest and Most often, or open a row. Or just watch it play.",
      "切换「最久」和「最常」，或者点开一行；也可以先看它自动播放。",
    ],
    why: [
      "You can see where each row went, so the change itself tells you something.",
      "看得见每一行去了哪里，排序的变化本身就是信息。",
    ],
  },
  weather: {
    before: [
      "Numbers swapped in place and the legend kept a fixed order.",
      "数字直接换成新值，图例顺序固定不变。",
    ],
    after: [
      "Shares glide to their new values and the largest weather moves to the top.",
      "比例平滑变到新值，占比最大的天气移到第一行。",
    ],
    try: [
      "Tap a day or use the arrows at either end, or just watch it play.",
      "点一天，或者用两端的箭头；也可以先看它自动播放。",
    ],
    why: [
      "The change shows itself. You don't have to remember yesterday's numbers.",
      "变化自己显现出来，不用记住前一天的数字。",
    ],
  },
};

const C = (e, i = 1) => EMO[e].c[i];

/* ——— sketches ——— */

const FLOWERS = [
  [18, "joy", 26], [52, "sadness", 20], [86, "trust", 30], [122, "anger", 22],
  [156, "surprise", 27], [192, "anticipation", 21], [228, "fear", 29], [262, "joy", 23],
  [298, "disgust", 26], [334, "trust", 21],
];

function Garden({ hill = "a" }) {
  return (
    <>
      {hill === "a" ? (
        <path d="M-20 82 Q40 52 100 82 Q160 58 220 82 Q280 54 340 82 Q380 66 400 82Z" fill="#dfe5d6" />
      ) : (
        <path d="M-20 82 Q20 62 70 82 Q130 46 200 82 Q250 66 300 82 Q350 50 400 82Z" fill="#dfe5d6" />
      )}
      {FLOWERS.map(([x, e, h]) => (
        <g key={x}>
          <line x1={x} x2={x} y1="82" y2={82 - h} stroke="#9aa58e" strokeWidth="1.2" />
          <circle cx={x} cy={82 - h} r="6" fill={C(e)} />
          <circle cx={x} cy={82 - h} r="2" fill={EMO[e].k[2]} />
        </g>
      ))}
    </>
  );
}

function WindowSketch({ after }) {
  return (
    <svg viewBox="0 30 200 70" className="eg-cmp__svg" aria-hidden="true">
      <line x1="0" x2="200" y1="82.5" y2="82.5" stroke="#d9d7cf" />
      {after ? (
        <g className="cmp-win-a">
          <Garden />
        </g>
      ) : (
        <g className="cmp-win-b">
          <g className="cmp-win-b__a"><Garden hill="a" /></g>
          <g className="cmp-win-b__b"><Garden hill="b" /></g>
        </g>
      )}
      <rect x="0" y="90" width="200" height="6" rx="3" fill="#ecebe5" />
      <rect className={after ? "cmp-win-a__knob" : "cmp-win-b__knob"} x="0" y="90" width="70" height="6" rx="3" fill="#b8b5ab" />
    </svg>
  );
}

const RIDGE = "M8 72 C34 40 58 34 84 52 S132 80 170 40";

const READ_ROWS = [
  ["joy", "r1", (x) => 0.55 + 0.35 * Math.sin(x / 21)],
  ["sadness", "r2", (x) => 0.5 + 0.4 * Math.cos(x / 17)],
  ["trust", "r3", (x) => 0.45 + 0.3 * Math.sin(x / 13 + 1)],
];

function ReadingSketch({ after }) {
  // Refined: one clock drives the line, the dot (read off the curve at the
  // line's x) and the numbers, so all three always agree.
  const pathRef = useRef(null);
  const lineRef = useRef(null);
  const dotRef = useRef(null);
  const barRefs = useRef([]);
  useEffect(() => {
    if (!after) return undefined;
    const path = pathRef.current;
    if (!path) return undefined;
    const len = path.getTotalLength();
    const pts = Array.from({ length: 160 }, (_, i) => path.getPointAtLength((i / 159) * len));
    const yAt = (x) => {
      let j = pts.findIndex((p) => p.x >= x);
      if (j <= 0) return pts[Math.max(0, j)].y;
      const a = pts[j - 1];
      const b = pts[j];
      return a.y + ((b.y - a.y) * (x - a.x)) / Math.max(0.001, b.x - a.x);
    };
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const t0 = performance.now();
    const draw = (now) => {
      const p = reduce ? 0.6 : 0.5 - 0.5 * Math.cos(((now - t0) / 6000) * Math.PI * 2);
      const x = 20 + p * 142;
      lineRef.current?.setAttribute("x1", x);
      lineRef.current?.setAttribute("x2", x);
      dotRef.current?.setAttribute("cx", x);
      dotRef.current?.setAttribute("cy", yAt(x));
      READ_ROWS.forEach(([, , f], i) => barRefs.current[i]?.setAttribute("width", 44 * f(x)));
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [after]);

  return (
    <svg viewBox="0 6 260 86" className="eg-cmp__svg" aria-hidden="true">
      <path d={`${RIDGE} L170 84 L8 84Z`} fill={C("sadness", 0)} opacity=".7" />
      <path ref={pathRef} d={RIDGE} fill="none" stroke={C("sadness", 2)} strokeWidth="1.2" />
      <line x1="8" x2="170" y1="84.5" y2="84.5" stroke="#d9d7cf" />
      {after ? (
        <>
          <line ref={lineRef} x1="20" x2="20" y1="14" y2="84" stroke="#3b3a35" strokeWidth="1.2" />
          <circle ref={dotRef} cx="20" cy="60" r="3.4" fill="#fff" stroke={C("sadness", 2)} strokeWidth="1.6" />
        </>
      ) : (
        <line className="cmp-read-b__line" x1="0" x2="0" y1="14" y2="84" stroke="#3b3a35" strokeWidth="1.2" />
      )}
      <rect x="182" y="16" width="72" height="68" rx="8" fill="#fff" stroke="#e6e4dc" />
      {READ_ROWS.map(([e, k], i) => (
        <g
          key={k}
          className={after ? undefined : `cmp-read-b__${k}`}
          transform={after ? `translate(0 ${i * 20})` : undefined}
        >
          <circle cx="193" cy="30" r="3.2" fill={C(e)} />
          <rect x="201" y="28" width="44" height="4" rx="2" fill="#ecebe5" />
          <rect
            ref={after ? (n) => (barRefs.current[i] = n) : undefined}
            className={after ? undefined : `cmp-read-b__w${k}`}
            x="201"
            y="28"
            width="44"
            height="4"
            rx="2"
            fill={C(e)}
          />
        </g>
      ))}
    </svg>
  );
}

const BARS = [22, 30, 18, 40, 34, 26, 44, 38, 20, 28, 36, 24, 32, 18];

function BrushSketch({ after }) {
  // SMIL runs on the document clock; restart it on mount so it stays in
  // step with the CSS animations, which start when the sketch appears.
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.setCurrentTime?.(0);
  }, []);
  return (
    <svg ref={ref} viewBox="0 0 200 100" className="eg-cmp__svg" aria-hidden="true">
      <defs>
        <clipPath id={`cmp-brush-clip-${after ? "a" : "b"}`}>
          <rect x="6" y="0" width="188" height="100" />
        </clipPath>
      </defs>
      <g clipPath={`url(#cmp-brush-clip-${after ? "a" : "b"})`}>
        <g className={after ? "cmp-brush-a__bars" : "cmp-brush-b__bars"}>
          {BARS.map((h, i) => (
            <rect key={i} x={10 + i * 13.2} y={after ? 70 - h : 62 - h} width="9" height={h} rx="1.2" fill={i >= 5 && i <= 8 ? C("trust") : C("trust", 0)} />
          ))}
        </g>
      </g>
      {after ? (
        <>
          <rect className="cmp-brush-a__sel" x="74" y="14" width="56" height="60" rx="5" fill="rgb(59 58 53 / .06)" stroke="#3b3a35" strokeWidth="1.2">
            <animate attributeName="width" values="2;56;56" keyTimes="0;0.22;1" dur="7s" repeatCount="indefinite" calcMode="spline" keySplines=".2 .7 .2 1;0 0 1 1" />
          </rect>
          <g className="cmp-brush-a__pill">
            <rect x="56" y="2" width="92" height="13" rx="6.5" fill="#fff" stroke="#e1dfd6" />
            <rect x="62" y="7.2" width="40" height="2.6" rx="1.3" fill="#bdbab0" />
            <rect x="112" y="4.5" width="32" height="8" rx="4" fill="#3b3a35" />
          </g>
          <line x1="6" x2="194" y1="74.5" y2="74.5" stroke="#d9d7cf" />
        </>
      ) : (
        <>
          <line x1="6" x2="194" y1="66.5" y2="66.5" stroke="#d9d7cf" />
          <rect x="6" y="78" width="188" height="16" rx="5" fill="#ecebe5" />
          <rect x="74" y="80" width="10" height="12" rx="3" fill="rgb(126 152 186 / .45)">
            <animate attributeName="width" values="10;24;39;54" keyTimes="0;0.25;0.5;0.75" dur="4s" repeatCount="indefinite" calcMode="discrete" />
          </rect>
        </>
      )}
    </svg>
  );
}

function Rows({ items, prefix, bars = false }) {
  // items: [emotion, rowClass, barScaleClass?, width]
  return items.map(([e, k, w], i) => (
    <g key={k} className={`${prefix}${k}`}>
      <rect x="10" y={8 + i * 28} width="180" height="24" rx="6" fill="#f7f7f5" />
      <circle cx="24" cy={20 + i * 28} r="5" fill={C(e)} />
      <rect x="36" y={18 + i * 28} width={bars ? 40 : 46} height="4" rx="2" fill="#cfccc2" />
      <rect x="96" y={18 + i * 28} width="84" height="4" rx="2" fill="#ecebe5" />
      <rect className={bars ? `${prefix}w${k}` : ""} x="96" y={18 + i * 28} width={bars ? 84 : w} height="4" rx="2" fill={C(e)} />
    </g>
  ));
}

function PassSketch({ after }) {
  // C (green) rises from the bottom to the top; drawn last so it passes in front.
  return (
    <svg viewBox="0 0 200 100" className="eg-cmp__svg" aria-hidden="true">
      <Rows
        prefix={after ? "cmp-pass-a__" : "cmp-pass-b__"}
        items={[
          ["anticipation", "a", 70],
          ["sadness", "b", 54],
          ["fear", "c", 36],
        ]}
      />
    </svg>
  );
}

function WeatherSketch({ after }) {
  // Day 1: clear 60 · rain 25 · mist 15. Day 2: rain 55 · mist 25 · clear 20.
  return (
    <svg viewBox="0 0 200 100" className="eg-cmp__svg" aria-hidden="true">
      <Rows
        bars
        prefix={after ? "cmp-wx-a__" : "cmp-wx-b__"}
        items={[
          ["joy", "a"],
          ["fear", "c"],
          ["sadness", "b"],
        ]}
      />
    </svg>
  );
}

const SKETCH = {
  window: WindowSketch,
  reading: ReadingSketch,
  brush: BrushSketch,
  pass: PassSketch,
  weather: WeatherSketch,
};

const Mark = ({ ok }) => (
  <svg className={`eg-cmp__mark ${ok ? "is-ok" : "is-no"}`} viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="7.5" />
    {ok ? <path d="M4.6 8.3l2.2 2.2 4.6-4.8" /> : <path d="M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2" />}
  </svg>
);

export default function EgCompare({ kind }) {
  const zh = useZh();
  const t = (pair) => (zh ? pair[1] : pair[0]);
  const copy = COPY[kind];
  const Sketch = SKETCH[kind];
  return (
    <div className="eg-motion eg-cmp">
      <div className="eg-cmp__pair">
        <figure className="eg-cmp__card is-before">
          <div className="eg-cmp__vis">
            <Sketch after={false} />
          </div>
          <figcaption>
            <span className="eg-cmp__tag">
              <Mark ok={false} />
              {zh ? "早期版本" : "Early version"}
            </span>
            <p>{t(copy.before)}</p>
          </figcaption>
        </figure>
        <figure className="eg-cmp__card is-after">
          <div className="eg-cmp__vis">
            <Sketch after />
          </div>
          <figcaption>
            <span className="eg-cmp__tag">
              <Mark ok />
              {zh ? "打磨后" : "Refined"}
            </span>
            <p>{t(copy.after)}</p>
          </figcaption>
        </figure>
      </div>
      <p className="eg-cmp__why">
        <span>{zh ? "为什么" : "Why"}</span>
        {t(copy.why)}
      </p>
      <div className="eg-cmp__try">
        <span>{zh ? "亲手试一下" : "Try it"}</span>
        <p>{t(copy.try)}</p>
      </div>
    </div>
  );
}
