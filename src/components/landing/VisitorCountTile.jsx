import { useEffect, useRef, useState } from "react";
import "./keepsakes.css";

// GoatCounter site (qinlyismoon.goatcounter.com). The public counter needs
// "Allow adding visitor counts on your website" in GoatCounter settings.
const GOATCOUNTER = "https://qinlyismoon.goatcounter.com";
const MIN_DIGITS = 4;
const STEP_MS = 150; // one flip per digit step
const STAGGER_MS = 140; // each column starts a little after the one before

/**
 * Visitor count as a desk flip calendar: one split-flap card per digit.
 * The first time the tile scrolls into view, every card flips up from 0
 * to its digit, column by column, landing on the total.
 */
export default function VisitorCountTile({ label }) {
  const [total, setTotal] = useState(null);
  const [failed, setFailed] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    let cancelled = false;
    // no-store: a cached 403 from before the setting was on must not stick.
    fetch(`${GOATCOUNTER}/counter/TOTAL.json`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data) => {
        // `count` is a formatted string ("1,234" / "1 234").
        const value = Number.parseInt(String(data?.count ?? "").replace(/\D/g, ""), 10);
        if (cancelled) return;
        if (Number.isFinite(value)) setTotal(value);
        else setFailed(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ref.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const target = String(total ?? 0).padStart(MIN_DIGITS, "0").split("").map(Number);
  const run = inView && total != null;

  return (
    <article
      className={`bento-tile keepsake-tile flipcal-tile${failed ? " is-empty" : ""}`}
      ref={ref}
    >
      <div className="flipcal-tile__stage">
        <div className="flipcal" role="img" aria-label={`${total ?? "—"} ${label}`}>
          <span className="flipcal__rings" aria-hidden="true">
            <span />
            <span />
          </span>
          <span className="flipcal__cards" aria-hidden="true">
            {target.map((digit, index) => (
              <FlipDigit
                // Re-key when the digit count changes so columns line up.
                key={`${target.length}-${index}`}
                digit={digit}
                delay={index * STAGGER_MS}
                run={run}
                blank={failed}
              />
            ))}
          </span>
        </div>
      </div>
      <div className="keepsake-tile__footer flipcal-tile__footer">
        <p className="bento-tile__kicker">
          <span
            className={`visitor-tile__dot${total != null ? " is-live" : ""}`}
            aria-hidden="true"
          />
          {label}
        </p>
      </div>
    </article>
  );
}

/**
 * One split-flap card. Static halves show the new digit on top and the
 * old one below; two leaves animate between them: the old top half falls
 * away, then the new bottom half drops into place.
 */
function FlipDigit({ digit, delay, run, blank }) {
  const [state, setState] = useState({ prev: 0, cur: 0, flip: 0 });

  useEffect(() => {
    if (!run) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setState({ prev: digit, cur: digit, flip: 0 });
      return undefined;
    }
    // Always flip at least once, so a 0 column moves too.
    const steps = Math.max(1, digit);
    const timers = [];
    for (let step = 1; step <= steps; step += 1) {
      timers.push(
        window.setTimeout(() => {
          setState((s) => ({
            prev: s.cur,
            cur: digit === 0 ? 0 : step,
            flip: s.flip + 1,
          }));
        }, delay + step * STEP_MS),
      );
    }
    return () => timers.forEach(window.clearTimeout);
  }, [run, digit, delay]);

  const show = (value) => (blank ? "" : value);

  return (
    <span className="flip">
      <span className="flip__half flip__half--top">
        <span>{show(state.cur)}</span>
      </span>
      <span className="flip__half flip__half--bottom">
        <span>{show(state.prev)}</span>
      </span>
      {state.flip > 0 ? (
        <>
          <span key={`t${state.flip}`} className="flip__half flip__half--top flip__leaf--top">
            <span>{show(state.prev)}</span>
          </span>
          <span
            key={`b${state.flip}`}
            className="flip__half flip__half--bottom flip__leaf--bottom"
          >
            <span>{show(state.cur)}</span>
          </span>
        </>
      ) : null}
    </span>
  );
}
