import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppSettings } from "../context/AppSettingsContext";
import { useSidebarOverride } from "../context/SidebarOverrideContext";
import HomeLayout from "../components/layouts/HomeLayout";
import ProjectShelf from "../components/caseStudies/ProjectShelf";
import ProjectRing from "../components/caseStudies/ProjectRing";
import {
  VIBE_PROJECTS,
  SELECTED_PROJECTS,
  RESEARCH_PROJECTS,
  THREE_D_PROJECTS,
  HOME_VIBE_FOLDER_IDS,
  getHomeRails,
  getLibraryOrder,
  PLAYGROUND_SECTION_IDS,
  DIGITAL_PRODUCT_IDS,
  getProjectById,
} from "../lib/caseStudies";

/** "Digital product design" catalogue — same order as Home Selected work. */
const DIGITAL_SECTION_PROJECTS = DIGITAL_PRODUCT_IDS.map(getProjectById).filter(
  Boolean,
);

/** Projects Playground catalogue — Furin first (home folder order is separate). */
const PLAYGROUND_SECTION_PROJECTS = PLAYGROUND_SECTION_IDS.map(
  getProjectById,
).filter(Boolean);
import { HOME_PATH, LIBRARY_PATH, projectIdFromPath } from "../lib/routes";
import { useAudienceLens, withLensSearch } from "../lib/audienceLens";
import PageCopyright from "../components/shared/PageCopyright";

const VibeProjectDetail = lazy(() =>
  import("../components/caseStudies/VibeProjectDetail"),
);

// Projects with a native case-study detail at /<id>.
const DETAIL_PROJECTS = [
  ...DIGITAL_SECTION_PROJECTS,
  ...THREE_D_PROJECTS,
  ...PLAYGROUND_SECTION_PROJECTS,
  ...RESEARCH_PROJECTS,
];

/** Projects page shelves in the entry link's order (see audienceLens.js). */
function librarySectionGroups(lens) {
  const { sectionIds, threeD } = getLibraryOrder(lens);
  const projectsById = {
    "case-studies": DIGITAL_SECTION_PROJECTS,
    "three-d": threeD,
    playground: PLAYGROUND_SECTION_PROJECTS,
    research: RESEARCH_PROJECTS,
  };
  return sectionIds.map((id) => ({ id, projects: projectsById[id] }));
}

/** Home playground next/prev — matches the folder's left → right covers. */
const HOME_PLAYGROUND_SEQUENCE = HOME_VIBE_FOLDER_IDS.map(getProjectById).filter(
  Boolean,
);

function detailSequenceFor(from, projectId, lens) {
  if (from === "home") {
    const homeSelected = getHomeRails(lens).selected;
    if (homeSelected.some((project) => project.id === projectId)) {
      return homeSelected;
    }
    if (HOME_PLAYGROUND_SEQUENCE.some((project) => project.id === projectId)) {
      return HOME_PLAYGROUND_SEQUENCE;
    }
  }
  // Same order as the Projects page shelves.
  return librarySectionGroups(lens).flatMap((group) => group.projects);
}

/** Prefer router state; fall back to the underlay page (home vs projects). */
function entryFromLocation(location, embedded) {
  const fromState = location.state?.from;
  if (fromState === "home" || fromState === "library") return fromState;
  if (typeof document !== "undefined" && document.body.dataset.page === "home") {
    return "home";
  }
  return embedded ? "home" : "library";
}

// Every project that can drive the sidebar on hover. Their role and
// timeline values are passed as `reserve` candidates so the sidebar slot is
// always sized to the longest one (no jump when moving between cards).
const HOVER_PROJECTS = [
  ...SELECTED_PROJECTS,
  ...VIBE_PROJECTS,
  ...THREE_D_PROJECTS,
  ...RESEARCH_PROJECTS,
];

/** The sidebar's timeline text for a project: year · duration, from the
 *  same `duration` field the detail footer calls out — one source, so
 *  hover, the open detail, and the footer can never disagree. */
function projectTimelineValue(project, isZh) {
  const duration =
    isZh && project.durationZh ? project.durationZh : project.duration;
  return [project.timeline, duration].filter(Boolean).join(" · ");
}

/** Role / timeline items a project lends the sidebar's personal
 *  section — identical for hover and for the open detail, reserves
 *  included, so opening a project never resizes or swaps the block. */
function projectSidebarItems(project, isZh) {
  const items = [];
  const role = isZh ? project.roleZh : project.role;
  if (role) {
    items.push({
      section: "personal",
      label: isZh ? "项目角色" : "Project role",
      value: role,
      reserve: HOVER_PROJECTS.map((p) => (isZh ? p.roleZh : p.role)),
    });
  }
  if (project.timeline) {
    items.push({
      section: "personal",
      label: isZh ? "时间线" : "Timeline",
      value: projectTimelineValue(project, isZh),
      reserve: HOVER_PROJECTS.map((p) => projectTimelineValue(p, isZh)),
    });
  }
  return items;
}

const VIEW_STORAGE_KEY = "projects-view";
/** How long the outgoing view takes to fade before the next comes in. */
const VIEW_OUT_MS = 220;
/** Ring view needs room to wrap: tablets and up. */
const RING_MEDIA = "(min-width: 768px)";

const LABELS = {
  en: {
    pageTitle: "Projects",
    viewLabel: "View",
    viewShelf: "Shelf",
    viewRing: "Ring",
    pageNote:
      "Some of this was built inside a real product team, some I carried from first sketch to working code on my own, and some is me picking up a new medium to see how far it goes. Each card opens into how I got there—and each time I thought it through, I grew.",
    // Technologist entry link: Spatial leads and product design is no
    // longer the frame, so the opening clause changes; the rest is shared.
    pageNoteTechnologist:
      "Some of this is built with hardware and in space, some I carried from first sketch to working code on my own, and some is me picking up a new medium to see how far it goes. Each card opens into how I got there—and each time I thought it through, I grew.",
    caseStudies: "Digital product design",
    caseStudiesNote:
      "Internship and 0→1 product work—flows you can poke at.",
    research: "Design research",
    researchNote: "Research with people—co-design workshops, and an A/B test that shaped a design.",
    threeD: "Spatial & physical",
    threeDNote:
      "Beyond the flat screen: AR on a printed page, a VR lesson from inside the body, motion built from rules in Houdini, and an installation you turn by hand.",
    playground: "Playground",
    playgroundNote:
      "Quick experiments with AI coding tools—start curious, end with something you can play with.",
  },
  zh: {
    pageTitle: "作品",
    viewLabel: "查看方式",
    viewShelf: "书架",
    viewRing: "环绕",
    pageNote:
      "有些是在真实的产品团队里做出来的，有些是我一个人从草图做到能跑的代码，还有一些，是我拿起一种新媒介，试试它能走多远。每张卡片点开，都是我一路怎么想过来的——每一次思考，都有成长。",
    pageNoteTechnologist:
      "有些是用硬件和空间做出来的，有些是我一个人从草图做到能跑的代码，还有一些，是我拿起一种新媒介，试试它能走多远。每张卡片点开，都是我一路怎么想过来的——每一次思考，都有成长。",
    caseStudies: "数字产品设计",
    caseStudiesNote: "实习与 0→1 产品：能上手戳的流程。",
    research: "设计研究",
    researchNote: "和人一起做研究——共创工作坊，以及一次影响设计的 A/B 测试。",
    threeD: "空间与实体",
    threeDNote: "走出平面屏幕：在纸页上展开的 AR、从身体内部学习的 VR、在 Houdini 里用规则做出来的运动，以及一个用手转动的装置。",
    playground: "Playground",
    playgroundNote: "和 AI 编程工具一起快速试——先好奇，再做出能玩的东西。",
  },
};

export default function LibraryPage({ embedded = false }) {
  const { language } = useAppSettings();
  const labels = LABELS[language] ?? LABELS.en;
  const { setMetadataOverride } = useSidebarOverride();
  const hoverLeaveTimerRef = useRef(null);
  const contentRef = useRef(null);
  const savedScrollRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const lens = useAudienceLens();

  useEffect(
    () => () => window.clearTimeout(hoverLeaveTimerRef.current),
    [],
  );

  // A project detail is a real route (/<id>) so one case study can be
  // shared by link. The id comes from the URL, never local state.
  const routeProjectId = projectIdFromPath(location.pathname);
  const routeProject = useMemo(
    () =>
      routeProjectId
        ? DETAIL_PROJECTS.find((project) => project.id === routeProjectId) ??
          null
        : null,
    [routeProjectId],
  );

  // The project the overlay shows while it is closing: the route has
  // already returned Home (so the destination settles, scroll and
  // all, under the backdrop), but the overlay keeps this snapshot
  // until its fade-out finishes and it unmounts.
  const [closingProject, setClosingProject] = useState(null);
  const displayedProject = routeProject ?? closingProject;

  const getScroller = () => contentRef.current?.closest(".home-layout");

  // A project route (/<id>) opens the detail as the original
  // full-screen overlay; the URL is what makes it shareable, the
  // presentation stays the modal. Entering titles the document after
  // the project and lets the sidebar carry its role / timeline.
  useEffect(() => {
    if (!routeProject || embedded) return undefined;
    const previousTitle = document.title;
    document.title = `${routeProject.title} — Longyue Qin`;
    if (!embedded) {
      const items = projectSidebarItems(routeProject, language === "zh");
      if (items.length) {
        setMetadataOverride({ id: routeProject.id, items });
      }
    }
    return () => {
      document.title = previousTitle;
      if (!embedded) setMetadataOverride(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeProject?.id]);

  // Coming back (close or browser Back): restore this instance's
  // scroll position saved when the card was opened — Home's embedded
  // instance restores the Home scroll, the Library instance its own.
  useEffect(() => {
    if (routeProject || savedScrollRef.current === null) return;
    const y = savedScrollRef.current;
    savedScrollRef.current = null;
    // The grid remounts on return; give its layout a beat to settle
    // before restoring, or the browser clamps the offset back to 0.
    const timer = window.setTimeout(
      () => getScroller()?.scrollTo({ top: y }),
      60,
    );
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeProject]);

  // Hovering (or keyboard-focusing) a card adds only that project's role
  // and timeline to the sidebar's personal section (Section C). There is
  // no "currently viewing" project entry: the context section (Section B)
  // keeps showing the page directory, on hover and on click alike.
  const handleCardHover = (project) => {
    window.clearTimeout(hoverLeaveTimerRef.current);

    if (!project) {
      // While a detail is open the overlay covers the card, which reads
      // as a leave — never clear the open project's sidebar block for it.
      if (routeProject) return;
      // Moving from one card to the next fires leave before enter. Defer the
      // restore briefly so the next card can cancel it; this keeps the
      // role / timeline fields mounted and updates only their values.
      hoverLeaveTimerRef.current = window.setTimeout(() => {
        setMetadataOverride(null);
      }, 80);
      return;
    }
    const items = projectSidebarItems(project, language === "zh");
    setMetadataOverride(items.length ? { id: project.id, items } : null);
  };

  const handleCardOpen = (project, options = {}) => {
    // Keep the hovered project's sidebar block exactly as it is — the
    // entering effect re-asserts the identical items for the open
    // detail. Clearing it here first made the block blink on open.
    window.clearTimeout(hoverLeaveTimerRef.current);
    const scroller = getScroller();
    if (scroller) savedScrollRef.current = scroller.scrollTop;
    // Preserve entry origin across prev/next so Home Selected stays a
    // Home walk, and Projects keeps the catalogue order.
    const from = options.from ?? entryFromLocation(location, embedded);
    navigate(withLensSearch(`/${project.id}`, location.search), {
      state: { from },
    });
  };

  // Close returns to wherever the card was opened — Home's featured
  // strip, or the full Projects catalogue. Destination lands under the
  // backdrop while the overlay is still fading (see closingProject).
  const handleDetailCloseStart = () => {
    if (routeProject) setClosingProject(routeProject);
    const from = entryFromLocation(location, embedded);
    navigate(
      withLensSearch(from === "library" ? LIBRARY_PATH : HOME_PATH, location.search),
    );
  };
  const handleDetailClosed = () => setClosingProject(null);

  const detailEntryFrom = entryFromLocation(location, embedded);
  const detailSequence = displayedProject
    ? detailSequenceFor(detailEntryFrom, displayedProject.id, lens)
    : DETAIL_PROJECTS;
  const detailIndex = displayedProject
    ? detailSequence.findIndex((p) => p.id === displayedProject.id)
    : -1;
  const nextProject =
    detailIndex >= 0
      ? detailSequence[(detailIndex + 1) % detailSequence.length]
      : null;
  const prevProject =
    detailIndex >= 0
      ? detailSequence[
          (detailIndex - 1 + detailSequence.length) % detailSequence.length
        ]
      : null;

  // Ring view: computers and tablets only (it needs the width to wrap).
  // The choice is remembered on this device.
  const [ringAvailable, setRingAvailable] = useState(false);
  const [preferredView, setPreferredView] = useState(() => {
    try {
      return window.localStorage.getItem(VIEW_STORAGE_KEY) === "ring"
        ? "ring"
        : "shelf";
    } catch {
      return "shelf";
    }
  });
  useEffect(() => {
    const query = window.matchMedia(RING_MEDIA);
    const sync = () => setRingAvailable(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);
  const view = ringAvailable && !embedded ? preferredView : "shelf";

  // Deep-link /library#playground (and siblings): shelf scrolls to the
  // section; ring turns via its own hash listener. Home "all" links set
  // the hash through navigateToLibrary({ section }).
  useEffect(() => {
    if (embedded || view === "ring") return undefined;
    const id = location.hash.replace(/^#/, "");
    if (!id) return undefined;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [embedded, location.hash, view]);

  // Switching views is a motion, not a cut: the current view sinks and
  // fades, then the other one comes in (shelves rise row by row; ring
  // walls swing in along the arc).
  const [switching, setSwitching] = useState(false);
  const switchTimer = useRef(null);
  const [arriving, setArriving] = useState(false);
  const arriveTimer = useRef(null);
  useEffect(
    () => () => {
      window.clearTimeout(switchTimer.current);
      window.clearTimeout(arriveTimer.current);
    },
    [],
  );
  const chooseView = (value) => {
    if (value === view || switching) return;
    setSwitching(true);
    window.clearTimeout(switchTimer.current);
    switchTimer.current = window.setTimeout(() => {
      setPreferredView(value);
      try {
        window.localStorage.setItem(VIEW_STORAGE_KEY, value);
      } catch {
        /* private mode: the choice just isn't remembered */
      }
      setSwitching(false);
      // The incoming view plays its arrival (shelves rise, the wall
      // swings in) only after a Shelf ↔ Ring switch — never when the
      // page itself is opened from the dock, where the page-turn already
      // brought it in. Replaying it there made the page flash twice.
      setArriving(true);
      window.clearTimeout(arriveTimer.current);
      arriveTimer.current = window.setTimeout(() => setArriving(false), 1500);
      // Each view starts at its top: the ring fills the screen from the
      // first frame instead of opening below the page intro.
      const scroller = getScroller();
      if (scroller) scroller.scrollTop = 0;
    }, VIEW_OUT_MS);
  };

  const sectionCopy = {
    "case-studies": { title: labels.caseStudies, note: labels.caseStudiesNote },
    "three-d": { title: labels.threeD, note: labels.threeDNote },
    playground: { title: labels.playground, note: labels.playgroundNote },
    research: { title: labels.research, note: labels.researchNote },
  };
  const sections = librarySectionGroups(lens).map((group) => ({
    ...group,
    ...sectionCopy[group.id],
  }));

  const content = (
    <div
      ref={contentRef}
      className={
        embedded
          ? "home-work"
          : `projects-page${view === "ring" ? " is-ring" : ""}${
              switching ? " is-switching" : ""
            }${arriving ? " is-arriving" : ""}`
      }
    >
      {!embedded ? (
        <header className="projects-page__header">
          <h1 className="projects-page__title">{labels.pageTitle}</h1>
          <p className="projects-page__note">
            {lens === "technologist" ? labels.pageNoteTechnologist : labels.pageNote}
          </p>
          {ringAvailable ? (
            <div
              className="projects-view"
              data-view={view}
              role="radiogroup"
              aria-label={labels.viewLabel}
            >
              {[
                ["shelf", labels.viewShelf],
                ["ring", labels.viewRing],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={view === value}
                  className={`projects-view__option${
                    view === value ? " is-active" : ""
                  }`}
                  onClick={() => chooseView(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : null}
        </header>
      ) : null}
      {/* The library: one shelf per section, or every project on one ring
          (categories stand together; the front card's category is named). */}
      {view === "ring" ? (
        <ProjectRing
          animateIn={arriving}
          label={labels.pageTitle}
          groups={sections}
          onOpen={handleCardOpen}
          onHover={handleCardHover}
        />
      ) : (
        sections.map((section) => (
          <ProjectShelf
            key={section.id}
            {...section}
            onOpen={handleCardOpen}
            onHover={handleCardHover}
          />
        ))
      )}

      {!embedded ? <PageCopyright /> : null}
    </div>
  );

  if (embedded) return content;

  return (
    <HomeLayout className="home-layout--library">
      {content}
      {displayedProject ? (
        <Suspense fallback={null}>
          <VibeProjectDetail
            project={displayedProject}
            onCloseStart={handleDetailCloseStart}
            onClosed={handleDetailClosed}
            nextProject={nextProject}
            prevProject={prevProject}
            onOpenNext={(project) =>
              handleCardOpen(project, { from: detailEntryFrom })
            }
            onOpenPrev={(project) =>
              handleCardOpen(project, { from: detailEntryFrom })
            }
          />
        </Suspense>
      ) : null}
    </HomeLayout>
  );
}
