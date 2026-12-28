import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAppSettings } from "../context/AppSettingsContext";
import { getPhotographyCopy } from "../lib/photographyContent";
import DeskCloseButton from "../components/workspace/DeskCloseButton";
import { CloseIcon, NextIcon, PrevIcon } from "../components/shared/DockIcons";
import PageCopyright from "../components/shared/PageCopyright";
import "../photography.css";

/** Parse "w / h" into a height unit for packing (taller → larger number). */
function heightUnit(ratio) {
  const [w, h] = String(ratio)
    .split("/")
    .map((part) => Number(part.trim()));
  if (!w || !h) return 1;
  return h / w;
}

/**
 * Pack photos left → right into the shortest column (leftmost wins ties),
 * so the wall fills from the left instead of CSS columns balancing oddly.
 */
function packColumns(photos, columnCount) {
  const columns = Array.from({ length: columnCount }, () => []);
  const heights = Array.from({ length: columnCount }, () => 0);
  photos.forEach((photo, index) => {
    let target = 0;
    for (let i = 1; i < columnCount; i += 1) {
      if (heights[i] < heights[target]) target = i;
    }
    columns[target].push({ photo, index });
    heights[target] += heightUnit(photo.ratio);
  });
  return columns;
}

function usePhotoColumnCount() {
  const [count, setCount] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 600px)").matches
      ? 2
      : 3,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 600px)");
    const sync = () => setCount(mq.matches ? 2 : 3);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return count;
}

/**
 * Photography — just the photos, each in its own shape. Opening one shows
 * it beside the story behind it; the frame stays put while ‹ › swap the
 * picture and words inside it.
 */
export default function PhotographyPage() {
  const { language } = useAppSettings();
  const copy = useMemo(() => getPhotographyCopy(language), [language]);
  const [openIndex, setOpenIndex] = useState(null);
  const { photos } = copy;
  const columnCount = usePhotoColumnCount();
  const columns = useMemo(
    () => packColumns(photos, columnCount),
    [photos, columnCount],
  );

  return (
    <article className="projects-page photo-page" aria-labelledby="photo-title">
      <DeskCloseButton label={copy.back} />
      <header className="projects-page__header">
        <h1 id="photo-title" className="projects-page__title">
          {copy.title}
        </h1>
        <p className="projects-page__note">
          {copy.note}
          <span className="photo-page__count"> · {copy.count(photos.length)}</span>
        </p>
      </header>

      <div className="photo-grid" role="list">
        {columns.map((column, colIndex) => (
          <ul key={colIndex} className="photo-grid__col" role="presentation">
            {column.map(({ photo, index }) => (
              <li key={photo.id} className="photo-grid__item" role="listitem">
                <button
                  type="button"
                  className="photo-card"
                  style={{ aspectRatio: photo.ratio }}
                  onClick={() => setOpenIndex(index)}
                  aria-label={photo.title}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading={index < 6 ? "eager" : "lazy"}
                    decoding="async"
                  />
                </button>
              </li>
            ))}
          </ul>
        ))}
      </div>

      <PageCopyright />

      {openIndex != null ? (
        <PhotoStory
          photos={photos}
          index={openIndex}
          copy={copy}
          onIndex={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </article>
  );
}

/** Keep the story mounted through the exit animation (matches photo-rise). */
const PHOTO_STORY_EXIT_MS = 380;

function PhotoStory({ photos, index, copy, onIndex, onClose }) {
  const photo = photos[index];
  const closeRef = useRef(null);
  const leavingRef = useRef(false);
  const exitTimerRef = useRef(0);
  const [leaving, setLeaving] = useState(false);
  const step = useCallback(
    (delta) => {
      if (leavingRef.current) return;
      onIndex((index + delta + photos.length) % photos.length);
    },
    [index, onIndex, photos.length],
  );

  const requestClose = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) {
      onClose();
      return;
    }
    setLeaving(true);
    exitTimerRef.current = window.setTimeout(onClose, PHOTO_STORY_EXIT_MS);
  }, [onClose]);

  useEffect(
    () => () => window.clearTimeout(exitTimerRef.current),
    [],
  );

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") requestClose();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [requestClose, step]);

  // Focus the close button once on open; give focus back on close.
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  return createPortal(
    <div
      className={`photo-story${leaving ? " is-leaving" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
    >
      <button
        type="button"
        className="photo-story__scrim"
        aria-label={copy.close}
        tabIndex={-1}
        onClick={requestClose}
      />
      {/* The panel and its frame stay mounted; only the picture and the
          words inside are keyed, so a switch is a soft swap, not a flash. */}
      <div className="photo-story__panel">
        <figure className="photo-story__figure">
          <img
            key={photo.id}
            className="photo-story__img"
            src={photo.src}
            alt={photo.alt}
          />
        </figure>
        <div className="photo-story__text">
          <div className="photo-story__toolbar">
            <button
              type="button"
              className="vibe-detail__tool"
              onClick={() => step(-1)}
              aria-label={copy.prev}
              disabled={leaving}
            >
              <PrevIcon className="vibe-detail__tool-icon" />
            </button>
            <button
              type="button"
              className="vibe-detail__tool"
              onClick={() => step(1)}
              aria-label={copy.next}
              disabled={leaving}
            >
              <NextIcon className="vibe-detail__tool-icon" />
            </button>
            <button
              ref={closeRef}
              type="button"
              className="vibe-detail__tool photo-story__close"
              onClick={requestClose}
              aria-label={copy.close}
            >
              <CloseIcon className="vibe-detail__tool-icon" />
            </button>
          </div>
          <div key={photo.id} className="photo-story__words">
            <h2 className="photo-story__title">{photo.title}</h2>
            {photo.story.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="photo-story__para">
                {paragraph}
              </p>
            ))}
            {photo.song ? (
              <a
                className="photo-story__song"
                href={photo.song.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span aria-hidden="true">♪</span>
                {photo.song.title} — {photo.song.artist}
                <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
