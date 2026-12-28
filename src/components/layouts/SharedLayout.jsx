import { useEffect, useMemo, useRef } from "react";
import { useAppSettings } from "../../context/AppSettingsContext";
import { getThemeColors } from "../../lib/theme";
import SiteDock from "../shared/SiteDock";
import { endDeskReturn, peekDeskReturn } from "../../lib/deskReturn";

/**
 * V3 shell — no top nav, no left column, no ambient flash.
 * Shared page inset so Home / Projects / Teaching breathe the same.
 */
export default function SharedLayout({ children, page }) {
  const { isDarkMode, accent } = useAppSettings();
  const themeColors = useMemo(
    () => getThemeColors(isDarkMode, accent),
    [isDarkMode, accent],
  );
  const isDesk = page === "desk";
  const contentRef = useRef(null);

  useEffect(() => {
    if (isDesk) return undefined;
    const scroller = contentRef.current;
    window.scrollTo(0, 0);
    const back = peekDeskReturn();
    if (!scroller || !back) {
      if (scroller) scroller.scrollTop = 0;
      return undefined;
    }
    // Leaving the desk: land where the visitor opened it. Hold that spot
    // briefly while the page finishes laying out, until they scroll.
    const top = back.scrollTop;
    const apply = () => {
      if (scroller.scrollTop !== top) scroller.scrollTop = top;
    };
    const content = scroller.firstElementChild;
    const observer = new ResizeObserver(apply);
    if (content) observer.observe(content);
    const retries = [50, 150, 350].map((ms) => window.setTimeout(apply, ms));
    const timer = window.setTimeout(() => stop(), 800);
    function stop() {
      window.clearTimeout(timer);
      retries.forEach((id) => window.clearTimeout(id));
      observer.disconnect();
      endDeskReturn();
      window.removeEventListener("wheel", stop, true);
      window.removeEventListener("touchstart", stop, true);
      window.removeEventListener("keydown", stop, true);
      window.removeEventListener("pointerdown", stop, true);
    }
    window.addEventListener("wheel", stop, { capture: true, passive: true });
    window.addEventListener("touchstart", stop, { capture: true, passive: true });
    window.addEventListener("keydown", stop, true);
    window.addEventListener("pointerdown", stop, true);
    apply();
    return stop;
  }, [page, isDesk]);

  return (
    <div
      className={`shared-layout shared-layout--v3${
        isDesk ? " shared-layout--desk" : ""
      }`}
      style={{
        background: themeColors.pageBg,
        color: themeColors.text,
      }}
    >
      <main
        ref={contentRef}
        className={`shared-layout__content shared-layout__content--v3${
          isDesk ? " shared-layout__content--desk" : ""
        }`}
      >
        {children}
      </main>
      <SiteDock />
    </div>
  );
}
