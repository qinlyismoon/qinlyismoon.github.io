import { useEffect, useRef, useState } from "react";
import { useAppSettings } from "../../../context/AppSettingsContext";
import { useMusic } from "../../../context/MusicContext";
import useWindowChromeSide from "../../../hooks/useWindowChromeSide";
import { NATURE_SOUND_VOLUME, WORKSPACE_SOUNDS, soundSrc } from "../../../lib/sounds";
import { createDeskScene } from "./deskScene";
import FlowerStudio from "./FlowerStudio";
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

const COPY = {
  en: { rearrange: "Rearrange", reset: "Reset to default", save: "Save as default", saved: "Saved", cancel: "Cancel", done: "Done", cord: "Light cord: pull to switch between light and dark", noWebgl: "This browser could not draw the desk." },
  zh: { rearrange: "整理桌面", reset: "恢复默认", save: "存为默认", saved: "已保存", cancel: "取消", done: "完成", cord: "灯绳：拉一下切换浅色和深色", noWebgl: "这个浏览器无法绘制桌面。" },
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
  const [studio, setStudio] = useState(null);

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
    /* lower the volume smoothly, then stop; used where a sound must end with its animation */
    const fadeOut = (key, ms = 300) => {
      const el = audioRef.current[key];
      if (!el || el.paused) return;
      const v0 = el.volume, t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        el.volume = v0 * (1 - k);
        if (k < 1) requestAnimationFrame(step);
        else { el.pause(); el.currentTime = 0; el.volume = v0; }
      };
      requestAnimationFrame(step);
    };
    const api = createDeskScene(gl, {
      play,
      stop,
      fadeOut,
      loopOn: play,
      loopOff: stop,
      onLampToggle: () => latest.current.onLampToggle?.(),
      onMusicToggle: () => latest.current.toggleMusicFromUser?.(),
      onCameraFlash: () => setFlash((n) => n + 1),
      onEditChange: setEditing,
      onError: () => setFailed(true),
      onFlowerPick: ({ current, vase }) => setStudio({ current, vase }),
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
  useEffect(() => { if (editing) setStudio(null); }, [editing]);
  const finishBouquet = (list, vase) => {
    sceneRef.current?.setBouquet(list, vase);
    setStudio(null);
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
      {studio ? (
        <FlowerStudio initial={studio.current} initialVase={studio.vase} language={language} onDone={finishBouquet} onClose={() => setStudio(null)} />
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
