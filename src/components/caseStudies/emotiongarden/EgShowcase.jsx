import CaseStudyVideo from "../CaseStudyVideo";

/**
 * Results gallery for a case-study section: large screen recordings and
 * stills, full width of the reading column, one short caption under each.
 * Clips play silently on a loop while in view (no controls), like a
 * moving picture rather than a player. `ratio` ("w / h") reserves the
 * frame before the media loads, so the page never jumps.
 */
export default function EgShowcase({ items }) {
  if (!items?.length) return null;

  return (
    <dd className="eg-showcase">
      {items.map((item) => (
        <figure key={item.src} className="eg-showcase__item">
          <div
            className="eg-showcase__frame"
            style={item.ratio ? { aspectRatio: item.ratio } : undefined}
          >
            {item.type === "image" ? (
              <img src={item.src} alt={item.alt ?? ""} loading="lazy" decoding="async" />
            ) : (
              <CaseStudyVideo
                src={item.src}
                poster={item.poster}
                controls={false}
                title={item.caption}
              />
            )}
          </div>
          {item.caption ? <figcaption>{item.caption}</figcaption> : null}
        </figure>
      ))}
    </dd>
  );
}
