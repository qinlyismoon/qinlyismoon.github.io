import { useEffect } from "react";

const IDLE_MS = 900;

/** Shows a scroller's thin bar only while the reader is moving it. The look
 *  is `.quiet-scroll` in styles.css. `readerOnly` ignores scrolling done by
 *  the page itself, such as the contents following the current chapter. */
export default function useQuietScrollbar(ref, { readerOnly = false } = {}) {
  useEffect(() => {
    const scroller = ref.current;
    if (!scroller) return undefined;
    let idle = 0;
    let lastInput = -Infinity;
    const onInput = () => {
      lastInput = performance.now();
    };
    const onScroll = () => {
      const byReader =
        performance.now() - lastInput < IDLE_MS || scroller.matches(":hover");
      if (readerOnly && !byReader) return;
      scroller.classList.add("is-scrolling");
      window.clearTimeout(idle);
      idle = window.setTimeout(() => scroller.classList.remove("is-scrolling"), IDLE_MS);
    };
    scroller.addEventListener("wheel", onInput, { passive: true });
    scroller.addEventListener("touchmove", onInput, { passive: true });
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("wheel", onInput);
      scroller.removeEventListener("touchmove", onInput);
      scroller.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      scroller.classList.remove("is-scrolling");
    };
  }, [ref, readerOnly]);
}
