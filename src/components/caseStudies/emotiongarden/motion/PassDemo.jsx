import { useLayoutEffect, useRef, useState } from "react";
import {
  CodeBlock,
  DemoFrame,
  MOVE,
  Seg,
  useAutoplay,
  useReducedMotion,
  useZh,
} from "./MotionKit";
import { BLEND, Bead, Bloom, Wash, madeOf, washR } from "../Marks";

/* ---------------------------------------------------------------------------
 * "What you lived most" — re-sorting and opening a row.
 * Re-sort: FLIP. Every row slides from its old place to its new rank
 * (600 ms, the app's move curve); a moving row is opaque paper and the
 * rising one is in front, so a crossing never shows two lines of text.
 * Open (v117 choreography): the row's height unfolds, the sheet surfaces
 * from just under the name (fade + small drop + slight scale), then its
 * three zones arrive in reading order. Close is quicker than open (v119).
 * Early version (watercolour): the list was rebuilt when the ranking
 * changed (rows just appeared in place), and disclosures were native
 * <details> that snap open and shut with no transition.
 * ------------------------------------------------------------------------- */

// at: the days (0–29) each moment came.
const ROWS = [
  { e: "anticipation", h: 9.5, at: [12, 13, 26, 29] },
  { e: "remorse", h: 7.0, at: [3, 4, 9, 14, 15, 16, 21, 22, 27] },
  { e: "joy", h: 6.2, at: [0, 2, 3, 5, 8, 9, 12, 17, 18, 23, 24, 28] },
  { e: "anxiety", h: 4.8, at: [6, 11, 12, 19, 20, 25, 26] },
  { e: "curiosity", h: 3.1, at: [1, 2, 3, 6, 9, 10, 15, 21, 22, 29] },
  { e: "anger", h: 1.4, at: [7, 18, 24] },
].map((r) => ({ ...r, n: r.at.length }));

// What opens under each row: its pattern · in your words · what you did.
const MORE = {
  anticipation: {
    where: ["work", "工作"], when: ["mostly evenings", "多在晚上"], body: ["restless", "坐立不安"],
    words: ["“Can’t stop thinking about Friday.”", "「一直在想周五的事。」"],
    did: [["went for a walk", "出去走走"], 3, 1],
  },
  remorse: {
    where: ["home", "家里"], when: ["mostly nights", "多在夜里"], body: ["heavy", "沉"],
    words: ["“I should have called her back.”", "「我该给她回电话的。」"],
    did: [["called someone", "给人打电话"], 4, 2],
  },
  joy: {
    where: ["outside", "户外"], when: ["mornings", "早上"], body: ["light", "轻松"],
    words: ["“Sun on the walk to class.”", "「去上课的路上有太阳。」"],
    did: [["stayed outside", "在外面多待一会儿"], 6, 0],
  },
  anxiety: {
    where: ["work", "工作"], when: ["afternoons", "下午"], body: ["tight", "紧绷"],
    words: ["“Presenting tomorrow.”", "「明天要汇报。」"],
    did: [["wrote it down", "写下来"], 3, 1],
  },
  curiosity: {
    where: ["with friends", "和朋友一起"], when: ["weekends", "周末"], body: ["awake", "清醒"],
    words: ["“We kept asking questions till late.”", "「我们聊到很晚，问题一个接一个。」"],
    did: [["stayed longer", "多待了一会儿"], 5, 0],
  },
  anger: {
    where: ["commute", "通勤路上"], when: ["mornings", "早上"], body: ["hot", "发热"],
    words: ["“Train cancelled again.”", "「火车又取消了。」"],
    did: [["breathed slowly", "慢慢呼吸"], 2, 1],
  },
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
   paper for the length of the move, the rising one in front */
function passMove(c, d, dur = 600){
  c.style.zIndex = d > 0 ? 3 : 2;
  c.style.backgroundColor = '#F7F7F5';
  c.animate([{ transform: \`translateY(\${d}px)\` }, { transform: 'translateY(0)' }],
            { duration: dur, easing: 'cubic-bezier(.33,.08,.2,1)' })
   .onfinish = () => { c.style.zIndex = ''; c.style.backgroundColor = ''; };
}
`;

const CSS = `
/* v117 · open / close choreography.
   Open (unfold, ~0.6s): the row's height opens and the sheet surfaces
   from just under the name, then the three zones arrive in reading order.
   Close (fold, ~0.35s, quicker than opening) */
.bmore { transition: grid-template-rows .3s cubic-bezier(.2,.7,.2,1) .03s }
.brow[aria-expanded="true"] .bmore {
  grid-template-rows: 1fr;
  transition: grid-template-rows .52s cubic-bezier(.2,.7,.2,1) }
.bm-in { opacity: 0; transform: translateY(-6px) scale(.985) }
.brow[aria-expanded="true"] .bm-in { opacity: 1; transform: none;
  transition: opacity .32s ease .06s, transform .5s cubic-bezier(.33,.08,.2,1) .04s }
.brow[aria-expanded="true"] .bm-in > .bz { opacity: 1; transform: none;
  transition: opacity .42s ease var(--zd), transform .55s cubic-bezier(.33,.08,.2,1) var(--zd) }
.bm-in > .bz:nth-child(1){--zd:.16s} .bm-in > .bz:nth-child(2){--zd:.24s} .bm-in > .bz:nth-child(3){--zd:.32s}
`;

export default function PassDemo() {
  const zh = useZh();
  const reduce = useReducedMotion();
  const [mode, setMode] = useState("paper");
  const [by, setBy] = useState("h");
  const [order, setOrder] = useState(() => sorted("h"));
  const [open, setOpen] = useState(null);
  const itemRefs = useRef({});
  const before = useRef(null);
  const wrapRef = useRef(null);
  const early = mode === "jump";

  const resort = (next) => {
    // F: first positions, measured before the DOM changes.
    before.current = new Map(
      Object.entries(itemRefs.current).map(([k, el]) => [k, el?.getBoundingClientRect().top ?? 0]),
    );
    setBy(next);
    setOrder(sorted(next));
  };

  // L-I-P: last positions, invert, play.
  useLayoutEffect(() => {
    const prev = before.current;
    before.current = null;
    if (!prev || reduce || early) return;
    order.forEach((k) => {
      const el = itemRefs.current[k];
      if (!el) return;
      // drop a move still in flight before measuring the resting place
      el.getAnimations().forEach((a) => {
        a.onfinish = null;
        a.cancel();
      });
      const d = prev.get(k) - el.getBoundingClientRect().top;
      if (!d) return;
      el.style.zIndex = d > 0 ? 3 : 2;
      el.style.backgroundColor = "var(--eg-paper)";
      const a = el.animate(
        [{ transform: `translateY(${d}px)` }, { transform: "translateY(0)" }],
        { duration: 600, easing: MOVE },
      );
      a.onfinish = () => {
        el.style.zIndex = "";
        el.style.backgroundColor = "";
      };
    });
  }, [order, early, reduce]);

  // Autoplay: re-sort, open a row, close it, re-sort back…
  const step = useRef(0);
  const byRef = useRef(by);
  byRef.current = by;
  const stopAuto = useAutoplay(
    wrapRef,
    () => {
      const phase = step.current % 4;
      if (phase === 0 || phase === 3) resort(byRef.current === "h" ? "n" : "h");
      if (phase === 1) setOpen("joy");
      if (phase === 2) setOpen(null);
      step.current += 1;
    },
    2000,
    !reduce,
  );

  const onCompare = (on) => {
    stopAuto();
    setMode(on ? "jump" : "paper");
    setOpen(null);
    window.setTimeout(() => resort(byRef.current === "h" ? "n" : "h"), 40);
  };
  const toggle = (k) => {
    stopAuto();
    setOpen((o) => (o === k ? null : k));
  };

  const sorts = [
    { id: "h", label: zh ? "最久" : "Longest" },
    { id: "n", label: zh ? "最常" : "Most often" },
  ];
  const max = Math.max(...ROWS.map((r) => r.h));
  const t = (pair) => (zh ? pair[1] : pair[0]);

  return (
    <div className="eg-motion">
      <DemoFrame
        watch={
          zh
            ? "留意：换排序时每一行滑到新名次；点开一行，它先展开，内容从名字下方浮出来，再按阅读顺序依次出现。"
            : "Watch each row slide to its new rank; open a row and it unfolds, the sheet surfaces under the name, and its parts arrive in reading order."
        }
        compare={{
          before: zh
            ? "早期版本：列表整块重画，行直接出现在新位置；展开像原生折叠框一样，直接弹开、直接合上。"
            : "Early version: the list is redrawn and rows just appear in place; a row snaps open and shut like a native disclosure.",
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
        <div ref={wrapRef} className={`eg-pass${early ? " is-early" : ""}`}>
          {order.map((k) => {
            const r = ROWS.find((x) => x.e === k);
            const m = MORE[k];
            const isOpen = open === k;
            return (
              <div
                key={k}
                ref={(n) => {
                  itemRefs.current[k] = n;
                }}
                className={`eg-pass__item${isOpen ? " is-open" : ""}`}
              >
                <button
                  type="button"
                  className="eg-pass__row"
                  aria-expanded={isOpen}
                  onClick={() => toggle(k)}
                >
                  <Bloom feel={BLEND[k].feel} />
                  <span className="eg-pass__name">
                    {zh ? BLEND[k].zh : BLEND[k].en}
                    {madeOf(BLEND[k].feel, zh) ? <small>{madeOf(BLEND[k].feel, zh)}</small> : null}
                  </span>
                  <span className="eg-pass__knots">
                    {r.at.map((d) => (
                      <Bead key={d} feel={BLEND[k].feel} style={{ left: `${(d / 29) * 100}%` }} />
                    ))}
                  </span>
                  <span className="eg-pass__times">{zh ? `${r.n} 次` : `${r.n} times`}</span>
                  <span className="eg-pass__hours">
                    <Wash feel={BLEND[k].feel} r={washR(r.h, max)} />
                    <b>{r.h.toFixed(1)} h</b>
                  </span>
                </button>
                <div className="eg-pass__more" aria-hidden={!isOpen}>
                  <div className="eg-pass__clip">
                    <div className="eg-pass__sheet">
                      <div className="eg-pass__zone">
                        <h5>{zh ? "规律" : "Its pattern"}</h5>
                        <p><span>{zh ? "在哪" : "where"}</span>{t(m.where)}</p>
                        <p><span>{zh ? "何时" : "when"}</span>{t(m.when)}</p>
                        <p><span>{zh ? "身体" : "body"}</span>{t(m.body)}</p>
                      </div>
                      <div className="eg-pass__zone">
                        <h5>{zh ? "你写的" : "In your words"}</h5>
                        <p className="eg-pass__quote">{t(m.words)}</p>
                      </div>
                      <div className="eg-pass__zone">
                        <h5>{zh ? "你做了什么" : "What you did"}</h5>
                        <p><span>{t(m.did[0])}</span>{zh ? `${m.did[1]} 次有帮助` : `helped ${m.did[1]}×`}</p>
                        {m.did[2] ? (
                          <p><span>&nbsp;</span>{zh ? `${m.did[2]} 次没变化` : `no change ${m.did[2]}×`}</p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </DemoFrame>
      <CodeBlock title="flip() · passMove()" code={CODE} mark={[2, 6, 7, 13, 14, 15]} />
      <CodeBlock file="style" title="open / close" code={CSS} mark={[5, 8, 9, 11, 13, 14]} />
    </div>
  );
}
