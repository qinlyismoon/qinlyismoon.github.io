import { useLayoutEffect, useRef } from "react";
import { INDICATOR_MOTION } from "../../hooks/useSlidingIndicator";

/**
 * SegmentedChoice — a small pill of options with one white thumb that
 * slides to the chosen option (same inchworm glide as the other sliding
 * indicators). Options can be words or icons; icon-only options carry a
 * label for the tooltip and screen readers. Keyboard: a radiogroup —
 * arrow keys move and select.
 */
export default function SegmentedChoice({ options, value, onChange, ariaLabel, className = "" }) {
  const selectedIndex = Math.max(0, options.findIndex((option) => option.id === value));
  const groupRef = useRef(null);
  const thumbRef = useRef(null);
  // The thumb places itself whenever the choice changes (no waiting on a
  // page transition — switching language starts one, and the thumb used
  // to stay behind). Same inchworm glide as the other indicators: the
  // leading edge goes first, the trailing edge follows a beat later.
  const placed = useRef(false);
  useLayoutEffect(() => {
    const group = groupRef.current;
    const thumb = thumbRef.current;
    if (!group || !thumb) return undefined;
    const apply = () => {
      const active = group.querySelectorAll(".seg-choice__option")[selectedIndex];
      if (!active) return;
      const left = active.offsetLeft;
      const right = group.clientWidth - (active.offsetLeft + active.offsetWidth);
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const prevLeft = parseFloat(thumb.style.left || "0");
      if (!placed.current || reduce) {
        thumb.style.transition = "none";
      } else {
        const { lead, trail } = INDICATOR_MOTION;
        const movingRight = left > prevLeft;
        const leadSide = movingRight ? "right" : "left";
        const trailSide = movingRight ? "left" : "right";
        thumb.style.transition = `${leadSide} ${lead.duration}ms ${lead.easing}, ${trailSide} ${trail.duration}ms ${trail.easing} ${trail.delay}ms`;
      }
      thumb.style.left = `${left}px`;
      thumb.style.right = `${right}px`;
      placed.current = true;
    };
    // Switching language runs a page transition that freezes transitions;
    // wait for it to finish, then glide (instead of jumping or staying put).
    const root = document.documentElement;
    if (placed.current && root.classList.contains("page-transitioning")) {
      const observer = new MutationObserver(() => {
        if (!root.classList.contains("page-transitioning")) {
          observer.disconnect();
          requestAnimationFrame(apply);
        }
      });
      observer.observe(root, { attributes: true, attributeFilter: ["class"] });
      return () => observer.disconnect();
    }
    apply();
    return undefined;
  }, [selectedIndex, options.length]);

  const move = (event, index) => {
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % options.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + options.length) % options.length;
    if (next === null) return;
    event.preventDefault();
    onChange(options[next].id);
    groupRef.current?.querySelectorAll("[role='radio']")[next]?.focus();
  };

  return (
    <div ref={groupRef} className={`seg-choice ${className}`.trim()} role="radiogroup" aria-label={ariaLabel}>
      <span ref={thumbRef} className="seg-choice__thumb" aria-hidden="true" />
      {options.map((option, index) => {
        const selected = index === selectedIndex;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.icon ? option.label : undefined}
            title={option.icon ? option.label : undefined}
            tabIndex={selected ? 0 : -1}
            className={`seg-choice__option${selected ? " is-selected" : ""}`}
            style={option.style}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => move(event, index)}
          >
            {option.icon ?? option.label}
          </button>
        );
      })}
    </div>
  );
}

const ICON = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export const SunIcon = () => (
  <svg {...ICON}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
);
export const MoonIcon = () => (
  <svg {...ICON}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
);
export const SystemIcon = () => (
  <svg {...ICON}><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" stroke="none" /></svg>
);
export const SoundOnIcon = () => (
  <svg {...ICON}><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4Z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
);
export const SoundOffIcon = () => (
  <svg {...ICON}><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4Z" /><path d="M16 10l4 4M20 10l-4 4" /></svg>
);
