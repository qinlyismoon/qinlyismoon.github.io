import FlowMediaRail from "./FlowMediaRail";
import CaseStudyVideo from "./CaseStudyVideo";
import "./case-study-clips.css";

/**
 * A row of short recordings in the same rail as flow screens: numbered
 * cards, caption under each, peek + edge fade when the set runs past the
 * measure. Used where clips are compared side by side (Sensor Prototypes:
 * five button logics) instead of stacking one tall embed per screen.
 *
 * clips: [{ src, title, caption }] — YouTube embeds or local mp4.
 * aspect: "portrait" (9:16 shorts, phone-width cards) | "landscape"
 * (16:9, two per row, no scroll).
 */
export default function ClipRail({
  clips,
  aspect = "portrait",
  numbered = true,
  compare = false,
  label,
}) {
  const landscape = aspect === "landscape";
  return (
    <dd className="case-study__screens-wrap case-study__clips-wrap">
      <FlowMediaRail
        className={`flow-media-rail--screens flow-media-rail--clips${
          clips.some((clip) => clip.notes?.length) ? " flow-media-rail--clips-notes" : ""
        }${
          landscape ? " flow-media-rail--clips-landscape" : ""
        }`}
        fit={landscape}
        compare={compare && !landscape}
        label={label}
      >
        {clips.map((clip, index) => (
          <figure
            key={clip.src}
            className="case-study__screen case-study__clip flow-media-rail__card"
          >
            <span className="case-study__clip-media">
              {/\.(mp4|webm|ogg)(\?|$)/i.test(clip.src) ? (
                <CaseStudyVideo src={clip.src} poster={clip.poster} title={clip.title} controls />
              ) : (
                <iframe
                  src={clip.src}
                  title={clip.title ?? clip.caption}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              )}
            </span>
            {clip.caption ? (
              <figcaption className="case-study__screen-caption">
                {numbered ? (
                  <span className="case-study__screen-index" aria-hidden="true">
                    {index + 1}
                  </span>
                ) : null}
                <span>{clip.caption}</span>
              </figcaption>
            ) : null}
            {/* Notes: what happens / what was observed, so the clip and
                its comparison read as one card instead of a table above. */}
            {clip.notes?.length ? (
              <dl className="case-study__clip-notes">
                {clip.notes.map((note) => (
                  <div key={note.label}>
                    <dt>{note.label}</dt>
                    <dd>{note.text}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {clip.tag ? <span className="case-study__clip-tag">{clip.tag}</span> : null}
          </figure>
        ))}
      </FlowMediaRail>
    </dd>
  );
}
