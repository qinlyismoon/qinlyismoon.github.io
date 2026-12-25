/** One arrow style for every Money Map flow: thin line, open chevron head. dir: right | down-right | up-right */
export default function Arrow({ dir = "right", className = "" }) {
  const paths = {
    right: { vb: "0 0 28 12", line: "M1 6 H25", head: "M20 1.5 L25.5 6 L20 10.5" },
    "down-right": { vb: "0 0 28 40", line: "M2 3 L25 36", head: "M18.2 34.2 L25 36 L25.4 29" },
    "up-right": { vb: "0 0 28 40", line: "M2 37 L25 4", head: "M18.2 5.8 L25 4 L25.4 11" },
  }[dir];
  return (
    <svg className={`mm-arrow mm-arrow--${dir} ${className}`} viewBox={paths.vb} aria-hidden="true">
      <path d={paths.line} />
      <path d={paths.head} />
    </svg>
  );
}
