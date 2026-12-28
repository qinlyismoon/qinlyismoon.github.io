/**
 * The dock's icon set, drawn as one family instead of borrowed from two
 * icon libraries (whose corners and line styles didn't match).
 *
 * Shared rules, on a 24-unit grid:
 *   - one stroke weight (1.8) — the same line as the dock's +/− button;
 *   - round line ends and round joins everywhere;
 *   - every corner uses the same radius (2.5), every shape is soft;
 *   - each glyph sits in the same 17 × 16 optical box, centred.
 */
const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function Glyph({ className, children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
      {...STROKE}
    >
      {children}
    </svg>
  );
}

/** A house with a soft roof, rounded base and an arched door. */
export function HomeIcon({ className }) {
  return (
    <Glyph className={className}>
      <path d="M4.5 10.6 11 5.3a1.6 1.6 0 0 1 2 0l6.5 5.3V18a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 18Z" />
      <path d="M10 20.5v-3.8a2 2 0 0 1 4 0v3.8" />
    </Glyph>
  );
}

/** Four tiles — the projects grid. */
export function ProjectsIcon({ className }) {
  return (
    <Glyph className={className}>
      <rect x="4" y="4" width="6.8" height="6.8" rx="2.5" />
      <rect x="13.2" y="4" width="6.8" height="6.8" rx="2.5" />
      <rect x="4" y="13.2" width="6.8" height="6.8" rx="2.5" />
      <rect x="13.2" y="13.2" width="6.8" height="6.8" rx="2.5" />
    </Glyph>
  );
}

/** A board on an easel, with a line of writing. */
export function TeachingIcon({ className }) {
  return (
    <Glyph className={className}>
      <rect x="3.5" y="4" width="17" height="12" rx="2.5" />
      <path d="M7.5 8.5h5M7.5 11.5h8" />
      <path d="M9 16l-1.5 4.5M15 16l1.5 4.5" />
    </Glyph>
  );
}

/**
 * Settings as two sliders (round knobs on round tracks) rather than a
 * toothed gear, so it shares the set's soft language. When the panel is
 * open the knobs slide across — the button's own "open" state.
 */
export function SettingsIcon({ className }) {
  return (
    <Glyph className={className}>
      <path d="M4.5 8h15M4.5 16h15" />
      <circle className="dock-icon__knob dock-icon__knob--a" cx="9" cy="8" r="2.4" fill="var(--dock-chrome, #fff)" />
      <circle className="dock-icon__knob dock-icon__knob--b" cx="15" cy="16" r="2.4" fill="var(--dock-chrome, #fff)" />
    </Glyph>
  );
}

/* Round tool buttons (case-study toolbar, photo story, desk close) use the
   same family, so ×, expand and the arrows share one line weight. */

export function CloseIcon({ className }) {
  return (
    <Glyph className={className}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </Glyph>
  );
}

export function PrevIcon({ className }) {
  return (
    <Glyph className={className}>
      <path d="M14.5 5.5 8 12l6.5 6.5" />
    </Glyph>
  );
}

export function NextIcon({ className }) {
  return (
    <Glyph className={className}>
      <path d="M9.5 5.5 16 12l-6.5 6.5" />
    </Glyph>
  );
}

/** Four corners: pointing out to expand, turned in to shrink. */
export function ExpandIcon({ className, expanded = false }) {
  return (
    <Glyph className={className}>
      {expanded ? (
        <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
      ) : (
        <path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M4 15v3.5A1.5 1.5 0 0 0 5.5 20H9M15 20h3.5a1.5 1.5 0 0 0 1.5-1.5V15" />
      )}
    </Glyph>
  );
}
