import { NOTEBOOK_PHOTO } from "../../lib/photographyContent";
import useTouchPreview from "../../hooks/useTouchPreview";
import "./keepsakes.css";

const RINGS = 9;

/**
 * Spiral notebook strip (Away from the screen). At rest: frosted plastic
 * cover with the taped photo already faintly visible underneath. Hover:
 * the cover swings open over the coil and the photo comes clear. A click
 * opens the Photography page. Footer matches the Playground tile.
 */
export default function PhotoNotebookTile({ label, openLabel, onOpen }) {
  // Touch: first tap swings the cover open, second tap opens Photography.
  const preview = useTouchPreview();
  return (
    <article
      ref={preview.ref}
      className={`bento-tile keepsake-tile keepsake-tile--notebook${
        preview.previewing ? " is-previewing" : ""
      }`}
    >
      <button
        type="button"
        className="keepsake-tile__button notebook-tile"
        onClick={preview.guard(onOpen)}
        aria-label={label}
      >
        <span className="notebook-tile__stage" aria-hidden="true">
          <span className="notebook">
            <span className="notebook__paper notebook__paper--back" />
            <span className="notebook__paper notebook__page">
              <span className="notebook__snap">
                <img src={NOTEBOOK_PHOTO} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="notebook__tape" />
            </span>
            <span className="notebook__cover" />
            {/* Each ring carries its own punched hole, so wire and hole
                always line up. */}
            <span className="notebook__coil">
              {Array.from({ length: RINGS }, (_, index) => (
                <span key={index} className="notebook__ring" />
              ))}
            </span>
          </span>
        </span>

        <span className="keepsake-tile__footer">
          <span className="bento-tile__kicker">{label}</span>
          <span className="keepsake-tile__more">
            {openLabel}
            <span className="keepsake-tile__more-arrow" aria-hidden="true">
              →
            </span>
          </span>
        </span>
      </button>
    </article>
  );
}
