import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  HomeIcon,
  ProjectsIcon,
  SettingsIcon,
  TeachingIcon,
} from "./DockIcons";
import { useLocation } from "react-router-dom";
import { useAppSettings } from "../../context/AppSettingsContext";
import { useMusic } from "../../context/MusicContext";
import { usePageTransition } from "../../context/PageTransitionContext";
import useSlidingIndicator, {
  DOCK_INDICATOR_MOTION,
} from "../../hooks/useSlidingIndicator";
import {
  THEME_MODES,
  TYPE_VOICES,
  getSettingsLabels,
} from "../../lib/settings";
import {
  isAboutPath,
  isHomePath,
  isLibraryPath,
  isTeachingPath,
  projectIdFromPath,
  viewIdFromPath,
} from "../../lib/routes";
import SegmentedChoice, { MoonIcon, SoundOffIcon, SoundOnIcon, SunIcon, SystemIcon } from "./SegmentedChoice";

const DOCK_COPY = {
  en: {
    ariaLabel: "Site dock",
    home: "Home",
    projects: "Projects",
    teaching: "Teaching",
    settings: "Settings",
    expand: "Expand dock",
    collapse: "Collapse dock",
  },
  zh: {
    ariaLabel: "站点导航",
    home: "首页",
    projects: "作品",
    teaching: "教学",
    settings: "设置",
    expand: "展开导航",
    collapse: "收起导航",
  },
};

const NAV_ITEMS = [
  { id: "home", Icon: HomeIcon },
  { id: "projects", Icon: ProjectsIcon },
  { id: "teaching", Icon: TeachingIcon },
];

const DOCK_STORAGE_KEY = "phoebe-dock-expanded";

/**
 * Collapsible dock — the + stays pinned at the viewport center; the bar
 * opens/closes beside it without recentering the whole cluster.
 */
export default function SiteDock() {
  const { pathname } = useLocation();
  const {
    language,
    themeMode,
    typeVoice,
    isMuted,
    toggleLanguage,
    setThemeMode,
    setTypeVoice,
    setMuted,
  } = useAppSettings();
  const { isMusicPlaying, pauseMusic } = useMusic();
  const { navigateToHome, navigateToLibrary, navigateToTeaching, viewState } =
    usePageTransition();
  const labels = getSettingsLabels(language);
  const dockCopy = DOCK_COPY[language] ?? DOCK_COPY.en;
  const [settingsOpen, setSettingsOpen] = useState(false);
  // When a setting reflows the page (language, type, mode), the browser
  // nudges the scroll position to keep your place. That is not the reader
  // scrolling, so for a moment afterwards it must not tuck the dock away
  // or close Settings.
  const reflowAt = useRef(0);
  const markReflow = () => {
    reflowAt.current = performance.now();
  };
  const [pendingId, setPendingId] = useState(null);
  const [expanded, setExpanded] = useState(() => {
    try {
      const saved = localStorage.getItem(DOCK_STORAGE_KEY);
      if (saved === "0") return false;
      if (saved === "1") return true;
    } catch {
      // ignore
    }
    return true;
  });
  // First paint should match the saved open/closed size — no expand
  // transition from the CSS defaults (0fr / faded bar) on every refresh.
  const [boot, setBoot] = useState(true);
  // The bar tucks away while the reader scrolls down and returns on any
  // scroll up. It is a view of the saved preference, never written to it.
  const [scrollHidden, setScrollHidden] = useState(false);
  const open = expanded && !scrollHidden;
  const rootRef = useRef(null);
  const navRef = useRef(null);
  const indicatorRef = useRef(null);
  const itemRefs = useRef({});
  const panelId = useId();
  const reduceMotion = useReducedMotion();
  const [tip, setTip] = useState(null);

  const showTip = (node, label) => {
    if (!node || !label || !open) return;
    const rect = node.getBoundingClientRect();
    setTip({
      label,
      // Viewport coords — tip portals to body, outside .site-dock's transform.
      left: rect.left + rect.width / 2,
      bottom: window.innerHeight - rect.top + 12,
    });
  };

  const hideTip = () => setTip(null);

  const routeActiveId = useMemo(() => {
    if (viewState === "teaching" || isTeachingPath(pathname)) return "teaching";
    // Detail on /:id keeps the underlay’s dock highlight — Home stays
    // Home when the case study was opened from the homepage.
    if (viewState === "landing") return "home";
    if (viewState === "about" || isAboutPath(pathname)) return "home";
    if (viewState === "workspace") return "home";
    if (viewState === "photography") return "home";
    if (
      viewState === "library" ||
      isLibraryPath(pathname) ||
      projectIdFromPath(pathname)
    ) {
      return "projects";
    }
    if (isHomePath(pathname)) return "home";
    return viewIdFromPath(pathname) === "caseStudies" ? "projects" : "home";
  }, [pathname, viewState]);

  // Optimistic highlight: circle leaves on click, not after the page settles.
  const activeId = pendingId ?? routeActiveId;

  useEffect(() => {
    if (pendingId && routeActiveId === pendingId) setPendingId(null);
  }, [pendingId, routeActiveId]);

  useEffect(() => {
    try {
      localStorage.setItem(DOCK_STORAGE_KEY, expanded ? "1" : "0");
    } catch {
      // ignore
    }
  }, [expanded]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setBoot(false));
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    hideTip();
  }, [open, settingsOpen, language]);

  // Scroll direction, read from whichever tall element is scrolling (the
  // page, a project detail). Scroll events don't bubble, so listen in the
  // capture phase. Small wiggles are ignored by accumulating distance.
  useEffect(() => {
    const lastTop = new WeakMap();
    let travel = 0;
    const HIDE_AFTER = 48;
    const SHOW_AFTER = 20;
    const TOP_ZONE = 32;

    const onScroll = (event) => {
      const target =
        event.target === document ? document.scrollingElement : event.target;
      if (!target || target.nodeType !== 1) return;
      // Skip small scrollers (code blocks, lists): only page-sized ones count.
      if (target.clientHeight < window.innerHeight * 0.5) return;
      const top = target.scrollTop;
      const previous = lastTop.get(target) ?? top;
      lastTop.set(target, top);
      const delta = top - previous;
      if (performance.now() - reflowAt.current < 1200) {
        travel = 0;
        return;
      }
      if (top <= TOP_ZONE) {
        travel = 0;
        setScrollHidden(false);
        return;
      }
      if (delta === 0) return;
      // New direction restarts the count.
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0;
      travel += delta;
      if (travel > HIDE_AFTER) {
        setSettingsOpen(false);
        setScrollHidden(true);
      } else if (travel < -SHOW_AFTER) {
        setScrollHidden(false);
      }
    };

    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", onScroll, true);
  }, []);

  // A new page starts open.
  useEffect(() => {
    setScrollHidden(false);
  }, [pathname]);

  useEffect(() => {
    if (!settingsOpen) return undefined;
    const onPointerDown = (event) => {
      // During a page transition (switching language) the page is covered
      // by a snapshot; a tap there is not a tap outside the panel.
      const root = document.documentElement;
      if (root.classList.contains("page-transitioning") || event.target === root) return;
      if (performance.now() - reflowAt.current < 600) return;
      if (!rootRef.current?.contains(event.target)) {
        setSettingsOpen(false);
        setPendingId(null);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setSettingsOpen(false);
        setPendingId(null);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [settingsOpen]);

  // Settings is not a place — it's a panel that floats over whichever page
  // you're on. So the page circle stays on the current page while it's
  // open (and there's nothing to "come back" to when it closes); Settings
  // shows its own open state instead (see .site-dock__item--settings).
  const indicatorKey = activeId;

  useSlidingIndicator({
    containerRef: navRef,
    indicatorRef,
    getActive: () => itemRefs.current[indicatorKey] ?? null,
    activeKey: `${indicatorKey}-${open ? "open" : "closed"}`,
    layoutKey: language,
    motion: DOCK_INDICATOR_MOTION,
    awaitPageTurn: false,
  });

  const handlers = {
    home: () => {
      setSettingsOpen(false);
      setPendingId("home");
      navigateToHome({ silent: true });
    },
    projects: () => {
      setSettingsOpen(false);
      setPendingId("projects");
      navigateToLibrary({ silent: true });
    },
    teaching: () => {
      setSettingsOpen(false);
      setPendingId("teaching");
      navigateToTeaching({ silent: true });
    },
    settings: () => {
      if (!expanded) setExpanded(true);
      setScrollHidden(false);
      setSettingsOpen((isOpen) => !isOpen);
    },
  };

  const handleSound = (id) => {
    const nextMuted = id === "off";
    if (nextMuted && isMusicPlaying) pauseMusic();
    setMuted(nextMuted);
  };

  const toggleExpanded = () => {
    setSettingsOpen(false);
    setPendingId(null);
    // Tapping + while the bar is tucked away brings it back.
    if (scrollHidden && expanded) {
      setScrollHidden(false);
      return;
    }
    setScrollHidden(false);
    setExpanded((value) => !value);
  };

  // Portaled to body so z-index beats the project-detail overlay
  // (also on body). Inside SharedLayout, isolation: isolate traps the dock.
  return (
    <>
      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {tip ? (
                <motion.span
                  key="dock-tip"
                  className="site-dock__tip"
                  role="tooltip"
                  aria-hidden="true"
                  style={{ left: tip.left, bottom: tip.bottom }}
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 4, x: "-50%" }
                  }
                  animate={{ opacity: 1, y: 0, x: "-50%" }}
                  exit={
                    reduceMotion
                      ? undefined
                      : { opacity: 0, y: 4, x: "-50%" }
                  }
                  transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                >
                  {tip.label}
                </motion.span>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
      {createPortal(
    <div
      ref={rootRef}
      className={`site-dock${boot ? " is-boot" : ""}`}
      data-settings-open={settingsOpen}
      data-expanded={open ? "true" : "false"}
    >
      <AnimatePresence>
        {settingsOpen && open ? (
          <motion.div
            key="dock-settings"
            id={panelId}
            className="site-dock__settings"
            role="dialog"
            aria-label={labels.settings}
            initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }
            }
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="site-dock__settings-row">
              <span className="site-dock__settings-label">
                {language === "zh" ? "语言" : "language"}
              </span>
              <SegmentedChoice
                className="seg-choice--equal"
                ariaLabel={labels.language}
                value={language}
                onChange={(id) => {
                  if (id !== language) {
                    markReflow();
                    toggleLanguage();
                  }
                }}
                options={[
                  { id: "en", label: "EN" },
                  { id: "zh", label: "中" },
                ]}
              />
            </div>
            <div className="site-dock__settings-row">
              <span className="site-dock__settings-label">{labels.mode}</span>
              <SegmentedChoice
                ariaLabel={labels.mode}
                value={themeMode}
                onChange={(id) => {
                  markReflow();
                  setThemeMode(id);
                }}
                options={THEME_MODES.map((id) => ({
                  id,
                  label: labels.modes[id] ?? id,
                  icon: id === "light" ? <SunIcon /> : id === "dark" ? <MoonIcon /> : <SystemIcon />,
                }))}
              />
            </div>
            <div className="site-dock__settings-row">
              <span className="site-dock__settings-label">{labels.type}</span>
              <SegmentedChoice
                ariaLabel={labels.type}
                value={typeVoice}
                onChange={(id) => {
                  markReflow();
                  setTypeVoice(id);
                }}
                options={TYPE_VOICES.map((id) => ({
                  id,
                  label: labels.typeVoices[id] ?? id,
                  icon: <span className={`seg-choice__aa seg-choice__aa--${id}`}>Aa</span>,
                }))}
              />
            </div>
            <div className="site-dock__settings-row">
              <span className="site-dock__settings-label">{labels.sound}</span>
              <SegmentedChoice
                ariaLabel={labels.sound}
                value={isMuted ? "off" : "on"}
                onChange={handleSound}
                options={[
                  { id: "on", label: labels.soundOn, icon: <SoundOnIcon /> },
                  { id: "off", label: labels.soundOff, icon: <SoundOffIcon /> },
                ]}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="site-dock__cluster">
        <button
          type="button"
          className="site-dock__plus-btn"
          aria-label={open ? dockCopy.collapse : dockCopy.expand}
          aria-expanded={open}
          onClick={toggleExpanded}
        >
          <span
            className={`site-dock__plus${open ? " site-dock__plus--close" : ""}`}
            aria-hidden="true"
          />
        </button>

        <div
          className={`site-dock__bar-shell${open ? " is-open" : ""}`}
          aria-hidden={!open}
        >
          <div className="site-dock__bar-clip">
            <nav
              ref={navRef}
              className="site-dock__bar"
              aria-label={dockCopy.ariaLabel}
            >
              <span
                ref={indicatorRef}
                className="site-dock__indicator"
                aria-hidden="true"
              />
              {NAV_ITEMS.map(({ id, Icon }) => {
                const isActive = activeId === id;
                const label = dockCopy[id];
                return (
                  <button
                    key={id}
                    ref={(node) => {
                      itemRefs.current[id] = node;
                    }}
                    type="button"
                    className="site-dock__item"
                    aria-label={label}
                    aria-current={isActive ? "page" : undefined}
                    data-active={isActive ? "true" : undefined}
                    tabIndex={open ? 0 : -1}
                    onClick={() => handlers[id]?.()}
                    onPointerEnter={(event) =>
                      showTip(event.currentTarget, label)
                    }
                    onPointerLeave={hideTip}
                    onFocus={(event) => showTip(event.currentTarget, label)}
                    onBlur={hideTip}
                  >
                    <Icon className="site-dock__icon" />
                  </button>
                );
              })}

              <span className="site-dock__divider" aria-hidden="true" />

              <button
                ref={(node) => {
                  itemRefs.current.settings = node;
                }}
                type="button"
                className={`site-dock__item site-dock__item--settings${
                  settingsOpen ? " is-open" : ""
                }`}
                aria-label={dockCopy.settings}
                aria-expanded={settingsOpen}
                aria-controls={panelId}
                tabIndex={open ? 0 : -1}
                onClick={() => handlers.settings()}
                onPointerEnter={(event) =>
                  showTip(event.currentTarget, dockCopy.settings)
                }
                onPointerLeave={hideTip}
                onFocus={(event) =>
                  showTip(event.currentTarget, dockCopy.settings)
                }
                onBlur={hideTip}
              >
                <SettingsIcon className="site-dock__icon" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>,
    document.body,
      )}
    </>
  );
}
