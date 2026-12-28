// Projects page as a library: each section is one shelf (a bento tile),
// each project a book. At rest one book is pulled out — cover, title,
// summary — and the rest stand as spines. Pointing at a spine pulls that
// book out (the others slide back); its words arrive a beat after the
// book has opened, so text never reflows while the width moves. Click or
// Enter opens the case study.
//
// Touch (no hover), the rules are explicit:
//   1. Tapping a spine pulls the book out — it never navigates.
//   2. In an open book only the cover and the "Open" button go to the case
//      study; the words don't react, so reading or scrolling can't
//      mis-fire.
//   3. The row you tapped stays under your finger: when the book closing
//      above it shrinks, the page scroll is compensated frame by frame.
//      At the top of the page the scroll cannot go higher, so the missing
//      room stays as a gap above the tapped row until the reader scrolls.
//   4. Tapping the open book elsewhere does nothing — a shelf always has
//      one book out, as on desktop.
// Narrow screens stack the shelf vertically (spines become rows). There
// a click opens a row too, even with a mouse, and the row stays put.
import { useEffect, useRef, useState } from "react";
import { useAppSettings } from "../../context/AppSettingsContext";
import { peekDeskReturn } from "../../lib/deskReturn";
import "./project-shelf.css";

/** Pause between pointer arriving and the book moving, so sweeping the
 *  mouse across a shelf doesn't make every book twitch. */
const PULL_INTENT_MS = 40;

/** Pull duration (--pull-dur) plus a margin. */
const VIDEO_AFTER_MS = 720;

/** The tapped row is held in place for at least the pull, and until the
 *  layout has settled — capped, so it can never fight the user for long. */
const HOLD_MIN_MS = 560;
const HOLD_MAX_MS = 1600;

/**
 * Where to look in each cover. A closed book shows a tall, narrow strip
 * of its cover; an open book a near-square cover. Centre-cropping both
 * cut phones in half or landed on empty background, so each project
 * names its subject: [x y] for the spine strip, [x y] for the open cover.
 * The crop glides from one to the other as the book is pulled.
 */
export const SHELF_FOCUS = {
  "color-analysis": { spine: ["21%", "50%"], open: ["40%", "50%"] }, // face phone
  "leaf-note-case": { spine: ["47%", "50%"], open: ["45%", "50%"] }, // handoff cards
  "money-map": { spine: ["50%", "50%"], open: ["50%", "50%"] }, // the phone
  "swim-balance": { spine: ["72%", "50%"], open: ["70%", "50%"] }, // "Today" phone
  "oscar-ar": { spine: ["38%", "50%"], open: ["60%", "50%"] }, // book, then book + AR
  "procedural-animation": { spine: ["52%", "50%"], open: ["52%", "50%"] }, // hot pot
  "whose-dreams": { spine: ["38%", "50%"], open: ["45%", "50%"] }, // sticky notes
  "emotion-garden": { spine: ["68%", "50%"], open: ["65%", "50%"] }, // flowers
  "onomichi-furin": { spine: ["45%", "50%"], open: ["50%", "50%"] }, // bells
  "phoebes-desk": { spine: ["58%", "40%"], open: ["50%", "45%"] }, // the desk
  "rbc-505": { spine: ["48%", "60%"], open: ["55%", "50%"] }, // No.505 on the iPad
  "sleep-dashboard": { spine: ["82%", "22%"], open: ["80%", "45%"] }, // poster title
  triboelectrification: { spine: ["58%", "40%"], open: ["62%", "35%"] }, // glowing screen
};

function focusStyle(project) {
  const focus = SHELF_FOCUS[project.id];
  if (!focus) {
    return project.cardObjectPosition
      ? { objectPosition: project.cardObjectPosition }
      : undefined;
  }
  return {
    "--spine-x": focus.spine[0],
    "--spine-y": focus.spine[1],
    "--open-x": focus.open[0],
    "--open-y": focus.open[1],
  };
}

function BookCover({ project, open }) {
  const [failed, setFailed] = useState(false);
  const videoRef = useRef(null);
  const poster = project.cardPoster || project.thumbnail;
  // The video mounts only after the pull has finished: decoding its
  // first frame mid-animation dropped frames exactly while the book was
  // moving. Until then the poster stands in (same frame).
  // Same for an animated cover (GIF): it plays only on the open book —
  // closed books stay still and quiet — and arrives after the pull.
  const moving = project.heroVideo || project.animatedCover;
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!open || !moving) {
      setSettled(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setSettled(true), VIDEO_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [open, moving]);
  const playVideo = settled;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playVideo) video.play().catch(() => {});
    else video.pause();
  }, [playVideo]);

  const style = focusStyle(project);

  return (
    <div className="shelf-book__cover" aria-hidden="true">
      {poster && !failed ? (
        <img
          src={poster}
          alt=""
          className="shelf-book__image"
          style={style}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : null}
      {!project.heroVideo && project.animatedCover && settled ? (
        <img
          src={project.animatedCover}
          alt=""
          className="shelf-book__image shelf-book__video"
          style={style}
          decoding="async"
        />
      ) : null}
      {project.heroVideo && settled ? (
        <video
          ref={videoRef}
          className="shelf-book__image shelf-book__video"
          style={style}
          src={project.heroVideo}
          poster={poster || undefined}
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : null}
    </div>
  );
}

function Book({ project, open, index, onPull, onOpen, onHover, coarse }) {
  const itemRef = useRef(null);
  const { language } = useAppSettings();
  const isZh = language === "zh";
  // A long title can name a shorter shelf label (shelfTitle) so the open
  // book keeps the same rhythm as its neighbours.
  const title =
    (isZh && (project.shelfTitleZh || project.titleZh)) ||
    project.shelfTitle ||
    project.title;
  // The shelf shows a line written for the card (fits its narrowest
  // width whole); the longer description is for other cards.
  const description = isZh
    ? project.shelfLineZh || project.descriptionZh || project.description
    : project.shelfLine || project.description;
  const tint = project.panelBackground;

  // Stacked shelves open on a tap or click only: opening on hover would
  // shift the rows under the pointer.
  const tapToPull = () => coarse || isStacked(itemRef.current);

  const handleClick = (event) => {
    if (tapToPull()) {
      if (!open) {
        onPull(index, false, itemRef.current);
        onHover?.(project);
        return;
      }
      // Open book on touch: only the cover and the Open button navigate.
      if (
        coarse &&
        event.detail > 0 &&
        !event.target.closest(".shelf-book__cover, .shelf-book__cue")
      ) {
        return;
      }
    }
    onOpen(project);
  };

  return (
    <li
      ref={itemRef}
      className={`shelf-book${open ? " is-open" : ""}`}
      style={tint ? { "--book-tint": tint } : undefined}
    >
      <button
        type="button"
        className="shelf-book__button"
        onClick={handleClick}
        onPointerDown={(event) => {
          // Start holding before the click opens the book, and keep focus
          // from scrolling the row into view — that scroll is the jump.
          if (!tapToPull() || open) return;
          if (event.pointerType === "mouse" && event.button !== 0) return;
          event.currentTarget.focus({ preventScroll: true });
          holdInPlace(itemRef.current, { fromPointer: true });
        }}
        onPointerEnter={(event) => {
          if (tapToPull()) return;
          if (event.pointerType === "mouse") onPull(index, true);
          onHover?.(project);
        }}
        onFocus={(event) => {
          if (tapToPull()) {
            // A press focuses the button before its click; leave that to
            // the click. Keyboard focus still pulls the book out.
            if (open || !event.currentTarget.matches(":focus-visible")) return;
            onPull(index, false, itemRef.current);
            onHover?.(project);
            return;
          }
          onPull(index);
          onHover?.(project);
        }}
        onBlur={() => onHover?.(null)}
        aria-expanded={open}
        aria-label={
          project.opensDirectly
            ? isZh ? `打开 ${title}` : `Open ${project.title}`
            : isZh ? `查看 ${title} 详情` : `View details for ${project.title}`
        }
      >
        <BookCover project={project} open={open} />

        {/* Spine: what a closed book shows. */}
        <span className="shelf-book__spine" aria-hidden="true">
          <span className="shelf-book__spine-title">{title}</span>
          {project.timeline ? (
            <span className="shelf-book__spine-year">{project.timeline}</span>
          ) : null}
        </span>

        {/* Pages: what a pulled-out book shows, after it has opened. */}
        <span className="shelf-book__body">
          <span className="shelf-book__title">{title}</span>
          <span className="shelf-book__description">{description}</span>
          <span className="shelf-book__footer">
            {project.tags?.length ? (
              <span className="shelf-book__tags">
                {project.tags.map((tag) => (
                  <span key={tag} className="shelf-book__tag">
                    {tag}
                  </span>
                ))}
              </span>
            ) : null}
            <span className="shelf-book__cue">
              {isZh ? "翻开" : "Open"}
              <span className="shelf-book__cue-arrow" aria-hidden="true">→</span>
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}

/** The element that actually scrolls the page around `el` (the site
 *  layout scrolls an inner panel, not the window). */
function scrollParentOf(el) {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight + 1) {
      return node;
    }
  }
  return document.scrollingElement || document.documentElement;
}

/** Whether the shelf holding `el` is stacked vertically. */
function isStacked(el) {
  const row = el?.parentElement;
  return Boolean(row) && getComputedStyle(row).flexDirection === "column";
}

let releaseHold = null;
let heldEl = null;
let heldSpacer = null;
let releaseSpacer = null;

function gapOf(el) {
  return parseFloat(el?.style.marginTop) || 0;
}

function setGap(el, next) {
  const height = Math.max(0, next);
  if (!el) return;
  el.style.marginTop = height > 0.5 ? `${height}px` : "";
}

function clearSpacer() {
  releaseSpacer?.();
  releaseSpacer = null;
  if (heldSpacer) setGap(heldSpacer, 0);
  heldSpacer = null;
}

/** After the hold, the gap can go once the reader has scrolled far enough
 *  to absorb it. Removing it any earlier would pull the tapped row up.
 *  The gap is margin on the row itself: a node inserted into the list
 *  would be wiped the next time the dock re-renders on scroll. */
function watchSpacer(scroller, row) {
  const onScroll = () => {
    const height = gapOf(row);
    if (height <= 0 || scroller.scrollTop + 1 < height) return;
    releaseSpacer?.();
    const before = row.getBoundingClientRect().top;
    setGap(row, 0);
    if (heldSpacer === row) heldSpacer = null;
    scroller.scrollTop = Math.max(0, scroller.scrollTop - height);
    const drift = row.getBoundingClientRect().top - before;
    if (Math.abs(drift) > 0.5) scroller.scrollTop += drift;
  };
  scroller.addEventListener("scroll", onScroll, { passive: true });
  releaseSpacer = () => scroller.removeEventListener("scroll", onScroll);
}

/** Keep `el` at the same spot on screen while the shelf re-lays out
 *  (the book closing above it shrinks and would drag it upward). Only
 *  matters when the shelf is stacked vertically. */
function holdInPlace(el, { fromPointer = false } = {}) {
  if (!el || !isStacked(el)) return;
  // The opening gesture starts the hold on pointerdown; the click that
  // follows must not restart it and lose the original position.
  if (heldEl === el && releaseHold) return;
  releaseHold?.();
  clearSpacer();
  const scroller = scrollParentOf(el);
  const startTop = el.getBoundingClientRect().top;
  const previousAnchor = scroller.style.overflowAnchor;
  scroller.style.overflowAnchor = "none";

  const begun = performance.now();
  let still = 0;
  let stopped = false;
  let frame = 0;
  // Ignore the pointer that opened the book; a later touch or scroll
  // means the reader has taken over.
  let openingGesture = fromPointer;

  const spacerHeight = () => gapOf(el);
  const setSpacer = (next) => {
    setGap(el, next);
    heldSpacer = gapOf(el) > 0 ? el : null;
  };

  const pin = () => {
    const drift = el.getBoundingClientRect().top - startTop;
    if (Math.abs(drift) <= 0.5) return false;
    if (spacerHeight() > 0) {
      // Row too high (drift < 0): grow the gap. Too low: shrink it.
      setSpacer(spacerHeight() - drift);
      const rest = el.getBoundingClientRect().top - startTop;
      if (Math.abs(rest) > 0.5 && scroller.scrollTop + rest >= 0) {
        setSpacer(0);
        scroller.scrollTop += el.getBoundingClientRect().top - startTop;
      }
      return true;
    }
    const target = scroller.scrollTop + drift;
    if (target >= 0) {
      scroller.scrollTop = target;
    } else {
      scroller.scrollTop = 0;
      setSpacer(-target);
      const rest = el.getBoundingClientRect().top - startTop;
      if (Math.abs(rest) > 0.5) setSpacer(spacerHeight() - rest);
    }
    return true;
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    scroller.style.overflowAnchor = previousAnchor;
    window.removeEventListener("pointerdown", onPointerDown, true);
    window.removeEventListener("pointerup", onPointerUp, true);
    window.removeEventListener("touchmove", onUserScroll, true);
    window.removeEventListener("wheel", onUserScroll, true);
    if (gapOf(el) > 0) watchSpacer(scroller, el);
    if (releaseHold === stop) {
      releaseHold = null;
      heldEl = null;
    }
  };
  const onPointerUp = () => {
    openingGesture = false;
  };
  const onPointerDown = () => {
    if (!openingGesture) stop();
  };
  const onUserScroll = () => stop();
  releaseHold = stop;
  heldEl = el;
  window.addEventListener("pointerup", onPointerUp, true);
  window.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("touchmove", onUserScroll, { capture: true, passive: true });
  window.addEventListener("wheel", onUserScroll, { capture: true, passive: true });

  const step = () => {
    if (stopped) return;
    if (!el.isConnected) {
      stop();
      return;
    }
    const elapsed = performance.now() - begun;
    if (pin()) still = 0;
    else still += 1;
    // Hold through the pull, then until the layout has been still for a
    // few frames (the pull can run long on a busy device); never longer
    // than the cap.
    if (elapsed < HOLD_MIN_MS || (still < 4 && elapsed < HOLD_MAX_MS)) {
      frame = requestAnimationFrame(step);
    } else {
      stop();
    }
  };
  pin();
  frame = requestAnimationFrame(step);
}

export default function ProjectShelf({
  id,
  title,
  note,
  projects,
  onOpen,
  onHover,
}) {
  const [openIndex, setOpenIndex] = useState(() => {
    const saved = peekDeskReturn()?.shelves?.[id];
    return saved > 0 && saved < projects.length ? saved : 0;
  });
  const [coarse, setCoarse] = useState(false);
  const intentTimer = useRef(null);

  useEffect(() => {
    const query = window.matchMedia("(hover: none)");
    const sync = () => setCoarse(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => {
      query.removeEventListener?.("change", sync);
      window.clearTimeout(intentTimer.current);
    };
  }, []);

  const pull = (index, withIntent = false, anchorEl = null) => {
    window.clearTimeout(intentTimer.current);
    if (!withIntent) {
      if (anchorEl) holdInPlace(anchorEl);
      setOpenIndex(index);
      return;
    }
    intentTimer.current = window.setTimeout(
      () => setOpenIndex(index),
      PULL_INTENT_MS,
    );
  };

  if (!projects.length) return null;

  return (
    <section
      id={id}
      className="case-studies__section project-shelf bento-tile"
      aria-label={title}
    >
      <header className="project-shelf__header">
        <h2 className="project-shelf__title">{title}</h2>
        {note ? <p className="project-shelf__note">{note}</p> : null}
      </header>
      <ul
        className="project-shelf__row"
        style={{ "--books": projects.length }}
        data-single={projects.length === 1 ? "" : undefined}
        // Leaving the shelf keeps the last book out (no snap back), but a
        // pending pull for a book the pointer only brushed is dropped.
        onPointerLeave={() => {
          window.clearTimeout(intentTimer.current);
          onHover?.(null);
        }}
      >
        {projects.map((project, index) => (
          <Book
            key={project.id}
            project={project}
            index={index}
            open={index === openIndex}
            onPull={pull}
            onOpen={onOpen}
            onHover={onHover}
            coarse={coarse}
          />
        ))}
      </ul>
    </section>
  );
}
