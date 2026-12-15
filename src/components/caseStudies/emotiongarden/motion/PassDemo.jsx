import { useLayoutEffect, useRef, useState } from "react";
import {
  CodeBlock,
  DemoFrame,
  EMO,
  MOVE,
  Seg,
  useAutoplay,
  useReducedMotion,
  useZh,
} from "./MotionKit";

/* ---------------------------------------------------------------------------
 * "Rows pass like cards" — FLIP re-sorting of "What you lived most".
 * Measure every row, re-order, then animate each from its old place to
 * the new one (600 ms, the app's move curve). While moving, a row is
 * opaque paper and the rising one is in front, so a crossing never shows
 * two lines of text on top of each other.
 * Early version (watercolour): the list was rebuilt whenever the ranking
 * changed, so rows simply appeared in their new places.
 * ------------------------------------------------------------------------- */

const ROWS = [
  { e: "anticipation", h: 9.5, n: 4 },
  { e: "sadness", h: 7.0, n: 9 },
  { e: "joy", h: 6.2, n: 12 },
  { e: "fear", h: 4.8, n: 7 },
  { e: "trust", h: 3.1, n: 10 },
  { e: "anger", h: 1.4, n: 3 },
];
const NAMES_ZH = {
  anticipation: "期待",
  sadness: "悲伤",
  joy: "喜悦",
  fear: "恐惧",
  trust: "信任",
  anger: "愤怒",
};

const sorted = (by) =>
  ROWS.slice()
    .sort((a, b) => (by === "h" ? b.h - a.h : b.n - a.n))
    .map((r) => r.e);

const CODE = `
/* FLIP: rows slide to their new rank */
const before = new Map([...box.children].map(c =>
  [c.dataset.key, c.getBoundingClientRect().top]));
mutate();                                   // re-order the rows
[...box.children].forEach(c => {
  const d = before.get(c.dataset.key) - c.getBoundingClientRect().top;
  if (d) passMove(c, d);
});

/* rows that swap places pass like cards: every moving row is opaque
   paper for the length of the move (so a crossing never shows two
   lines of text), the rising one in front. No opacity tricks: anything
   that dims mid-move reads as a flicker */
function passMove(c, d, dur = 600){
  c.style.zIndex = d > 0 ? 3 : 2;
  c.style.backgroundColor = '#F7F7F5';
  c.animate([{ transform: \`translateY(\${d}px)\` }, { transform: 'translateY(0)' }],
            { duration: dur, easing: 'cubic-bezier(.33,.08,.2,1)' })
   .onfinish = () => { c.style.zIndex = ''; c.style.backgroundColor = ''; };
}
`;

export default function PassDemo() {
  const zh = useZh();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState("paper");
  const [by, setBy] = useState("h");
  const [order, setOrder] = useState(() => sorted("h"));
  const rowRefs = useRef({});
  const before = useRef(null);
  const wrapRef = useRef(null);

  const resort = (next) => {
    // F: first positions, measured before the DOM changes.
    before.current = new Map(
      Object.entries(rowRefs.current).map(([k, el]) => [k, el?.getBoundingClientRect().top ?? 0]),
    );
    setBy(next);
    setOrder(sorted(next));
  };

  // L-I-P: last positions, invert, play.
  useLayoutEffect(() => {
    const prev = before.current;
    before.current = null;
    if (!prev || reduce || mode === "jump") return;
    const paper = true;
    order.forEach((k) => {
      const el = rowRefs.current[k];
      if (!el) return;
      const d = prev.get(k) - el.getBoundingClientRect().top;
      if (!d) return;
      el.getAnimations().forEach((a) => a.cancel());
      if (paper) {
        el.style.zIndex = d > 0 ? 3 : 2;
        el.style.backgroundColor = "var(--eg-paper)";
      }
      const a = el.animate(
        [{ transform: `translateY(${d}px)` }, { transform: "translateY(0)" }],
        { duration: 600, easing: MOVE },
      );
      a.onfinish = a.oncancel = () => {
        el.style.zIndex = "";
        el.style.backgroundColor = "";
      };
    });
  }, [order, mode, reduce]);

  const stopAuto = useAutoplay(wrapRef, () => resort(by === "h" ? "n" : "h"), 2200, !reduce);

  const byRef = useRef(by);
  byRef.current = by;
  // Switching versions: switch the rule, then re-sort so the change shows.
  const onCompare = (on) => {
    stopAuto();
    setMode(on ? "jump" : "paper");
    window.setTimeout(() => resort(byRef.current === "h" ? "n" : "h"), 40);
  };
  const sorts = [
    { id: "h", label: zh ? "最久" : "Longest" },
    { id: "n", label: zh ? "最常" : "Most often" },
  ];
  const max = Math.max(...ROWS.map((r) => r.h));

  return (
    <div className="eg-motion">
      <DemoFrame
        watch={
          zh
            ? "留意：每一行滑到新的名次，交错时上升的那行在前面，文字不会叠在一起。"
            : "Watch each row slide to its new rank — when two cross, the rising one passes in front, so their text never overlaps."
        }
        compare={{
          before: zh
            ? "早期版本：排名一变，整个列表重画，行直接出现在新位置，看不出谁动了。"
            : "Early version: when the ranking changed, the list was redrawn and rows just appeared in new places — hard to tell what moved.",
        }}
        onCompare={onCompare}
        controls={
          <Seg
            label={zh ? "排序" : "Sort"}
            items={sorts}
            value={by}
            onChange={(v) => {
              stopAuto();
              if (v !== by) resort(v);
            }}
          />
        }
      >
        <div ref={wrapRef} className={`eg-pass${mode === "paper" ? " is-paper" : ""}`}>
          {order.map((k) => {
            const r = ROWS.find((x) => x.e === k);
            return (
              <div
                key={k}
                ref={(n) => {
                  rowRefs.current[k] = n;
                }}
                className="eg-pass__row"
              >
                <span className="eg-pass__bloom" style={{ background: EMO[k].c[1], boxShadow: `inset 0 0 0 3px ${EMO[k].c[0]}` }} />
                <span className="eg-pass__name">{zh ? NAMES_ZH[k] : EMO[k].n}</span>
                <span className="eg-pass__knots" aria-label={`${r.n}×`}>
                  {Array.from({ length: r.n }, (_, i) => (
                    <i key={i} style={{ background: EMO[k].k[1] }} />
                  ))}
                </span>
                <span className="eg-pass__hours">
                  <span className="eg-pass__track">
                    <span className="eg-pass__bar" style={{ width: `${(r.h / max) * 100}%`, background: EMO[k].c[1] }} />
                  </span>
                  <b>{r.h.toFixed(1)} h</b>
                </span>
              </div>
            );
          })}
        </div>
      </DemoFrame>
      <CodeBlock title="flip() · passMove()" code={CODE} mark={[2, 6, 7, 15, 16, 17]} />
    </div>
  );
}
