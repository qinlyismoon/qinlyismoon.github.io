import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppSettings } from "../../context/AppSettingsContext";
import { useSound } from "../../hooks/useSound";
import { getThemeColors } from "../../lib/theme";
import { getDeskPalette } from "../../lib/deskPalette";
import { getPageContext } from "../../lib/pageContext";
import { getAllProjects } from "../../lib/caseStudies";
import { withLensSearch } from "../../lib/audienceLens";
import { beginDeskReturn, captureDeskOrigin } from "../../lib/deskReturn";
import useDeskEnvironment from "../../hooks/useDeskEnvironment";
import {
  ABOUT_PATH,
  DESK_PATH,
  HOME_PATH,
  LIBRARY_PATH,
  TEACHING_PATH,
  PHOTOGRAPHY_PATH,
  isAboutPath,
  isDeskPath,
  isLibraryPath,
  isTeachingPath,
  isPhotographyPath,
  isLegacyDeskPath,
  projectIdFromPath,
} from "../../lib/routes";
import LandingPage from "../../pages/LandingPage";
import SharedLayout from "../layouts/SharedLayout";
import DeskLayout from "../layouts/DeskLayout";
import VersionHistoryLayout from "../layouts/VersionHistoryLayout";
import TeachingLayout from "../layouts/TeachingLayout";
import { PageTransitionContext } from "../../context/PageTransitionContext";
import { SidebarOverrideContext } from "../../context/SidebarOverrideContext";

// Home is the first paint; other routes load on demand so About media,
// Desk scene, and Teaching content stay out of the initial JS graph.
const loadAbout = () => import("../../pages/AboutPage");
const loadLibrary = () => import("../../pages/LibraryPage");
const loadTeaching = () => import("../../pages/TeachingPage");
const loadWorkspace = () => import("../../pages/WorkspacePage");
const loadPhotography = () => import("../../pages/PhotographyPage");
const AboutPage = lazy(loadAbout);
const LibraryPage = lazy(loadLibrary);
const TeachingPage = lazy(loadTeaching);
const WorkspacePage = lazy(loadWorkspace);
const PhotographyPage = lazy(loadPhotography);

// Everything a page needs before it can be revealed whole: its code and,
// for Projects, the cover images. A page turn waits for this (briefly),
// so the new page never arrives empty and fills in afterwards.
const decoded = new Map();
function preloadImage(src, priority = "auto") {
  if (!src || decoded.has(src)) return decoded.get(src);
  const img = new Image();
  img.decoding = "async";
  img.fetchPriority = priority;
  img.src = src;
  const done = (img.decode ? img.decode() : Promise.resolve()).catch(() => {});
  decoded.set(src, done);
  return done;
}
function preloadCovers() {
  return Promise.all(
    getAllProjects().map((project) =>
      preloadImage(project.cardPoster || project.thumbnail),
    ),
  );
}
const VIEW_PRELOAD = {
  landing: () => Promise.resolve(),
  library: () => Promise.all([loadLibrary(), preloadCovers()]),
  workspace: loadWorkspace,
  about: loadAbout,
  teaching: loadTeaching,
  photography: loadPhotography,
};
/** Resolves when the view is ready, or after `ms` — never hold a click long. */
function prepareView(view, ms = 600) {
  const ready = (VIEW_PRELOAD[view] ?? (() => Promise.resolve()))().catch(() => {});
  return Promise.race([ready, new Promise((r) => window.setTimeout(r, ms))]);
}

function viewStateFromPath(pathname) {
  if (isAboutPath(pathname)) return "about";
  if (isTeachingPath(pathname)) return "teaching";
  if (isPhotographyPath(pathname)) return "photography";
  if (isLibraryPath(pathname) || projectIdFromPath(pathname)) return "library";
  if (isDeskPath(pathname)) return "workspace";
  return "landing";
}

const VIEW_PATHS = {
  landing: HOME_PATH,
  library: LIBRARY_PATH,
  workspace: DESK_PATH,
  about: ABOUT_PATH,
  teaching: TEACHING_PATH,
  photography: PHOTOGRAPHY_PATH,
};

const CONTEXT_PAGES = {
  landing: "home",
  library: "caseStudies",
  workspace: "desk",
  about: "versionHistory",
  teaching: "teaching",
  photography: "photography",
};


export default function SiteShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isMuted, isDarkMode, language, accent } = useAppSettings();
  const { playSound, playLoopingSound, pauseSound } = useSound(isMuted);
  const [viewState, setViewState] = useState(() =>
    viewStateFromPath(location.pathname),
  );
  const [isLampOn, setIsLampOn] = useState(false);
  const [metadataOverride, setMetadataOverride] = useState(null);
  const environment = useDeskEnvironment(language);

  const hoverSoundRef = useRef(null);
  const clickSoundRef = useRef(null);
  const typingSoundRef = useRef(null);
  const routeTransitionRef = useRef(false);

  const deskOriginRef = useRef(null);

  useEffect(() => {
    if (isLegacyDeskPath(location.pathname)) {
      navigate(withLensSearch(DESK_PATH, location.search), { replace: true });
      return;
    }

    if (routeTransitionRef.current) return;
    const nextView = viewStateFromPath(location.pathname);
    if (nextView === viewState) return;
    // Project detail routes (/:id) map to "library" in path helpers, but
    // the underlay should stay wherever the visitor already was. Flipping
    // Home → Projects under an open detail made the background jump to
    // the catalogue mid-read.
    if (projectIdFromPath(location.pathname)) {
      if (
        viewState === "landing" ||
        viewState === "library" ||
        viewState === "workspace" ||
        // A Teaching card opened this case study: Teaching stays under
        // the overlay, and closing returns to it.
        (viewState === "teaching" && location.state?.from === "teaching")
      ) {
        return;
      }
      // Opened a project URL from somewhere else (About / Teaching) —
      // land the catalogue under the overlay after it settles.
      const timer = window.setTimeout(() => setViewState("library"), 700);
      return () => window.clearTimeout(timer);
    }
    // Browser Back out of the desk lands where it was opened, too.
    if (viewState === "workspace" && deskOriginRef.current?.view === nextView) {
      beginDeskReturn(deskOriginRef.current);
    }
    setViewState(nextView);
  }, [location.pathname, navigate, viewState]);

  useEffect(() => {
    if (isDeskPath(location.pathname)) {
      deskOriginRef.current = location.state?.deskOrigin ?? null;
    }
  }, [location.pathname, location.state]);

  const transitionTo = useCallback(
    (nextView, options = {}) => {
      if (routeTransitionRef.current) return;
      const targetPath = VIEW_PATHS[nextView];
      const section = typeof options.section === "string" ? options.section : "";
      const rawUrl = section ? `${targetPath}#${section}` : targetPath;
      const targetUrl = withLensSearch(rawUrl, location.search);

      const scrollToSection = (id) => {
        if (!id) return;
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        // Double rAF: wait until the new route has laid out.
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            document.getElementById(id)?.scrollIntoView({
              behavior: reduceMotion ? "auto" : "smooth",
              block: "start",
            });
          });
        });
      };

      // Already on this page — just jump to the section if asked.
      if (nextView === viewState && location.pathname === targetPath) {
        if (section) {
          if (location.hash !== `#${section}`) {
            navigate(targetUrl, { replace: true });
          }
          if (!options.silent) playSound(clickSoundRef);
          scrollToSection(section);
        }
        return;
      }

      if (!options.silent) playSound(clickSoundRef);
      const state =
        nextView === "workspace" && viewState !== "workspace"
          ? { deskOrigin: captureDeskOrigin(viewState) }
          : undefined;
      const deskReturn = options.deskReturn ?? null;
      routeTransitionRef.current = true;
      prepareView(nextView).then(() => {
        routeTransitionRef.current = false;
        run();
      });

      function run() {
      const commit = () => {
        if (deskReturn) beginDeskReturn(deskReturn);
        flushSync(() => {
          navigate(targetUrl, state ? { state } : undefined);
          setViewState(nextView);
        });
        // Shared content scroller persists across routes — reset so Teaching /
        // Projects / About always open from the page head, not mid-home scroll.
        // Section deep-links scroll into place after the transition finishes.
        const scroller = document.querySelector(".shared-layout__content--v3");
        if (scroller) scroller.scrollTop = deskReturn?.scrollTop ?? 0;
        window.scrollTo(0, 0);
      };

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const root = document.documentElement;

      // Document-level VT + float-in (see site-chrome.css). Scoped grid
      // VT was tried so ambient could stay live, but it fell back to a
      // crossfade and ghosted page text on top of itself — never do that.
      if (!reduceMotion && typeof document.startViewTransition === "function") {
        routeTransitionRef.current = true;
        root.classList.add("page-transitioning");
        const transition = document.startViewTransition(commit);
        transition.finished.finally(() => {
          root.classList.remove("page-transitioning");
          routeTransitionRef.current = false;
          scrollToSection(section);
        });
        return;
      }

      // Fallback when View Transitions are unavailable: soft out → swap → in.
      if (!reduceMotion) {
        routeTransitionRef.current = true;
        root.classList.add("page-transitioning", "page-transitioning--fallback");
        window.setTimeout(() => {
          commit();
          root.classList.add("page-transitioning--fallback-in");
          window.setTimeout(() => {
            root.classList.remove(
              "page-transitioning",
              "page-transitioning--fallback",
              "page-transitioning--fallback-in",
            );
            routeTransitionRef.current = false;
            scrollToSection(section);
          }, 420);
        }, 180);
        return;
      }

      commit();
      scrollToSection(section);
      }
    },
    [location.hash, location.pathname, location.search, navigate, playSound, viewState],
  );

  // After the first paint, quietly fetch the other pages' code, then the
  // project covers ONE AT A TIME at low priority — never all at once, so
  // the background fetch can't slow down the images already on screen.
  useEffect(() => {
    let cancelled = false;
    const idle =
      window.requestIdleCallback ?? ((fn) => window.setTimeout(fn, 1200));
    const handle = idle(async () => {
      await Promise.all(
        [
          loadLibrary,
          loadAbout,
          loadTeaching,
          loadWorkspace,
          loadPhotography,
        ].map((load) => load().catch(() => {})),
      );
      for (const project of getAllProjects()) {
        if (cancelled) return;
        await preloadImage(project.cardPoster || project.thumbnail, "low");
      }
    });
    return () => {
      cancelled = true;
      (window.cancelIdleCallback ?? window.clearTimeout)(handle);
    };
  }, []);

  const navigateToHome = useCallback(
    (options = {}) => transitionTo("landing", options),
    [transitionTo],
  );
  const navigateToLibrary = useCallback(
    (options = {}) => transitionTo("library", options),
    [transitionTo],
  );
  const navigateToDesk = useCallback(
    (options = {}) => transitionTo("workspace", options),
    [transitionTo],
  );
  // Closing the desk goes back to where it was opened; a direct link
  // to /desk falls back to Home.
  const deskOrigin = location.state?.deskOrigin;
  const closeDesk = useCallback(
    (options = {}) => {
      if (!deskOrigin || !VIEW_PATHS[deskOrigin.view] || deskOrigin.view === "workspace") {
        transitionTo("landing", options);
        return;
      }
      transitionTo(deskOrigin.view, { ...options, deskReturn: deskOrigin });
    },
    [deskOrigin, transitionTo],
  );
  const navigateToAbout = useCallback(
    (options = {}) => transitionTo("about", options),
    [transitionTo],
  );
  const navigateToTeaching = useCallback(
    (options = {}) => transitionTo("teaching", options),
    [transitionTo],
  );
  const navigateToPhotography = useCallback(
    (options = {}) => transitionTo("photography", options),
    [transitionTo],
  );

  useEffect(() => {
    if (isMuted) {
      pauseSound(typingSoundRef);
      pauseSound(clickSoundRef);
    }
  }, [isMuted, pauseSound]);

  const transitionContext = {
    goToWorkspace: navigateToDesk,
    goToLanding: navigateToHome,
    navigateToHome,
    navigateToDesk,
    closeDesk,
    navigateToAbout,
    navigateToTeaching,
    navigateToPhotography,
    navigateToLibrary,
    playSound,
    playLoopingSound,
    pauseSound,
    clickSoundRef,
    typingSoundRef,
    viewState,
    isWorkspaceActive: viewState === "workspace",
  };

  const themeColors = getThemeColors(isDarkMode, accent);
  const sceneIsDark = isDarkMode;
  const deskPalette = useMemo(() => getDeskPalette(sceneIsDark), [sceneIsDark]);
  const workspaceStyle = useMemo(
    () => ({
      "--scene-background": sceneIsDark ? themeColors.pageBg : deskPalette.bg,
    }),
    [deskPalette.bg, themeColors.pageBg, sceneIsDark],
  );

  const contextPage = CONTEXT_PAGES[viewState];
  const isLanding = viewState === "landing";
  const isLibrary = viewState === "library";
  const isWorkspace = viewState === "workspace";
  const isAbout = viewState === "about";
  const isTeaching = viewState === "teaching";
  const isPhotography = viewState === "photography";

  useEffect(() => {
    document.body.dataset.page = contextPage;
    return () => {
      delete document.body.dataset.page;
    };
  }, [contextPage]);

  const layoutContext = useMemo(() => {
    const base = getPageContext(language, contextPage);
    // While a project detail is open (/<id>) the sidebar drops
    // the collection directory (Section B): the reading is about one
    // project, whose role / timeline the personal section carries. The
    // directory returns with the collection.
    if (
      contextPage === "caseStudies" &&
      projectIdFromPath(location.pathname)
    ) {
      return {
        ...base,
        metadata: [
          ...(base.metadata ?? []).filter((item) => item.section === "personal"),
          ...(metadataOverride?.items ?? []).filter(
            (item) => item.section === "personal",
          ),
        ],
      };
    }
    if (
      (contextPage === "home" || contextPage === "caseStudies") &&
      metadataOverride?.items?.length
    ) {
      // Section merge: the page's context section (Section B) always
      // stays as authored, while the personal section (Section C) keeps
      // the page's own fields first and gains the override's personal
      // fields (a hovered project's role / timeline).
      const baseMetadata = base.metadata ?? [];
      const overrideItems = metadataOverride.items;
      const contextItems = overrideItems.filter(
        (item) => item.section !== "personal",
      );
      const personalItems = [
        ...baseMetadata.filter((item) => item.section === "personal"),
        ...overrideItems.filter((item) => item.section === "personal"),
      ];
      // On Case Studies the default context is a directory; on Home there
      // is none, so fall back to the page's context items when the
      // override carries only personal fields.
      const hasContextOverride = contextItems.length > 0;
      return {
        ...base,
        metadata: [
          ...(hasContextOverride
            ? contextItems
            : baseMetadata.filter((item) => item.section !== "personal")),
          ...personalItems,
        ],
      };
    }
    if (contextPage !== "desk") return base;

    return {
      ...base,
      metadata: base.metadata.map((item) => {
        if (item.key === "weather") {
          return { ...item, value: environment.weather.label };
        }
        if (item.key === "currentStatus") {
          return {
            ...item,
            value: isLampOn
              ? language === "zh" ? "台灯开启" : "Lamp on"
              : language === "zh" ? "台灯关闭" : "Lamp off",
          };
        }
        return item;
      }),
    };
  }, [contextPage, environment.weather.label, isLampOn, language, location.pathname, metadataOverride]);

  useEffect(() => {
    if (contextPage !== "caseStudies" && contextPage !== "home") setMetadataOverride(null);
  }, [contextPage]);

  // Route-level Sidebar chrome stays mounted. ContextColumn independently
  // distinguishes the Case Studies directory mode from its project mode.
  const metadataSwapKey = contextPage;
  const metadataDirection = "static";
  const sidebarOverrideValue = useMemo(
    () => ({ metadataOverride, setMetadataOverride }),
    [metadataOverride],
  );

  return (
    <PageTransitionContext.Provider value={transitionContext}>
      <SidebarOverrideContext.Provider value={sidebarOverrideValue}>
        <div
          className="site-shell site-shell--scene-lock"
          style={{ background: themeColors.pageBg }}
        >
          <audio ref={hoverSoundRef} preload="metadata" src="/hover-pop.mp3" />
          <audio ref={clickSoundRef} preload="metadata" src="/folder-click.mp3" />
          <audio
            ref={typingSoundRef}
            preload="none"
            src="/typing-loop.mp3"
            loop
          />

          <SharedLayout
            context={layoutContext}
            page={contextPage}
            metadataDirection={metadataDirection}
            metadataSwapKey={metadataSwapKey}
          >
            <div className="app-content-stack">
              <div
                className={`app-content-layer app-content-layer--route app-content-layer--home${
                  isLanding ? " is-active" : ""
                }`}
                aria-hidden={!isLanding}
              >
                {/* Keep Home mounted under project details so close can
                    reveal the same scroll position without remounting. */}
                {(isLanding || Boolean(projectIdFromPath(location.pathname))) && (
                  <LandingPage />
                )}
              </div>

              {isWorkspace ? (
                <div
                  className="app-content-layer app-content-layer--route app-content-layer--desk is-active"
                  aria-hidden={false}
                >
                  <DeskLayout style={workspaceStyle} isActive={isWorkspace}>
                    <Suspense fallback={null}>
                      <WorkspacePage
                        environment={environment}
                        isLampOn={isLampOn}
                        onLampToggle={() => setIsLampOn((value) => !value)}
                        isNight={sceneIsDark}
                        isActive={isWorkspace}
                      />
                    </Suspense>
                  </DeskLayout>
                </div>
              ) : null}

              {isAbout ? (
                <div
                  className={`app-content-layer app-content-layer--route app-content-layer--history about-page is-active${
                    isDarkMode ? " about-page--dark" : ""
                  }`}
                  aria-hidden={false}
                >
                  <VersionHistoryLayout>
                    <Suspense fallback={null}>
                      <AboutPage />
                    </Suspense>
                  </VersionHistoryLayout>
                </div>
              ) : null}

              {isTeaching ? (
                <div
                  className="app-content-layer app-content-layer--route app-content-layer--teaching is-active"
                  aria-hidden={false}
                >
                  <TeachingLayout>
                    <Suspense fallback={null}>
                      <TeachingPage />
                    </Suspense>
                  </TeachingLayout>
                </div>
              ) : null}

              {isPhotography ? (
                <div
                  className="app-content-layer app-content-layer--route app-content-layer--teaching app-content-layer--photography is-active"
                  aria-hidden={false}
                >
                  <TeachingLayout>
                    <Suspense fallback={null}>
                      <PhotographyPage />
                    </Suspense>
                  </TeachingLayout>
                </div>
              ) : null}

              {/* Mount when the library view is active, or whenever a
                  project route is open — detail portals from this page. */}
              {isLibrary || Boolean(projectIdFromPath(location.pathname)) ? (
                <div
                  className={`app-content-layer app-content-layer--route app-content-layer--library${
                    isLibrary ? " is-active" : ""
                  }`}
                  aria-hidden={!isLibrary}
                >
                  <Suspense fallback={null}>
                    <LibraryPage />
                  </Suspense>
                </div>
              ) : null}
            </div>
          </SharedLayout>
        </div>
      </SidebarOverrideContext.Provider>
    </PageTransitionContext.Provider>
  );
}
