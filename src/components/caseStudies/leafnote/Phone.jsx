// One phone screenshot. Highlights lift the real UI out of the screen:
// the screenshot dims and each marked region is re-drawn on top, slightly
// raised, so the eye lands on the part that matters (marks are % boxes).
export default function Phone({ src, alt, who, marks = [], tone, ratio }) {
  return (
    <figure className={`ln-phone${tone ? ` ln-phone--${tone}` : ""}${marks.length ? " has-pops" : ""}`}>
      <div className="ln-phone__screen" style={ratio ? { aspectRatio: ratio } : undefined}>
        <img src={src} alt={alt} loading="lazy" />
        {marks.map(([x, y, w, h], i) => (
          <span
            key={i}
            className="ln-phone__pop"
            aria-hidden="true"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: `${w}%`,
              height: `${h}%`,
              backgroundImage: `url(${src})`,
              backgroundSize: `${10000 / w}% ${10000 / h}%`,
              backgroundPosition: `${w >= 100 ? 0 : (x / (100 - w)) * 100}% ${h >= 100 ? 0 : (y / (100 - h)) * 100}%`,
            }}
          />
        ))}
      </div>
      {who ? <figcaption className="ln-phone__who">{who}</figcaption> : null}
    </figure>
  );
}
