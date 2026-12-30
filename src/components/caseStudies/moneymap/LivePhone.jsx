import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

// The real MoneyMap prototype, embedded as a phone. In dev it runs from the
// prototype's own dev server; in production from the built copy that
// `npm run build:portfolio` (in moneymap-destinations) writes to
// public/money-map/prototype/.
const PROTOTYPE_URL =
  import.meta.env.VITE_MM_PROTOTYPE_URL ||
  (import.meta.env.DEV
    ? "http://127.0.0.1:5180/"
    : `${import.meta.env.BASE_URL}money-map/prototype/index.html`);

export function prototypeSrc(path, scale) {
  const s = scale ? `&scale=${scale.toFixed(4)}` : "";
  return `${PROTOTYPE_URL}?embed=${encodeURIComponent(path)}${s}`;
}

/* The prototype draws its own phone (bezel, island, home bar) in embed mode. Here the page
   already gives the screen its rounded edge, so that second frame is hidden and the screen
   fills the box exactly (scale = box width / 393, the app's design width). The prototype is
   served from this site, so its document can take the style; in dev it may be cross-origin,
   and then it simply keeps its own frame. */
const DESIGN_W = 393;
const BARE_SCREEN_CSS = `
html.is-embed .embed-stage{align-items:flex-start!important;justify-content:flex-start!important}
html.is-embed .device-bezel{background:transparent!important;box-shadow:none!important;border-radius:0!important}
html.is-embed .device-screen{inset:0!important;border-radius:0!important}
html.is-embed .dynamic-island,html.is-embed .home-indicator{display:none!important}`;
function bareScreen(iframe) {
  try {
    const doc = iframe?.contentDocument;
    if (!doc || doc.getElementById("mm-bare-screen")) return;
    const st = doc.createElement("style");
    st.id = "mm-bare-screen";
    st.textContent = BARE_SCREEN_CSS;
    doc.head.appendChild(st);
  } catch {
    /* cross-origin: leave the prototype as it is */
  }
}

/**
 * A live phone. `start` is the first screen. Exposes go(path) and reset().
 * `onLocation` hears every screen the visitor reaches.
 */
const LivePhone = forwardRef(function LivePhone({ start, title, onLocation }, ref) {
  const frame = useRef(null);
  const box = useRef(null);
  const [scale, setScale] = useState(null);
  const [path, setPath] = useState(start);
  const [nonce, setNonce] = useState(0);
  const src = scale ? prototypeSrc(path, scale) : null;

  /* size the app to the box; only reload when the width really changes (e.g. rotating a phone) */
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.clientWidth;
      if (!w) return;
      const next = w / DESIGN_W;
      setScale((s) => (s && Math.abs(s - next) < 0.01 ? s : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useImperativeHandle(ref, () => ({
    go(path) {
      frame.current?.contentWindow?.postMessage({ type: "mm-go", path }, "*");
    },
    reset(p = start) {
      setPath(p);
      setNonce((n) => n + 1);
    },
  }));

  useEffect(() => {
    if (!onLocation) return undefined;
    const onMessage = (event) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "mm-location") onLocation(event.data.path);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onLocation]);

  return (
    <div className="mm-phone" ref={box}>
      {src ? (
        <iframe
          key={`${nonce}-${scale.toFixed(3)}`}
          ref={frame}
          src={src}
          title={title}
          loading="lazy"
          className="mm-phone__frame"
          onLoad={(e) => bareScreen(e.currentTarget)}
        />
      ) : null}
    </div>
  );
});

export default LivePhone;
