import { useCallback, useEffect, useRef, useState } from "react";

/**
 * One rule for every tile that "opens up" on hover.
 *
 * With a mouse, hovering shows the open state and a click goes in.
 * A touch screen has no hover, so it gets the same two beats as taps:
 *   1st tap — preview: the tile shows its open state (the same look as
 *             hover), nothing navigates;
 *   2nd tap — confirm: goes in.
 * Tapping anywhere else, or scrolling the tile away, closes the preview,
 * so only one tile is ever open.
 *
 * Usage:
 *   const preview = useTouchPreview();
 *   <article ref={preview.ref} className={preview.previewing ? "is-previewing" : ""}>
 *     <button onClick={preview.guard(open)}>…
 */
const TOUCH_QUERY = "(hover: none), (pointer: coarse)";

export function isTouchScreen() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(TOUCH_QUERY).matches
  );
}

export default function useTouchPreview() {
  const ref = useRef(null);
  const [previewing, setPreviewing] = useState(false);

  // Close on a tap outside the tile.
  useEffect(() => {
    if (!previewing) return undefined;
    const onDown = (event) => {
      if (!ref.current?.contains(event.target)) setPreviewing(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [previewing]);

  // Close when the tile scrolls out of view.
  useEffect(() => {
    if (!previewing || !ref.current || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPreviewing(false);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [previewing]);

  /** Wrap a click handler: on touch, the first tap only previews. */
  const guard = useCallback(
    (onActivate) => (event) => {
      if (isTouchScreen() && !previewing) {
        event?.preventDefault?.();
        setPreviewing(true);
        return;
      }
      setPreviewing(false);
      onActivate?.(event);
    },
    [previewing],
  );

  return { ref, previewing, setPreviewing, guard };
}
