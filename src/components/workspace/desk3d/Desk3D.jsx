import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useAppSettings } from "../../../context/AppSettingsContext";
import { useMusic } from "../../../context/MusicContext";
import useWindowChromeSide from "../../../hooks/useWindowChromeSide";
import { NATURE_SOUND_VOLUME, WORKSPACE_SOUNDS, soundSrc } from "../../../lib/sounds";
import { createDeskScene } from "./deskScene";
import "./desk3d.css";

/** Sounds the scene asks for by name — Phoebe's own files in /public. */
const SOUND_FILES = {
  lamp: WORKSPACE_SOUNDS.lampToggle,
  shutter: WORKSPACE_SOUNDS.cameraShutter,
  drops: WORKSPACE_SOUNDS.plantDrops,
  stir: "/matcha-stir.mp3",
  page: WORKSPACE_SOUNDS.pageFlip,
  click: "/folder-click.mp3",
};

/* bouquets the vase can hold */
const FLOWERS = [
  { id: "lily", en: "Lily", zh: "百合", swatch: "#f4f2ea" },
  { id: "peony", en: "Peony", zh: "粉芍药", swatch: "#f2b8c0" },
  { id: "rose", en: "Rose", zh: "玫瑰", swatch: "#d98a95" },
  { id: "daisy", en: "Daisy", zh: "小雏菊", swatch: "#f1c654" },
  { id: "hydrangea", en: "Hydrangea", zh: "绣球", swatch: "#aebde6" },
];

/* small 2D drawings of each bouquet for the picker */
const rot = (n, fn) => Array.from({ length: n }, (_, i) => fn((360 / n) * i, i));
function FlowerIcon({ id }) {
  const line = { stroke: "#8f8a82", strokeWidth: 0.7, strokeLinejoin: "round" };
  let art = null;
  if (id === "lily") {
    art = (
      <g>
        {rot(6, (a) => <path key={a} d="M14 14C10.6 10.5 11.2 5.4 14 2.8 16.8 5.4 17.4 10.5 14 14Z" fill="#fbfaf4" {...line} transform={`rotate(${a} 14 14)`} />)}
        {rot(5, (a) => <g key={a} transform={`rotate(${a + 18} 14 14)`}><path d="M14 14V8.6" stroke="#b7c48f" strokeWidth="0.7" /><circle cx="14" cy="8.2" r="0.9" fill="#d9895a" /></g>)}
      </g>
    );
  } else if (id === "peony") {
    art = (
      <g {...line}>
        {rot(8, (a) => <circle key={a} cx="14" cy="6.6" r="4.4" fill="#f5c9cf" transform={`rotate(${a} 14 14)`} />)}
        {rot(6, (a) => <circle key={a} cx="14" cy="10" r="3.4" fill="#eea9b4" transform={`rotate(${a + 30} 14 14)`} />)}
        <circle cx="14" cy="14" r="3" fill="#e5909e" />
      </g>
    );
  } else if (id === "rose") {
    art = (
      <g {...line}>
        <path d="M5 22C6 17 10 16 13 18 10 21 7 22 5 22Z" fill="#7fa37b" />
        <path d="M23 22C22 17 18 16 15 18 18 21 21 22 23 22Z" fill="#6f9b72" />
        <circle cx="14" cy="12.5" r="8" fill="#dc8f9a" />
        <path d="M14 7.5C10 7.5 8.5 11 10 13.5S16 17 18 14 16.5 9 14 9.5 11.5 12 13 13 15.6 13.4 15.4 12" fill="none" stroke="#b9586a" strokeWidth="0.9" strokeLinecap="round" />
      </g>
    );
  } else if (id === "daisy") {
    art = (
      <g>
        {rot(14, (a) => <ellipse key={a} cx="14" cy="7" rx="1.6" ry="5" fill="#fdfcf6" {...line} transform={`rotate(${a} 14 14)`} />)}
        <circle cx="14" cy="14" r="3.6" fill="#f1c654" {...line} />
      </g>
    );
  } else if (id === "hydrangea") {
    const pts = [[14, 6.5], [9.5, 9], [18.5, 9], [7.5, 14], [14, 12], [20.5, 14], [10, 18.5], [18, 18.5], [14, 20.5]];
    const tones = ["#aebde6", "#c4b7e6", "#b4c8ea"];
    art = (
      <g>
        <circle cx="14" cy="13.5" r="9.5" fill="#d7def3" {...line} />
        {pts.map(([cx, cy], i) => (
          <g key={i} transform={`rotate(${i * 23} ${cx} ${cy})`}>
            {rot(4, (a) => <circle key={a} cx={cx} cy={cy - 1.4} r="1.35" fill={tones[i % 3]} transform={`rotate(${a} ${cx} ${cy})`} />)}
            <circle cx={cx} cy={cy} r="0.5" fill="#f4f1e6" />
          </g>
        ))}
      </g>
    );
  }
  return <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">{art}</svg>;
}

const COPY = {
  en: { rearrange: "Rearrange", reset: "Reset to default", save: "Save as default", saved: "Saved", cancel: "Cancel", done: "Done", cord: "Light cord: pull to switch between light and dark", noWebgl: "This browser could not draw the desk.", flowers: "Pick flowers" },
  zh: { rearrange: "整理桌面", reset: "恢复默认", save: "存为默认", saved: "已保存", cancel: "取消", done: "完成", cord: "灯绳：拉一下切换浅色和深色", noWebgl: "这个浏览器无法绘制桌面。", flowers: "选一束花" },
};

const Icon = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map((p) => <path key={p} d={p} />)}
  </svg>
);

/** Hanging light cord: pull and release to flip the site theme. Glides back, never bounces. */
function LightCord({ label, onPull, side }) {
  const ref = useRef(null);
  const state = useRef({ pull: 0, drag: null, gliding: false });

  const draw = () => ref.current?.style.setProperty("--pull", state.current.pull.toFixed(1));
  const glide = () => {
    const s = state.current;
    if (s.gliding) return;
    s.gliding = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      s.pull = reduce ? 0 : s.pull * Math.pow(0.0008, dt);
      if (s.pull < 0.3) s.pull = 0;
      draw();
      if (!s.drag && s.pull > 0) requestAnimationFrame(step);
      else s.gliding = false;
    };
    requestAnimationFrame(step);
  };
  const release = (pulled) => {
    if (pulled) onPull();
    glide();
  };

  return (
    <div
      ref={ref}
      className={`desk3d__cord desk3d__cord--${side}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerDown={(e) => {
        e.stopPropagation();
        state.current.drag = { y: e.clientY, moved: 0 };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const s = state.current;
        if (!s.drag) return;
        const dy = e.clientY - s.drag.y;
        s.drag.moved = Math.max(s.drag.moved, Math.abs(dy));
        s.pull = dy > 0 ? 64 * (1 - Math.exp(-dy / 64)) : 0;
        draw();
      }}
      onPointerUp={() => {
        const s = state.current;
        if (!s.drag) return;
        const tap = s.drag.moved < 4;
        s.drag = null;
        if (tap) s.pull = 30;
        release(s.pull > 22);
      }}
      onPointerCancel={() => {
        state.current.drag = null;
        glide();
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        state.current.pull = 30;
        draw();
        release(true);
      }}
    >
      <i />
      <b />
    </div>
  );
}

/**
 * Desk3D — the 2.5D desk room. Replaces the flat SVG DeskScene; the old
 * InteractiveWorkspace + scene/ files are kept untouched for rollback.
 */
export default function Desk3D({ isNight, isLampOn, onLampToggle, isActive }) {
  const { isMuted, toggleTheme, language } = useAppSettings();
  const { isMusicPlaying, toggleMusicFromUser } = useMusic();
  const chromeSide = useWindowChromeSide();
  const t = COPY[language] || COPY.en;

  const stageRef = useRef(null);
  const glRef = useRef(null);
  const sceneRef = useRef(null);
  const audioRef = useRef({});
  const latest = useRef({});
  latest.current = { isMuted, onLampToggle, toggleMusicFromUser, isNight };

  const [editing, setEditing] = useState(false);
  const [tip, setTip] = useState(null);
  const [flash, setFlash] = useState(0);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [picker, setPicker] = useState(null);
  const pickerRef = useRef(null);
  const [pickerPos, setPickerPos] = useState(null);

  /* keep the picker beside the vase, inside a 16px margin, and re-place it whenever the stage
     changes size (window resize, iPad rotation); flip to the vase's left when the right is short */
  const placePicker = useCallback(() => {
    const stage = stageRef.current, el = pickerRef.current, api = sceneRef.current;
    if (!stage || !el || !api) return;
    const anchor = api.screenOf("lilies");
    if (!anchor) return;
    const W = stage.clientWidth, H = stage.clientHeight, pw = el.offsetWidth, ph = el.offsetHeight, M = 16, GAP = 18;
    let left = anchor.x + GAP;
    if (left + pw > W - M) left = anchor.x - GAP - pw;
    left = Math.max(M, Math.min(left, W - M - pw));
    const top = Math.max(M, Math.min(anchor.y - ph / 2, H - M - ph));
    setPickerPos({ left, top });
  }, []);

  useEffect(() => {
    const a = {};
    Object.entries(SOUND_FILES).forEach(([key, path]) => {
      const el = new Audio(soundSrc(path));
      el.preload = "none";
      a[key] = el;
    });
    const nature = new Audio(soundSrc(WORKSPACE_SOUNDS.nature));
    nature.preload = "none";
    nature.loop = true;
    nature.volume = NATURE_SOUND_VOLUME;
    a.window = nature;
    audioRef.current = a;
    return () => Object.values(a).forEach((el) => { el.pause(); el.src = ""; });
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const gl = glRef.current;
    if (!stage || !gl) return undefined;
    const play = (key) => {
      const el = audioRef.current[key];
      if (!el || latest.current.isMuted) return;
      try {
        el.currentTime = 0;
        const p = el.play();
        if (p) p.catch(() => {});
      } catch {
        /* autoplay refusal before the first gesture */
      }
    };
    const stop = (key) => {
      const el = audioRef.current[key];
      if (el) { el.pause(); el.currentTime = 0; }
    };
    const api = createDeskScene(gl, {
      play,
      stop,
      loopOn: play,
      loopOff: stop,
      onLampToggle: () => latest.current.onLampToggle?.(),
      onMusicToggle: () => latest.current.toggleMusicFromUser?.(),
      onCameraFlash: () => setFlash((n) => n + 1),
      onEditChange: setEditing,
      onError: () => setFailed(true),
      onFlowerPick: ({ current }) => setPicker({ current }),
      tip: (e, text) => {
        if (!e || !text) { setTip(null); return; }
        const r = stage.getBoundingClientRect();
        setTip({ x: e.clientX - r.left, y: e.clientY - r.top, text });
      },
    });
    if (!api) return undefined;
    api.setNight(latest.current.isNight, true);
    sceneRef.current = api;
    return () => { api.destroy(); sceneRef.current = null; };
  }, []);

  useEffect(() => { sceneRef.current?.setNight(isNight); }, [isNight]);
  useEffect(() => { sceneRef.current?.setLamp(isLampOn); }, [isLampOn]);
  useEffect(() => { sceneRef.current?.setMusic(isMusicPlaying); }, [isMusicPlaying]);
  useEffect(() => {
    if (!picker) return undefined;
    const away = (e) => { if (!pickerRef.current?.contains(e.target)) setPicker(null); };
    const esc = (e) => { if (e.key === "Escape") setPicker(null); };
    // capture phase: the 3D canvas stops pointerdown from bubbling, so listen before it does
    const id = setTimeout(() => document.addEventListener("pointerdown", away, true), 0);
    document.addEventListener("keydown", esc);
    pickerRef.current?.querySelector("[aria-pressed=true]")?.focus();
    return () => { clearTimeout(id); document.removeEventListener("pointerdown", away, true); document.removeEventListener("keydown", esc); };
  }, [picker]);
  useEffect(() => { if (editing) setPicker(null); }, [editing]);
  useLayoutEffect(() => {
    if (picker) placePicker();
    else setPickerPos(null);
  }, [picker, placePicker]);
  useEffect(() => {
    if (!picker || !stageRef.current) return undefined;
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(placePicker); // after the scene has re-fitted its camera
    });
    ro.observe(stageRef.current);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [picker, placePicker]);
  /* The vase changes at once and the picker stays open (the tint moves to the
     new flower); it closes on Escape or a click elsewhere. */
  const chooseFlower = (id) => {
    sceneRef.current?.setFlower(id);
    setPicker({ current: id });
  };
  useEffect(() => {
    if (isActive) return;
    audioRef.current.window?.pause();
    sceneRef.current?.cancel();
  }, [isActive]);

  const pullCord = () => {
    if (!isMuted) {
      const el = audioRef.current.lamp;
      if (el) { el.currentTime = 0; el.play().catch(() => {}); }
    }
    toggleTheme();
  };

  const saveDefault = async () => {
    const layout = sceneRef.current?.getLayout();
    if (!layout) return;
    const res = await fetch("/__desk3d/layout", { method: "POST", body: JSON.stringify(layout) });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 1600);
    }
  };

  return (
    <div className="desk3d" ref={stageRef}>
      <div className="desk3d__gl" ref={glRef} />
      {failed ? <p className="desk3d__fallback">{t.noWebgl}</p> : null}
      {tip ? (
        <div className="desk3d__tip" role="status" style={{ transform: `translate(${tip.x + 14}px, ${tip.y + 18}px)` }}>
          {tip.text}
        </div>
      ) : null}
      {flash ? <div key={flash} className="desk3d__flash" aria-hidden="true" /> : null}
      {picker ? (
        <div
          ref={pickerRef}
          className="desk3d__picker"
          role="dialog"
          aria-label={t.flowers}
          style={pickerPos ? { left: pickerPos.left, top: pickerPos.top } : { left: 0, top: 0, visibility: "hidden" }}
        >
          <p className="desk3d__picker-title">{t.flowers}</p>
          <div className="desk3d__flowers">
            {FLOWERS.map((f) => (
              <button key={f.id} type="button" className="desk3d__flower" aria-pressed={picker.current === f.id} onClick={() => chooseFlower(f.id)}>
                <FlowerIcon id={f.id} />
                {language === "zh" ? f.zh : f.en}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <LightCord label={t.cord} onPull={pullCord} side={chromeSide} />

      {!editing ? (
        <button type="button" className={`desk3d__rearrange desk3d__rearrange--${chromeSide}`} onClick={() => sceneRef.current?.setEditing(true)}>
          {t.rearrange}
        </button>
      ) : (
        <div className={`desk3d__toolbar desk3d__toolbar--${chromeSide}`} role="toolbar" aria-label={t.rearrange}>
          <button type="button" className="desk3d__icon" aria-label={t.reset} title={t.reset} onClick={() => sceneRef.current?.reset()}>
            <Icon d={["M4 12a8 8 0 1 0 2.4-5.7", "M4 4v4.5h4.5"]} />
          </button>
          {import.meta.env.DEV ? (
            <button type="button" className="desk3d__icon" aria-label={t.save} title={saved ? t.saved : t.save} onClick={saveDefault}>
              <Icon d={saved ? ["M5 12.5l4.5 4.5L19 7.5"] : ["M12 4v11", "M7.5 10.5L12 15l4.5-4.5", "M5 19h14"]} />
            </button>
          ) : null}
          <i className="desk3d__sep" />
          <button type="button" className="desk3d__icon" aria-label={t.cancel} title={t.cancel} onClick={() => sceneRef.current?.cancel()}>
            <Icon d={["M6 6l12 12", "M18 6L6 18"]} />
          </button>
          <button type="button" className="desk3d__icon desk3d__icon--primary" aria-label={t.done} title={t.done} onClick={() => sceneRef.current?.done()}>
            <Icon d={["M5 12.5l4.5 4.5L19 7.5"]} />
          </button>
        </div>
      )}
    </div>
  );
}
