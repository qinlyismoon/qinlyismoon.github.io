import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import useQuietScrollbar from "../../hooks/useQuietScrollbar";
import useWindowChromeSide from "../../hooks/useWindowChromeSide";
import { COMMIT_URL, RELEASE_NOTES } from "../../lib/releaseNotes";
import { CloseIcon } from "./DockIcons";
import "./release-notes.css";

const COPY = {
  en: { title: "Changelog", close: "Close", commit: "See the code change on GitHub:" },
  zh: { title: "更新记录", close: "关闭", commit: "在 GitHub 查看代码改动：" },
};

/** Matches the detail overlay's closing fade. */
const CLOSE_MS = 300;

function formatDate(iso, isZh) {
  return new Intl.DateTimeFormat(isZh ? "zh-CN" : "en-US", {
    year: "numeric",
    month: isZh ? "long" : "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** The changelog behind the version number. It is the case-study sheet,
 *  narrower: same backdrop, frame, toolbar and motion, bottom left open
 *  because it scrolls. Opened with show(), not showModal(): a modal dialog
 *  sits above everything and would cover the dock, which stays in reach
 *  over case studies too. */
export default function ReleaseNotes({ language, onClose }) {
  const ref = useRef(null);
  const timer = useRef(0);
  const scrollRef = useRef(null);
  useQuietScrollbar(scrollRef);
  const [closing, setClosing] = useState(false);
  const chromeSide = useWindowChromeSide();
  const isZh = language === "zh";
  const copy = isZh ? COPY.zh : COPY.en;

  const { pathname } = useLocation();
  const openedAt = useRef(pathname);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.show();
    return () => window.clearTimeout(timer.current);
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    window.clearTimeout(timer.current);
    // Closing the dialog returns focus to the version number.
    timer.current = window.setTimeout(() => ref.current?.close(), CLOSE_MS);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented) close();
    };
    // The dock's icon for the page underneath: back to that page.
    const onClick = (event) => {
      if (event.target.closest?.('.site-dock [aria-current="page"]')) close();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("click", onClick);
    };
  }, [close]);

  // The dock can turn the page while this is open; the sheet goes with it.
  useEffect(() => {
    if (pathname !== openedAt.current) close();
  }, [pathname, close]);

  return createPortal(
    <dialog
      ref={ref}
      className={`vibe-detail__overlay release-notes${closing ? " is-closing" : ""}`}
      aria-labelledby="release-notes-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="vibe-detail release-notes__panel">
        <div className="vibe-detail__toolbar" data-chrome-side={chromeSide}>
          <div className="vibe-detail__toolbar-group vibe-detail__toolbar-group--chrome">
            <button
              type="button"
              className="vibe-detail__tool vibe-detail__tool--chrome vibe-detail__tool--close"
              onClick={close}
              aria-label={copy.close}
            >
              <CloseIcon className="vibe-detail__tool-icon" />
            </button>
          </div>
        </div>
        <div ref={scrollRef} className="release-notes__scroll quiet-scroll">
          <h2 id="release-notes-title" className="release-notes__title">
            {copy.title}
          </h2>
          {RELEASE_NOTES.map((note) => (
            <section key={note.version} className="release-notes__release">
              <h3 className="release-notes__version">
                <span className="release-notes__icon" aria-hidden="true">📅</span>
                v{note.version} — <time dateTime={note.date}>{formatDate(note.date, isZh)}</time>
              </h3>
              <ul className="release-notes__points">
                {(isZh ? note.pointsZh : note.points).map((point, index) => {
                  // Same order in both languages, so one list of commits.
                  const commit = note.commits?.[index];
                  return (
                    <li key={point}>
                      {point}
                      {commit ? (
                        <>
                          {" "}
                          <a
                            className="release-notes__commit"
                            href={`${COMMIT_URL}${commit}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${copy.commit} ${commit}`}
                          >
                            {commit}
                          </a>
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
