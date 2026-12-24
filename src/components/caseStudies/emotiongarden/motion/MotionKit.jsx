import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAppSettings } from "../../../../context/AppSettingsContext";
import "./motion.css";

/* ---------------------------------------------------------------------------
 * Shared parts for the Emotion Garden motion demos:
 * - DemoFrame: the paper stage, a before / now switch, an optional hint.
 * - CodeBlock: real code from emotion-garden/index.html, lightly highlighted,
 *   with the lines that carry the idea marked.
 * - small helpers ported from the app (ease, lerp, clamp, seeded rng).
 * ------------------------------------------------------------------------- */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
// The app's own ease: cubic out.
export const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
// The app's move curve: cubic-bezier(.33,.08,.2,1).
export const MOVE = "cubic-bezier(.33,.08,.2,1)";

export function rng(seed) {
  let s = 0;
  for (let i = 0; i < seed.length; i += 1) s = (s * 31 + seed.charCodeAt(i)) | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Emotion colours from the app (EMO[e].c / .k): [light, base, deep].
export const EMO = {
  joy: { n: "Joy", c: ["#F2E3A4", "#EBCB6E", "#DDB13E"], k: ["#E6CF80", "#D9B550", "#C49A2C"] },
  trust: { n: "Trust", c: ["#D5DFA9", "#B8CC86", "#97B467"], k: ["#BFD08F", "#9FBA6C", "#7F9F50"] },
  fear: { n: "Fear", c: ["#B0D6BD", "#7FBE98", "#55A47A"], k: ["#92C6A5", "#62A983", "#3F8C64"] },
  surprise: { n: "Surprise", c: ["#B6D9E5", "#86C2D7", "#58A6C2"], k: ["#98CADC", "#62AECB", "#3D8EAD"] },
  sadness: { n: "Sadness", c: ["#BCCFE6", "#91B0D6", "#6489BC"], k: ["#A1BCDD", "#7096C6", "#4A6FA3"] },
  disgust: { n: "Disgust", c: ["#D0C6E0", "#B0A3CC", "#8F7FB5"], k: ["#BBAED5", "#9888BE", "#77659F"] },
  anger: { n: "Anger", c: ["#EDBDB6", "#E39E96", "#D2817B"], k: ["#E4A7A0", "#D6857D", "#BE6762"] },
  anticipation: { n: "Anticipation", c: ["#F1CFAA", "#EBB486", "#E09862"], k: ["#EDBE90", "#E39F68", "#D07F45"] },
};

export function useZh() {
  const { language } = useAppSettings();
  return language === "zh";
}

export function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduce(mq.matches);
    set();
    mq.addEventListener?.("change", set);
    return () => mq.removeEventListener?.("change", set);
  }, []);
  return reduce;
}

/** True while the element is at least partly on screen. */
export function useInView(ref, threshold = 0.35) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, threshold]);
  return inView;
}

/** Content width of an element, kept current. */
export function useWidth(ref) {
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

/**
 * The demo stage. One focus per demo:
 * - `watch`: a single line on top saying what to look at (the highlight);
 * - the stage itself, as large as it can be;
 * - a quiet foot: the demo's own control on the left, and on the right a
 *   small Early version | Refined switch that stays where it is put, so
 *   the early build (AI's first pass at my idea, from the watercolour
 *   edition) can be explored with the same controls. `onCompare(bool)`.
 */
export function DemoFrame({ watch, compare, onCompare, controls, children }) {
  const zh = useZh();
  const [before, setBefore] = useState(false);
  const set = (v) => {
    if (v === before) return;
    setBefore(v);
    onCompare?.(v);
  };
  return (
    <div className={`eg-demo${before ? " is-comparing" : ""}`}>
      {watch ? (
        <p className="eg-demo__watch">
          <span className="eg-demo__watch-dot" aria-hidden="true" />
          <Swap show={before} a={watch} b={compare?.before ?? watch} />
        </p>
      ) : null}
      <div className="eg-demo__stage">{children}</div>
      <div className="eg-demo__foot">
        <div className="eg-demo__controls">{controls}</div>
        {compare ? (
          <div className="eg-compare" role="group" aria-label={zh ? "对比改前" : "Compare"}>
            <button type="button" aria-pressed={before} onClick={() => set(true)}>
              {zh ? "早期版本" : "Early version"}
            </button>
            <button type="button" aria-pressed={!before} onClick={() => set(false)}>
              {zh ? "打磨后" : "Refined"}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Two texts in one grid cell: both always take part in layout, only one is
 * visible. The box keeps the height of the longer one, so switching
 * versions never adds or removes a line.
 */
export function Swap({ show, a, b }) {
  return (
    <span className="eg-swap">
      <span className="eg-swap__item" aria-hidden={show} data-on={!show}>
        {a}
      </span>
      <span className="eg-swap__item" aria-hidden={!show} data-on={show}>
        {b}
      </span>
    </span>
  );
}

export function Seg({ items, value, onChange, label }) {
  return (
    <div className="eg-seg eg-seg--quiet" role="group" aria-label={label}>
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          aria-pressed={value === it.id}
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

/* ——— Code ——— */

const KW = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "of", "in",
  "new", "while", "true", "false", "null", "undefined", "this", "typeof",
]);
const TOKEN =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b|\.\d+\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;

/** Tokenize the whole excerpt (so block comments can span lines), then
 *  split the tokens back into lines. */
function tokenize(code) {
  const out = [];
  let last = 0;
  let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    if (m.index > last) out.push({ text: code.slice(last, m.index) });
    const [text, comment, str, num, fn, word] = m;
    let cls = null;
    if (comment) cls = "c";
    else if (str) cls = "s";
    else if (num) cls = "n";
    else if (fn) cls = KW.has(fn) ? "k" : "f";
    else if (word && KW.has(word)) cls = "k";
    out.push({ text, cls });
    last = m.index + text.length;
  }
  if (last < code.length) out.push({ text: code.slice(last) });
  const lines = [[]];
  out.forEach((tok) => {
    tok.text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, cls: tok.cls });
    });
  });
  return lines;
}

/**
 * A short excerpt of real code. `mark` lists 1-based line numbers to
 * highlight — the lines the section is about.
 */
/**
 * Real code from the app. Folded by default to a single bar, so the
 * section reads: what changed → why → try it → (optionally) the code.
 */
export function CodeBlock({ file = "index.html", title, code, mark = [] }) {
  const zh = useZh();
  const [open, setOpen] = useState(false);
  const lines = tokenize(code.replace(/^\n+|\s+$/g, ""));
  const marked = new Set(mark);
  return (
    <figure className={`eg-code${open ? " is-open" : ""}`}>
      <figcaption>
        <button type="button" className="eg-code__head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg className="eg-code__icon" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5" />
          </svg>
          <span className="eg-code__label">{zh ? "代码" : "Code"}</span>
          <span className="eg-code__file">{file}</span>
          {title ? <span className="eg-code__title">{title}</span> : null}
          <span className="eg-code__toggle">
            {open ? (zh ? "收起代码" : "Hide code") : zh ? "查看代码" : "View code"}
            <svg viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2.5 4l2.5 2.5L7.5 4" />
            </svg>
          </span>
        </button>
      </figcaption>
      <div className="eg-code__fold">
      <div className="eg-code__clip">
      <pre className="eg-code__body">
        <code>
          {lines.map((line, i) => (
            <span
              key={i}
              className={`eg-code__line${marked.has(i + 1) ? " is-marked" : ""}`}
            >
              {line.map((tok, j) =>
                tok.cls ? (
                  <span key={j} className={`tok-${tok.cls}`}>
                    {tok.text}
                  </span>
                ) : (
                  tok.text
                ),
              )}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
      </div>
      </div>
    </figure>
  );
}

/** Autoplay helper: calls `step` every `ms` while in view and untouched. */
export function useAutoplay(ref, step, ms, enabled = true) {
  const inView = useInView(ref);
  const [touched, setTouched] = useState(false);
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    if (!inView || touched || !enabled) return undefined;
    const id = window.setInterval(() => stepRef.current(), ms);
    return () => window.clearInterval(id);
  }, [inView, touched, ms, enabled]);
  return () => setTouched(true);
}

/**
 * FLIP for a keyed list (the app's flip() + passMove()). Call `capture()`
 * right before the order changes; after the new order renders, each row
 * slides from its old place. With `paper`, a moving row is opaque and the
 * rising one is in front, so crossing rows never show two lines of text.
 */
export function useFlipList(order, { animate = true, paper = true, dur = 600 } = {}) {
  const refs = useRef({});
  const prev = useRef(null);
  const capture = () => {
    prev.current = new Map(
      Object.entries(refs.current).map(([k, el]) => [k, el ? el.getBoundingClientRect().top : 0]),
    );
  };
  useLayoutEffect(() => {
    const p = prev.current;
    prev.current = null;
    if (!p || !animate) return;
    order.forEach((k) => {
      const el = refs.current[k];
      if (!el || !p.has(k)) return;
      const d = p.get(k) - el.getBoundingClientRect().top;
      if (!d) return;
      el.getAnimations().forEach((a) => a.cancel());
      if (paper) {
        el.style.zIndex = d > 0 ? 3 : 2;
        el.style.backgroundColor = "var(--eg-paper)";
      }
      const a = el.animate(
        [{ transform: `translateY(${d}px)` }, { transform: "translateY(0)" }],
        { duration: dur, easing: MOVE },
      );
      a.onfinish = a.oncancel = () => {
        el.style.zIndex = "";
        el.style.backgroundColor = "";
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);
  const refFor = (k) => (node) => {
    refs.current[k] = node;
  };
  return { refFor, capture };
}

/**
 * Mount a demo only once it comes near the screen. Keeps opening the case
 * study light (the demos run canvases, observers and timers), and holds
 * its place with a quiet block of about the demo's height.
 */
export function deferred(Demo, minHeight = 420) {
  function Deferred(props) {
    const ref = useRef(null);
    const [near, setNear] = useState(false);
    useEffect(() => {
      if (near) return undefined;
      const el = ref.current;
      if (!el || typeof IntersectionObserver === "undefined") {
        setNear(true);
        return undefined;
      }
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) setNear(true);
        },
        { rootMargin: "900px 0px" },
      );
      io.observe(el);
      return () => io.disconnect();
    }, [near]);
    return near ? (
      <Demo {...props} />
    ) : (
      <div ref={ref} className="eg-motion eg-motion--pending" style={{ minHeight }} aria-hidden="true" />
    );
  }
  Deferred.displayName = `Deferred(${Demo.displayName || Demo.name || "Demo"})`;
  return Deferred;
}
