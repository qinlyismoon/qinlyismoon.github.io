/**
 * A city's little postcard, played once when its map mark is tapped:
 * the scene rises over the card, the traffic moves for a moment, then it
 * sinks away and the card is back to time and weather. Nothing stays.
 *
 * Drawn in the site's own hand (flat shapes, one warm light), not photos.
 * It follows the real place: lit at local night, and the sky carries the
 * live weather (rain, snow, cloud, sun or moon).
 */

/* ── Chongqing ─────────────────────────────────────────────────────────
   Drawn like a little diorama on the card, not a poster: no sky fill,
   the landmarks stand together on the riverbank and the traffic runs
   along the bottom. Light comes from the upper left. */

const CQ_TERRACES = [
  { x: 34, w: 204, top: 134, bottom: 166 },
  { x: 44, w: 176, top: 112, bottom: 134 },
  { x: 58, w: 134, top: 92, bottom: 112 },
  { x: 84, w: 78, top: 76, bottom: 92 },
];
const CQ_PAGODAS = [
  { x: 107, w: 30, base: 76, tiers: 3 },
  { x: 172, w: 18, base: 92, tiers: 2 },
  { x: 50, w: 18, base: 112, tiers: 2 },
];
const CQ_TOWERS = [
  { x: 6, w: 20, top: 72, crown: "stepped", tone: "warm" },
  { x: 28, w: 16, top: 54, crown: "spire", tone: "blue" },
  { x: 150, w: 18, top: 40, crown: "spire", tone: "blue" },
  { x: 172, w: 22, top: 58, crown: "slant", tone: "teal" },
  { x: 214, w: 18, top: 50, crown: "stepped", tone: "warm" },
  { x: 236, w: 22, top: 66, crown: "box", tone: "grey" },
  { x: 262, w: 16, top: 44, crown: "spire", tone: "teal" },
  { x: 282, w: 24, top: 70, crown: "slant", tone: "blue" },
  { x: 306, w: 16, top: 86, crown: "box", tone: "warm" },
];

/* Curved eave with upturned tips: tile face, gold fascia, red lanterns. */
function Eave({ x, w, y, over = 6, rise = 4.5, lanterns = true, k }) {
  const d = `M${x - over} ${y - 0.5} Q${x - over * 0.4} ${y + 1.6} ${x + over * 0.6} ${y - rise} H${x + w - over * 0.6} Q${x + w + over * 0.4} ${y + 1.6} ${x + w + over} ${y - 0.5} L${x + w + over - 1.2} ${y + 1.8} Q${x + w} ${y + 2.6} ${x + w - 2} ${y + 2.4} H${x + 2} Q${x} ${y + 2.6} ${x - over + 1.2} ${y + 1.8} Z`;
  const tips = `M${x - over} ${y - 0.5} l-1.2 -1.6 M${x + w + over} ${y - 0.5} l1.2 -1.6`;
  const out = [
    <path key={`${k}r`} d={d} fill="url(#cq-roof)" />,
    <path key={`${k}t`} className="cq-tip" d={tips} />,
    <path key={`${k}f`} className="cq-fascia" d={`M${x - over + 1.2} ${y + 1.8} Q${x} ${y + 2.6} ${x + 2} ${y + 2.4} H${x + w - 2} Q${x + w} ${y + 2.6} ${x + w + over - 1.2} ${y + 1.8}`} />,
    <path key={`${k}h`} className="cq-ridge" d={`M${x + over * 0.6} ${y - rise + 0.4} H${x + w - over * 0.6}`} />,
  ];
  if (lanterns) {
    for (let lx = x + 6; lx < x + w - 3; lx += 13) {
      out.push(
        <g key={`${k}l${lx}`} className="cq-lantern">
          <line x1={lx} y1={y + 2.6} x2={lx} y2={y + 3.8} />
          <ellipse cx={lx} cy={y + 5} rx={1.15} ry={1.4} />
        </g>,
      );
    }
  }
  return out;
}

/* One terrace: floors of lattice windows between red posts and rails. */
function Terrace({ x, w, top, bottom, i }) {
  const out = [<rect key="wall" x={x} y={top} width={w} height={bottom - top} fill="url(#cq-wall)" />];
  for (let y = top + 3.5, r = 0; y + 7 <= bottom; y += 8, r += 1) {
    out.push(<rect key={`band${r}`} className="cq-window-band" x={x + 1.5} y={y} width={w - 3} height={5.4} style={{ "--flicker": `${(i * 23 + r * 37) % 100}` }} />);
    const lattice = [];
    for (let lx = x + 3; lx < x + w - 2; lx += 2.2) lattice.push(`M${lx} ${y} V${y + 5.4}`);
    out.push(<path key={`lat${r}`} className="cq-lattice" d={lattice.join(" ")} />);
    const posts = [];
    for (let px = x + 1.5; px <= x + w - 1; px += 9) posts.push(`M${px} ${y - 0.4} V${y + 6.8}`);
    out.push(
      <path key={`post${r}`} className="cq-post" d={posts.join(" ")} />,
      <path key={`rail${r}`} className="cq-rail" d={`M${x} ${y + 6.4} H${x + w}`} />,
    );
  }
  // Shade on the right end of the terrace (light from the left).
  out.push(<rect key="shade" x={x + w - 10} y={top} width={10} height={bottom - top} className="cq-shade" />);
  return <g>{out}</g>;
}

function Pagoda({ x, w, base, tiers, sign, i }) {
  const out = [];
  let y = base - 3;
  let tw = w;
  let tx = x;
  for (let t = 0; t < tiers; t += 1) {
    const h = 9;
    out.push(
      <rect key={`b${t}`} x={tx} y={y - h} width={tw} height={h + 1} fill="url(#cq-wall)" />,
      <rect key={`w${t}`} className="cq-window-band" x={tx + 2} y={y - h + 2.5} width={tw - 4} height={4.6} style={{ "--flicker": `${i * 30 + t * 17}` }} />,
      <path key={`p${t}`} className="cq-post" d={`M${tx + 1} ${y - h} V${y} M${tx + tw - 1} ${y - h} V${y}`} />,
      ...Eave({ x: tx, w: tw, y: y - h, over: 5, rise: 4, lanterns: t === 0, k: `pg${i}${t}` }),
    );
    y -= h + 4.5;
    tx += tw * 0.15;
    tw *= 0.7;
  }
  const cx = tx + tw / 2;
  out.push(<path key="fin" className="cq-finial" d={`M${cx} ${y + 4.5} V${y - 2} M${cx - 1.2} ${y + 1} H${cx + 1.2}`} />);
  if (sign) {
    out.push(
      <rect key="sign" className="cq-sign" x={x + w / 2 - 5} y={base - 11} width={10} height={6.5} rx={0.6} />,
      <path key="signtx" className="cq-sign-text" d={`M${x + w / 2 - 3} ${base - 8.6} h1.6 M${x + w / 2 - 0.8} ${base - 9.4} v2.6 M${x + w / 2 + 1.4} ${base - 8.6} h1.6`} />,
    );
  }
  return <g>{out}</g>;
}

function CqTower({ x, w, top, crown, tone = "blue", i, night, bottom = 167 }) {
  const glass = `url(#cq-glass-${tone})`;
  const shade = Math.round(w * 0.36);
  const out = [];
  let bodyTop = top;
  if (crown === "stepped") {
    out.push(
      <rect key="s2" x={x + w * 0.3} y={top - 9} width={w * 0.4} height={10} fill={glass} />,
      <rect key="s1" x={x + w * 0.14} y={top - 4.5} width={w * 0.72} height={5} fill={glass} />,
    );
  } else if (crown === "spire") {
    out.push(
      <path key="sp" d={`M${x + w * 0.18} ${top} L${x + w / 2} ${top - 11} L${x + w * 0.82} ${top} Z`} fill={glass} />,
      <line key="m" className="cq-mast" x1={x + w / 2} y1={top - 11} x2={x + w / 2} y2={top - 22} />,
      night ? <circle key="ml" className="cq-mast-light" cx={x + w / 2} cy={top - 22} r="0.9" /> : null,
    );
  } else if (crown === "slant") {
    out.push(<path key="sl" d={`M${x} ${top + 7} L${x + w} ${top} V${top + 8} H${x} Z`} fill={glass} />);
    bodyTop = top + 7;
  } else {
    out.push(<rect key="bx" className="cq-tower-shade" x={x + w * 0.25} y={top - 4} width={w * 0.5} height={4.5} />);
  }
  out.push(
    <rect key="b" x={x} y={bodyTop} width={w} height={bottom - bodyTop} fill={glass} />,
    <rect key="sh" className="cq-tower-shade" x={x + w - shade} y={bodyTop} width={shade} height={bottom - bodyTop} />,
    <path key="hl" className="cq-tower-edge" d={`M${x + 0.4} ${bodyTop} V${bottom}`} />,
  );
  const grid = [];
  for (let gy = bodyTop + 3.2; gy < bottom; gy += 3.2) grid.push(`M${x + 0.8} ${gy} H${x + w - 0.8}`);
  for (let gx = x + 3; gx < x + w - 0.5; gx += 3) grid.push(`M${gx} ${bodyTop + 1} V${bottom}`);
  out.push(<path key="g" className="cq-tower-grid" d={grid.join(" ")} />);
  if (night) {
    const lit = [];
    for (let gy = bodyTop + 3.8, r = 0; gy < bottom - 2; gy += 3.2, r += 1) {
      for (let gx = x + 0.9, c = 0; gx < x + w - 2.5; gx += 3, c += 1) {
        if ((r * 73 + c * 151 + i * 37 + r * c * 7) % 11 < 2) lit.push(<rect key={`${r}-${c}`} x={gx + 0.3} y={gy - 0.4} width="2.2" height="2" />);
      }
    }
    out.push(<g key="lit" className="cq-tower-lit">{lit}</g>);
  }
  return <g>{out}</g>;
}

function Chongqing({ kind, night, placed }) {
  const truss = [];
  for (let tx = 192; tx < 330; tx += 9) truss.push(`M${tx} 92 L${tx + 4.5} 83 L${tx + 9} 92`);
  for (let tx = 192; tx < 330; tx += 4.5) truss.push(`M${tx} 83 V92`);
  return (
    <svg
      className="city-scene__art"
      viewBox={placed ? "-60 14 440 186" : "0 0 320 200"}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cq-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cq-stop-wall-top" />
          <stop offset="1" className="cq-stop-wall-bottom" />
        </linearGradient>
        <linearGradient id="cq-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cq-stop-roof-top" />
          <stop offset="1" className="cq-stop-roof-bottom" />
        </linearGradient>
        {["blue", "teal", "warm", "grey"].map((tone) => (
          <linearGradient key={tone} id={`cq-glass-${tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={`cq-stop-${tone}-a`} />
            <stop offset="1" className={`cq-stop-${tone}-b`} />
          </linearGradient>
        ))}
        <linearGradient id="cq-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cq-stop-water-top" />
          <stop offset="1" className="cq-stop-water-bottom" />
        </linearGradient>
        <linearGradient id="cq-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="0.35" stopColor="#000" stopOpacity="1" />
        </linearGradient>
        <radialGradient id="cq-glow" cx="0.42" cy="0.7" r="0.6">
          <stop offset="0" stopColor="#f3a43a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f3a43a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Night: a soft dusk behind the cluster, fading out at the top. */}
      {night ? <rect className="cq-dusk" x="-80" y="30" width="480" height="170" /> : null}
      {kind === "sunny" && !night ? <circle className="cq-sun" cx="40" cy="42" r="8" /> : null}
      {kind === "sunny" && night ? <path className="cq-moon" d="M44 34 a8 8 0 1 0 6 12 a6.5 6.5 0 1 1 -6 -12 Z" /> : null}
      {kind === "cloudy" || kind === "rainy" || kind === "snowy" ? (
        <g className="city-scene__clouds">
          <path className="cq-cloud" d="M60 52 h30 a7 7 0 0 0 -4 -12 a9 9 0 0 0 -17 1 a6 6 0 0 0 -9 11 Z" />
          <path className="cq-cloud cq-cloud--far" d="M232 40 h22 a5 5 0 0 0 -3 -9 a7 7 0 0 0 -13 1 a4.5 4.5 0 0 0 -6 8 Z" />
        </g>
      ) : null}

      {/* City behind. */}
      <g className="cq-towers">
        {CQ_TOWERS.map((t, i) => <CqTower key={t.x} {...t} i={i} night={night} />)}
      </g>

      {/* Qiansimen bridge, as from Hongyadong: a white pylon shaped like
          an upturned "Y" straddling the deck, cables fanned both ways, and a
          red double-deck truss — cars on top, the light rail through the
          middle. */}
      <defs>
        <clipPath id="cq-rail-span"><rect x="196" y="84" width="124" height="16" /></clipPath>
      </defs>
      <g className="cq-bridge">
        <path className="cq-cables" d="M262 40 L248 86 M262 40 L276 86 M262 45 L238 86 M262 45 L286 86 M262 50 L228 86 M262 50 L296 86 M262 55 L218 86 M262 55 L306 86 M262 60 L208 86 M262 60 L316 86 M262 65 L198 86 M262 65 L326 86" />
        <path className="cq-deck-under" d="M196 97.5 H330 V100 H196 Z" />
        <rect className="cq-deck-inside" x="196" y="86" width="134" height="12" />
      </g>
      <g clipPath="url(#cq-rail-span)">
        <g className="city-scene__train">
          {Array.from({ length: 6 }, (_, car) => {
            const cx = car * 19.5;
            const nose = car === 0 ? "M18.5 87.6 H5 Q0 87.6 0 91.2 V96.6 H18.5 Z" : car === 5 ? "M0 87.6 H13.5 Q18.5 87.6 18.5 91.2 V96.6 H0 Z" : "M0 87.6 H18.5 V96.6 H0 Z";
            return (
              <g key={car} transform={`translate(${cx} 0)`}>
                <path className="cq-train-body" d={nose} />
                <rect className="cq-train-stripe" x="0" y="94" width="18.5" height="1.3" />
                <rect className="cq-train-window" x={car === 0 ? 4.5 : 1.8} y="89.2" width={car === 0 || car === 5 ? 11 : 14.8} height="3" rx="0.8" />
              </g>
            );
          })}
        </g>
      </g>
      <g className="cq-bridge">
        <path className="cq-truss" d="M196 98 L200 86 L204 98 M204 98 L208 86 L212 98 M212 98 L216 86 L220 98 M220 98 L224 86 L228 98 M228 98 L232 86 L236 98 M236 98 L240 86 L244 98 M244 98 L248 86 L252 98 M252 98 L256 86 L260 98 M260 98 L264 86 L268 98 M268 98 L272 86 L276 98 M276 98 L280 86 L284 98 M284 98 L288 86 L292 98 M292 98 L296 86 L300 98 M300 98 L304 86 L308 98 M308 98 L312 86 L316 98 M316 98 L320 86 L324 98 M324 98 L328 86 L332 98 M196 86 V98 M204 86 V98 M212 86 V98 M220 86 V98 M228 86 V98 M236 86 V98 M244 86 V98 M252 86 V98 M260 86 V98 M268 86 V98 M276 86 V98 M284 86 V98 M292 86 V98 M300 86 V98 M308 86 V98 M316 86 V98 M324 86 V98" />
        <rect className="cq-deck" x="196" y="84.6" width="134" height="2.4" />
        <rect className="cq-deck" x="196" y="97" width="134" height="1.8" />
        {/* The pylon: two legs rising from the river, meeting high up. */}
        <path className="cq-pylon" d="M242 172 C246 118 253 70 260.4 38 L262 24 L263.6 38 C271 70 278 118 282 172 H273 C270 128 266 92 262 66 C258 92 254 128 251 172 Z" />
        <path className="cq-pylon-shade" d="M262 66 C266 92 270 128 273 172 H282 C278 118 271 70 263.6 38 L262 24 Z" />
      </g>
      {night ? (
        <g className="cq-bridge-lights">
          {Array.from({ length: 17 }, (_, i) => <circle key={i} cx={198 + i * 8} cy="85.8" r="0.7" />)}
        </g>
      ) : null}
      <g className="city-scene__traffic">
        <g className="city-scene__car city-scene__car--a">
          <rect className="cq-car" x="0" y="80.4" width="8" height="4" rx="1.4" />
          <rect className="cq-car-glass" x="2" y="81" width="3.6" height="1.4" rx="0.5" />
          <circle className="cq-headlight" cx="8.2" cy="83" r="0.7" />
        </g>
        <g className="city-scene__car city-scene__car--b">
          <rect className="cq-bus" x="0" y="79.4" width="15" height="5" rx="1.2" />
          <path className="cq-bus-windows" d="M2 80.8 h11" />
          <circle className="cq-headlight" cx="15.2" cy="83" r="0.7" />
        </g>
        <g className="city-scene__car city-scene__car--c">
          <rect className="cq-taxi" x="0" y="80.4" width="8" height="4" rx="1.4" />
          <rect className="cq-car-glass" x="2.4" y="81" width="3.6" height="1.4" rx="0.5" />
          <circle className="cq-headlight" cx="-0.2" cy="83" r="0.7" />
        </g>
      </g>

      {night ? <rect x="20" y="60" width="240" height="120" fill="url(#cq-glow)" /> : null}

      {/* Hongyadong. Walls first, then each terrace's eave over the one above. */}
      {CQ_TERRACES.map((t, i) => <Terrace key={t.top} {...t} i={i} />)}
      {CQ_TERRACES.map((t, i) => (
        <g key={`e${t.top}`}>{Eave({ x: t.x, w: t.w, y: t.top, k: `t${i}` })}</g>
      ))}
      {CQ_PAGODAS.map((p, i) => <Pagoda key={p.x} {...p} i={i} />)}
      {/* The name board on the façade. */}
      <g className="cq-nameboard">
        <rect className="cq-nameboard-frame" x="99" y="95.5" width="46" height="14" rx="1" />
        <rect className="cq-nameboard-face" x="100.4" y="96.9" width="43.2" height="11.2" rx="0.6" />
        <text className="cq-nameboard-text" x="122" y="105.4" textAnchor="middle">洪崖洞</text>
      </g>

      {/* Embankment, river, monorail viaduct. */}
      <rect className="cq-bank" x="-80" y="166" width="480" height="6" />
      <path className="cq-bank-line" d="M-80 166.6 H400" />
      <rect x="-80" y="172" width="480" height="28" fill="url(#cq-water)" />
      {night ? (
        <g className="cq-reflections">
          {[44, 60, 78, 96, 114, 132, 150, 168, 186, 204, 222].map((rx, i) => (
            <rect key={rx} x={rx} y={180 + (i % 3) * 3.5} width={9 - (i % 3) * 2} height="1.1" rx="0.5" />
          ))}
        </g>
      ) : (
        <path className="cq-ripples" d="M18 184 h14 M70 192 h20 M150 186 h12 M214 194 h18 M276 182 h12" />
      )}

      <g className="city-scene__boat">
        <path className="cq-hull" d="M0 184 H44 L40 190 H5 Z" />
        <rect className="cq-deck-1" x="5" y="179" width="34" height="5" rx="0.6" />
        <rect className="cq-deck-2" x="11" y="175" width="22" height="4" rx="0.6" />
        <path className="cq-boat-windows" d="M7 181.4 h30 M13 177 h18" />
      </g>

      {kind === "rainy" ? (
        <g className="city-scene__rain">
          {Array.from({ length: 30 }, (_, i) => (
            <line key={i} x1={(i * 53) % 320} y1={40 + ((i * 29) % 130)} x2={(i * 53) % 320 - 3} y2={49 + ((i * 29) % 130)} />
          ))}
        </g>
      ) : null}
      {kind === "snowy" ? (
        <g className="city-scene__snow">
          {Array.from({ length: 34 }, (_, i) => (
            <circle key={i} cx={(i * 47) % 320} cy={40 + ((i * 31) % 140)} r={0.9 + (i % 2) * 0.5} />
          ))}
        </g>
      ) : null}
    </svg>
  );
}

/* ── Columbus ──────────────────────────────────────────────────────────
   Downtown from the Scioto Mile: the LeVeque Tower (Art Deco, cream
   terracotta, stepped crown) among the towers, the green riverbank, and
   the white leaning arch of the Main Street Bridge with traffic on it. */

const CB_TOWERS = [
  { x: 8, w: 22, top: 96, crown: "box", tone: "grey" },
  { x: 34, w: 18, top: 80, crown: "slant", tone: "blue" },
  { x: 150, w: 26, top: 52, crown: "flat", tone: "rhodes" },
  { x: 180, w: 20, top: 70, crown: "stepped", tone: "warm" },
  { x: 204, w: 16, top: 88, crown: "box", tone: "teal" },
  { x: 58, w: 16, top: 92, crown: "box", tone: "warm" },
  { x: 226, w: 22, top: 78, crown: "slant", tone: "blue" },
  { x: 254, w: 18, top: 94, crown: "stepped", tone: "grey" },
  { x: 280, w: 26, top: 100, crown: "box", tone: "warm" },
];

function LeVeque({ night }) {
  const out = [];
  const piers = (x, w, top, bottom, step = 2.6) => {
    const d = [];
    for (let px = x + 1.4; px < x + w - 0.8; px += step) d.push(`M${px} ${top + 1} V${bottom}`);
    return d.join(" ");
  };
  // Main shaft and its two wings.
  out.push(
    <rect key="wl" x="78" y="104" width="14" height="63" fill="url(#cb-stone)" />,
    <rect key="wr" x="128" y="104" width="14" height="63" fill="url(#cb-stone)" />,
    <rect key="shaft" x="90" y="62" width="40" height="105" fill="url(#cb-stone)" />,
    <rect key="sh" className="cb-shade" x="118" y="62" width="12" height="105" />,
    <rect key="shw" className="cb-shade" x="136" y="104" width="6" height="63" />,
    <path key="p1" className="cb-piers" d={`${piers(90, 40, 62, 167)} ${piers(78, 14, 104, 167, 3.2)} ${piers(128, 14, 104, 167, 3.2)}`} />,
  );
  // Setbacks up to the crown.
  const tiers = [
    { x: 95, w: 30, y: 46, h: 16 },
    { x: 100, w: 20, y: 34, h: 12 },
    { x: 104, w: 12, y: 24, h: 10 },
  ];
  tiers.forEach((t, i) => {
    out.push(
      <rect key={`t${i}`} x={t.x} y={t.y} width={t.w} height={t.h + 0.5} fill="url(#cb-stone)" />,
      <rect key={`ts${i}`} className="cb-shade" x={t.x + t.w * 0.7} y={t.y} width={t.w * 0.3} height={t.h + 0.5} />,
      <path key={`tp${i}`} className="cb-piers" d={piers(t.x, t.w, t.y, t.y + t.h, 2.2)} />,
      <rect key={`tl${i}`} className="cb-ledge" x={t.x - 1} y={t.y + t.h - 0.6} width={t.w + 2} height="1.4" />,
    );
  });
  out.push(
    <path key="cap" d="M104 24 L110 14 L116 24 Z" fill="url(#cb-stone)" />,
    <line key="mast" className="cb-mast" x1="110" y1="14" x2="110" y2="6" />,
    <rect key="l0" className="cb-ledge" x="89" y="61.4" width="42" height="1.6" />,
  );
  if (night) {
    out.push(
      <defs key="ud">
        <linearGradient id="cb-uplight" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe2ad" stopOpacity="0.55" />
          <stop offset="0.7" stopColor="#ffe2ad" stopOpacity="0.08" />
          <stop offset="1" stopColor="#ffe2ad" stopOpacity="0" />
        </linearGradient>
      </defs>,
      // Uplighting: light thrown up from each setback ledge, brightest at
      // the bottom of each tier, plus the lit vertical piers.
      ...tiers.map((t, i) => (
        <rect key={`up${i}`} x={t.x} y={t.y} width={t.w} height={t.h} fill="url(#cb-uplight)" />
      )),
      <rect key="up-top" x="90" y="62" width="40" height="22" fill="url(#cb-uplight)" opacity="0.55" />,
      ...tiers.map((t, i) => (
        <path key={`lp${i}`} className="cb-lit-piers" d={piers(t.x, t.w, t.y + t.h * 0.15, t.y + t.h, 2.2)} />
      )),
      <path key="spire-edge" className="cb-lit-piers" d="M110 14 L104 24 M110 14 L116 24" />,
      <circle key="beacon" className="cb-beacon" cx="110" cy="6" r="0.9" />,

    );
  }
  return <g className="cb-leveque">{out}</g>;
}

function CbTower({ x, w, top, crown, tone, i, night, bottom = 167 }) {
  const fill = `url(#cb-glass-${tone})`;
  const out = [];
  let bodyTop = top;
  if (crown === "stepped") {
    out.push(<rect key="s" x={x + w * 0.18} y={top - 5} width={w * 0.64} height={5.5} fill={fill} />);
  } else if (crown === "slant") {
    out.push(<path key="sl" d={`M${x} ${top + 6} L${x + w} ${top} V${top + 7} H${x} Z`} fill={fill} />);
    bodyTop = top + 6;
  } else if (crown === "box") {
    out.push(<rect key="bx" className="cb-tower-shade" x={x + w * 0.25} y={top - 3.5} width={w * 0.5} height={4} />);
  }
  out.push(
    <rect key="b" x={x} y={bodyTop} width={w} height={bottom - bodyTop} fill={fill} />,
    <rect key="sh" className="cb-tower-shade" x={x + w * 0.64} y={bodyTop} width={w * 0.36} height={bottom - bodyTop} />,
  );
  const grid = [];
  if (tone === "rhodes") {
    for (let gx = x + 2; gx < x + w - 1; gx += 2.4) grid.push(`M${gx} ${bodyTop + 1} V${bottom}`);
  } else {
    for (let gy = bodyTop + 3.2; gy < bottom; gy += 3.2) grid.push(`M${x + 0.8} ${gy} H${x + w - 0.8}`);
    for (let gx = x + 3; gx < x + w - 0.5; gx += 3) grid.push(`M${gx} ${bodyTop + 1} V${bottom}`);
  }
  out.push(<path key="g" className={tone === "rhodes" ? "cb-rhodes-fins" : "cq-tower-grid"} d={grid.join(" ")} />);
  if (night) {
    const lit = [];
    for (let gy = bodyTop + 3.8, r = 0; gy < bottom - 2; gy += 3.2, r += 1) {
      for (let gx = x + 0.9, c = 0; gx < x + w - 2.5; gx += 3, c += 1) {
        if ((r * 73 + c * 151 + i * 37 + r * c * 7) % 11 < 2) lit.push(<rect key={`${r}-${c}`} x={gx + 0.3} y={gy - 0.4} width="2.2" height="2" />);
      }
    }
    out.push(<g key="lit" className="cq-tower-lit">{lit}</g>);
  }
  return <g>{out}</g>;
}

function Columbus({ kind, night, placed }) {
  // Main Street Bridge: a single white arch leaning over the deck.
  const L = 196;
  const R = 334;
  const deckY = 160;
  const apex = 118;
  const cx = (L + R) / 2;
  const arcY = (x) => {
    const t = (x - cx) / ((R - L) / 2);
    return deckY - (deckY - apex) * (1 - t * t);
  };
  const arch = [];
  for (let x = L; x <= R; x += 3) arch.push(`${x === L ? "M" : "L"}${x} ${arcY(x).toFixed(1)}`);
  const hangers = [];
  for (let x = L + 10; x < R - 8; x += 7) hangers.push(`M${x} ${(arcY(x) + 1).toFixed(1)} L${x + 3} ${deckY}`);
  return (
    <svg
      className="city-scene__art"
      viewBox={placed ? "-60 14 440 186" : "0 0 320 200"}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cb-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cb-stop-stone-a" />
          <stop offset="1" className="cb-stop-stone-b" />
        </linearGradient>
        {["blue", "teal", "warm", "grey", "rhodes"].map((tone) => (
          <linearGradient key={tone} id={`cb-glass-${tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={`cb-stop-${tone}-a`} />
            <stop offset="1" className={`cb-stop-${tone}-b`} />
          </linearGradient>
        ))}
        <linearGradient id="cb-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cq-stop-water-top" />
          <stop offset="1" className="cq-stop-water-bottom" />
        </linearGradient>
      </defs>

      {night ? <rect className="cq-dusk" x="-80" y="30" width="480" height="170" /> : null}
      {kind === "sunny" && !night ? <circle className="cq-sun" cx="40" cy="42" r="8" /> : null}
      {kind === "sunny" && night ? <path className="cq-moon" d="M44 34 a8 8 0 1 0 6 12 a6.5 6.5 0 1 1 -6 -12 Z" /> : null}
      {kind === "cloudy" || kind === "rainy" || kind === "snowy" ? (
        <g className="city-scene__clouds">
          <path className="cq-cloud" d="M196 48 h30 a7 7 0 0 0 -4 -12 a9 9 0 0 0 -17 1 a6 6 0 0 0 -9 11 Z" />
          <path className="cq-cloud cq-cloud--far" d="M18 60 h22 a5 5 0 0 0 -3 -9 a7 7 0 0 0 -13 1 a4.5 4.5 0 0 0 -6 8 Z" />
        </g>
      ) : null}

      <g>{CB_TOWERS.map((t, i) => <CbTower key={t.x} {...t} i={i} night={night} />)}</g>
      <LeVeque night={night} />

      {/* Scioto Mile: green bank with round trees and lamp posts. */}
      <rect className="cb-park" x="-80" y="160" width="480" height="7" />
      <g className="cb-trees">
        {[-30, -10, 8, 24, 44, 64, 150, 168, 186].map((tx, i) => (
          <g key={tx}>
            <line className="cb-trunk" x1={tx} y1="161" x2={tx} y2="155" />
            <circle className={i % 2 ? "cb-tree cb-tree--b" : "cb-tree"} cx={tx} cy={152 - (i % 3)} r={4.4 + (i % 2)} />
          </g>
        ))}
      </g>
      <rect className="cq-bank" x="-80" y="166" width="480" height="5" />
      <path className="cq-bank-line" d="M-80 166.6 H400" />
      <rect x="-80" y="171" width="480" height="29" fill="url(#cb-water)" />
      {night ? (
        <g className="cq-reflections">
          {[96, 104, 112, 120, 230, 260, 290].map((rx, i) => (
            <rect key={rx} x={rx} y={178 + (i % 3) * 3.5} width={7 - (i % 3)} height="1.1" rx="0.5" />
          ))}
        </g>
      ) : (
        <path className="cq-ripples" d="M18 184 h14 M70 192 h20 M150 186 h12 M214 194 h18 M276 182 h12" />
      )}

      {/* Main Street Bridge. */}
      <g className="cb-bridge">
        <path className="cb-hangers" d={hangers.join(" ")} />
        <path className="cb-arch" d={arch.join(" ")} />
        <path className="cb-deck" d={`M${L - 10} ${deckY} H${R + 20} V${deckY + 3} H${L - 10} Z`} />
        <path className="cb-deck-under" d={`M${L - 10} ${deckY + 3} H${R + 20} V${deckY + 4} H${L - 10} Z`} />
        <path className="cb-pier" d={`M${L + 30} ${deckY + 4} h6 l-1 8 h-4 Z M${R - 34} ${deckY + 4} h6 l-1 8 h-4 Z`} />
        {night ? (
          <g className="cq-bridge-lights">
            {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={L - 4 + i * 9} cy={deckY + 0.8} r="0.7" />)}
          </g>
        ) : null}
      </g>
      <g className="cb-traffic">
        <g className="cb-car cb-car--a">
          <rect className="cq-car" x="0" y="155.6" width="8" height="4" rx="1.4" />
          <rect className="cq-car-glass" x="2" y="156.2" width="3.6" height="1.4" rx="0.5" />
          <circle className="cq-headlight" cx="8.2" cy="158.3" r="0.7" />
        </g>
        <g className="cb-car cb-car--b">
          <rect className="cb-cota" x="0" y="154.4" width="17" height="5.2" rx="1.2" />
          <rect className="cb-cota-band" x="0" y="157.6" width="17" height="1" />
          <path className="cq-bus-windows" d="M2 156 h13" />
          <circle className="cq-headlight" cx="17.2" cy="158.3" r="0.7" />
        </g>
        <g className="cb-car cb-car--c">
          <rect className="cb-car-red" x="0" y="155.6" width="8" height="4" rx="1.4" />
          <rect className="cq-car-glass" x="2.4" y="156.2" width="3.6" height="1.4" rx="0.5" />
          <circle className="cq-headlight" cx="-0.2" cy="158.3" r="0.7" />
        </g>
      </g>

      {kind === "rainy" ? (
        <g className="city-scene__rain">
          {Array.from({ length: 30 }, (_, i) => (
            <line key={i} x1={(i * 53) % 320} y1={40 + ((i * 29) % 130)} x2={(i * 53) % 320 - 3} y2={49 + ((i * 29) % 130)} />
          ))}
        </g>
      ) : null}
      {kind === "snowy" ? (
        <g className="city-scene__snow">
          {Array.from({ length: 34 }, (_, i) => (
            <circle key={i} cx={(i * 47) % 320} cy={40 + ((i * 31) % 140)} r={0.9 + (i % 2) * 0.5} />
          ))}
        </g>
      ) : null}
    </svg>
  );
}

/* ── Card compositions ─────────────────────────────────────────────────
   The scene fills the whole card behind the text. The clock and weather
   sit top-left, so the left side stays low (the bridge, running off the
   left edge) and the tall landmark rises on the right, into the empty
   top-right corner. Card space: 400 × 300, ground at y 262. */

const CARD_VIEW = "0 0 400 300";
const GROUND = 262;

function CardWeather({ kind, night }) {
  return (
    <g className="part-fade" style={{ "--d": "0ms" }}>
      {night ? (
        <>
          <defs>
            <linearGradient id="card-night-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1f2434" />
              <stop offset="0.62" stopColor="#2b2d42" />
              <stop offset="0.88" stopColor="#3d3546" />
            </linearGradient>
            <radialGradient id="card-city-glow" cx="0.68" cy="0.92" r="0.6">
              <stop offset="0" stopColor="#ffb257" stopOpacity="0.28" />
              <stop offset="1" stopColor="#ffb257" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="400" height="300" fill="url(#card-night-sky)" />
          <rect x="0" y="80" width="400" height="220" fill="url(#card-city-glow)" />
        </>
      ) : null}
      {kind === "sunny" && !night ? <circle className="cq-sun" cx="300" cy="44" r="9" /> : null}
      {kind === "sunny" && night ? <path className="cq-moon" d="M304 34 a9 9 0 1 0 7 13 a7.5 7.5 0 1 1 -7 -13 Z" /> : null}
      {kind === "cloudy" || kind === "rainy" || kind === "snowy" ? (
        // Clouds in the open sky right of the text, behind the towers,
        // each drifting slowly on its own.
        <g>
          <g className="card-cloud card-cloud--a"><path className="cq-cloud" d="M262 40 h32 a7 7 0 0 0 -4 -13 a10 10 0 0 0 -18 1 a6.5 6.5 0 0 0 -10 12 Z" /></g>
          <g className="card-cloud card-cloud--b"><path className="cq-cloud cq-cloud--far" d="M306 64 h22 a5 5 0 0 0 -3 -9 a7 7 0 0 0 -13 1 a4.5 4.5 0 0 0 -6 8 Z" /></g>
          <g className="card-cloud card-cloud--c"><path className="cq-cloud cq-cloud--far" d="M232 74 h16 a4 4 0 0 0 -2.4 -7 a5.5 5.5 0 0 0 -10 0.8 a3.6 3.6 0 0 0 -3.6 6.2 Z" /></g>
        </g>
      ) : null}
    </g>
  );
}

/* Rain and snow: every drop falls on its own, at its own speed, length
   and brightness, starting part-way through its fall so nothing lines up. */
function CardPrecip({ kind }) {
  if (kind === "rainy") {
    return (
      <g className="card-rain">
        {Array.from({ length: 96 }, (_, i) => {
          // Spread evenly across the card with a little jitter (no columns).
          const x = ((i + 0.5) / 96) * 410 - 5 + (((i * 37) % 11) - 5) * 1.1;
          const len = 5 + ((i * 7) % 6);
          const dur = 0.55 + ((i * 29) % 40) / 100;
          return (
            <line
              key={i}
              className="card-drop"
              x1={x}
              y1={0}
              x2={x - len * 0.12}
              y2={len}
              style={{
                "--dur": `${dur}s`,
                "--delay": `${-((i * 61) % 100) / 100 * dur}s`,
                opacity: 0.35 + ((i * 13) % 5) * 0.1,
              }}
            />
          );
        })}
      </g>
    );
  }
  if (kind === "snowy") {
    return (
      <g className="card-snow">
        {Array.from({ length: 48 }, (_, i) => {
          const dur = 6 + ((i * 37) % 60) / 10;
          return (
            <circle
              key={i}
              className="card-flake"
              cx={((i + 0.5) / 48) * 400 + (((i * 29) % 9) - 4) * 1.5}
              cy={0}
              r={0.8 + (i % 3) * 0.45}
              style={{ "--dur": `${dur}s`, "--delay": `${-((i * 53) % 100) / 100 * dur}s` }}
            />
          );
        })}
      </g>
    );
  }
  return null;
}

function CardWater({ night, lights }) {
  return (
    <>
      <g className="part-wipe" style={{ "--d": "0ms" }}>
      <rect className="cq-bank" x="0" y={GROUND} width="400" height="5" />
      <path className="cq-bank-line" d={`M0 ${GROUND + 0.6} H400`} />
      <rect x="0" y={GROUND + 5} width="400" height={300 - GROUND - 5} className="card-water" />
      {night ? (
        // Reflections: under each lit building, a column of broken
        // horizontal bands, fading and narrowing as they go down.
        <g className="card-reflections">
          {lights.map(([rx, w], i) =>
            [0, 1, 2].map((k) => {
              const bw = w * (0.55 - k * 0.12) * (0.8 + ((i * 7 + k * 5) % 4) * 0.12);
              const off = (((i * 13 + k * 29) % 7) - 3) * 1.2;
              return (
                <rect
                  key={`${rx}-${k}`}
                  x={rx + (w - bw) / 2 + off}
                  y={GROUND + 9 + k * 6 + ((i + k) % 2) * 1.5}
                  width={bw}
                  height="1.2"
                  rx="0.6"
                  style={{ opacity: 0.32 - k * 0.08 }}
                />
              );
            }),
          )}
        </g>
      ) : (
        <path className="card-ripples" d="M26 280 h16 M92 288 h22 M178 282 h14 M250 290 h20 M330 279 h14" />
      )}
      </g>
    </>
  );
}

const CQ_CARD_TOWERS = [
  { x: 10, w: 18, top: 196, crown: "box", tone: "warm" },
  { x: 30, w: 16, top: 184, crown: "slant", tone: "grey" },
  { x: 230, w: 30, top: 96, jfb: true },
  { x: 260, w: 18, top: 66, crown: "slant", tone: "teal" },
  { x: 288, w: 22, top: 40, crown: "spire", tone: "blue" },
  { x: 318, w: 20, top: 70, crown: "stepped", tone: "warm" },
  { x: 346, w: 22, top: 54, crown: "slant", tone: "teal" },
  { x: 374, w: 26, top: 92, crown: "box", tone: "grey" },
];

/* Jiefangbei, the Liberation Monument: a slender white octagonal
   column on a stepped plinth in a ring of flowers, a clock band near the
   top, a small gallery and cap. */
function Jiefangbei({ x, w, top, night }) {
  // Proportions from the monument: plinth, octagonal shaft, a wider clock
  // stage, a railed gallery and a domed cap — about 1 : 5.5 overall.
  const H = GROUND - top;
  const cx = x + w / 2;
  const y = (f) => GROUND - H * f; // f = share of the height from the ground
  const half = (k) => (w * k) / 2;
  const shaft = half(0.66);
  const stage = half(0.78);
  const grooves = [];
  for (let gx = cx - shaft + 2.4; gx < cx + shaft - 1.2; gx += 2.6) grooves.push(`M${gx} ${y(0.72)} V${y(0.1)}`);
  return (
    <g className="cq-jfb">
      <ellipse className="cq-jfb-flowers" cx={cx} cy={GROUND - 1} rx={w * 0.95} ry="3" />
      <ellipse className="cq-jfb-flowers-red" cx={cx} cy={GROUND - 1.3} rx={w * 0.62} ry="1.8" />
      <rect className="cq-jfb-step" x={cx - half(1.12)} y={y(0.05)} width={w * 1.12} height={H * 0.05} rx="0.6" />
      <rect className="cq-jfb-step" x={cx - half(0.92)} y={y(0.1)} width={w * 0.92} height={H * 0.05 + 0.4} rx="0.6" />
      {/* Shaft: octagon read as a lit face and a shaded face. */}
      <path className="cq-jfb-body" d={`M${cx - shaft - 0.8} ${y(0.1)} L${cx - shaft} ${y(0.72)} H${cx + shaft} L${cx + shaft + 0.8} ${y(0.1)} Z`} />
      <path className="cq-jfb-shade" d={`M${cx + shaft * 0.3} ${y(0.1)} L${cx + shaft * 0.3} ${y(0.72)} H${cx + shaft} L${cx + shaft + 0.8} ${y(0.1)} Z`} />
      <path className="cq-jfb-edge" d={`M${cx - shaft * 0.3} ${y(0.1)} V${y(0.72)}`} />
      <path className="cq-jfb-grooves" d={grooves.join(" ")} />
      {/* Clock stage. */}
      <rect className="cq-jfb-body" x={cx - stage} y={y(0.84)} width={stage * 2} height={H * 0.12 + 0.5} rx="0.6" />
      <rect className="cq-jfb-shade" x={cx + stage * 0.3} y={y(0.84)} width={stage * 0.7} height={H * 0.12 + 0.5} />
      {/* Clock face centred on the clock stage, just under the gallery. */}
      <circle className="cq-jfb-clock" cx={cx} cy={y(0.795)} r={w * 0.17} />
      <path className="cq-jfb-hands" d={`M${cx} ${y(0.795)} V${y(0.795) - w * 0.12} M${cx} ${y(0.795)} H${cx + w * 0.09}`} />
      {/* Gallery and cap. */}
      <rect className="cq-jfb-ledge" x={cx - half(0.98)} y={y(0.855)} width={w * 0.98} height={H * 0.018 + 0.6} rx="0.5" />
      <path className="cq-jfb-rail" d={`M${cx - half(0.92)} ${y(0.855)} V${y(0.88)} H${cx + half(0.92)} V${y(0.855)} M${cx - half(0.46)} ${y(0.88)} V${y(0.855)} M${cx} ${y(0.88)} V${y(0.855)} M${cx + half(0.46)} ${y(0.88)} V${y(0.855)}`} />
      <rect className="cq-jfb-body" x={cx - half(0.52)} y={y(0.94)} width={w * 0.52} height={H * 0.06 + 0.4} />
      <path className="cq-jfb-body" d={`M${cx - half(0.62)} ${y(0.94)} Q${cx} ${y(0.985)} ${cx + half(0.62)} ${y(0.94)} Z`} />
      <line className="cq-jfb-pole" x1={cx} y1={y(0.98)} x2={cx} y2={y(1.03)} />
      {night ? <ellipse className="cq-jfb-glow" cx={cx} cy={y(0.5)} rx={w * 0.7} ry={H * 0.5} /> : null}
    </g>
  );
}

function ChongqingCard({ kind, night }) {
  // Qiansimen bridge on the left: deck from off the left edge into the
  // halls, the white pylon standing in the river below the text.
  const P = 132;
  const deckTop = 214;
  const truss = [];
  for (let x = -8; x < 230; x += 8) truss.push(`M${x} ${deckTop + 14} L${x + 4} ${deckTop + 2} L${x + 8} ${deckTop + 14}`);
  for (let x = -8; x < 232; x += 8) truss.push(`M${x} ${deckTop + 2} V${deckTop + 14}`);
  const cables = [];
  [188, 193, 198, 203, 208].forEach((y, i) => {
    cables.push(`M${P} ${y} L${P - 20 - i * 18} ${deckTop}`, `M${P} ${y} L${P + 20 + i * 18} ${deckTop}`);
  });
  return (
    <svg className="city-scene__art" viewBox={CARD_VIEW} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="cq-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cq-stop-wall-top" />
          <stop offset="1" className="cq-stop-wall-bottom" />
        </linearGradient>
        <linearGradient id="cq-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cq-stop-roof-top" />
          <stop offset="1" className="cq-stop-roof-bottom" />
        </linearGradient>
        {["blue", "teal", "warm", "grey"].map((tone) => (
          <linearGradient key={tone} id={`cq-glass-${tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={`cq-stop-${tone}-a`} />
            <stop offset="1" className={`cq-stop-${tone}-b`} />
          </linearGradient>
        ))}
        <clipPath id="cq-card-rail"><rect x="-10" y={deckTop} width="226" height="16" /></clipPath>
      </defs>
      <CardWeather kind={kind} night={night} />

      <g className="layer-far">{CQ_CARD_TOWERS.filter((t) => !t.jfb).map((t, i) => <g key={t.x} className="part-rise" style={{ "--d": `${80 + i * 55}ms` }}><CqTower {...t} i={i} night={night} bottom={GROUND + 1} /></g>)}</g>
      <g className="layer-mid">{CQ_CARD_TOWERS.filter((t) => t.jfb).map((t) => <g key={t.x} className="part-rise part-rise--slow" style={{ "--d": "260ms" }}><Jiefangbei x={t.x} w={t.w} top={t.top} night={night} /></g>)}</g>

      {/* Bridge (behind the halls on the right end). */}
      <g className="cq-bridge">
        <path className="cq-cables part-fade" style={{ "--d": "900ms" }} d={cables.join(" ")} />
        <rect className="cq-deck-inside part-grow-out" style={{ "--d": "420ms", transformOrigin: "59% 50%" }} x="-10" y={deckTop + 2} width="240" height="12" />
      </g>
      <g clipPath="url(#cq-card-rail)" className="part-fade" style={{ "--d": "700ms" }}>
        <g className="city-scene__train card-train">
          {Array.from({ length: 6 }, (_, car) => {
            const nose = car === 0 ? `M18.5 ${deckTop + 3.6} H5 Q0 ${deckTop + 3.6} 0 ${deckTop + 7.2} V${deckTop + 12.6} H18.5 Z` : car === 5 ? `M0 ${deckTop + 3.6} H13.5 Q18.5 ${deckTop + 3.6} 18.5 ${deckTop + 7.2} V${deckTop + 12.6} H0 Z` : `M0 ${deckTop + 3.6} H18.5 V${deckTop + 12.6} H0 Z`;
            return (
              <g key={car} transform={`translate(${car * 19.5} 0)`}>
                <path className="cq-train-body" d={nose} />
                <rect className="cq-train-stripe" x="0" y={deckTop + 10} width="18.5" height="1.3" />
                <rect className="cq-train-window" x={car === 0 ? 4.5 : 1.8} y={deckTop + 5.2} width={car === 0 || car === 5 ? 11 : 14.8} height="3" rx="0.8" />
              </g>
            );
          })}
        </g>
      </g>
      <g className="cq-bridge">
        <g className="part-grow-out" style={{ "--d": "420ms", transformOrigin: "59% 50%" }}>
          <path className="cq-truss" d={truss.join(" ")} />
          <rect className="cq-deck" x="-10" y={deckTop} width="240" height="2.4" />
          <rect className="cq-deck" x="-10" y={deckTop + 13.4} width="240" height="1.8" />
        </g>
        <g className="part-rise" style={{ "--d": "140ms" }}>
        <path className="cq-pylon" d={`M${P - 15} ${GROUND} C${P - 12} 240 ${P - 7} 206 ${P - 1.4} 188 L${P} 176 L${P + 1.4} 188 C${P + 7} 206 ${P + 12} 240 ${P + 15} ${GROUND} H${P + 7.5} C${P + 5.5} 244 ${P + 3} 220 ${P} 204 C${P - 3} 220 ${P - 5.5} 244 ${P - 7.5} ${GROUND} Z`} />
        <path className="cq-pylon-shade" d={`M${P} 204 C${P + 3} 220 ${P + 5.5} 244 ${P + 7.5} ${GROUND} H${P + 15} C${P + 12} 240 ${P + 7} 206 ${P + 1.4} 188 L${P} 176 Z`} />
        </g>
        {night ? (
          <g className="cq-bridge-lights part-fade" style={{ "--d": "700ms" }}>
            {Array.from({ length: 28 }, (_, i) => <circle key={i} cx={-6 + i * 8} cy={deckTop + 1.2} r="0.7" />)}
          </g>
        ) : null}
      </g>
      <g className="card-traffic part-fade" style={{ "--d": "760ms" }}>
        <g className="card-car card-car--a">
          <rect className="cq-car" x="0" y={deckTop - 4.4} width="8" height="4" rx="1.4" />
          <circle className="cq-headlight" cx="8.2" cy={deckTop - 1.7} r="0.7" />
        </g>
        <g className="card-car card-car--b">
          <rect className="cq-bus" x="0" y={deckTop - 5.4} width="15" height="5" rx="1.2" />
          <path className="cq-bus-windows" d={`M2 ${deckTop - 4} h11`} />
          <circle className="cq-headlight" cx="15.2" cy={deckTop - 1.7} r="0.7" />
        </g>
        <g className="card-car card-car--c">
          <rect className="cq-taxi" x="0" y={deckTop - 4.4} width="8" height="4" rx="1.4" />
          <circle className="cq-headlight" cx="-0.2" cy={deckTop - 1.7} r="0.7" />
        </g>
      </g>

      {night ? <ellipse className="card-halo" cx="300" cy="226" rx="120" ry="70" /> : null}
      {/* Hongyadong on the right, its tallest pagoda reaching up. */}
      <g className="card-hyd" transform={`translate(${386 - 238 * 0.86} ${GROUND - 166 * 0.86}) scale(0.86)`}>
        {CQ_TERRACES.map((t, i) => (
          <g key={t.top} className="part-rise" style={{ "--d": `${200 + i * 90}ms` }}>
            <Terrace {...t} i={i} />
            {Eave({ x: t.x, w: t.w, y: t.top, k: `t${i}` })}
          </g>
        ))}
        {CQ_PAGODAS.map((p, i) => (
          <g key={p.x} className="part-rise" style={{ "--d": `${560 + i * 80}ms` }}>
            <Pagoda {...p} i={i} />
          </g>
        ))}
        <g className="cq-nameboard part-pop" style={{ "--d": "820ms" }}>
          <rect className="cq-nameboard-frame" x="99" y="95.5" width="46" height="14" rx="1" />
          <rect className="cq-nameboard-face" x="100.4" y="96.9" width="43.2" height="11.2" rx="0.6" />
          <text className="cq-nameboard-text" x="122" y="105.4" textAnchor="middle">洪崖洞</text>
        </g>
      </g>

      <CardWater night={night} lights={[[220, 150], [236, 22], [262, 18], [290, 22], [320, 20], [348, 22], [376, 22], [12, 16], [30, 14]]} />
      <g className="part-fade" style={{ "--d": "800ms" }}><g className="city-scene__boat card-boat">
        <path className="cq-hull" d={`M0 ${GROUND + 18} H44 L40 ${GROUND + 24} H5 Z`} />
        <rect className="cq-deck-1" x="5" y={GROUND + 13} width="34" height="5" rx="0.6" />
        <rect className="cq-deck-2" x="11" y={GROUND + 9} width="22" height="4" rx="0.6" />
        <path className="cq-boat-windows" d={`M7 ${GROUND + 15.4} h30 M13 ${GROUND + 11} h18`} />
        {/* Mast with a small red light, like the beacon on LeVeque's spire. */}
        <line className="card-boat-mast" x1="22" y1={GROUND + 9} x2="22" y2={GROUND + 4.6} />
        <circle className="cb-beacon card-boat-light" cx="22" cy={GROUND + 4.2} r="0.75" />
      </g></g>
      <CardPrecip kind={kind} />
    </svg>
  );
}

const CB_CARD_TOWERS = [
  { x: 6, w: 18, top: 206, crown: "box", tone: "grey" },
  { x: 178, w: 18, top: 168, crown: "slant", tone: "teal" },
  { x: 200, w: 18, top: 156, crown: "stepped", tone: "warm" },
  { x: 224, w: 26, top: 104, crown: "flat", tone: "rhodes" },
  { x: 356, w: 20, top: 92, crown: "slant", tone: "blue" },
  { x: 378, w: 22, top: 128, crown: "box", tone: "warm" },
];

function ColumbusCard({ kind, night }) {
  // Main Street Bridge on the left, running off the left edge.
  const L = -24;
  const R = 220;
  const deckY = 248;
  const apex = 214;
  const cx = (L + R) / 2;
  const arcY = (x) => {
    const t = (x - cx) / ((R - L) / 2);
    return deckY - (deckY - apex) * (1 - t * t);
  };
  const archLeft = [];
  for (let x = L; x <= cx; x += 3) archLeft.push(`${x === L ? "M" : "L"}${x} ${arcY(x).toFixed(1)}`);
  archLeft.push(`L${cx} ${apex}`);
  const archRight = [];
  for (let x = R; x >= cx; x -= 3) archRight.push(`${x === R ? "M" : "L"}${x} ${arcY(x).toFixed(1)}`);
  archRight.push(`L${cx} ${apex}`);
  const hangers = [];
  for (let x = L + 12; x < R - 8; x += 8) hangers.push(`M${x} ${(arcY(x) + 1).toFixed(1)} L${x + 4} ${deckY}`);
  return (
    <svg className="city-scene__art" viewBox={CARD_VIEW} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="cb-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="cb-stop-stone-a" />
          <stop offset="1" className="cb-stop-stone-b" />
        </linearGradient>
        {["blue", "teal", "warm", "grey", "rhodes"].map((tone) => (
          <linearGradient key={tone} id={`cb-glass-${tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className={`cb-stop-${tone}-a`} />
            <stop offset="1" className={`cb-stop-${tone}-b`} />
          </linearGradient>
        ))}
      </defs>
      <CardWeather kind={kind} night={night} />

      <g className="layer-far">{CB_CARD_TOWERS.map((t, i) => <g key={t.x} className="part-rise" style={{ "--d": `${80 + i * 55}ms` }}><CbTower {...t} i={i} night={night} bottom={GROUND + 1} /></g>)}</g>
      {/* LeVeque Tower, larger, on the right, rising into the corner. */}
      <g className="part-rise part-rise--slow" style={{ "--d": "180ms" }}>
        <g transform={`translate(310 ${GROUND}) scale(1.32) translate(-110 -167)`}>
          <LeVeque night={night} />
        </g>
      </g>

      {/* Scioto Mile. */}
      <rect className="cb-park part-wipe" style={{ "--d": "60ms" }} x="0" y={GROUND - 6} width="400" height="7" />
      <g>
        {[4, 160, 176, 194, 214, 240, 256, 362, 380, 396].map((tx, i) => (
          <g key={tx} className="part-pop" style={{ "--d": `${420 + i * 45}ms` }}>
            <line className="cb-trunk" x1={tx} y1={GROUND - 5} x2={tx} y2={GROUND - 11} />
            <circle className={i % 2 ? "cb-tree cb-tree--b" : "cb-tree"} cx={tx} cy={GROUND - 14 - (i % 3)} r={4.6 + (i % 2)} />
          </g>
        ))}
      </g>

      <CardWater night={night} lights={[[258, 30], [290, 22], [316, 26], [224, 24], [356, 18], [378, 20], [180, 16], [6, 16]]} />

      {/* Main Street Bridge. */}
      <g className="cb-bridge">
        <path className="cb-pier part-rise" style={{ "--d": "120ms" }} d={`M60 ${deckY + 4} h6 l-1 ${GROUND - deckY + 2} h-4 Z M150 ${deckY + 4} h6 l-1 ${GROUND - deckY + 2} h-4 Z`} />
        <g className="part-join" style={{ "--d": "300ms" }}>
          <path className="cb-deck" d={`M-10 ${deckY} H${R + 26} V${deckY + 3} H-10 Z`} />
          <path className="cb-deck-under" d={`M-10 ${deckY + 3} H${R + 26} V${deckY + 4} H-10 Z`} />
        </g>
        <path className="cb-hangers part-fade" style={{ "--d": "1150ms" }} d={hangers.join(" ")} />
        <path className="cb-arch part-draw" style={{ "--d": "620ms" }} pathLength="1" d={archLeft.join(" ")} />
        <path className="cb-arch part-draw" style={{ "--d": "620ms" }} pathLength="1" d={archRight.join(" ")} />
        {night ? (
          <g className="cq-bridge-lights">
            {Array.from({ length: 28 }, (_, i) => <circle key={i} cx={-6 + i * 9} cy={deckY + 0.8} r="0.7" />)}
          </g>
        ) : null}
      </g>
      <g className="card-traffic part-fade" style={{ "--d": "760ms" }}>
        <g className="card-car card-car--a">
          <rect className="cq-car" x="0" y={deckY - 4.4} width="8" height="4" rx="1.4" />
          <circle className="cq-headlight" cx="8.2" cy={deckY - 1.7} r="0.7" />
        </g>
        <g className="card-car card-car--b">
          <rect className="cb-cota" x="0" y={deckY - 5.6} width="17" height="5.2" rx="1.2" />
          <rect className="cb-cota-band" x="0" y={deckY - 2.4} width="17" height="1" />
          <path className="cq-bus-windows" d={`M2 ${deckY - 4} h13`} />
          <circle className="cq-headlight" cx="17.2" cy={deckY - 1.7} r="0.7" />
        </g>
        <g className="card-car card-car--c">
          <rect className="cb-car-red" x="0" y={deckY - 4.4} width="8" height="4" rx="1.4" />
          <circle className="cq-headlight" cx="-0.2" cy={deckY - 1.7} r="0.7" />
        </g>
      </g>
      <CardPrecip kind={kind} />
    </svg>
  );
}

const CARD_SCENES = { chongqing: ChongqingCard, ohio: ColumbusCard };

const SCENES = { chongqing: Chongqing, ohio: Columbus };

export function hasCityScene(place) {
  return Boolean(SCENES[place]);
}

export default function CityScene({ place, kind, night, playing, onEnd }) {
  const Art = SCENES[place];
  if (!Art || !playing) return null;
  return (
    <div
      className={`city-scene${night ? " is-night" : ""}`}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onEnd?.();
      }}
      aria-hidden="true"
    >
      <Art kind={kind} night={night} />
    </div>
  );
}

/** The scene placed in the card (not an overlay): it stays, and swaps
 *  with a soft rise when the city changes. Traffic keeps moving slowly. */
export function CityArt({ place, kind, night }) {
  const Art = CARD_SCENES[place];
  if (!Art) return null;
  return (
    <div className={`city-scene city-scene--placed${night ? " is-night" : ""}`} aria-hidden="true">
      <Art kind={kind} night={night} />
    </div>
  );
}
