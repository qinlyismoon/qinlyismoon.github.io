import { useEffect, useRef, useState } from "react";
import { useAppSettings } from "../../context/AppSettingsContext";
import useTouchPreview from "../../hooks/useTouchPreview";

/**
 * Selected projects on Home — chapter-level horizontal rail
 * (bridge + kicker + peeking photo cards; no gray tray).
 */

function HoverCardMedia({
  video,
  poster,
  objectPosition,
  zoom,
  zoomHover,
  active,
  autoplay = false,
}) {
  const videoRef = useRef(null);
  const mediaRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [inView, setInView] = useState(false);

  // Autoplay cards load when near the viewport; hover cards wait for intent.
  useEffect(() => {
    if (!video) return undefined;
    if (!autoplay) {
      if (active) setShouldLoad(true);
      return undefined;
    }
    const node = mediaRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShouldLoad(true);
        setInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px", threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [active, autoplay, video]);

  const playing = autoplay ? inView : active;

  useEffect(() => {
    if (!shouldLoad || !video) return undefined;
    const el = videoRef.current;
    if (!el) return undefined;
    if (playing) {
      el.play().catch(() => {});
    } else {
      el.pause();
      if (!autoplay) {
        try {
          el.currentTime = 0;
        } catch {
          /* ignore seek before metadata */
        }
      }
    }
    return undefined;
  }, [autoplay, playing, shouldLoad, video]);

  if (!video && !poster) {
    return (
      <div className="selected-rail__media">
        <div className="selected-rail__placeholder" />
      </div>
    );
  }

  const mediaStyle = {
    ...(objectPosition
      ? {
          "--media-pos": objectPosition,
          "--media-origin": objectPosition,
        }
      : null),
    ...(zoom ? { "--media-zoom": zoom } : null),
    ...(zoomHover ? { "--media-zoom-hover": zoomHover } : null),
  };

  return (
    <div
      ref={mediaRef}
      className={`selected-rail__media${playing ? " is-playing" : ""}`}
      style={mediaStyle}
    >
      {poster ? (
        <img
          className="selected-rail__still"
          src={poster}
          alt=""
          loading="lazy"
          decoding="async"
        />
      ) : null}
      {video && shouldLoad ? (
        <video
          ref={videoRef}
          className="selected-rail__video"
          src={video}
          poster={poster || undefined}
          muted
          loop
          playsInline
          preload={autoplay ? "auto" : "metadata"}
        />
      ) : null}
    </div>
  );
}

function SelectedWorkCard({ project, onOpen, isZh, autoplay = false }) {
  const [active, setActive] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  // Touch / coarse pointers: ignore hover. Sticky :hover on phones was
  // zooming the still and dropping the shade without opening the project.
  const fineHover = useRef(false);

  useEffect(() => {
    const motionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const hoverQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );
    const sync = () => {
      setReduceMotion(motionQuery.matches);
      fineHover.current = hoverQuery.matches;
    };
    sync();
    motionQuery.addEventListener?.("change", sync);
    hoverQuery.addEventListener?.("change", sync);
    return () => {
      motionQuery.removeEventListener?.("change", sync);
      hoverQuery.removeEventListener?.("change", sync);
    };
  }, []);

  const video = project.heroVideo || null;
  const poster = project.cardPoster || project.thumbnail || null;
  const subtitle = project.subtitle;
  // Autoplay still yields to reduced-motion: keep the poster.
  const canAutoplay = autoplay && !reduceMotion;

  const setHover = (next) => {
    if (reduceMotion || !fineHover.current) return;
    setActive(next);
  };
  // Touch: first tap previews the card (the hover look: zoom, the clip
  // plays), second tap opens the project.
  const preview = useTouchPreview();
  const showActive = active || (preview.previewing && !reduceMotion);

  return (
    <article
      ref={preview.ref}
      className={`selected-rail__card${preview.previewing ? " is-previewing" : ""}`}
    >
      <button
        type="button"
        className="selected-rail__card-btn"
        onClick={preview.guard(() => onOpen?.(project))}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        aria-label={isZh ? `查看 ${project.title}` : `View ${project.title}`}
      >
        <HoverCardMedia
          video={video}
          poster={poster}
          objectPosition={project.cardObjectPosition}
          zoom={project.cardZoom}
          zoomHover={project.cardZoomHover}
          active={showActive}
          autoplay={canAutoplay}
        />
        {/* Shade sits beside media, not inside it — iOS scroll + media
            transforms were dropping the gradient when it lived under
            overflow/scale on the image layer. */}
        <div className="selected-rail__shade" aria-hidden="true" />
        <div className="selected-rail__meta">
          <h3 className="selected-rail__card-title">{project.title}</h3>
          {subtitle ? (
            <p className="selected-rail__card-sub">{subtitle}</p>
          ) : null}
        </div>
      </button>
    </article>
  );
}

export default function SelectedWorkRail({
  projects,
  onOpen,
  bridge,
  title,
  frameLabel,
  allLabel,
  onOpenAll,
  compact = false,
  autoplay = false,
}) {
  const { language } = useAppSettings();
  const isZh = language === "zh";
  const label = frameLabel || title || (isZh ? "精选作品" : "Selected work");
  const scrollerRef = useRef(null);
  const scrollIdleRef = useRef(null);

  // Quiet scrollbar only while moving — same pattern as project detail.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const onScroll = () => {
      scroller.classList.add("is-scrolling");
      window.clearTimeout(scrollIdleRef.current);
      scrollIdleRef.current = window.setTimeout(() => {
        scroller.classList.remove("is-scrolling");
      }, 900);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.clearTimeout(scrollIdleRef.current);
    };
  }, []);

  return (
    <section
      className={`selected-rail home-bento__chapter${
        compact ? " selected-rail--compact" : ""
      }`}
      aria-label={label}
    >
      {/* One header, read top-down: what this section is (a real section
          title, not a 12px tile label), what's in it (one gray line), and
          the way to everything else. Before, a body-size sentence starting
          "Selected work…" came first and read as the end of About, with
          the label tucked under it in the page's faintest type. */}
      {/* Title, then the lead at full width; "All" sits on its own line
          under the cards, so every chapter's text has the same measure. */}
      <header className="selected-rail__head">
        <div className="selected-rail__title-row">
          <h2 className="selected-rail__title">{label}</h2>
        </div>
        {bridge ? <p className="selected-rail__note">{bridge}</p> : null}
      </header>

      <div
        className="selected-rail__scroller"
        ref={scrollerRef}
        tabIndex={0}
      >
        <div className="selected-rail__track">
          {projects.map((project) => (
            <SelectedWorkCard
              key={project.id}
              project={project}
              onOpen={onOpen}
              isZh={isZh}
              autoplay={autoplay}
            />
          ))}
        </div>
      </div>
      {onOpenAll ? (
        <div className="selected-rail__foot">
            <button
              type="button"
              className="home-about-tile__more selected-rail__all"
              onClick={onOpenAll}
            >
              {allLabel || (isZh ? "全部作品" : "All projects")}
              <span className="home-about-tile__more-arrow" aria-hidden="true">
                →
              </span>
            </button>
        </div>
      ) : null}
    </section>
  );
}
