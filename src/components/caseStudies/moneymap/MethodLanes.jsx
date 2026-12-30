import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLang } from "./shared";

// Elbow connector from the right edge of box a to the left edge of box b, rounded corners.
function elbow(a, b) {
  const x1 = a.right, y1 = a.top + 34, x2 = b.left, y2 = b.top + 34;
  const mx = (x1 + x2) / 2, r = Math.min(10, Math.abs(y2 - y1) / 2), d = y2 > y1 ? 1 : -1;
  return `M${x1} ${y1} H${mx - r} Q${mx} ${y1} ${mx} ${y1 + r * d} V${y2 - r * d} Q${mx} ${y2} ${mx + r} ${y2} H${x2 - 2}`;
}

const T = {
  en: {
    user: "Person",
    system: "App",
    s1: { n: 1, t: "Makes a change", chips: ["Edit date / target / priority", "Add / take out / move", "Pause / resume", "End early / delete"] },
    s2: { n: 2, t: "Updates the states", qs: ["Goal state: did the stage change?", "Money state: where did it go?", "Progress state: is it still enough?"], limitsLabel: "Also handles input that doesn’t add up", limits: ["More than is saved", "More than is free", "Date already passed", "$0"] },
    s3: { n: 3, t: "Understands what changed", qs: ["Do they get what just happened?", "Can they trust the next step it suggests?"] },
  },
  zh: {
    user: "用户",
    system: "系统",
    s1: { n: 1, t: "做出一个改动", chips: ["改日期 / 金额 / 优先级", "存钱 / 取钱 / 挪钱", "暂停 / 恢复", "提前结束 / 删除"] },
    s2: { n: 2, t: "更新状态", qs: ["目标的状态：阶段变了吗？", "钱的状态：钱去了哪里？", "进度的状态：还够不够？"], limitsLabel: "输入不合理时，也要能处理", limits: ["取的比存的多", "分配的比可用的多", "日期已经过了", "金额是 $0"] },
    s3: { n: 3, t: "看懂变化", qs: ["明白刚刚发生了什么吗？", "下一步建议值得信赖吗？"] },
  },
};

/** How each change was checked: the person acts, the app works it out, the person must understand it. */
export default function MethodLanes() {
  const t = T[useLang()];
  const wrap = useRef(null), c1 = useRef(null), c2 = useRef(null), c3 = useRef(null);
  const [paths, setPaths] = useState([]);
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const measure = () => {
      const o = el.getBoundingClientRect();
      const r = (n) => {
        const b = n.current.getBoundingClientRect();
        return { left: b.left - o.left, right: b.right - o.left, top: b.top - o.top };
      };
      // stacked on small screens: no connectors
      if (getComputedStyle(el).display !== "grid") return setPaths([]);
      setPaths([elbow(r(c1), r(c2)), elbow(r(c2), r(c3))]);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // walk the steps in order: 1 → 2 → 3, then start over
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => setActive((a) => (a + 1) % 3), 2200);
    return () => clearInterval(id);
  }, [auto]);
  const cell = (i) => ({
    className: `mm-lanes__cell mm-lanes__cell--${i + 1}${active === i ? " is-active" : ""}`,
    onMouseEnter: () => { setAuto(false); setActive(i); },
    onMouseLeave: () => setAuto(true),
  });
  const Head = ({ s }) => (
    <p className="mm-lanes__head"><span>{s.n}</span>{s.t}</p>
  );
  // On small screens the two lanes collapse into one column, so each step names who does it.
  const userIcon = <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" /></svg>;
  const appIcon = <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6" /><path d="M10.5 18h3" /></svg>;
  const Actor = ({ who }) => (
    <p className={`mm-lanes__actor mm-lanes__actor--${who}`}>{who === "user" ? userIcon : appIcon}{who === "user" ? t.user : t.system}</p>
  );
  return (
    <div className="mm-widget mm-lanes" ref={wrap}>
      <svg className="mm-lanes__wires" aria-hidden="true">
        <defs>
          <marker id="mm-lane-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M1 1 L8 5 L1 9" />
          </marker>
        </defs>
        {paths.map((d, i) => (
          <g key={i} className={active === i + 1 ? "is-live" : ""}>
            <path className="mm-lanes__wire" d={d} markerEnd="url(#mm-lane-head)" />
            {active === i + 1 ? <path key={`f${active}`} className="mm-lanes__flow" d={d} pathLength="100" /> : null}
          </g>
        ))}
      </svg>
      <div className="mm-lanes__band mm-lanes__band--user" aria-hidden="true" />
      <div className="mm-lanes__band mm-lanes__band--system" aria-hidden="true" />
      <p className="mm-lanes__lane mm-lanes__lane--user">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" /></svg>
        {t.user}
      </p>
      <div {...cell(0)} ref={c1}>
        <Actor who="user" />
        <Head s={t.s1} />
        <div className="mm-lanes__chips">{t.s1.chips.map((c) => <span key={c}>{c}</span>)}</div>
      </div>
      <div className="mm-lanes__link mm-lanes__link--a" />
      <div className="mm-lanes__gap mm-lanes__gap--1" aria-hidden="true" />
      <div className="mm-lanes__link mm-lanes__link--b" />
      <div {...cell(2)} ref={c3}>
        <Actor who="user" />
        <Head s={t.s3} />
        <ul className="mm-lanes__qs">{t.s3.qs.map((q) => <li key={q}>{q}</li>)}</ul>
      </div>

      <p className="mm-lanes__lane mm-lanes__lane--system">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6" /><path d="M10.5 18h3" /></svg>
        {t.system}
      </p>
      <div className="mm-lanes__gap mm-lanes__gap--2" aria-hidden="true" />
      <div {...cell(1)} ref={c2}>
        <Actor who="system" />
        <Head s={t.s2} />
        <ul className="mm-lanes__qs">{t.s2.qs.map((q) => <li key={q}>{q}</li>)}</ul>
        <p className="mm-lanes__sub">{t.s2.limitsLabel}</p>
        <div className="mm-lanes__chips mm-lanes__chips--limits">{t.s2.limits.map((c) => <span key={c}>{c}</span>)}</div>
      </div>
      <div className="mm-lanes__gap mm-lanes__gap--3" aria-hidden="true" />
    </div>
  );
}
