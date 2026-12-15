import { useEffect, useRef, useState } from "react";
import "./keepsakes.css";

// GoatCounter site (qinlyismoon.goatcounter.com). The public counter needs
// "Allow adding visitor counts on your website" in GoatCounter settings.
const GOATCOUNTER = "https://qinlyismoon.goatcounter.com";
const MIN_DIGITS = 4;
const STAGGER_MS = 140; // when two columns change, the carry follows
const SEEN_KEY = "visitor-count-seen";

/**
 * Visitor count as a desk flip calendar: one split-flap card per digit.
 * It is a running total of everyone who has come by — not a live "who's
 * online" status — so there is no pulsing dot. When the tile comes into
 * view, the calendar shows the count as it was before you (the total you
 * last saw here, or one less on a first visit) and turns over only the
 * card(s) that change, once: you are the page that gets added.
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

  // Where the calendar starts: the total this browser last saw, or one
  // before the current total on a first visit.
  const [start, setStart] = useState(null);
  useEffect(() => {
    if (total == null) return;
    let seen = NaN;
    try {
      seen = Number.parseInt(window.localStorage.getItem(SEEN_KEY) ?? "", 10);
    } catch {
      /* storage unavailable */
    }
    setStart(Number.isFinite(seen) && seen < total ? seen : Math.max(0, total - 1));
    try {
      window.localStorage.setItem(SEEN_KEY, String(total));
    } catch {
      /* storage unavailable */
    }
  }, [total]);

  const width = Math.max(MIN_DIGITS, String(total ?? 0).length);
  const digitsOf = (n) => String(n ?? 0).padStart(width, "0").split("").map(Number);
  const target = digitsOf(total);
  const from = digitsOf(start ?? total);
  const run = inView && total != null && start != null;
  // Only changing columns flip, ones first and then the carry, like an
  // odometer rolling over (9 → 10: the 9 turns, then the 0 becomes 1).
  let order = 0;
  const delays = new Array(target.length).fill(0);
  for (let index = target.length - 1; index >= 0; index -= 1) {
    if (target[index] !== from[index]) delays[index] = order++ * STAGGER_MS;
  }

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
                from={from[index]}
                digit={digit}
                delay={delays[index]}
                run={run}
                blank={failed}
              />
            ))}
          </span>
        </div>
      </div>
      <div className="keepsake-tile__footer flipcal-tile__footer">
        <p className="bento-tile__kicker">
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
function FlipDigit({ from, digit, delay, run, blank }) {
  // Before the tile is reached it shows the earlier count.
  const [state, setState] = useState({ prev: from, cur: from, flip: 0 });

  useEffect(() => {
    setState((s) => (s.flip ? s : { prev: from, cur: from, flip: 0 }));
  }, [from]);

  useEffect(() => {
    if (!run) return undefined;
    if (from === digit) {
      setState({ prev: digit, cur: digit, flip: 0 });
      return undefined;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setState({ prev: digit, cur: digit, flip: 0 });
      return undefined;
    }
    // One turn of the card, straight to the new digit.
    const timer = window.setTimeout(() => {
      setState((s) => ({ prev: s.cur, cur: digit, flip: s.flip + 1 }));
    }, 250 + delay);
    return () => window.clearTimeout(timer);
  }, [run, from, digit, delay]);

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
