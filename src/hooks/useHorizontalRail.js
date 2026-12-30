import { useCallback, useLayoutEffect, useRef, useState } from "react";

const CARD =
  ".flow-media-rail__card, .ln-track__step, .mm-flow__step, .ca-flow__node, .ca-build__shot";

function wheelPixels(event, scroller) {
  const raw =
    Math.abs(event.deltaY) >= Math.abs(event.deltaX)
      ? event.deltaY
      : event.deltaX;
  if (event.deltaMode === 1) return raw * 40;
  if (event.deltaMode === 2) return raw * (scroller.clientWidth || 320);
  return raw;
}

/** Overflow, wheel, and one-card steps for a sideways case-study rail.
 *  While the pointer is over the box, a vertical mouse wheel moves the
 *  rail (down = right). At either end the page keeps scrolling. */
export default function useHorizontalRail(enabled = true) {
  const scrollerRef = useRef(null);
  const wrapRef = useRef(null);
  const idleRef = useRef(0);
  const snapRef = useRef(0);
  const [edges, setEdges] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const max = scroller.scrollWidth - scroller.clientWidth;
    const x = scroller.scrollLeft;
    const next = { start: max > 2 && x > 2, end: max > 2 && x < max - 2 };
    setEdges((prev) =>
      prev.start === next.start && prev.end === next.end ? prev : next,
    );
  }, []);

  const markScrolling = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.classList.add("is-scrolling");
    window.clearTimeout(idleRef.current);
    idleRef.current = window.setTimeout(() => {
      scroller.classList.remove("is-scrolling");
    }, 900);
  }, []);

  const step = useCallback((dir) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const card = scroller.querySelector(CARD);
    const track =
      scroller.querySelector(".flow-media-rail__track") || scroller;
    const gap =
      parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) ||
      0;
    const width = card
      ? card.getBoundingClientRect().width
      : scroller.clientWidth * 0.75;
    const max = scroller.scrollWidth - scroller.clientWidth;
    const target = Math.max(
      0,
      Math.min(max, scroller.scrollLeft + dir * (width + gap)),
    );
    // Instant step: mandatory snap already lands on a card, and a
    // smooth scroll is easy to lose against that snap.
    scroller.scrollTo({ left: target, behavior: "auto" });
  }, []);

  useLayoutEffect(() => {
    if (!enabled) {
      setEdges({ start: false, end: false });
      return undefined;
    }

    const scroller = scrollerRef.current;
    const wrap = wrapRef.current || scroller;
    if (!scroller || !wrap) return undefined;

    const onScroll = () => {
      measure();
      markScrolling();
    };

    const onWheel = (event) => {
      if (event.ctrlKey) return;
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (max <= 2) return;

      // Trackpads already send a sideways delta; leave that to the browser.
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const delta = wheelPixels(event, scroller);
      if (!delta) return;

      const atStart = scroller.scrollLeft <= 1;
      const atEnd = scroller.scrollLeft >= max - 1;
      if ((delta < 0 && atStart) || (delta > 0 && atEnd)) return;

      event.preventDefault();
      scroller.style.scrollSnapType = "none";
      scroller.scrollLeft += delta;
      markScrolling();
      measure();
      window.clearTimeout(snapRef.current);
      snapRef.current = window.setTimeout(() => {
        scroller.style.scrollSnapType = "";
      }, 140);
    };

    const onKeyDown = (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    };

    measure();
    const resize =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resize?.observe(scroller);
    scroller.querySelectorAll("img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", measure, { once: true });
    });
    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("keydown", onKeyDown);
    wrap.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("keydown", onKeyDown);
      wrap.removeEventListener("wheel", onWheel);
      resize?.disconnect();
      window.clearTimeout(idleRef.current);
      window.clearTimeout(snapRef.current);
      scroller.style.scrollSnapType = "";
      scroller.classList.remove("is-scrolling");
    };
  }, [enabled, measure, markScrolling, step]);

  return {
    scrollerRef,
    wrapRef,
    edges,
    canPrev: enabled && edges.start,
    canNext: enabled && edges.end,
    stepPrev: () => step(-1),
    stepNext: () => step(1),
  };
}
