import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppSettings } from "../context/AppSettingsContext";
import { usePageTransition } from "../context/PageTransitionContext";
import { useSidebarOverride } from "../context/SidebarOverrideContext";
import HomeLayout from "../components/layouts/HomeLayout";
import ProjectShelf from "../components/caseStudies/ProjectShelf";
import {
  VIBE_PROJECTS,
  SELECTED_PROJECTS,
  RESEARCH_PROJECTS,
  THREE_D_PROJECTS,
  HOME_VIBE_FOLDER_IDS,
  getHomeRails,
  getLibraryOrder,
  PLAYGROUND_SECTION_IDS,
  DESK_PROJECT,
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
import {
  HOME_PATH,
  LIBRARY_PATH,
  TEACHING_PATH,
  projectIdFromPath,
} from "../lib/routes";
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
  // Opened from a Teaching card: just that case study (no catalogue walk).
  if (from === "teaching") {
    const project = getProjectById(projectId);
    return project ? [project] : [];
  }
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
  if (fromState === "home" || fromState === "library" || fromState === "teaching") {
    return fromState;
  }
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

const LABELS = {
  en: {
    pageTitle: "Projects",
    caseStudies: "Digital product design",
    // Section notes say what a section's work shares, never list its
    // cards (the cards already do); about ten words each.
    caseStudiesNote: "Product work from my internship and my own 0→1 builds.",
    research: "Design research",
    researchNote: "Workshops and tests run with people.",
    threeD: "Spatial & physical",
    threeDNote: "Beyond the flat screen: AR, VR, motion, and hardware.",
    playground: "Playground",
    playgroundNote: "Small things built fast with AI coding tools.",
  },
  zh: {
    pageTitle: "作品",
    caseStudies: "数字产品设计",
    caseStudiesNote: "实习中的产品工作，以及我自己从 0 到 1 做的项目。",
    research: "设计研究",
    researchNote: "和人一起做的工作坊与测试。",
    threeD: "空间与实体",
    threeDNote: "走出平面屏幕：AR、VR、动态与硬件。",
    playground: "Playground",
    playgroundNote: "用 AI 编程工具快速做出来的小东西。",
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
  const { navigateToDesk } = usePageTransition();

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
    if (project.id === DESK_PROJECT.id) {
      navigateToDesk({ silent: true });
      return;
    }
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
    const back =
      from === "teaching" ? TEACHING_PATH : from === "library" ? LIBRARY_PATH : HOME_PATH;
    navigate(withLensSearch(back, location.search));
  };
  const handleDetailClosed = () => setClosingProject(null);

  const detailEntryFrom = entryFromLocation(location, embedded);
  const detailSequence = displayedProject
    ? detailSequenceFor(detailEntryFrom, displayedProject.id, lens)
    : DETAIL_PROJECTS;
  const detailIndex = displayedProject
    ? detailSequence.findIndex((p) => p.id === displayedProject.id)
    : -1;
  // A one-project walk (opened from Teaching) has no prev / next.
  const nextProject =
    detailIndex >= 0 && detailSequence.length > 1
      ? detailSequence[(detailIndex + 1) % detailSequence.length]
      : null;
  const prevProject =
    detailIndex >= 0 && detailSequence.length > 1
      ? detailSequence[
          (detailIndex - 1 + detailSequence.length) % detailSequence.length
        ]
      : null;

  // Deep-link /library#playground (and siblings): shelf scrolls to the
  // section. Home "all" links set the hash through
  // navigateToLibrary({ section }).
  useEffect(() => {
    if (embedded) return undefined;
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
  }, [embedded, location.hash]);

  const sectionCopy = {
    "case-studies": { title: labels.caseStudies, note: labels.caseStudiesNote },
    "three-d": { title: labels.threeD, note: labels.threeDNote },
    playground: { title: labels.playground, note: labels.playgroundNote },
    research: { title: labels.research, note: labels.researchNote },
  };
  const sections = librarySectionGroups(lens).map((group) => ({
    ...group,
    projects:
      group.id === "playground"
        ? group.projects.flatMap((project) =>
            project.id === "swim-balance" ? [DESK_PROJECT, project] : [project],
          )
        : group.projects,
    ...sectionCopy[group.id],
  }));

  const content = (
    <div
      ref={contentRef}
      className={
        embedded
          ? "home-work"
          : "projects-page"
      }
    >
      {!embedded ? (
        <header className="projects-page__header">
          <h1 className="projects-page__title">{labels.pageTitle}</h1>
        </header>
      ) : null}
      {/* The library: one shelf per section. (The ring view was retired
          in Dec 2026; ProjectRing stays in the repo for a possible
          Playground experiment, "Project Ring".) */}
      {sections.map((section) => (
        <ProjectShelf
          key={section.id}
          {...section}
          onOpen={handleCardOpen}
          onHover={handleCardHover}
        />
      ))}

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
