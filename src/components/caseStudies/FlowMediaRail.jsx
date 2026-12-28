import { Children, useLayoutEffect, useState } from "react";
import useHorizontalRail from "../../hooks/useHorizontalRail";
import RailNudge from "./RailNudge";

/** Narrowest a compared phone screen or portrait clip may be drawn.
 *  Below this the set goes back to the scrolling rail. */
const COMPARE_MIN = { screens: 8.5, clips: 7.5 };

/**
 * Horizontal rail for a multi-step flow (screens, boards).
 * Default: peeks the next frame so a long sequence never reads as complete.
 * The frames themselves fade out at whichever edge still has more to see —
 * left once you've scrolled in, right until you reach the end — so a cut
 * frame dissolves into the rail instead of ending in a hard seam.
 *
 * `fit`: every frame is visible — no scroll cue, no edge fade.
 * `compare`: a set meant to be read side by side. Phone screens and
 * portrait clips share one row while each stays at least COMPARE_MIN
 * wide; otherwise the rail scrolls. Wide frames wrap into rows of two
 * (one per row on phones), so the whole set stays in view.
 */
export default function FlowMediaRail({
  children,
  className = "",
  label,
  fit = false,
  compare = false,
}) {
  const [fits, setFits] = useState(false);
  const wide = className.includes("flow-media-rail--wide");
  const clips = className.includes("flow-media-rail--clips");
  const count = Children.count(children);
  // Wide comparisons always show the whole set; tall ones only while
  // every frame stays readable.
  const showAll = fit || (compare && (wide || fits));
  const rail = useHorizontalRail(!showAll);

  useLayoutEffect(() => {
    if (!compare || wide || fit) return undefined;
    const scroller = rail.scrollerRef.current;
    if (!scroller) return undefined;
    const measure = () => {
      const track = scroller.querySelector(".flow-media-rail__track");
      if (!track || count < 1) return;
      const style = getComputedStyle(track);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const gap = parseFloat(style.columnGap || style.gap) || 0;
      const pad =
        (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
      const min = (clips ? COMPARE_MIN.clips : COMPARE_MIN.screens) * rem;
      const each = (scroller.clientWidth - pad - gap * (count - 1)) / count;
      setFits(each >= min);
    };
    measure();
    const resize =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resize?.observe(scroller);
    return () => resize?.disconnect();
  }, [compare, wide, fit, clips, count, rail.scrollerRef]);

  const edgeClass = showAll
    ? ""
    : `${rail.edges.start ? " has-more-start" : ""}${rail.edges.end ? " has-more-end" : ""}`;

  return (
    <div
      ref={rail.wrapRef}
      className={`flow-media-rail${showAll ? " flow-media-rail--fit" : ""}${
        compare && wide ? " flow-media-rail--compare-wide" : ""
      }${edgeClass} ${className}`.trim()}
    >
      <RailNudge
        canPrev={rail.canPrev}
        canNext={rail.canNext}
        onPrev={rail.stepPrev}
        onNext={rail.stepNext}
      />
      <div
        ref={rail.scrollerRef}
        className="flow-media-rail__scroller"
        tabIndex={showAll ? undefined : 0}
        aria-label={label}
      >
        <div className="flow-media-rail__track">{children}</div>
      </div>
    </div>
  );
}
