# Website design system

> The durable design language lives in `DESIGN_LANGUAGE.md` (v1.0) —
> philosophy, tokens, layout, components, writing, motion, illustration,
> and component evolution. This file is the working spec that implements
> it; when the two disagree, the Language wins for new work.

This is the shared visual foundation for Home, Desk, Timeline, and future
project pages. Page layouts may differ, but they should use the same tokens and
primitives.

## Typography

Three type roles, each filled by the active type voice:

- Type voices (Settings → Type): two named presets on `data-type-voice`,
  not a font picker. A voice only fills the three roles below (plus the
  reading rhythm tokens); rules elsewhere pick a role, never a typeface.
  **Serif** (`serif`, default): Zalando Sans for UI and reading, STIX
  Two Text at regular weight for headings and pulled quotes. **Sans**
  (`geometric`, id kept from earlier versions): self-hosted `Urbanist`
  (`public/fonts/Urbanist/`) in every role, with long-copy rhythm opened
  slightly (`--reading-letter-spacing`, `--reading-line-height`,
  `--weight-reading-title`) so it does not read as packed or flat. A
  saved `editorial` (retired in v2.5.2) falls back to the default.
  Switching is stored with the other site settings and applied before
  paint.
- Every role stack names a Chinese face after its Latin face (PingFang /
  Hiragino / YaHei / Noto Sans SC for UI and reading; Songti / Noto Serif
  SC for the serif display), so a voice holds in 中文 too.
- Home identity (name + intro + links) shares `--content-max-width` with
  Selected Work — never a separate `80ch` / `720px` cap that drifts
  with a face's `ch` metric.
- UI: `--font-ui` — navigation, sidebar, buttons, labels, metadata, and
  Desk object labels/tooltips.
- Reading: `--font-reading` — the `body` base font; long-form copy,
  intros, captions, case-study text.
- Display: `--font-display` — headings and pulled quotes. Which classes
  are headings is declared once, in the display-role `:is()` list at the
  top of `styles.css`; a new heading class joins that list (in Serif the
  list also settles headings at regular weight, -0.01em).
- Mono: `--font-mono` (`JetBrains Mono`) — code, data, and technical labels.
- Handwritten: `Caveat` — reserved for the logo only, never for UI or body.
- Display: `--type-display`, used once for a page-level introduction.
- H1: `--type-h1`, used for page titles — except the Log page title,
  which is serif at `clamp(1.75rem, 3vw, 2.5rem)` (see the Log journey
  section).
- H2: `--type-h2`, used for section titles.
- Card titles (e.g. vibe grid cards): sans/medium at `1.125rem` — one step
  below section titles so cards never compete with section headings.
- Body: `--type-body`, used for reading text and controls.
- Editorial reading: `--type-reading` (`clamp(1.125rem, 1.55vw, 1.35rem)`),
  shared by the Home introduction and About narrative. Page identity must
  not create a second body-copy scale.
- Caption: `--type-caption`, used for metadata and secondary labels.
- Weights: regular (`400`) and medium (`600`) only.
- Short editorial statements (1-3 lines, e.g. home intro bio/statement)
  use `text-wrap: balance` so line breaks stay even and no single word is
  left orphaned on its own line. Long-form paragraphs do not use it.
- Document pages (Log, Case Studies) never scroll horizontally.
  Decorative bleed (e.g. the journey visuals strip, collage fireworks and
  rotated cards) uses `overflow-x: clip`, never `auto` — no swipeable blank
  areas. `.version-history-layout` is the single scroll surface
  (`overflow-x: clip`, `overflow-y: auto`); its outer
  `.app-content-layer--history` stays `overflow: visible` so there is never
  a nested scroll container. (Desk is the exception: its camera viewport
  pans horizontally by design.)

## Spacing and layout

All spacing uses the 8pt tokens `--space-1` through `--space-12`.

- Page width: `--page-max-width` (`1200px`).
- Reading width: `--content-max-width` (`760px`).
- Page margins: `--page-gutter`, responsive from `24px` to `64px`.
- Section spacing: `--section-space`, responsive from `64px` to `112px`.
- Grid: 12 columns with `--grid-gap` (`24px`).

## Color

Use only these semantic tokens in interface and editorial components:

- `--color-background`
- `--color-surface`
- `--color-text`
- `--color-text-strong` (strongest text voice, reserved for the case-study
  detail title; `#000000` in light mode, `#ffffff` in dark — never hardcode
  a raw black/white for text, always go through the token)
- `--color-text-secondary`
- `--color-divider`
- `--color-accent`

Dark mode redefines the same six roles. Photographs and the Desk illustration
are content, so their intrinsic colors are not treated as interface colors.

**Theme fade.** Toggling dark/light mode eases every painted surface
together — one calm breath, never a boundary between animating
and snapping layers. `toggleTheme` (AppSettingsContext) adds a
transient `.theme-fading` class to `<html>` (removed after 400ms;
skipped under `prefers-reduced-motion`); while it is present,
`background-color` / `border-color` / `color` / `fill` / `stroke` /
`stop-color` / `stop-opacity` ease site-wide — gradient stops
included, so the Desk window sky and lamp beams never snap ahead of
the surfaces around them. Text color eases on the same clock: an
earlier iteration snapped text to its final color (glyph
re-rasterization was suspected of shimmering), but the snap made
every text-bearing region — the sidebar, the nav band, the Log
principle pills — change ahead of its ground and read as a leading
rectangle; the boundary was the text, not the surfaces. A brief
mid-fade softening of contrast is the accepted cost of one clock.
Transform and opacity are excluded so hover nudges and motion
keep their own timing. Duration is a variable
(`--theme-fade-duration`, default 350ms), and the contract is one
clock: the Desk scene background (`.desk-layout`) and the room-dim
overlay (EffectLayer, Framer Motion on the same cubic-bezier) run
the same 0.35s ease as the chrome — a layer on its own clock or
easing reads as a lagging rectangle with a visible boundary
mid-switch. The room-dim rect (`.desk-scene__room-dim`) is excluded
from the CSS hammer entirely: Framer Motion drives its opacity per
frame and a CSS transition on top judders. Gradient backgrounds
cannot interpolate, so a theme-dependent gradient surface crossfades
instead: light and dark stacks ride `::before` / `::after` opacity on
the same 0.35s ease over a solid `--color-background` ground (the
collage board pattern), with `site-chrome.css` preserving the opacity
transition while `.theme-fading` is on. Elements whose theme change
is an `opacity` / `filter` shift rather than a paint color — the
board's mountain, fireworks, snowboard and paper props dimming in
dark mode — declare the same 0.35s ease on those properties, likewise
preserved under `.theme-fading`, so nothing inside a crossfading
surface snaps while it fades.

**Dark-mode ground.** In dark mode the Desk scene shares the page
background (`--scene-background` = page bg, set by SiteShell) and the
room dim is neutral — sidebar, nav band and scene read as one ground.
The palette's warm `bgNight` is never used as a page ground, otherwise
a warm/neutral seam appears against the sidebar.

## Components

Shared React components live in `src/components/shared/DesignSystem.jsx`:

- `Section`
- `Divider`
- `Button`
- `Link`
- `Card`
- `Tag`
- `ProjectPreview`
- `Status`

Components accept `className` for composition, but color, type, spacing, border,
and focus behavior should continue to come from the shared tokens.

`Status` is value-driven: location, weather, availability, and an
optional role can change without changing its layout. Local time updates from
the shared local-time utility (`src/lib/useLocalTime.js`), which follows the
viewer's local timezone — no fixed timezone.

The green availability dot is a live-status signal. It breathes slowly over
`4.8s` through a restrained opacity change and a maximum `3px` soft ring; it
never changes layout or competes with the label. Reduced-motion mode renders
the dot fully visible and static.

On mobile, Navigation and Settings form one header row with a shared `46px`
vertical frame and optical center. Navigation remains primary at
`0.8125rem`; Settings remains secondary at `0.75rem`, but every Settings item
has a minimum `44px` touch target. The portalled header wrapper does not accept
pointer input, so both the navigation bar and the mobile Settings region must
explicitly restore `pointer-events: auto`.

The initial loading screen is part of the theme system, not a neutral pre-app
surface. Before first paint, `index.html` reads the same
`phoebe-site-settings` value used by `AppSettingsContext` and applies
`data-theme` to the root. Loader background, text, and logo treatment use
theme-specific semantic variables (`#f7f7f5` / `#20201f` in Light;
`#171717` / `#f2f2f0` with an inverted mark in Dark). This prevents a light
flash before a saved Dark session and keeps loader and application palettes
continuous.
The loader follows the 8pt grid: its identity mark is `56px` wide and its
status copy uses the system body size (`16px`, regular sans, `1.5` line-height,
`0.01em` tracking). It may feel present during initialization, but must remain
quieter than page headings.

The browser-tab favicon uses the original transparent PNG identity mark. It
has no container, background fill, color reversal, or artificial stroke
expansion, keeping it consistent with the handwritten mark used in the page.

## Global page layout

`PageSkeleton` in `GlobalPageLayout.jsx` defines the website-wide page skeleton: the persistent top
navigation remains outside the frame, while every route supplies contextual
metadata to a left Context Column and its own content to the main region.

The Context Column uses one shared width, left margin, type treatment, and
vertical rhythm on every desktop route. It is the first column of the page grid,
not a card: it has no independent background, border, radius, or shadow.
`PageSkeleton` owns the outer top, left, bottom, and column spacing so individual
routes cannot shift the grid.

`PageContent` is the shared flexible second column. It resets route-level outer
margin and padding and establishes the common content baseline. Home and Version
History begin on that baseline; Desk uses the same region as the boundary for
its independent workspace canvas.

The site background is the neutral documentation layer. Desk applies its warm
environment only to `global-page-layout__main--desk`; the Context Column remains
on the same neutral layer and at the same coordinates as every other chapter.

Desk environment values are derived in `useDeskEnvironment`. Time-based night
darkens only the window sky (WindowLayer owns its night colors: dark gradient,
moon, stars); the room, objects, and scene background never change with time.
The full dark scene applies only when the user toggles dark mode. Lamp
interaction updates both the rendered light and Context Column status —
the status value swaps through a stable `<LiveValue>` span
(`.context-metadata__value`) that fades out, swaps text at the
midpoint, and fades back in (~240ms), so live state arrives as one calm
motion instead of blinking. (Keying the span on its text removed the
old value in the same frame the new one started at opacity 0, which
read as a flicker.) A quiet fade-and-rise still plays on first mount.
All time surfaces (sidebar Current time, ClockObject hands, clock tooltip)
read the same local-time source so they never diverge.

Page metadata lives in `src/lib/pageContext.js`. Home, Desk, Log, and
Case Studies can change their values independently without changing the
column structure. The Context Column is informational,
not navigational, and owns the shared contact links.

The home page closes with a single versioned copyright line (`.home-copyright`,
`© 2026 Longyue Qin · v3.4.7`) after the work index. It is set in the sidebar
label voice (12px/500/secondary) and aligned to the documentation content
width — a quiet colophon, never a footer bar. It is language-neutral, so
it lives directly in `HomeIntro.jsx` rather than the localization copy.
The copyright stays in document flow with one `--space-4` gap after the final
project section, preventing a false empty footer region. Home is a scrolling
portfolio index on every viewport.

On desktop, the Home sidebar keeps `Current location` first and `Open to
opportunities` directly below it. Project hover appends `Project role` and
`Timeline` after both persistent items; it never inserts project information
between them or replaces them. On mobile the sidebar is absent, so cards do
not depend on hover metadata for comprehension.

Between the Home introduction and `Selected Work`, one continuous editorial
thread replaces the conventional horizontal divider. It begins at the main
content column — never inside or across the sidebar — and continues through
the content canvas as a restrained organic curve (`1.15px`, muted accent
green). A quiet but legible Caveat annotation (`1rem` desktop) sits near the
80% point above the stroke. The thread is narrative continuity, not
decoration: no icons, illustrations, repeated lines, or UI container treatment
may be added. Its Bézier path breathes between two nearly identical curves on
a slow `16s` ease-in-out loop; vertical change stays within a few pixels so it
feels alive without reading as a wave. Reduced-motion mode keeps the authored
curve static. On mobile, the same line contracts to the content bounds. The
line and its handwritten note live in the same in-flow marker; do not portal
or independently position them, because mobile scroll must never change their
relationship.
Because inactive route layers remain mounted, the thread is explicitly hidden
whenever `body[data-page]` is not `home`; it must never bleed into About or
Desk.

Desk archive windows inherit the active theme context. In particular, the
Design Journey timeline must apply the same dark-mode text, rail, node, and
reflection tokens used by its original About implementation; light-theme ink
values must never appear inside a dark archive window.

Desk keeps the authored scene at its natural 1.5× scale on mobile. Its
viewport is a horizontally pannable camera, not a fit-to-width thumbnail.
The inspiration board and design timeline are wall-mounted scene objects;
both open document windows using the Vibe Coding detail-modal grammar.
The overlay is the only vertical scroll surface; the white modal window
never draws an inner scrollbar. New Desk objects must occupy non-overlapping
visual and hit-area regions at the authored scene scale.

Desk object affordance contract: every clickable scene object must expose a
plain-language hover/focus label naming the object and the resulting action.
Placement is one rule for every object: left-aligned to the object and just
above it (`labelOffset` ≈ `{ x: 0, y: -9 }`), so a caption never lands on a
neighbouring object (v2.1.2: the Design Journey label moved from the left of
the note, where it crossed the inspiration board's gap, to this position).
The label reuses `.desk-scene__label` — the same sans caption size, regular
weight, muted color and fade used by Portfolio and MFA Thesis — rather than
introducing an HTML tooltip style. Archive entries name the object only; they
do not add instructional copy.
When an existing decorative prop can carry the meaning, upgrade that prop
instead of adding a competing object. In v2.1.0 the wire-grid note is the
Timeline entry; it is not duplicated elsewhere in the room.

The Home copyright is a content-column colophon, not part of the sidebar
control dock. It aligns horizontally with the work column and follows the
last card at the parent layout's standard `--space-4` gap; it does not force
an unrelated baseline alignment with the sidebar controls.

### Site chrome: Document Controls (Layout Blueprint v2.0, 2026-10-01)

Navigation and system status are one layer — **Document Controls** — in one
visual language: controls embedded in the document, never floating
above it. No pills, no heavy backgrounds, no blurred capsules, no
iOS-style segmented controls. The visual hierarchy is always: content
first, then the sidebar, then Document Controls. Chrome orients; it
never competes with the work.

- **Editorial tabs** (`TopNavigation.jsx`, `.site-nav` / `.site-nav__item`).
The four sections — Home, Case Studies, Desk, Log — are text tabs on a
hairline baseline, per the blueprint's Navigation States: no pills, no
radius, no fill. Each tab keeps a fixed slot across languages: it stacks
its visible label over a hidden ghost twin of the other language's
label in the same grid cell (`.site-nav__label` /
`.site-nav__label--ghost`, the ghost `aria-hidden`), so the tab always
sizes to the widest EN/ZH label and switching languages never moves
the tabs or the baseline's right edge; even `16px` side padding keeps
the rhythm steady. Tabs are 50px (`46px` on mobile) with `0.875rem` / 500 sans
(`0.8125rem` on mobile). Inactive tabs are bare secondary text;
hover warms them with a pale green wash (`color-mix` 12% accent).
The active tab is primary text with a **2px accent underline** laid
exactly over the baseline (`::after`, `bottom: -1px`) — the hairline
thickens and turns green beneath the current chapter.
`aria-current="page"` marks it; the 2px `var(--color-accent)`
keyboard-focus ring is unchanged.
- **Nav header band (system-wide).** The fixed tab row is its own header
section on every page: a solid `var(--color-background)` band from the
viewport top through the tab baseline plus `var(--space-2)` of breathing
room (`.viewport-top-nav` in `site-chrome.css`). Scrolling content slides
cleanly underneath instead of showing through the tabs; at rest the band
is the same ground as the page, so it reads as no band at all. Its bottom
edge lands where the sidebar panel begins. On Desk it additionally stays
below the floating close button (`body[data-page="desk"]` keeps
`z-index` 190 vs 200). The home page's folded paper corner floats above
the band (`.paper-stage-decoration`, `z-index` 220 vs 210) so the corner
stays visible where the band runs under it. The Desk state holds through
the fold-back close: `data-page` (and the sidebar metadata) becomes the
return page only when the peel lands, never at the close click, so the
band keeps its ground for as long as the scene is still on screen behind it.
- **Anchoring.** The tab row sits above the main content on every
page, its left edge aligned to the content column
(`--viewport-page-padding + --context-column-width +
--page-layout-gap`; `--space-3` on mobile where the grid collapses to
a single column) — the same anchor on document pages and on the
full-bleed Desk scene. Chrome placement is a system rule, never a
per-page exception.
- **System status** (`SystemStatus.jsx`, `.system-status`) — `EN ·
Settings`: language plus one Settings control, separated by a middle dot
on every viewport (desktop sidebar dock and mobile header alike). See
"Settings (v2.1.2)" below. Items are `0.75rem` / 500 / secondary text;
hover follows the link rule (accent plus a `3px` nudge, `160ms ease`).
Rendered inside `ContextColumn` and the mobile header.
- **Radius discipline.** The chrome uses only the site radius family:
`0` everywhere in the chrome — the underline active state needs no
radius at all. No other radii.
- **Tab continuity.** The active underline is one persistent indicator,
  not a separate line painted by each tab. It moves with the shared
  **sliding-indicator motion** (`src/hooks/useSlidingIndicator.js`, see
  "Underline voice and motion" below); reduced motion changes it
  instantly.
- Both use theme-aware tokens (`--color-text`,
`--color-text-secondary`, `--color-divider`, `--color-background`,
`--color-accent`) so light and dark mode come for free.
- Rules live in `src/site-chrome.css`, imported in `App.jsx` after
`styles.css` (and after `journey-version-tags.css`) so they win the
cascade. The legacy `.top-navigation*` capsule selectors in `styles.css`
are dead — they no longer match any rendered element — and are pending
removal on a styles.css cleanup pass, together with the now-unused
`nav*` / `control*` color tokens in `src/lib/theme.js`.

### Context Column is a fixed information panel

The Context Column is a stable information panel, not flowing content. It
fills the viewport below the top nav
(`min-height: calc(100vh - var(--context-column-top))`) and is organized
top to bottom:

- Identity (handwritten logo at `56px`, name, roles on one line, and contact links as one visual unit) — `232px`, fixed from the panel top, with generous internal whitespace (`32px` above the logo, `24px` logo→name, `16px` name→roles) so the logo reads as a signature
- Page metadata — `336px` (fixed on every page; content stays top-aligned)
- Flexible spacer — absorbs viewport height, never less than `48px`; empty, never styled, never filled with extra information
- System status (language / theme / sound as quiet text states) — auto height, floating above the panel bottom with `24px` of breathing room

Identity and metadata keep fixed heights; only the spacer flexes, so
divider positions are identical across pages at the same viewport size.
- Shared width — `280px` (`--context-column-width`, 35×8, on the 8pt grid). Both page grids pair the
  column with `minmax(0, 1fr)`, so the content column shifts right
  automatically — one token, all pages inherit. On mobile the fixed
  width resets to `auto` so the column never overflows small screens.
- Top anchors: the persistent panel anchors directly to the safe area below
  the top nav (`--context-column-top: var(--viewport-safe-top)`), while
  document content keeps one extra spacing token of breathing room
  (`--page-shell-top`). Panel and content have distinct, named top anchors
  instead of sharing one; never nudge the panel with ad-hoc padding.

There is no divider between the logo and the name: logo, name, roles, and
contact links read as a single identity block. Dividers sit at fixed
positions below it; only the
content inside each region changes between Home, Desk, Case Studies, and
Log. Availability renders as a single line inside the metadata
region so it can never push the dividers out of place. New fields must live
inside the metadata region and must fit the fixed height — never move the
dividers. If interests need to return later, prefer tags
or chips over small body text.

The two roles are parallel professional identities joined by an ampersand
("Design Engineer & Product Designer", one line): they share one type
treatment (`--type-caption`, `--color-text-secondary`) and must never be
set at different sizes.

Contact links live inside the identity block as one quiet text line — words
separated by middle dots (`Email · GitHub ↗ · LinkedIn ↗`), no label.
They follow the design-system Links rule: the `.ds-link` underline voice
(faded accent underline; hover deepens it), and the external-link arrow
`↗` on destinations that open a new page — never a plain `→` for an
external destination. `mailto:` opens no page, so Email carries no arrow.
Hover follows the design-system link hover: accent color plus a rightward
nudge (see below). The Lucide contact icon system (`LuGithub`,
`LuLinkedin`, `LuMail`) was retired 2026-10-01: text links fit the
editorial typography language and lighten the panel.

Link hover is a design-system rule, unified 2026-10-01: hover/focus turns
the link accent green **and** nudges it right — block rows (homepage
explore items) shift with `padding-left: var(--space-1)`; inline links
(homepage contact links, sidebar contact links, metadata directory links,
`View all work`)
nudge with `translateX(3px)`; the whole card (frame included) nudges
with `translateX(3px)` on card hover/focus. `160ms ease`. One perceived
effect, the technique fits the context. On cards the whole card moves —
the card is the interactive unit, like an explore row — and a transform
never disturbs the grid: siblings stay put, only the hovered card paints
3px to the right.

### Sidebar information architecture and type system

The sidebar is a persistent status panel. It answers who I am, where I am,
and what I'm currently doing; the right side owns page content and
storytelling. Labels describe status, never metadata — the panel reports
the current state of the person and the workspace, not file attributes.
Labels use one controlled vocabulary only:

- `Current ...` / `Last ...` / `Project ...` / `Open ...`

Never mix in other systems (`Based in`, `Version`, `Focus`, `Info`, `Library`,
`Links`). Page metadata lives in `src/lib/pageContext.js`:

- Home: `Current location` / `Columbus, Ohio`; `Open to opportunities`
- Case Studies: `Project role` / `Design Engineer`; `Timeline` / `Selected Work`
- Desk: `Current time` (live) / `Current weather` (live) / `Current status`
  (live lamp state) — everything here reflects the current workspace state
- Log: `Current chapter` / `Designing in the Age of AI`; `Last updated` /
  `September 2026` — the Log is an ongoing record of thinking, so the
  sidebar reports status (the current chapter of the journey), never
  version metadata

One type system applies to every page:

- Labels: `12px`, weight `500`, `--color-text-secondary`
- Values: `17px`, weight `600`, `--color-text`
- Label -> value gap: `7px`; item gap: `var(--space-2)` — identical on all pages
- Dividers stay aligned because region heights never change

Layout, spacing, section heights, typography, and alignment are identical
across Home, Case Studies, Desk, and Log. Only the content
changes, so the left panel always reads as the stable information area.

### Folded paper corner is a page-level decoration

The folded paper corner belongs to the Home page canvas, not to the reading
content. In `PaperPeelStage` it renders in `.paper-stage-decoration`, a
decoration layer portaled to `document.body` via `ViewportPortal` — a sibling
of the sidebar and reading content, never inside the reading container. The
layer is `position: fixed; inset: 0` with the corner at `top: 0; right: 0`, so
it is anchored to the top-right corner of the viewport on every screen size
and no ancestor positioning can shift it. It must never overlap the main
text. The peel animation measures the corner's position relative to the mask
(`--home-fold-top`) so the clip-path notch always aligns with the corner;
moving the corner requires keeping that measurement in sync.

### Desk is a layered scene, not a single illustration

The Desk page composes a scene from independent layers in paint order:

Temperature is always Celsius. The desk weather label has one source of
truth: `useDeskEnvironment().weather.label` — SiteShell overrides the
pageContext static weather value with it at runtime, so edit the hook
(`src/hooks/useDeskEnvironment.js`), never the static value.

```
Desk Page
├── Sidebar (fixed)
├── Navigation (fixed)
└── Right Scene
    ├── Scene Background (page background, no illustration backdrop)
    ├── Wall Layer (non-interactive)
    ├── Window Layer (independent; supports rain/snow/sunrise/sunset)
    ├── Shelf Layer (shelf + plant + clock only)
    ├── Desk Layer (desktop + drawers + legs only)
    ├── Object Layer (independent interactive components)
    ├── Effect Layer (glow, shadow, reflection, ambient light only)
    └── Interaction Layer (invisible; hover/click/drag/keyboard/hit areas)
```

- The page owns the background; the illustration holds no large backdrop rect.
- Visible interactive objects are independent components, never one giant SVG.
- The Effect Layer contains only light and atmosphere, never physical objects.
- The Interaction Layer is visually invisible and owns all hit areas.
- Night darkens only the window sky (WindowLayer owns night colors: dark
  gradient, moon, stars); the room, objects, and background never change with
  time. The full dark scene applies only on user dark-mode toggle.
- Home and Desk share the PaperPeelStage container: both use the
  `shared-layout--desk` layout so switching views never shifts the layout.
  The sidebar keeps its spacing via margins; the home reading content gets
  its padding back inside the peel mask.
- System spacing rule (no page-by-page tweaks): `.shared-layout__grid` never
  owns padding. The sidebar owns its spacing via margin; each content layer
  (`.app-content-layer--history`, `.app-content-layer--library`,
  `.home-layout`) owns its internal padding; Desk is full-bleed. The first
  grid column is `calc(var(--context-column-width) +
  var(--viewport-page-padding))` so the sidebar's left margin never
  overflows and the fixed `var(--page-layout-gap)` between sidebar and
  content is always preserved. Switching `page` therefore never changes the
  grid geometry, so peel transitions from any page never shift content.
- Wall elements never occlude each other: the wire grid (WallLayer) and the
  window (WindowLayer) sit side by side with a clear gap. Speaker and camera
  hang on the grid, clear of the window.
- Fold / close navigation (system-level rule, not per-page): the paper fold
  (enter Desk) is visible on every page except Desk — Home, Case Studies,
  Log — and clicking it ALWAYS plays the same peel-open expand
  effect, no matter which page it was clicked from. The peel over-layer
  renders the source page's content (via `renderPeelOverLayer` in SiteShell),
  so entering from Case Studies / Log peels that page directly —
  Home never flashes in between. The close button appears only on Desk and
  returns to the page the user came from (`deskReturnRef` in SiteShell).
  Returning to Home plays the peel-close; returning to Case Studies /
  Log crossfades directly. When the peel-open completes, the paper
  over-layer holding the source page fades out over 0.28s
  (`.paper-layer--over-fading` in PaperPeelStage) instead of unmounting
  the instant the animation ends. The top-nav Home button always goes
  to Home, never to the fold source.

### Desk responsive: camera, not shrink

The workspace behaves like a camera looking into a room. The scene keeps
its authored viewBox and renders at a base scale (`DESK_SCENE_SCALE` in
`src/lib/deskLayout.js`, currently `1.5`); narrow viewports pan
horizontally across it instead of shrinking it. Object sizes are tuned in
this one constant — never per object.

- `.desk-scene__viewport` is the camera: `overflow: auto` with safe centering.
- Mouse users drag to pan (drag-to-scroll in `DeskLayout`, 4px movement
  threshold; the release click after a real drag is suppressed so panning
  across the lamp can't toggle it by accident); touch and pen keep their
  native scrolling. Grab/grabbing cursor on the viewport.
- `.desk-scene__stage` uses `margin: auto` so it centers when the viewport is
  larger and stays scrollable when it overflows.
- `DeskLayout` centers the viewport on mount and resize; it never scales the
  artwork below the base scale.
- On mobile the stage aligns to the viewport's top-left (`margin: 0`) so Desk
  begins on the same content baseline as Home and About. The canvas pans
  horizontally at its authored scale; it is never vertically centered inside
  a tall phone viewport.
- Touch activation uses a short tap gesture (maximum 8px travel) on SVG
  controls. Horizontal drags remain camera panning and must not activate an
  object.

### Desk hover labels and tooltips share one face

SVG object labels (`.desk-scene__label`) and HTML portal tooltips
(`.workspace-tooltip__line`) use the same type: `var(--font-ui)`,
`--type-caption`, weight regular, `0.01em` letter-spacing. Tooltips portal
to `document.body` and position from `getBoundingClientRect`, so they track the
scene while the viewport scrolls.

### Case Studies page

The Case Studies page is a document page (no horizontal scroll) with three
sections, in this order:

1. **Selected Work** — a short note, a responsive card grid (`.vibe-grid`)
   of case studies, and the "View all work ↗" exit link.
   Every document page shares one reading width: Home's column joins
   About and Teaching at `--content-max-width` (760px), so the grid —
   `auto-fill` at a 22rem minimum — seats two cards per row on
   desktop and falls back to one column by itself when the measure
   is unavailable (no column-count media queries). Cards in a row
   share one height and pin their tag chips to the card foot, so
   English and Chinese descriptions of different lengths still align.
   Selected-work cards reuse the vibe card visual system (`.ds-card`
   treatment, quiet accent-border hover, 1.125rem/medium titles, serif
   descriptions, rectangular chip tags). A card opens the native detail
   whenever the project carries native content (`detail` /
   `detailSections`) or a `liveUrl`; only projects with neither keep
   the external-link form — the whole card an anchor opening the
   Notion page in a new tab, the title carrying a quiet secondary ↗.
   The thumbnail is optional: when
   artwork is provided it renders in the 16:10 block with the same image
   error fallback as vibe cards; when missing, no thumbnail block renders
   at all — never an empty placeholder.
   Hovering/focusing a card swaps the sidebar metadata to its role and
   timeline (missing values are skipped, never blank rows). Button cards
   and link cards share one card-surface base
   (`.vibe-card__button, .vibe-card__link`) — never two copies of the
   hover/focus treatment.
2. **Research & Craft** — two parallel practices, not research→craft:
   co-design research and procedural Houdini motion. Same card grid and
   native detail grammar as Selected Work. Order matches the title:
   Whose Dreams → Procedural Animation. Section note states the parallel
   explicitly. Procedural cards may use a looping clip; co-design uses a
   still research photograph. Film and study reels live in native detail.
3. **Vibe Coding** — a responsive card grid (`.vibe-grid`) of interactive
   projects. Each card (`.vibe-card`) shows a 16:10 thumbnail, title
   (sans), one-line description (serif, secondary), and quiet category
   tags.
   Thumbnails are animated GIFs, not static images — motion is the only
   way to convey what an interactive piece feels like. Clicking a card opens a native detail modal (`.vibe-detail`), never a
   direct external jump: the modal keeps portfolio context (background,
   the driving question, visual language, interaction, process) and offers
   a primary "Visit live site" action plus a secondary "Project notes"
   link. The modal closes on overlay click or Escape.

Type roles follow the three-face system: card/detail titles in sans
(1.125rem/medium — one step below the --type-h2 section titles, so grid
cards never compete with section headings), descriptions in serif, tags
in the sidebar label voice (sans 12px/500/secondary). Tags are quiet
rectangular chips: a `--color-background` block with 4px radius (half the
card radius) and token-derived padding — rectangular, never pills, and
never the mono/data voice. Detail sections use the shared reading primitives (see "Reading
primitives" below) — no detail-only type; the detail
title is the single strongest text voice in the view and uses
`--color-text-strong`. Both detail actions open external pages, so both
carry the external-link arrow: "Visit live site ↗" (primary) and
"Project notes ↗" (secondary) — never the plain → for an external link. Cards follow the shared `.ds-card` treatment: `8px` radius,
divider border, surface background — and the hover stays quiet:
border-color shifts to the green accent (`--color-accent`) only, never
lift (`translateY`) or drop shadow. Thumbnail fallbacks use
surface/secondary tokens, never raw hex colors. Card buttons carry the
system `:focus-visible` treatment (2px accent outline, 3px offset).

In its default state the sidebar's Page Metadata region is a small
directory of the page's sections, headed `Project Collection`: three links
(`Selected Work`, `Research & Craft`, `Vibe Coding`) in the value type
treatment (17px / 600),
stacked with the standard item gap. Hover is quiet — accent color only, no
underline, matching the card hover language. Clicking a link smooth-scrolls
its section into view (`scrollIntoView`, honoring `prefers-reduced-motion`);
sections carry `scroll-margin-top: var(--viewport-safe-top)` so titles clear
the fixed top nav. Hovering (or keyboard-focusing) a vibe card temporarily
replaces the directory with that project's role and timeline (values come
from the project's `role`/`roleZh`/`timeline` fields; labels stay on the
controlled pageContext vocabulary). The swap remounts with a vertical slide
(`metadata-slide-from-below`), distinct from the horizontal tab-navigation
slide, and clears on mouse leave, modal open, or page change. State travels
through `SidebarOverrideContext`, owned by SiteShell.

The Log page does not use the directory pattern: its sidebar reports status
(`Current chapter` / `Designing in the Age of AI`, `Last updated` /
`September 2026`) — the Log is an ongoing record of thinking, not a document
to navigate. Jump targets on document pages carry the same
`scroll-margin-top`. The metadata region's fixed height (`336px`) is
shared by every page, so dividers never move. The page carries no H1 — the tab
label already says "Case Studies", so a page title would repeat it. The
"View all work" exit link sits on the Selected Work section header row,
right-aligned against the section title (caption, secondary, underline on
border); there is exactly one link to the Notion collection, and the
archive exit never gets its own section.

### Log collage notes

The sticky notes on the hero collage are mini cards, not paper slips:
the `.ds-card` container (8px radius, divider border, surface background)
in the card type voice (sans/medium). The collage character comes from
rotation (`--about-rotate`), pin/tape attachments, overlap, and a soft
drop shadow — never from a handwriting face. Notes carry restrained
tints (2026-10-01): five quiet surface washes (`--tint-warm`, `--tint-sage`,
`--tint-mist`, `--tint-clay`, `--tint-straw`, each with explicit light and
dark values set through `--sticky-bg`); text stays on the primary voice
and the border keeps the divider token, so the collage keeps its calm
structure. The quiet footnote card stays untinted — one neutral card
keeps the palette restrained. Only the shadow deepens in dark mode. The
size/emphasis modifiers
(`--secondary` / `--supporting` / `--emphasis` / `--quiet`) set card
scale and z-index only — every note shares one type voice (sans/medium,
one size, primary text); hierarchy is spatial, never typographic.

Notes are draggable inside the board (`useDraggableNotes` in
`AboutHeroCollage.jsx`): dragging writes a per-note pixel offset into
`--about-x` / `--about-y` (the designed position and rotation are never
touched), clamped to the board bounds and persisted to localStorage.
Double-click — or Enter/Space on a focused card — resets a note to its
designed spot; arrow keys nudge a focused card (Shift for larger steps).
While dragging the card floats above the collage (`--dragging`: no
transition lag, grabbing cursor, raised z-index).

The three principle pills above the board (Build to learn / Think in
systems / Design for people) are fixed — the flowchart labels never move.
Only the collage board notes are draggable (2026-10-01: pill drag removed
per her direction — `useDraggablePills` deleted from
`DesignPrinciplesLoop.jsx`, along with its localStorage key
`about-principle-positions:v1`; the `boundsRef` prop is gone too).
`.about-principles` sits at z-index 6, above the portrait (z-index 5).
On mobile, the three pills and both connectors remain one unbroken row. The
type, padding, and connector widths contract together; the process may not
wrap into a second line.
The now-unused `.about-principles__pill-drag*` selectors in styles.css are
dead; remove them in the styles.css cleanup pass.

### Log journey version language

The Log journey speaks in versions, not years. Each stage in
`src/lib/aboutContent.js` carries a `version` field (`v2022.1` …
`v2026.1`, engineer-style `vYYYY.N`); the transition stage carries
none and renders no version UI.

Title hierarchy is one step apart, never collapsed — and the Log page
title does not borrow the identity's voice. The page-level section
title (`.about-section-heading`, e.g. "My design journey") is the serif
reading face at `clamp(1.75rem, 3vw, 2.5rem)` — smaller than
`--type-h1`, and never the sans the sidebar name speaks in. Each stage
title (`.about-stage__title`) keeps the sans structural voice one step
below at `clamp(1.25rem, 2vw, 1.5rem)`, paired with its mono version
kicker. The closing heading (`.about-closing__heading`,
"Thanks for following the journey.") is the page title's bookend:
same serif voice and size, so the page never closes louder than it
opened. Above every stage title sits its version as a quiet
mono kicker (`.about-stage__version`, JetBrains Mono — the data voice);
it lives inside the stage body so it dims together with inactive
stages.

The left timeline rail uses the same version language and the same
type voices — no handwritten face on the rail (Caveat stays reserved
for the logo): each stage is marked by a ghost version tag
(`.about-stage__version-mark`, mono, secondary text), and the floating
readout pairs the mono version (`.about-journey__moving-version`) with
the phase name in the sans voice
(`.about-journey__moving-phase`). The floating label is compact
(quiet surface, no oversized year); the active stage's ghost tag hides
while the label owns that spot. Scroll-linked activation, the
is-arriving pulse, and `prefers-reduced-motion` behavior are unchanged.

These rules live in `src/journey-version-tags.css`, imported in
`App.jsx` after `styles.css` so they win the cascade without touching
the 7k-line stylesheet. The superseded selectors in `styles.css`
(`.about-stage__year-mark`, `.about-journey__moving-year` and their
state/dark variants) no longer match any element and are pending
removal on the next styles.css cleanup pass.

The stage reflection quote (`JourneyReflection.jsx`) is a quiet aside, not
a testimonial widget: no photo avatar, no Caveat handwriting, no off-system
teal — the active stage no longer shifts the quote's color. Every quote
speaks in one voice — stage highlights and the journey's transition prompt
("Where will this journey take me next?") alike: the bare
`.journey-reflection`, the serif reading face (`var(--font-reading)`,
upright — no faux-italic CJK), primary text,
`clamp(1.125rem, 1.5vw, 1.25rem)` (a modest step above body copy), a single
2px accent rule (`var(--color-accent)`, theme-aware), capped at `40rem`. A
margin-note card variant (soft surface wash, no rule) was tried in
right-docked, right-rail and in-flow placements and reverted 2026-10-01 —
the quote belongs to the document's voice, not to a card. The legacy
internals (`.journey-reflection__rule`, `__body`, `__avatar` and their
dark-mode variants) no longer match any element and are pending removal
with the other dead selectors.

Journey reading measure: stage body copy (`.about-stage__copy`,
`.about-stage__intro p`) runs the full stage measure — no character cap
(a `68ch` cap tried with the margin-note variant was reverted with it
2026-10-01). The dim-when-inactive color logic is untouched; the active
reading color rests at 72% ink (an 80% step-up tried the same day was
reverted too).

## v2.1.2 system additions

### Positioning

One sentence anchors every surface: *I design and build interactive
systems that help people understand complexity and act with confidence.*
Self-introductions speak as a person, not a résumé: no list of domains
taken from past projects; curiosity reaches past screens (AR, data
visualization, physical and hybrid interfaces).
Home introduction, About bio/philosophy and the case-study descriptions
are written from it — each case study names the complexity and what the
design makes understandable (`src/lib/copy.js`, `aboutContent.js`,
`caseStudies.js`). Chinese copy for these lines is new in v2.1.2 and
should be reviewed by Phoebe (the "explicit approval" rule).

### Settings (`src/lib/settings.js`, `SystemStatus.jsx`, `src/settings.css`)

- Stored under `phoebe-site-settings`:
  `{ language, themeMode: light|dark|system, accent, isMuted }`.
  `normalizeSettings` migrates the v2.1.1 `{ isDarkMode }` shape.
- `index.html` reads the same value before first paint and sets
  `data-theme` and `data-accent` (System resolves through
  `prefers-color-scheme`), so the loader never flashes the wrong theme or
  accent.
- The panel is paper: surface, `1px` divider border, `8px` radius, no
  shadow, `--space-3` padding, `--space-3` between groups. Labels use the
  metadata-label voice (12px / 500 / secondary).
- Mode changes run one page crossfade (`runThemeTransition`). Accent
  changes do not crossfade the page (that made photographs blink): the
  accent repaints in place while `html.accent-shifting` eases color,
  border, fill and stroke on the 200ms clock, and the accent name in the
  panel rolls vertically in the direction of the change (a pigment further
  along the row rises from below; going back drops from above). The OS
  switching under System mode applies instantly.
- Text selection uses the accent (`::selection`, 24% accent wash, text
  color unchanged).
- Accent pigments (AA in both modes): Forest `#526b61/#9aafa5` (default),
  Ink `#4c6178/#a3b4c7`, Clay `#94584a/#d4a698`, Plum `#6b5a75/#bcaac4`,
  Ochre `#80652e/#cdb27c`. Tokens live on `html[data-accent]` in
  `settings.css` and in `ACCENTS` — change both together. The timeline
  progress line and pulse now read `--color-accent`.

### Route and theme crossfade

- **Route change = page turn, out-then-in** (never an overlapping blend,
  which ghosted one page's text over the other's and read as flicker):
  page content fades out 150ms, the new page fades in 220ms after a 90ms
  beat; the sidebar metadata is its own named layer (`context-metadata`)
  and lifts away 120ms, then rises in 200ms after 110ms (the `<LiveValue>`
  grammar). Navigation, identity and system status stay still.
- **Theme change = no-dip crossfade:** the old snapshot stays opaque and
  the new one fades in over it (360ms), so a theme change never passes
  through an empty page or a dimmed one.
- The current tab has no hover wash (the wash on the just-clicked tab
  restarted when the transition freeze lifted and blinked).
- Verified by frame-by-frame capture of a tab click (v2.1.2): every region
  now changes monotonically — no frame differs from both the start and the
  end state except the intended blank beat between pages.

### About: who I am, not a case-study list (v2.2.1; replaces the v2.1.2 single essay)

About shows my personality and the way I think; Home and Selected Work
already show what I build. Structure (`AboutNarrative.jsx`, copy in
`aboutContent.js → essay`, styles in `src/about.css`):

```
epigraph (Latin original + translation) → roadmap line
→ portrait → I start with questions → Seeing from every side
→ Clarity comes from making (+ loop diagram) → Staying true to myself
```

- No self-introduction: Home already says who I am, so the page opens
  with the epigraph.
- One section per trait, ordered as a path: how I think (asking
  questions, framed as curiosity and shared with the team) → whose eyes
  I look through (empathy across stakeholders) → how I find answers
  (making) → who I am underneath (honesty with myself: telling what I
  truly feel from what I think I feel, learned through doing concrete
  things; knowing myself is what lets me understand others, which ties
  back to the perspectives section).
- Lead with the trait. Examples are light anchors (a clause or one named
  project), never the point of a paragraph; project details belong to
  Selected Work.
- No self-praising adjectives; no closing paragraph that restates the page.
- The epigraph has no on-page caption. For the record: "Dubito, ergo
  cogito, ergo sum" is a later paraphrase of Descartes (Antoine Léonard
  Thomas, 1765), so never attribute it to Descartes on the page.
- Section headings use the site's section-title voice
  (`.log-essay__heading`); body paragraphs use the reading voice; the
  epigraph uses a display voice: large serif italic Latin, translation
  below in the reading size (`.log-essay__quote`, `src/about.css`).
- Writing avoids binary constructions ("not … but", "rather than",
  "instead of").
- Rhythm: `--space-3` between paragraphs, `--space-4` below the epigraph,
  `--space-8` around the portrait, `--space-10` between sections
  (`--space-8` on phones), `--space-6` above the diagram.

### Reading primitives (one set for every page)

Long-form text on Home, About, case-study details and the Desk timeline
uses one set of voices, defined once at the end of `styles.css` as grouped
selectors — a change there reaches every page; never restyle reading text
per page.

| Role          | Voice |
|---------------|-------|
| Reading body  | serif · `--type-reading` · `--reading-line-height` · `--reading-letter-spacing` · `--color-reading` · measure `--content-max-width` |
| Section title | serif · `--type-reading` · `--weight-reading-title` · `--color-text` |
| Pull quote    | serif upright · `clamp(1.125rem, 1.5vw, 1.25rem)` · `--color-text` · 2px accent rule |
| Button        | 8px card radius (the radius set is 0 / 4 / 8 / 16 / 50%; no pills, no 6px) |

`--color-reading` = 78% primary ink over the page ground: darker than
secondary for sustained reading, quieter than headings. It replaced three
competing values (secondary grey on About/Home, a hardcoded 72% ink on the
timeline, 82% on details). Phones step reading body and section titles to
1.05rem / 1.68 together.

### Underline voice and motion

- **Color.** Every underline is the accent. Links rest on
  `--link-underline` (50% accent) and deepen to the full accent on hover;
  indicators that mark the current choice (navigation tab, Inline Choice)
  are the full accent. No divider-grey or hardcoded-green underlines.
  Covered: sidebar contact links (`.ds-link`), Home contact links, `View all
  work`, the 秦珑月 dotted trigger, timeline link previews.
- **Motion (sliding indicator).** An underline that moves between choices
  travels like an inchworm: the leading edge sets off first (`240ms`,
  `cubic-bezier(0.2, 0.9, 0.1, 1)`), the trailing edge waits a beat and
  catches up with a decisive settle (`380ms`, `70ms` delay,
  `cubic-bezier(0.6, 0, 0.1, 1)`). The line stretches across the gap and
  lands — smooth in travel, a small tactile beat on arrival. One hook
  (`useSlidingIndicator`, constants in `INDICATOR_MOTION`) drives every
  instance. It runs on the Web Animations API, not CSS transitions, so it
  keeps playing during the route crossfade; the old CSS transition was
  frozen by `.page-transitioning` and the underline jumped (the reported
  nav flicker). During a page view-transition itself the hook lands the
  line instantly instead: the live bar sits under a static snapshot of
  its final state for the turn, so a glide still running at the reveal
  would jump back and catch up — the same flicker wearing new clothes.

### Inline Choice (`InlineChoice.jsx`, `.ds-choice`)

Words separated by middle dots; chosen = primary text + `1px` accent rule
that slides between words with the sliding-indicator motion;
radiogroup semantics with roving focus. For choices that live inside
reading content (case-study widgets, the status panel).

### Segmented Choice (`SegmentedChoice.jsx`, `.seg-choice`)

For settings-style options inside a floating panel (the dock Settings:
language, mode, type, sound). A grey track (`7%` of text colour, `2px`
padding, pill) holding options of `1.75rem` height at `0.78rem`; the
unselected tone is `55%` text, the chosen one full text. One white thumb
(`--color-bg`, `0 1px 2px` shadow plus a `0.5px` hairline; `#3b3b3b` in dark
mode) glides to the chosen option with the sliding-indicator motion.
Radiogroup semantics, arrow keys move and select. Options can be words or
icons (icon-only ones carry a label for tooltip and screen readers).
The panel label beside it is `0.8rem`, lowercase, secondary tone (no
casing change in Chinese).

The desk flower picker is deliberately *not* this control. It is a list of
pictures, so it shares only the panel shell and label (same padding, lowercase
grey `0.8rem` label) and has its own selected state: a soft natural-grey
tint (`8%` of text colour, `8px` row radius) on the chosen row — no white
thumb, no track. It stays open after a pick and closes on Escape or a click
elsewhere.

Rule of thumb: choice inside the page's reading flow → Inline Choice;
choice inside a floating panel → Segmented Choice. Don't invent another
selected style; folder-style tabs (Teaching) are a deliberate exception
because the metaphor is a file.

### Desk framing (`useDeskFraming`, `deskLayout.js`)

- Desktop: authored viewBox at `1.5×`, horizontal pan (unchanged).
- (Pastel and linen render styles were explored in v2.1.2 and removed:
  the Desk keeps one illustration style, Flat.)
- Phones (≤ 680px): compact viewBox (`DESK_SCENE_COMPACT_TOP` 24 →
  `_BOTTOM` 568) crops the empty wall; the stage fits the camera height,
  clamped to `0.85×`–`1.5×`. The camera (`.workspace-page__content`) is
  pinned to the Desk frame (`position: absolute; inset: 0`) so it never
  sizes to its own stage.
- Window: `ROOM_WINDOW.x` 750 → 800; `DESK_SCENE_WIDTH` 1060 → 1110 keeps
  the 30-unit right margin. Wall elements keep a clear gap (64 units
  between grid and window).

### Timeline readout (`JourneyTimeline readout="rail" | "none"`)

`rail` (default) keeps the floating label beside the rail where a gutter
exists. The Desk archive window has no gutter, so it uses `none`: no
floating label at all — the rail, progress line and node show position,
and ghost version marks are hidden. (A sticky running head was tried in
v2.1.2 and removed: once scrolled it read as a dead header.)

### Collage note stack (`AboutHeroCollage.jsx`)

Boards narrower than `560px` render the notes as one stack (lower-left,
top card readable, three peeking behind, tap/Enter to advance, mono
`n / 6` counter on the top card). Drag is desktop-only. The snowboard
foreground tucks behind the stack in this mode.

### One top boundary

Every page's content begins at `--page-shell-top`, level with the sidebar
logo: the Desk canvas, About's scroll surface and — since v2.1.2 — Home's
scroll surface (`.app-content-layer--home` owns the offset; the reading
surface scrolls below it instead of sliding under the nav band). New pages
must put their scroll surface below this edge, never at the viewport top.

### Home first screen + Chinese name

- Rule: a scrolling document's first viewport shows the start of the next
  section. Home's hero padding, hero gap and thread height are
  vh-clamped so `Selected Work` peeks at 1280×720, 1440×900 and phone
  heights; the thread sits directly under the introduction.
- The Chinese name is one line on every viewport below the H1:
  `Chinese name · 秦珑月` (`中文名` in Chinese). Label in the caption sans,
  characters in the reading serif with the dotted underline that opens the
  meaning card; pinyin and meanings live in the card only.

## v2.2.0 system additions

### Teaching page (`TeachingPage.jsx`, `components/teaching/`, `src/teaching.css`)

- Navigation is `Home · About · Teaching · Desk`; route `/teaching`,
  view state `teaching`, `body[data-page="teaching"]`.
- Frame: the About frame. `.app-content-layer--teaching` owns the top
  offset and gutters; `.teaching-layout` is the single vertical scroll
  surface (`overflow-x: clip`). Column `--content-max-width`.
- Structure from type and space, not rules: sections separated by
  `--section-space`, courses by `--space-12`, work inside a course by
  `--space-8` / `--space-10`. The only lines are the pull-quote accent
  rule, the hairline frame around images (the Log headshot treatment) and
  the hand-drawn voice. Do not add dividers between entries.
- Type system (strict): two faces, five sizes. H1 / H2 / H3 (course
  title) in sans; ALL running text in the reading-body voice (serif,
  `--type-reading`, 1.72); subheads (principle names, work titles) in sans
  medium at the same body size; ALL metadata (kickers, notes, terms,
  `My role`, step names, captions) in the caption label voice. No mono, no
  italics, no extra sizes on this page; course content vs my role differ
  by ink color only. Principles are stacked so descriptions stay at body
  size.
- Hand-drawn voice, used exactly twice: the editorial thread between
  Introduction and Philosophy (Home's stroke, curve and breathing, with a
  Caveat note) and the small sketch arrows of the review-session arc. It
  marks a turn in thinking; never decorate with it.
- Three sections (Introduction, Teaching Philosophy, Teaching Experience),
  each with a kicker (`01 / Introduction`, index in accent), a sans H2 and
  a serif note. The page title uses the Home H1 voice; the introduction
  states the role in its first sentence (no separate metadata line).
- Practice never lives apart from its course. Each course is: title, meta
  (course number in the mono data voice), the official focus as one quiet
  italic serif line, `My role` (at most three items, never repeating the
  work below), then its work blocks (`work[]`): a small sans title, one
  short paragraph, real documentation, an optional external link and a
  reflection in the pull-quote voice. Show the method behind repeated
  work (the review-session arc: ask → revisit → apply → synthesize, each
  step a real slide) instead of one session's detail; no in-page jump
  links. External documentation uses the Home Selected Work card
  (`.vibe-card`, text-only without a thumbnail, max 22rem).
- Images are real documentation, shown whole (no cropping); third-party
  imagery inside course slides is left out, and personal details on slide
  footers are blurred. The gallery pairs a tall lead image with a stack of
  wide ones and stacks to one column below a 560px container.
- Copy accuracy: role is Graduate Teaching Associate; no invented
  outcomes, evaluations, testimonials or numbers. See the header comment
  in `teachingContent.js`.
- Sidebar: `Current role` plus a `Teaching Portfolio` section directory
  (the document-page exception, as on Case Studies). Directories are
  styled apart from status values everywhere they appear (Teaching, Case
  Studies): each entry leads with a `›` marker, labels are 15px / 500 in
  secondary ink (status values are 17px / 600), entries sit at
  `--space-1`, and the section being read is marked (`aria-current=
  "location"`, primary ink, accent marker) by scroll position.
- Localization: Teaching follows the language toggle. `TEACHING_COPY_ZH`
  overrides the English copy field by field (arrays by index), so images,
  links and untranslated fields fall back to English. Course titles, the
  Notion card title and tags stay English (proper nouns / tag rule). Nav
  `教学` and the sidebar labels are part of the same Chinese draft, pending
  Phoebe's approval.
- Phone header: with four tabs, tab padding steps to 8px at ≤ 420px,
  type to 0.75rem at ≤ 380px, and 0.6875rem at ≤ 340px, so tabs and
  `EN · Settings` never collide (checked at 320–430px).

## v2.2.1 system additions

### Wrap stability: swapped values never move the layout

Any value that changes in place — sidebar metadata on card hover, live
values, localized copy — can wrap to a different number of lines than the
value it replaces (e.g. `Product Designer & Engineer` is one line in the
sidebar, `Data Visualization Designer & Engineer` is two). The block must
not change height when it swaps; nothing below it may jump. Rules:

- **Known set of candidates → ghost stack.** Stack every candidate as a
  hidden ghost (`visibility: hidden`, `aria-hidden`) in the same grid cell
  as the visible value, so the slot sizes to whichever candidate wraps to
  the most lines at the current width and language. Sidebar metadata does
  this through `item.reserve` (`ContextColumn.jsx`,
  `.context-metadata__slot` / `.context-metadata__value--ghost` in
  `src/site-chrome.css`). `LibraryPage` passes every project's role and
  timeline (current language) as `reserve`, so hovering from a one-line
  role to a two-line role never moves `Timeline`. Nav tabs use the same
  technique for EN/ZH labels.
- The stack always includes the current value. Values swap after a
  fade-out, so during the fade the old text is visible while the new one
  must already reserve its lines; excluding the current value made
  `Timeline` jump for one beat (fixed in v2.2.1).
- **Open-ended text → `min-height: <n>lh`.** When the candidates are not
  known up front (localized paragraphs), reserve the tallest expected line
  count in `lh` units (see Localization). Longer text still grows; nothing
  is clipped.
- **Adding a new swappable value** (a new hover field, a new project, a
  new live status): include it in the candidate set, or reserve its line
  count. A new project's `role` / `roleZh` / `timeline` is picked up
  automatically because the reserve is built from the project lists.
- Never fix a jump by shortening copy to fit one line, fixed pixel
  heights, or `white-space: nowrap` with truncation; those break with the
  next edit, a narrower sidebar, or the other language.

### Selected Work with a live site (`SelectedWorkCard.jsx`)

A Selected Work project that has a `liveUrl` (e.g. Emotion Garden) opens
the same introduction modal as Vibe Coding projects instead of linking
straight out. The modal offers the live site as the primary action and the
case study as the secondary one; labels can be set per project
(`liveLabel` / `notesLabel` and their `Zh` variants). Projects with
native detail content take the same modal path — Oscar et la Dame
Rose (v2.2.2) carries full `detailSections` rewritten from its Notion
page, self-hosted sketches and system diagram, and no outbound action
at all: its prototype video is embedded in the detail (see the item
`video` shape under Case Studies), never Notion. Only projects
with neither a `liveUrl` nor native content keep the direct Notion
link. Order: Leaf Note → Emotion Garden
→ Money Map → Oscar et la Dame Rose.

### Version

The site version is v2.2.1. It appears in `package.json` /
`package-lock.json`, the Home footer (`LandingPage.jsx`) and the sidebar
`Current version` on About (`pageContext.js`, EN and ZH). Bump all of
them together.

## v2.2.2 system additions

### Copy: natural without losing precision

Bilingual About / Home / Case Studies copy was revised so Chinese stays
natural without sliding into vague slang, and English avoids the same
overclaims. Rules that landed in this release:

- Home intro ends the role with a language-aware stop (`。` in Chinese,
  `.` in English) in `HomeIntro.jsx` — never a hard-coded ASCII period
  after Chinese.
- Asking questions opens options for people working together; it must
  not read as managerial team leadership.
- Perspective copy names standpoint + first-person view, not a vague
  “standing over there.”
- Making examples use professional terms (`interactive prototype` /
  `可交互的原型`), not “clickable” shorthand.
- Emotion Garden is framed as one project within thesis research on
  emotional personal informatics — never as the whole thesis.
- Emotion Garden’s detail modal carries overview, question, and visual
  language (no interaction section).
- Prefer affirmative phrasing; avoid “不是……而是……” / “not X but Y”
  contrast frames in both languages.

### Live weather (Desk)

`useDeskEnvironment` fetches current temperature + WMO weather code from
Open-Meteo for Phoebe’s written current location (Columbus, OH in
`SITE_LOCATION` / pageContext) — never the visitor’s geolocation, so no
browser permission prompt. The sidebar label and the Desk window (sky
tint, clouds, rain, snow) both read from the same `weather.kind`.
Refresh every 15 minutes.

### Accent-tinted page ground

Each accent in `settings.js` carries `pageBgLight` / `pageBgDark`.
`applyDocumentSettings` and `getThemeColors(isDark, accent)` set
`--color-background` / shell backgrounds so changing 主题色 retints the
whole page ground—not only accent-painted UI.

### Sidebar: section-based information panel

The sidebar is three sections, never fixed-height rows:
A identity (signature, name, roles, contact line) → B page
context → C personal information, then a flexible spacer and the
`EN · Settings` controls near the bottom. Metadata items carry a
`section` field (`pageContext.js`); `ContextColumn` renders B and C as
separate `<dl>` groups with one subtle divider between them (only when
both exist; Teaching is the exception — its portfolio directory and
current role read as one block, separated by whitespace only),
uppercase 11px tertiary labels, 15px secondary values, and one
spacing scale throughout: fields inside a group sit `--space-3`
apart, and the gap between sections is always `--space-2` of air on
each side of the divider (32px total) — never two stacked section
tokens, never off-scale values like `1.25rem`. And
the personal name as the primary level. There is no "currently viewing"
project entry: on Case Studies (and Home's embedded work), hovering or
clicking a card never puts the project in Section B — hover only adds
the project's role / timeline to Section C, which stays mounted so its
values swap in place. The timeline text is `year · duration` from the
project's one `duration` field (the same fact the detail footer calls
out), identical on hover and with the detail open — opening a project
re-asserts the hover's exact items, reserves included, and never
clears them first, so the block cannot blink. Sections size to content; the
panel scrolls internally (hidden scrollbar) on short viewports instead
of clipping.

### Version

The site version is v2.2.2. Bump `package.json` / `package-lock.json`,
the Home footer (`LandingPage.jsx`), and sidebar `Current version`
(`pageContext.js`, EN and ZH) together.

### Case-study detail template (v2.6, Color Analysis)

Every case-study detail follows one fixed order, top to bottom. A slot
that has no content is skipped — never an empty block.

1. Hero image (`thumbnail` / `heroVideo`).
2. Title block: project title → tagline → year · role. The tagline is
   one plain sentence that says what the project is (no slogan).
3. Header slot: `summary` / `summaryZh` (one or two short paragraphs on
   what I did) then `facts` / `factsZh` — Role, Worked with, Timeline,
   Status — in the shared `.case-study__facts` grid. Project-level
   fields, rendered by `VibeProjectDetail` before the chapters
   (`.vibe-detail__header-facts`). Facts never sit inside a chapter.
   Timeline is a date range only (no version numbers); team counts are
   written out ("2 product managers").
4. Numbered chapters start at 01 after the header slot. There is no
   "Overview" chapter when the header slot carries the summary.
5. Section headings are plain sentences — no added numbering such as
   "1." inside a chapter (the chapter numeral is the only number).

Media rules:

- App screens are shown one per figure with `section.screens`, in a
  horizontal `FlowMediaRail` (`.flow-media-rail--screens`) that peeks
  the next frame so a long sequence never reads as complete, on the
  page ground — no board, no backdrop colour, no titles, tags, or labels
  drawn onto the image.
- A set meant to be compared side by side (versions of one screen,
  alternative sketches, recordings of competing logics) sets
  `screensCompare: true` or `clipsCompare: true`, or
  `screensLayout: "compare"`. Phone screens and portrait clips then share
  one row while each stays readable (at least 8.5rem for screens, 7.5rem
  for clips); below that the set scrolls like a sequence. Wide frames
  wrap, two to a row and one on phones, so the whole set stays in view.
  A step-by-step flow stays a scrolling rail even when it happens to fit.
- **Centre a short set.** When a row of screens, clips, or cards is small
  enough to fit in its box, centre the group instead of leaving it on the
  left with empty space on the right. Use `justify-content: safe center`,
  so a row that overflows stays aligned to the first item and the rest
  can still be reached by scrolling. This applies to `FlowMediaRail`, the
  Leaf Note tracks, and the Money Map journey row.
- **Sideways rails work with a mouse.** While the pointer is over an
  overflowing rail, a vertical wheel moves the rail (down is right).
  At either end the page keeps scrolling. Overflowing rails also carry
  round prev/next tools — icons only, no caption, white with a lift so
  they stay readable on the grey edge fade. A set that fits shows neither
  the tools nor the wheel mapping. This applies to `FlowMediaRail`, the
  Leaf Note tracks, the Money Map journey row, and the Color Analysis
  season flow and build lanes.
- **Keep a readable measure.** A case-study table, matrix, or diagram
  gives up a column when that column would be too narrow for its labels
  to wrap as phrases. On a phone, the Color Analysis split puts the
  stage on its own line above AI and user; Leaf Note priority stays a
  2×2 chart with shorter cells; Money Map places stack the three zones;
  an Emotion Garden code row keeps “View code” on one line and drops
  the title underneath.
- Each screen carries one short caption under it
  (`figcaption`, caption token). Explanation lives in the text and
  captions, never inside the image.
- Spacing: media sits one `--space-6` beat away from copy on both sides
  — copy or list → media, media → media, and media → a list that follows
  it. Never set ad-hoc margins on case-study media; use the space tokens.
- Phone screen recordings (full-height, ~0.46 aspect) go in a split
  item (`split: true`, `video.aspect: "portrait"`): copy on the left,
  the whole recording on the right, next to the paragraph it shows.
  Never put them in `section.videos` — that stage is fixed at 3:4 with
  `object-fit: cover` (made for Swim Balance) and crops a phone screen.
  Use a real screen recording trimmed to one moment (not stitched
  screenshots), cropped to the phone frame; if its ratio differs from
  590/1280, pass `video.ratio` (e.g. "600 / 1152") so nothing is cropped.
  Put the recording on the left (`mediaLeft: true`) so readers watch
  it first and read the copy beside it; narrow screens still stack.
- "How it's built" visuals are anchored in real prototype screens
  (`.ca-shot`): a decision, a logic step or an ownership split is shown
  beside the screen where it lands. Use tables or hand-drawn phones only
  when no real screen exists. The screens carry no drawn labels; the
  explanation sits under them in the widget's UI type.
- No repeats between chapters: "Design & decisions" says what and why;
  "How it's built" only adds what sits underneath. A diagram that
  explains a design idea goes where that idea is first introduced.
- Inside a widget, every phone in one row is the same size, and
  matching parts (labels, decisions, meters) share row tracks so they
  line up. A bar or meter always carries its own fixed label (e.g.
  "AI involvement") so it never reads as a score for nearby text.
  Prefer one proportional bar to many small dots.
- To show a hierarchy (layers on top of each other), use an exploded
  stack of real screens, bottom to top, with one label per layer beside
  it. Crop a part (e.g. a task card) from a real screen and keep it at
  its true position. Never draw invented details into the diagram.
- Spotlight in screen rails: pass `focus: [x, y, w, h]` (percent of the
  screen) to keep the step's key area clear under a grey mask. Skip it on
  full-screen screens (camera, drape) where the whole screen is the point.
- Screens inside widgets use the same corners and ring as rail screens
  (`border-radius: 7% / 3.2%`, 1px divider ring); no heavy drop shadows.
- Each case study may carry one theme color, set as `--case-accent`
  (and `--case-accent-ink` when text on it must be dark): Color Analysis
  terracotta `#a9553a`, Emotion Garden sun ochre `#9a7b2c`, Leaf Note
  leaf green `#3a5a3c`, Money Map lime `#dbe76c` with ink `#1c1d1f`.
  The top-right primary action (live site / prototype) takes it
  automatically; without a theme it stays the text color. Set as a CSS
  variable on `.vibe-detail[data-project="<id>"]`. Use it only for key
  buttons and interactive effects (a selected switch, the primary next
  button). Text, closing lines, markers and dividers stay neutral.
- One topic, one section: keep related steps (e.g. how the drape
  works and why results come per attribute) in one section so its
  screens form one continuous set; split only when each part has its
  own full set of screens.
- Do not add an "end-to-end flow" overview image when the sections
  already walk through the flow screen by screen.
- Screens are captured from the real build with sample (AI-generated)
  faces; photos of real people (including celebrity reference images)
  are left out.

Lists: when copy gives parallel reasons or benefits (“this helps on
three levels”), use a numbered list (`listOrdered: true` → `<ol>`) with
a short lead-in sentence; never type “1.” into the text. Plain bullets
are for unordered points. Use `items` (titled sub-blocks) for a follow-on
point that comes after a list.

Type rule: lists inside a detail (`.case-study__list`) use the same body
token as paragraphs (`--type-body` via the `.vibe-detail__main` rule),
so a section that switches from paragraph to list never changes size.

### Vibe case-study detail (Swim Balance, added after v2.2.2)

A vibe project may carry a `caseStudy` / `caseStudyZh` object in
`caseStudies.js` (problem → experience loop → build process → design
decisions, with self-hosted images/videos under `public/<project>/`).
When present, `VibeProjectDetail` renders the long-form case-study
layout instead of the short generic sections, and the detail surface
uses the project's own `background` color sampled from its imagery
(Swim Balance: `#eef5f8`) so photos and page read as one surface.
Notion-hosted asset URLs expire, so case-study media is always
self-hosted. Ordering within Vibe Coding: Swim Balance first (product
thinking, native SwiftUI build, design judgment with AI), then
Onomichi Furin (creative/atmospheric counterpoint).

Detail-view rules for every project, case study or not:

- One width: `calc(var(--content-max-width) + 2 * var(--space-5))`.
  Short and long details align on the same reading measure; the
  case-study variant is not wider.
- Typography comes only from the shared type tokens, as one ladder
  for every detail (long case study and short section list alike):
  project title sans `--type-h2`; chapter titles serif `--type-h2`
  under their pale numeral; item titles sans `--type-body` semibold;
  body serif `--type-reading` in `--color-reading`; the shared pull
  quote. Chapter and item titles never share a style. The case-study
  layout adds no font sizes, weights, or colors of its own — layout
  only (media grids, figures, spacing). Section figures keep the
  full measure; figures inside an item are height-capped and
  centered, so portrait artifacts (a moment's sketch) stay
  reading-sized instead of pushing the next paragraph a screen
  away. Generic sections keep one item rhythm: every item earns
  `--space-5` before its title wherever it starts (after copy,
  after the section figure, after another item — never a collapsed
  0 from `:first-of-type`), and consecutive paragraphs take a
  `--space-2` beat; Swim's hand-written `.case-study__section`
  chapters keep their own looser rhythm and are never matched by
  the generic scope. Three opt-in item/figure shapes, set in the
  data: a `split: true` item pairs its copy with its artwork in a
  balanced two-column grid (copy wider, figure narrower, stacking
  on narrow screens) for portrait artifacts like a moment's
  sketch; a section figure with `size: "contained"` stays at a
  28rem reading size, centered, so small-drawn diagrams stay sharp
  instead of upscaled and soft; an item `video` embeds a 16:9
  player that plays in the page where it is discussed (the working
  prototype), so a demo never needs an outbound link. While a detail is open the
  shell tucks its fixed top navigation under the detail's backdrop
  (`body[data-project-detail="open"]`, set by the overlay), so the
  overlay and its sticky contents bar own the full viewport.
- A sticky contents bar sits under the hero, generated from the
  sections actually present (short labels before the em dash), in the
  editorial-tab voice: bare caption text on a hairline, the section
  being read marked by the one persistent accent underline driven by
  `useSlidingIndicator` (see "Underline voice and motion") — never a
  per-item border or a CSS transition. Clicking scrolls to the
  section, which lands below the bar via `scroll-margin-top`. The bar
  itself stays solid page ground; the project's hero image breathes
  in only at the bar's right edge, masked out before it can reach
  the words, so every project — not only one with artwork drawn for
  it — stays identifiable after the hero scrolls away. The close
  control keeps its circled form in both of its homes: on the hero at
  rest, and at the bar's right end once the bar sticks (it fades in
  as the hero's copy scrolls away, keeping its slot so items never
  shift). It is the one navigation pattern for details.
- Story chapters: a long case study can group its sections into a few
  chapters (`detailChapters` on the project: `{ id, label, labelZh,
  sections: [sectionId…] }`, shared by both languages). The contents
  bar then shows only the chapters — a small chevron marks the ones
  with more than one section — and the underline follows the chapter
  being read. A chapter's sections open in a paper menu under it
  (surface ground, one 1px border, 8px radius, no shadow), on hover
  where the pointer can hover and on click/tap everywhere; the section
  being read carries a short accent tick. Escape or an outside click
  closes the menu. In the body the chapter takes the pale numeral and
  the L2 title, and its sections step down to L2b (serif, reading
  size), sitting closer together than chapters do. Short details keep
  the flat numbered list.
- Nav-art crop rule: choose the slice of the hero with the least
  information that still identifies the project — one quiet signature
  drawn from the project's subject itself (Emotion Garden's flowers,
  not its decorative sun), never the whole scene. Never a face,
  device, or text cut through the middle; that reads as clutter at
  bar height. Record the choice
  per project as `navArtPosition`, with the reason in a comment (Swim
  Balance: top sky slice, wave marks; Onomichi: chime tops on gold,
  just below the top; Emotion Garden: the flower rows at mid-height —
  the subject itself, not the decorative sun; Oscar: the spiral rose
  at the end of the hero's top vine, pushed past the bar's right edge
  with a negative `right` offset so a left-of-frame motif can sit in
  the revealed window). Position
  is not "always the top" — it is wherever that quiet signature
  lives. If a hero has no such slice, the right-edge mask alone must
  keep the bar quiet. Detail-nav hover is color only, no background
  wash: the bar sits on artwork, and a block would read as a patch.
- Detail sections are chapters, marked by number rather than rules —
  in every detail view, the long case study and the short section
  lists alike: a large pale numeral (`--type-display`, sans, medium,
  14% text ink) above each heading, its lower end dissolving into
  the page via a mask fade so it reads as atmosphere, with the
  heading tucked into the fade. No hairlines between chapters; the
  numeral plus a full breath of space is the boundary.
- Swim Balance's detail carries no separate area line and no Notion
  action — the page is the case study.
- The panel closes with a scene footer, not a fading tail of body
  copy and never with divider lines: a quiet slice of the project's
  own artwork (the `navArtPosition` crop — or the project's own
  `footerArtPosition` when the footer keeps a different crop, as
  Oscar's does — masked in from the right
  at low strength) settles behind the record at the lower left —
  title · year, role, the shared tag chips (outlined so they hold
  on the faint ground) — with the next project (label over title,
  plain arrow) at the lower right. A project may carry a `duration`
  (Swim Balance: "Built in ~3 hours") — the one fact the meta line
  calls out, in accent. Whitespace and the artwork do the
  separating; values come from the project object only, never
  invented. Switching projects remounts only the panel (soft
  0.45s rise) over the persistent overlay — the backdrop never
  flashes.
- Every project detail also lives at a shareable URL, `/<id>`
  (`projectIdFromPath` in `routes.js`; legacy `/library/<id>` links
  still resolve; the 404 copy in the build keeps deep links working).
  Project URLs hang directly off Home — the page the projects live
  on; there is no intermediate collection route in the address. The
  URL changes, the presentation does not: the route opens the same
  full-screen modal overlay as a card click — never an embedded
  document inside the shell. Closing (×, backdrop, Escape) returns to
  Home, restoring the scroll position saved at card-open (restore on
  a short timer, not `requestAnimationFrame` — the grid needs a beat
  to settle or the browser clamps to 0). While a detail is open the
  document title is `<Title> — Longyue Qin` and the sidebar drops its
  Project Collection directory, keeping the project's role /
  timeline; both return on close. Only projects with native detail
  content get a route; the rest keep linking out to Notion from the
  card.
- Detail handoffs are choreographed, never cut, and strictly
  sequential in both directions: the two contents are never
  mid-fade at the same time. Opening, the backdrop (dim + blur)
  settles first on the shared soft curve over the page the visitor
  is actually on, then the panel rises over the calmed page, and
  the collection layer swaps in only once the panel has landed —
  never at the route change, or the detail would open over the
  grid's top instead of the visitor's place. While a detail is
  open the page layers behind switch instantly — crossfading
  them ghosts two pages over each other — and the top navigation
  drops below the backdrop and melts with the page: it never
  fades as its own band above the blur, which drew a hard
  horizontal partition under the tabs.
  Closing reverses the reveal, not the route: Home (scroll restored)
  lands under the still-opaque backdrop first, then the backdrop
  eases out over the destination (0.3s) — a fade over whatever page
  sits behind the detail flashes that page's top before Home
  arrives. Switching projects keeps the backdrop and swaps only
  the panel. Reduced-motion preferences turn all of it off.
  Generic sections accept
  `detailSections` / `detailSectionsZh` (paragraphs, pull quote,
  titled items, a self-hosted figure per section); legacy
  `detail` / `detailZh` fields map onto the same shape.

## v3.0.0 — Bento home + Projects page + site dock

Major layout frame (Hudson / Dustin pattern):

- **Chrome:** floating **SiteDock** only — no top text nav, no left
  context column. Wide page insets (`--v3-page-inset`) so the board
  breathes and stacks cleanly on small screens.
- **Type:** default voice is **Outfit** + **Geist Mono** kickers
  (Hudson’s default is Apfel Grotezk; Outfit is the closest face in
  Hudson’s own font shuffle). Serif voice remains available in Settings.
- **Home board:** masthead **珑月 (Phoebe)** → About tile → modules row
  (Furin square, Desk square, vibe-coding **folder** with hover-fan
  covers + a side **hobbies** list) → **Selected work** as a
  horizontal scroll rail of all `SELECTED_PROJECTS` (Hudson media tiles,
  not the old description/tag cards). Hobbies stay a quiet non-linked
  column (`away from the screen`), not an “in the works” status board.
- **Projects** (`/library`): full catalogue. Detail close returns via
  `location.state.from`.
- **Case studies:** Color Analysis (fAIshion internship), Leaf Note
  (screens + live handoff try-it), Money Map live flows; Try-it task
  lists show all steps at once (no fake progress tracking).
- **Identity:** role line stays a quiet caption; rotating trait chips
  carry muted per-trait color.

### Projects: one view (shelves)

- The Ring view and its Shelf | Ring switch were retired (Dec 2026). The
  page's job is to scan and open a project; the shelves do that on every
  screen size, and a second arrangement of the same cards put a control,
  not the work, at the top of the page and doubled the layout upkeep.
- The page is just the title, then the shelves (title → first shelf
  32px).
- `ProjectRing.jsx` / `project-ring.css` stay in the repo, unused. Idea
  for later: a Playground experiment, "Project Ring", that explains how
  the cylinder wall is built with CSS 3D (perspective, per-card
  rotateY + translateZ, the ring pulled toward the viewer by its radius).

### Projects copy

- No page intro: the section titles carry the page.
- A section note says what that section's work shares, never lists its
  cards (the cards already show them); about ten words.
- **Shelf lines** (`shelfLine` / `shelfLineZh` on each project): the
  sentence on an open shelf card is written for that card, never a longer
  description cut off with an ellipsis. Budget: about 85 characters in
  English, about 32 in Chinese, so it shows whole at the narrowest open
  card (six books on a shelf, tablet width). The line clamp is only a
  guard. The longer `description` stays for other cards.
- Open shelf card pages use one inset on every side (`--space-3`), so
  "Open →" sits as far from the bottom as the title from the top. A shelf
  of six or more books narrows the cover (`--cover-share` 0.45 wide,
  0.35 mid-width) so the pages keep a readable measure.
- Stacked shelves (≤ 36rem container) use a `--space-2` inset and put tags
  and "Open →" in a footer at the bottom of the card, with Open on the
  right. A row opens on tap or click only (no hover), and the tapped row
  stays where it is on screen while it opens. At the top of the page, where
  the list cannot scroll any higher, the row glides up with the closing
  book instead. Never pad the list to hold it in place.

### Round tool buttons

- The case-study toolbar (close, expand, prev, next), the photo story
  toolbar and the desk close button share one 2.05rem round button.
- Their icons come from the dock's icon family (`src/components/shared/DockIcons.jsx`)
  and are drawn at 1rem with the same on-screen line weight as the dock
  icons. Never use text glyphs (×, ‹, ›) in these buttons.
- The live-prototype pill in that toolbar is the same height, and its
  arrow uses the same line weight.

### Site dock: scroll behaviour (v3.4.1)

- Scrolling **down** (about 48px of travel, in whichever page-sized element
  scrolls) collapses the dock to just the `+` button and closes Settings;
  scrolling **up** (about 20px) brings it back. Back at the top (within
  32px) it is always open. Small scrollers (code blocks, lists) are ignored.
- This is transient (`scrollHidden`), separate from the saved
  expanded/collapsed preference. A new page starts open. Tapping `+` while
  scroll-hidden restores the dock.
- Applies on every page, including the Design Technologist version.

### Audience lens: two versions of one site (v3.4.0)

The site has one default version (a product designer who also codes) and one
hidden version, **Design Technologist**, opened with `?for=technologist`.

- The URL is the only source of truth (`src/lib/audienceLens.js`:
  `getAudienceLens`, `useAudienceLens`, `withLensSearch`). Nothing is
  stored, so a technologist visit never changes what the default URL shows.
  Every internal link and navigation keeps `?for=technologist`
  (`withLensSearch`), including case-study prev/next and the sidebar
  directory.
- The layout per version lives in one place, `DEFAULT_LAYOUT` /
  `LAYOUT_BY_LENS` in `src/lib/caseStudies.js` (`getHomeRails`,
  `getLibraryOrder`). Add a version there, never with `if (lens)` in pages.
- **Default Home:** intro, Selected work, "Spatial & physical work",
  Playground (keepsakes row after the blocks).
- **Technologist Home:** its own intro (no "AI products"), Selected work =
  Triboelectrification, Emotion Garden, Color Analysis, Oscar, Procedural
  Animation, RBC No.505, then Playground, with the keepsakes row inside
  Playground. Oscar and Procedural Animation covers play their loops on
  Home (`cardAutoplay`); reduced motion keeps the poster.
- **Technologist Projects:** Spatial & physical first, then Playground, then
  the digital case studies, then Research.
- The first Home block is full size; later blocks are compact.
- Copy for each version sits in `src/lib/homeBento.js`
  (`HOME_BENTO_LENS_COPY`).

### Phoebe's Desk in Playground (v3.4.4)

- The desk is a Playground entry in the Home folder and on the Projects
  shelf (`DESK_PROJECT` in `src/lib/caseStudies.js`). It uses the normal
  cover and shelf-book look, has no case study, and opens `/desk` directly.
  It is left out of the case-study prev / next walk. On the Projects shelf
  it stands before Swim Balance.
- Closing the desk returns to the page and scroll position it was opened
  from, with the same shelf books pulled out (`src/lib/deskReturn.js`). A
  direct visit to `/desk` closes to Home.

### Home: city sentence on phones (v3.4.4)

- When the hobbies and city card stack (≤ 600px), "away from the screen"
  comes first and the Columbus / Chongqing sentence sits right above the
  city card.
- At the same width the Playground folder, photography and visitors each
  take a full row.

### Case-study rails and phone reading (v3.4.5)

- Selected work and Spatial & physical work on Home are flat grids, so
  every project is visible while scrolling down.
- A set meant to be compared sits side by side while each frame stays
  readable; a short set that fits is centred.
- Overflowing case-study rails move with a mouse wheel (down is right)
  and carry icon-only prev/next tools. At either end the page keeps
  scrolling. Those tools are white with a lift, so they stay visible on
  the grey edge fade.
- On a phone, stacked shelf books stay put when opened, including at the
  top of the page. Narrow case-study tables and diagrams keep a readable
  measure.
- Toolbar close, expand, prev and next use the dock icon family.

### Home weather, case studies and phone chrome (v3.4.6)

- The Home city card no longer draws a sun or moon. Day and night are
  the sky; clouds stay opaque and in open sky, clear of the buildings.
- Color Analysis is told as the AI/user split changing after testing.
  The season rules are "decision logic", and the case walks FigJam
  against the final flow. On a narrow panel the season path and the
  build lanes stay sideways rails.
- Leaf Note adds the first AI build before the design system. The
  priority board is a 2×2 chart, and the card trade-off shows three
  versions.
- Case-study prev/next sit in one pill. On a phone the live-link label
  shortens, and the detail panel keeps a square bottom edge while it
  still scrolls. Money Map method lanes stack as a 1→2→3 timeline,
  and the edge-case picker keeps every group visible.
- Desk outlines stay continuous on phones.

### Case-study contents

- A closed grey tile beside the text: every chapter with its sections,
  always listed. Two levels by weight, size and indent. A chapter's only
  section is not listed; it would repeat the title.
- The current chapter sits on a page-white tab that opens into the text.
  It is the only thing that moves, with the shared sliding motion. No
  progress rings and no read / unread tones.
- The tab casts one soft shadow downward. An open bottom edge is only for
  surfaces that keep scrolling, so the text has one and the contents don't.

### Changelog sheet

- The version number in the colophon opens the changelog
  (`ReleaseNotes.jsx`, copy in `src/lib/releaseNotes.js`). It is the
  case-study sheet at reading width (42rem): same backdrop, round close
  button, motion, rounded top and open bottom, with the dock floating
  over it. No separate modal style.
- Title in the display face; version and date in mono at caption size;
  one plain bullet per change at body size.

### Version

The site version is v3.4.7 (v3.4.0 added the audience lens, v3.4.1 the dock
scroll behaviour and the desk flower picker, v3.4.2 the picker restyle and
this document, v3.4.3 the Money Map rewrite, Color Analysis updates and the
desk Flower Studio, v3.4.4 the desk in Playground and case-study updates,
v3.4.5 case-study rails, phone reading and Home grids, v3.4.6 the Home
weather card, case-study rewrites and phone chrome, v3.4.7 the case-study
contents tab). Bump `package.json` /
`package-lock.json`, `src/lib/siteMeta.js`, the Home footer, and sidebar
`Current version` (`pageContext.js`, EN and ZH) together.

## Localization

The site is bilingual (English / Chinese), toggled through
`AppSettingsContext`. What translates and what does not is a system rule,
not a per-page decision:

- UI labels, section notes, and sidebar values localize through
  `LABELS`-style dictionaries. A missing Chinese string falls back to
  English — never to a blank.
- Card descriptions localize (`description` / `descriptionZh`). Project
  titles are proper nouns and stay as-is in both languages.
- Tags never translate: they are English category labels in every
  language. Components read `project.tags` directly — there is no
  `tagsZh`, so the rule holds structurally.
- New Chinese copy needs the user's explicit approval. Code, comments,
  and documentation stay in English.
- Language-toggle stability: a localized line of copy can wrap to a
  different number of lines per language (e.g. `.case-studies__section-note`
  is one line in Chinese, two in English; `.home-identity__statement` is one
  line in Chinese, two in English, which used to push the Explore section
  below it up and down). Never let that move the layout:
  reserve the tallest line count with `min-height: <n>lh` so switching
  languages never changes the block's height. Longer text (narrow screens)
  still grows past the minimum — nothing is clipped. The horizontal
  counterpart: navigation tabs change label width per language (e.g.
  `Case Studies` vs `案例研究`), which used to shift every tab and the
  baseline's right edge on toggle. Each tab reserves the widest label
  across languages — a hidden ghost twin of the other language's label
  stacked in the same grid cell (`TopNavigation.jsx`,
  `src/site-chrome.css`) — so toggling never moves the tabs. Never fix
  this by padding copy to equal lengths; that breaks with the next edit.
