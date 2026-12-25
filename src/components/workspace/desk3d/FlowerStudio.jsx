import { useEffect, useMemo, useRef, useState } from "react";

/* An illustrated flower-arranging card: pick a vase, drag stems from the table into it
   (or tap them), choose colours for roses, peonies and hydrangeas, tap a stem in the
   vase to take it out, then "Done" sends the bouquet to the 3D vase. Nothing in the
   room changes until Done. Stems travel as "kind" or "kind:colour" strings. */

export const FLOWER_KINDS = ["lily", "peony", "rose", "daisy", "hydrangea"];
export const MAX_STEMS = 9;
const NAMES = {
  en: { lily: "Lily", peony: "Peony", rose: "Rose", daisy: "Daisy", hydrangea: "Hydrangea" },
  zh: { lily: "百合", peony: "芍药", rose: "玫瑰", daisy: "雏菊", hydrangea: "绣球" },
};
const COPY = {
  en: { title: "arrange flowers", full: "The vase is full", clear: "Clear", done: "Done", close: "Close", remove: "Take out", vase: "Vase", colour: "Colour", vases: { glass: "Glass", white: "White ceramic", bud: "Narrow neck" }, colours: { pink: "Pink", red: "Red", cream: "Cream", peach: "Peach", blush: "Blush", coral: "Coral", white: "White", plum: "Plum", blue: "Blue", lilac: "Lilac" } },
  zh: { title: "插一束花", full: "花瓶满了", clear: "清空", done: "好了", close: "关闭", remove: "拿出来", vase: "花瓶", colour: "颜色", vases: { glass: "玻璃", white: "白瓷", bud: "束口" }, colours: { pink: "粉", red: "红", cream: "奶油白", peach: "蜜桃", blush: "浅粉", coral: "珊瑚", white: "白", plum: "梅紫", blue: "蓝", lilac: "淡紫" } },
};

const INK = "#9a948a";
const LEAF = "#7fa37b";
const LEAF_D = "#6a9068";
const STEM = "#6f9b72";
const ln = { stroke: INK, strokeWidth: 0.8, strokeLinejoin: "round", strokeLinecap: "round" };
const fine = { stroke: INK, strokeOpacity: 0.55, strokeWidth: 0.45, strokeLinejoin: "round", strokeLinecap: "round" };
const mixHex = (a, b, t) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((sh) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
const f1 = (v) => v.toFixed(1);

/* ---------- colours (light, mid, deep, core) ---------- */
export const PALETTES = {
  rose: {
    pink: { l: "#f4c3ca", m: "#de8e9a", d: "#c06a7b", c: "#9e4d5e" },
    red: { l: "#e8878f", m: "#c9505d", d: "#a33746", c: "#7c2533" },
    cream: { l: "#fdf8ec", m: "#f1e3c6", d: "#dcc69b", c: "#bfa576" },
    peach: { l: "#fcd9c6", m: "#f2ae8f", d: "#dc8c6c", c: "#bf6e52" },
  },
  peony: {
    blush: { l: "#fbe6e9", m: "#f3c4cb", d: "#e6a1ae", c: "#d27f90" },
    coral: { l: "#fddbd0", m: "#f6ae9c", d: "#e88671", c: "#cf6853" },
    white: { l: "#fffdf8", m: "#f5f0e5", d: "#e3dac8", c: "#e9cf7e" },
    plum: { l: "#f1cbe0", m: "#d68fb6", d: "#b46592", c: "#8d4570" },
  },
  hydrangea: {
    blue: { l: "#e6ebf8", m: "#bccbee", d: "#93a6d8", c: "#cdbdee" },
    lilac: { l: "#efe8f8", m: "#cfc0ec", d: "#a693d6", c: "#bcc8ef" },
    pink: { l: "#fcebf1", m: "#f2c3d3", d: "#d998b0", c: "#e2c4ec" },
    white: { l: "#fbfcf5", m: "#eaefd9", d: "#c9d5b1", c: "#e4efd6" },
  },
};
const DEF_COLOR = { rose: "pink", peony: "blush", hydrangea: "blue" };
export const parseStem = (s) => {
  const [kind, c] = String(s).split(":");
  const pal = PALETTES[kind];
  return { kind, color: pal ? (pal[c] ? c : DEF_COLOR[kind]) : null };
};
const stemId = (kind, color) => (PALETTES[kind] ? `${kind}:${color}` : kind);

/* ---------- flower heads, drawn at the stem tip, facing up ---------- */

/* lily: six recurved tepals — three behind, three in front — green-cream throats,
   freckles, a midrib and a fold line where each tip turns back; long stamens */
const tepal = (L, W) => `M0 0C${-W} ${-L * 0.3} ${-W * 1.05} ${-L * 0.72} ${-W * 0.1} ${-L}C${W * 0.5} ${-L * 0.9} ${W * 0.95} ${-L * 0.62} ${W * 0.72} ${-L * 0.36}C${W * 0.5} ${-L * 0.15} ${W * 0.2} ${-L * 0.04} 0 0Z`;
function Tepal({ a, L, W, fill, throat }) {
  return (
    <g transform={`rotate(${a})`}>
      <path d={tepal(L, W)} fill={fill} {...fine} />
      <path d={`M0 0C${-W * 0.35} ${-L * 0.25} ${-W * 0.3} ${-L * 0.5} 0 ${-L * 0.62}C${W * 0.3} ${-L * 0.5} ${W * 0.35} ${-L * 0.25} 0 0Z`} fill={throat} opacity="0.85" />
      <circle cx={-W * 0.2} cy={-L * 0.26} r="0.6" fill="#cf9a8c" />
      <circle cx={W * 0.22} cy={-L * 0.36} r="0.55" fill="#cf9a8c" />
    </g>
  );
}
function Lily() {
  return (
    <g transform="scale(1 .84)">
      {[-62, 0, 62].map((a) => <Tepal key={a} a={a} L={30} W={7.5} fill="#f2f0e6" throat="#e2e9c8" />)}
      {[-122, 122, 180].map((a) => <Tepal key={a} a={a} L={24} W={8.2} fill="#fefdf8" throat="#e8eed0" />)}
      <ellipse cx="0" cy="-1.5" rx="3.4" ry="2.4" fill="#dfe8c4" />
      {[-46, -16, 16, 46].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 0Q1.4-9 0-17" fill="none" stroke="#cdd9ad" strokeWidth="0.7" />
          <ellipse cx="0" cy="-17.6" rx="1.1" ry="2.3" fill="#c0683f" transform="rotate(12 0 -17.6)" />
        </g>
      ))}
    </g>
  );
}

/* rose: three rings of cupped petals around a tight swirl. Back petals are drawn from the
   outside in, front petals from the inside out, so the bloom closes like a real cup; each
   petal is paler outside and deeper inside, with a soft fold and a light rolled rim */
const ROSE_RINGS = [[5, 11.5, 8.2, 8.6, 0.05, 0.3], [5, 7.2, 6.4, 6.6, 0.45, 0.95], [4, 3.6, 4.4, 4.6, 0.8, 0.1]];
const ROSE_CY = -20;
const ROSE_PETALS = (() => {
  const out = [];
  ROSE_RINGS.forEach(([n, r, w, h, t, off], ri) => {
    for (let i = 0; i < n; i++) {
      const a = off + (i / n) * Math.PI * 2, sn = Math.sin(a), front = sn > 0;
      out.push({
        x: Math.cos(a) * r, y: ROSE_CY + sn * r * 0.55,
        rot: (Math.atan2(sn * 0.55, Math.cos(a)) * 180) / Math.PI + 90,
        w: w * (1 - 0.18 * Math.abs(Math.cos(a))), h: h * (front ? 1.18 : 1) * (ri === 0 && !front ? 1.1 : 1),
        t, outerFront: front && ri === 0, key: front ? 10 - ri + sn : -10 + ri + sn,
      });
    }
  });
  return out.sort((p, q) => p.key - q.key);
})();
function Rose({ color }) {
  const P = PALETTES.rose[color] || PALETTES.rose.pink;
  const shade = (t) => (t < 0.5 ? mixHex(P.l, P.m, t * 2) : mixHex(P.m, P.d, (t - 0.5) * 2));
  const CY = ROSE_CY;
  return (
    <g>
      <path d="M-12 0C-16-3-16-8-11-10L-4-1Z" fill={LEAF} {...fine} />
      <path d="M12 0C16-3 16-8 11-10L4-1Z" fill={LEAF_D} {...fine} />
      <path d={`M-13.5 ${CY}C-14-8-7-1 0-1S14-8 13.5 ${CY}Q0-13-13.5 ${CY}Z`} fill={P.d} />
      <ellipse cx="0" cy={CY} rx="12" ry="6.4" fill={mixHex(P.d, P.c, 0.3)} />
      {ROSE_PETALS.map((p, i) => {
        const { w, h } = p;
        const col = p.outerFront ? mixHex(shade(p.t), P.m, 0.25) : shade(p.t);
        return (
          <g key={i} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.rot.toFixed(1)})`}>
            <path d={`M${f1(-w)} 0Q${f1(-w * 1.08)} ${f1(-h)} 0 ${f1(-h * 1.06)}Q${f1(w * 1.08)} ${f1(-h)} ${f1(w)} 0Q0 ${f1(-h * 0.3)} ${f1(-w)} 0Z`} fill={col} {...fine} />
            <path d={`M${f1(-w * 0.62)} ${f1(-h * 0.1)}Q0 ${f1(-h * 0.42)} ${f1(w * 0.62)} ${f1(-h * 0.1)}Q0 ${f1(-h * 0.24)} ${f1(-w * 0.62)} ${f1(-h * 0.1)}Z`} fill={mixHex(col, P.c, 0.4)} opacity="0.35" />
            <path d={`M${f1(-w * 0.78)} ${f1(-h * 0.74)}Q0 ${f1(-h * 1.12)} ${f1(w * 0.78)} ${f1(-h * 0.74)}`} fill="none" stroke="#ffffff" strokeOpacity={(0.75 * (1 - p.t)).toFixed(2)} strokeWidth="0.75" strokeLinecap="round" />
          </g>
        );
      })}
      <path d={`M-2 ${CY + 0.3}C-2 ${CY - 1.9} 2.2 ${CY - 1.9} 2.2 ${CY + 0.1}S-.4 ${CY + 1.4}-.7 ${CY}C-.8 ${CY - 0.8} .8 ${CY - 0.8} .7 ${CY}`} fill="none" stroke={P.c} strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

const scallop = (w, h) => `M${-w} 0C${-w * 1.1} ${-h * 0.55} ${-w * 0.7} ${-h} ${-w * 0.32} ${-h * 0.96}Q0 ${-h * 1.1} ${w * 0.32} ${-h * 0.96}C${w * 0.7} ${-h} ${w * 1.1} ${-h * 0.55} ${w} 0C${w * 0.5} ${h * 0.18} ${-w * 0.5} ${h * 0.18} ${-w} 0Z`;
/* peony: big pale guard petals fanned behind, three cupped petals holding the bloom
   from the front, and a soft ruffled dome in the middle */
const PEONY_DOME = (() => {
  const n = 11, pts = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI * 2, r = 1 + (i % 2 ? 0.08 : 0);
    pts.push([Math.cos(a) * 15 * r, -19 + Math.sin(a) * 10.5 * r]);
  }
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = mx * 0.12, ny = (my + 19) * 0.18;
    d += `Q${f1(mx + nx)} ${f1(my + ny)} ${f1(x1)} ${f1(y1)}`;
  }
  return `${d}Z`;
})();
function Peony({ color }) {
  const P = PALETTES.peony[color] || PALETTES.peony.blush;
  return (
    <g transform="translate(0 -1)">
      <path d="M-11 3C-17 1-19-5-15-9L-4 1Z" fill={LEAF} {...fine} />
      <path d="M11 3C17 1 19-5 15-9L4 1Z" fill={LEAF_D} {...fine} />
      {[[-15, -18, -38], [15, -18, 38], [0, -24, 0]].map(([x, y, r]) => (
        <path key={x} d={scallop(13, 17)} fill={P.l} {...fine} transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <path d={PEONY_DOME} fill={mixHex(P.l, P.m, 0.45)} {...fine} />
      {[[-7, -22, -15], [3, -25, 10], [8, -19, 25], [-2, -16, 0], [-10, -16, -30]].map(([x, y, r], i) => (
        <path key={i} d="M-3.2 0Q0-3 3.2 0" fill="none" stroke={P.d} strokeOpacity="0.6" strokeWidth="0.6" strokeLinecap="round" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      {[[-11, -6, -28], [11, -6, 28]].map(([x, y, r]) => (
        <path key={x} d={scallop(11, 13)} fill={P.m} {...fine} transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <path d={scallop(12, 14)} fill={mixHex(P.m, P.d, 0.25)} {...fine} transform="translate(0 -2)" />
      <path d="M-8-12Q0-15.5 8-12" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="0.9" strokeLinecap="round" />
    </g>
  );
}

/* daisy: a tilted ring of white rays with midlines — the back ones in shade — and a
   domed two-tone centre speckled with disc florets */
const DAISY_DOTS = Array.from({ length: 26 }, (_, i) => {
  const r = Math.sqrt((i + 0.5) / 26) * 4.6, a = i * 2.39996;
  return [Math.cos(a) * r, Math.sin(a) * r * 0.62];
});
function Daisy() {
  const rays = Array.from({ length: 20 }, (_, i) => (360 / 20) * i + 4);
  const back = rays.filter((a) => Math.cos((a * Math.PI) / 180) > 0);
  const front = rays.filter((a) => Math.cos((a * Math.PI) / 180) <= 0);
  const ray = (a, fill) => (
    <g key={a} transform={`scale(1 .6) rotate(${a})`}>
      <path d="M0-4C-2.4-6-2.6-14-1.2-16.6-.4-17.4.4-17.4 1.2-16.6 2.6-14 2.4-6 0-4Z" fill={fill} {...fine} strokeOpacity="0.7" />
      <path d="M0-5.5V-15" stroke="#e8e5d6" strokeWidth="0.45" />
    </g>
  );
  return (
    <g transform="translate(0 -9)">
      {back.map((a) => ray(a, "#efede4"))}
      {front.map((a) => ray(a, "#fefdf8"))}
      <ellipse cx="0" cy="0" rx="5.6" ry="4" fill="#e3ab3c" {...fine} />
      <ellipse cx="-.6" cy="-.8" rx="4" ry="2.6" fill="#f0c654" />
      {DAISY_DOTS.map(([x, y], i) => <circle key={i} cx={f1(x)} cy={f1(y - 0.4)} r="0.42" fill={i % 3 ? "#cf9028" : "#f7dc7c"} />)}
    </g>
  );
}

/* hydrangea: a lumpy dome of overlapping four-petal florets, pale on top and deeper
   underneath, a few tinted ones mixed in; no outline around the whole head */
const FLORET = "M0 0C-2.6-1.2-3.4-4.2-1.6-5.6-.4-6.4.4-6.4 1.6-5.6 3.4-4.2 2.6-1.2 0 0Z";
const HYD_FLORETS = (() => {
  const out = [];
  const n = 46;
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt((i + 0.5) / n), a = i * 2.39996;
    const wob = 1 + 0.08 * Math.sin(a * 3 + 1);
    const x = Math.cos(a) * r * 27 * wob, y = -27 + Math.sin(a) * r * 23 * wob;
    out.push({ x, y, s: 0.95 + 0.3 * ((Math.sin(i * 4.3) + 1) / 2), rot: (i * 47) % 90, shade: (y + 50) / 46, tint: i % 6 === 3, d: r });
  }
  return out.sort((p, q) => q.d - p.d);
})();
function Hydrangea({ color }) {
  const c = PALETTES.hydrangea[color] || PALETTES.hydrangea.blue;
  return (
    <g>
      <path d="M-4-2C-14 0-24-4-26-12-17-14-9-10-4-2ZM4-2C14 0 24-4 26-12 17-14 9-10 4-2Z" fill={LEAF_D} {...ln} />
      <path d="M-26-18C-30-34-18-50 0-50S30-34 26-18C22-6 10-2 0-2S-22-6-26-18Z" fill={c.d} />
      {HYD_FLORETS.map((f, i) => {
        let fill = f.shade < 0.5 ? mixHex(c.l, c.m, f.shade * 2) : mixHex(c.m, c.d, (f.shade - 0.5) * 2);
        if (f.tint) fill = mixHex(fill, c.c, 0.6);
        return (
          <g key={i} transform={`translate(${f1(f.x)} ${f1(f.y)}) rotate(${f.rot}) scale(${f.s.toFixed(2)})`}>
            {[0, 90, 180, 270].map((a) => <path key={a} d={FLORET} fill={fill} stroke={INK} strokeOpacity="0.55" strokeWidth="0.4" transform={`rotate(${a})`} />)}
            <circle r="0.75" fill="#f6f3ea" />
          </g>
        );
      })}
    </g>
  );
}

const HEADS = { lily: Lily, rose: Rose, peony: Peony, daisy: Daisy, hydrangea: Hydrangea };
const TILE_LEN = { lily: 92, rose: 104, peony: 92, daisy: 112, hydrangea: 96 };
/* stem thickness: hydrangea carries a heavy head on a thick woody stem, daisy a thin one */
const STEM_W = { lily: 2.2, rose: 2.1, peony: 2.4, daisy: 1.6, hydrangea: 3.2 };
const HEAD_SCALE = { lily: 1.25, rose: 1.1, peony: 1.05, daisy: 1.15, hydrangea: 1 };
const LEN = { lily: 188, rose: 160, peony: 150, daisy: 156, hydrangea: 172 };
const LEAVES = {
  lily: "M0 0C4-8 5-22 2-34-3-22-4-8 0 0Z",
  rose: "M0 0C5-3 8-9 6-15 1-12-2-6 0 0Z",
  peony: "M0 0C6-4 9-13 6-22 0-16-2-7 0 0Z",
  daisy: "M0 0C2-6 2.5-14 1-22-1.5-14-1.5-6 0 0Z",
  hydrangea: "M0 0C9-4 13-15 9-25 1-19-3-9 0 0Z",
};

/* one stem with its head and a leaf. (0,0) is the stem's foot; in the vase the
   stem runs straight up to (mx,my) on the mouth, then arcs out to its head, so it
   never leaves through the side of the vase and its leaf sits above the rim */
function Stem({ kind, color, angle, len, bend, leafSide = 1, bx = 0, mx = 0, my = 0 }) {
  const H = HEADS[kind];
  const rad = (angle * Math.PI) / 180;
  const hx = mx + Math.sin(rad) * len, hy = my - Math.cos(rad) * len;
  const dx = mx - bx, dy = my || -1, dl = Math.hypot(dx, dy) || 1;
  const reach = len * 0.35;
  const cx = mx + (dx / dl) * reach * (my ? 1 : 0) + Math.sin(rad) * len * (my ? 0.1 : 0.25) + bend;
  const cy = my + (dy / dl) * reach * (my ? 1 : 0) - Math.cos(rad) * len * (my ? 0.25 : 0.55);
  const t = 0.42, lx = (1 - t) ** 2 * mx + 2 * (1 - t) * t * cx + t * t * hx, ly = (1 - t) ** 2 * my + 2 * (1 - t) * t * cy + t * t * hy;
  return (
    <g>
      <path d={`M${f1(bx)} 0L${f1(mx)} ${f1(my)}Q${f1(cx)} ${f1(cy)} ${f1(hx)} ${f1(hy)}`} fill="none" stroke={STEM} strokeWidth={STEM_W[kind]} strokeLinecap="round" strokeLinejoin="round" />
      <path d={LEAVES[kind]} fill={LEAF} {...ln} transform={`translate(${f1(lx)} ${f1(ly)}) rotate(${angle + leafSide * 42}) scale(${leafSide} 1)`} />
      <g transform={`translate(${f1(hx)} ${f1(hy)}) rotate(${angle * 0.8}) scale(${HEAD_SCALE[kind]})`}>
        <H color={color} />
      </g>
    </g>
  );
}

/* ---------- vases ---------- */
const VB = { w: 520, h: 340 };
const VX = 260, FLOOR = 312;
/* each vase has a Back (rim and opening, drawn before the stems) and a Front (the
   body, whose top edge is the front of the rim, drawn after) so stems go into the mouth */
const VASES = {
  /* clear glass tumbler */
  glass: {
    mouth: 238, half: 30, foot: FLOOR - 8, baseHalf: 24,
    silhouette: `M${VX - 30} 238H${VX + 30}L${VX + 25} ${FLOOR}H${VX - 25}Z`,
    Back: () => <path d={`M${VX - 30} 238A30 3.4 0 0 1 ${VX + 30} 238`} fill="none" {...ln} strokeOpacity="0.55" pointerEvents="none" />,
    Front: () => (
      <g pointerEvents="none">
        <path d={`M${VX - 30} 238A30 3.4 0 0 0 ${VX + 30} 238L${VX + 25} ${FLOOR - 6}Q${VX + 24} ${FLOOR} ${VX + 18} ${FLOOR}H${VX - 18}Q${VX - 24} ${FLOOR} ${VX - 25} ${FLOOR - 6}Z`} fill="var(--flower-studio-glass)" {...ln} />
        <path d={`M${VX - 21} 250L${VX - 18.5} ${FLOOR - 14}`} stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2.4" strokeLinecap="round" />
        <path d={`M${VX + 21} 252L${VX + 19} ${FLOOR - 16}`} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    ),
  },
  /* white ceramic: a soft-shouldered tumbler with a thick lip, lit from the left */
  white: {
    mouth: 232.4, half: 18, foot: 244, baseHalf: 30,
    silhouette: `M${VX - 25} 232H${VX + 25}L${VX + 31} 248V${FLOOR}H${VX - 31}V248Z`,
    Back: () => (
      <g pointerEvents="none">
        <ellipse cx={VX} cy="232" rx="25" ry="3.6" fill="#f8f6f1" {...ln} />
        <ellipse cx={VX} cy="232.4" rx="20.5" ry="2.4" fill="#d6d0c4" />
      </g>
    ),
    Front: () => (
      <g pointerEvents="none">
        <path d={`M${VX - 25} 232L${VX - 20.5} 232.4A20.5 2.4 0 0 0 ${VX + 20.5} 232.4L${VX + 25} 232Q${VX + 29} 236 ${VX + 30} 248L${VX + 31} ${FLOOR - 8}Q${VX + 31} ${FLOOR} ${VX + 23} ${FLOOR}H${VX - 23}Q${VX - 31} ${FLOOR} ${VX - 31} ${FLOOR - 8}L${VX - 30} 248Q${VX - 29} 236 ${VX - 25} 232Z`} fill="#f8f6f1" {...ln} />
        <path d={`M${VX + 14} 238Q${VX + 26} 240 ${VX + 28} 252L${VX + 29} ${FLOOR - 8}Q${VX + 29} ${FLOOR - 2} ${VX + 22} ${FLOOR - 1.5}H${VX + 13}Q${VX + 19} ${FLOOR - 30} ${VX + 14} 238Z`} fill="#ebe7de" />
        <path d={`M${VX - 22} 250Q${VX - 24} 272 ${VX - 22} ${FLOOR - 12}`} fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
        <path d={`M${VX - 25} 232A25 3.6 0 0 0 ${VX + 25} 232`} fill="none" {...ln} />
      </g>
    ),
  },
  /* narrow-necked bottle in pale celadon: round belly, slim neck, small flared lip */
  bud: {
    mouth: 222.2, half: 5, foot: 236, baseHalf: 24,
    silhouette: `M${VX - 8} 222H${VX + 8}L${VX + 7} 250L${VX + 34} 275L${VX + 26} ${FLOOR}H${VX - 26}L${VX - 34} 275L${VX - 7} 250Z`,
    Back: () => (
      <g pointerEvents="none">
        <ellipse cx={VX} cy="222" rx="8.5" ry="1.8" fill="#cfdcd2" {...ln} />
        <ellipse cx={VX} cy="222.2" rx="5.5" ry="1.1" fill="#8fa596" />
      </g>
    ),
    Front: () => (
      <g pointerEvents="none">
        <path d={`M${VX - 8.5} 222L${VX - 5.5} 222.2A5.5 1.1 0 0 0 ${VX + 5.5} 222.2L${VX + 8.5} 222Q${VX + 6} 226 ${VX + 6.5} 236Q${VX + 7} 248 ${VX + 20} 258C${VX + 38} 270 ${VX + 38} 298 ${VX + 26} ${FLOOR - 2}Q${VX + 23} ${FLOOR} ${VX + 18} ${FLOOR}H${VX - 18}Q${VX - 23} ${FLOOR} ${VX - 26} ${FLOOR - 2}C${VX - 38} 298 ${VX - 38} 270 ${VX - 20} 258Q${VX - 7} 248 ${VX - 6.5} 236Q${VX - 6} 226 ${VX - 8.5} 222Z`} fill="#cfdcd2" {...ln} />
        <path d={`M${VX + 4} 236Q${VX + 5} 250 ${VX + 16} 258C${VX + 32} 270 ${VX + 34} 296 ${VX + 24} ${FLOOR - 2.5}Q${VX + 21} ${FLOOR - 1} ${VX + 14} ${FLOOR - 1}C${VX + 24} 292 ${VX + 22} 268 ${VX + 4} 252Z`} fill="#b8cabd" />
        <path d={`M${VX - 22} 270Q${VX - 28} 282 ${VX - 24} 296`} fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="2.6" strokeLinecap="round" />
        <path d={`M${VX - 8.5} 222A8.5 1.8 0 0 0 ${VX + 8.5} 222`} fill="none" {...ln} />
      </g>
    ),
  },
};
const VASE_KINDS = ["glass", "white", "bud"];
function VaseIcon({ kind }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" };
  if (kind === "white") return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.6 2.5Q3.6 3.6 3.6 5.5V12.6Q3.6 14 5 14H11Q12.4 14 12.4 12.6V5.5Q12.4 3.6 11.4 2.5Z" {...s} fill="currentColor" fillOpacity="0.18" /></svg>;
  if (kind === "bud") return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.6 1.8Q7 3 7 4.4Q7 5.8 5.2 7C2.8 8.6 3.2 13 4.6 13.8H11.4C12.8 13 13.2 8.6 10.8 7Q9 5.8 9 4.4Q9 3 9.4 1.8Z" {...s} fill="currentColor" fillOpacity="0.18" /></svg>;
  return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.8 2.4L4.8 13.2Q5 14 5.8 14H10.2Q11 14 11.2 13.2L12.2 2.4Z" {...s} /><path d="M4.4 8.6H11.6" {...s} strokeOpacity="0.5" /></svg>;
}

/* where each stem goes: tallest in the middle, the rest fanned out, every stem
   through the mouth of the chosen vase */
const FAN = [0, -20, 20, -35, 35, -10, 10, -46, 46];
function arrange(list, V) {
  const inVase = V.foot - V.mouth;
  const items = list.map(parseStem);
  const order = items.map((s, i) => ({ ...s, i })).sort((a, b) => LEN[b.kind] - LEN[a.kind] || a.i - b.i);
  const out = new Array(items.length);
  const clampN = (v, m) => Math.max(-m, Math.min(m, v));
  order.forEach(({ kind, color, i }, j) => {
    const a = FAN[j] + Math.sin(i * 7.3) * 3;
    const lenFull = LEN[kind] * (j === 0 ? 1 : 0.9 + 0.08 * Math.sin(i * 3.1));
    out[i] = {
      kind, color, angle: a, len: lenFull - (FLOOR - 8 - V.mouth),
      bend: Math.sin(i * 5.7) * 5, leafSide: j % 2 ? -1 : 1, z: j,
      bx: clampN(a * 0.22, Math.min(9, V.half * 0.6)), mx: clampN(a * 0.62, V.half - 4), my: -inVase,
    };
  });
  return out;
}

export default function FlowerStudio({ initial, initialVase = "glass", language = "en", onDone, onClose }) {
  const t = COPY[language] || COPY.en;
  const names = NAMES[language] || NAMES.en;
  const [list, setList] = useState(() => (initial || []).map(parseStem).filter((s) => FLOWER_KINDS.includes(s.kind)).map((s) => stemId(s.kind, s.color)).slice(0, MAX_STEMS));
  const [vase, setVase] = useState(VASES[initialVase] ? initialVase : "glass");
  const [colors, setColors] = useState(() => ({ ...DEF_COLOR }));
  const [palOpen, setPalOpen] = useState(null);
  const [drag, setDrag] = useState(null);
  const [fresh, setFresh] = useState(-1);
  const [nudge, setNudge] = useState(0);
  const svgRef = useRef(null);
  const cardRef = useRef(null);
  const V = VASES[vase];
  const stems = useMemo(() => arrange(list, V), [list, V]);
  const full = list.length >= MAX_STEMS;

  useEffect(() => {
    const esc = (e) => { if (e.key === "Escape") onClose(); };  // the colour popover closes on any click
    document.addEventListener("keydown", esc);
    cardRef.current?.focus({ preventScroll: true });
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  const toSvg = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const addStem = (kind) => {
    if (full) { setNudge((n) => n + 1); return; }
    setList((l) => { setFresh(l.length); return [...l, stemId(kind, colors[kind])]; });
  };
  const removeStem = (i) => setList((l) => l.filter((_, j) => j !== i));

  const startDrag = (kind) => (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toSvg(e);
    setDrag({ kind, x: p.x, y: p.y, cx: e.clientX, cy: e.clientY, sx: e.clientX, sy: e.clientY, moved: false });
  };
  const moveDrag = (e) => {
    if (!drag) return;
    const p = toSvg(e);
    const moved = drag.moved || Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6;
    setDrag({ ...drag, x: p.x, y: p.y, cx: e.clientX, cy: e.clientY, moved });
  };
  const endDrag = () => {
    if (!drag) return;
    /* a tap adds the stem; a drag adds it only when released over the scene */
    if (!drag.moved || (drag.y < FLOOR + 14 && drag.x > 0 && drag.x < VB.w)) addStem(drag.kind);
    setDrag(null);
  };

  /* tallest stems stand at the back, the shorter outer ones in front */
  const order = stems.map((s, i) => ({ ...s, i })).sort((a, b) => a.z - b.z);
  const VBack = V.Back, VFront = V.Front;

  return (
    <div className="flower-studio" role="presentation" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={cardRef}
        className="flower-studio__card"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        onPointerDown={(e) => { if (palOpen && !e.target.closest(".flower-studio__palette, .flower-studio__colorbtn")) setPalOpen(null); }}
      >
        <header className="flower-studio__head">
          <p className="flower-studio__title">{t.title}</p>
          <button type="button" className="flower-studio__close" aria-label={t.close} onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>

        <div className="flower-studio__stage">
        <svg ref={svgRef} className="flower-studio__scene" viewBox={`0 0 ${VB.w} ${VB.h}`}>
          {/* the table top, and the vase's contact shadow falling right, away from the light at the upper left */}
          <defs>
            <clipPath id="flower-studio-table"><path d={`M40 ${FLOOR - 14}H480L496 ${FLOOR + 14}H24Z`} /></clipPath>
            <filter id="flower-studio-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
          </defs>
          {/* the desk top in the room's white oak, with its front edge */}
          <path d={`M40 ${FLOOR - 14}H480L496 ${FLOOR + 14}H24Z`} fill="#ece4d5" />
          <path d={`M24 ${FLOOR + 14}H496V${FLOOR + 18}H24Z`} fill="#dccdb3" />
          <path d={`M40 ${FLOOR - 14}H480`} stroke="#e2d6c2" strokeWidth="1" />
          {/* shadows fall right and slightly back, away from the light at the upper left:
              one contact shadow under the vase, and a soft cast shadow of the whole bouquet */}
          <g clipPath="url(#flower-studio-table)" pointerEvents="none">
            <g className="flower-studio__cast" filter="url(#flower-studio-soft)" transform={`translate(${VX} ${FLOOR}) matrix(1 0 -0.42 0.07 0 0) translate(${-VX} ${-FLOOR})`}>
              <g transform={`translate(${VX} ${V.foot})`}>
                {order.map((s) => <Stem key={`sh-${s.i}`} {...s} />)}
              </g>
              <path d={V.silhouette} />
            </g>
            <ellipse cx={VX + 5} cy={FLOOR - 0.5} rx={V.baseHalf + 6} ry="3.6" fill="var(--flower-studio-shadow)" filter="url(#flower-studio-soft)" />
          </g>

          {/* rim and opening, then the stems, then the vase body over their lower ends */}
          <VBack />
          <g transform={`translate(${VX} ${V.foot})`}>
            {order.map((s) => (
              <g
                key={`${s.i}-${s.kind}-${s.color}`}
                className={`flower-studio__stem${s.i === fresh ? " is-fresh" : ""}`}
                style={{ "--sway": `${(s.i % 2 ? 1 : -1) * (1.2 + (s.i % 3) * 0.4)}deg`, "--delay": `${(s.i * 0.37) % 1.6}s` }}
                role="button"
                tabIndex={0}
                aria-label={`${t.remove}: ${names[s.kind]}`}
                onClick={() => removeStem(s.i)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); removeStem(s.i); } }}
                onAnimationEnd={() => setFresh(-1)}
              >
                <Stem {...s} />
              </g>
            ))}
          </g>
          <VFront />
        </svg>
        {/* vase choice sits on the table beside the vase it changes */}
        <div className="flower-studio__vases" role="radiogroup" aria-label={t.vase} style={{ left: `${((VX + 62) / VB.w) * 100}%`, top: `${((FLOOR - 2) / VB.h) * 100}%` }}>
            {VASE_KINDS.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={vase === k} aria-label={t.vases[k]} title={t.vases[k]} className="flower-studio__vase" onClick={() => setVase(k)}>
                <VaseIcon kind={k} />
              </button>
            ))}
          </div>
        </div>

        {/* loose flowers, one tile each: drag one into the vase or tap it; some come in colours */}
        <div className="flower-studio__tray" role="group">
          {FLOWER_KINDS.map((k, i) => {
            const pal = PALETTES[k];
            return (
              <div key={k} className="flower-studio__tile">
                <button
                  type="button"
                  className="flower-studio__pick"
                  aria-disabled={full}
                  onPointerDown={startDrag(k)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={() => setDrag(null)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); addStem(k); } }}
                  onClick={(e) => e.preventDefault()}
                >
                  <svg viewBox="-34 -78 68 82" aria-hidden="true">
                    <g transform="scale(.5)"><Stem kind={k} color={colors[k]} angle={0} len={TILE_LEN[k]} bend={3} leafSide={i % 2 ? -1 : 1} /></g>
                  </svg>
                  <span>{names[k]}</span>
                </button>
                {pal ? (
                  <button
                    type="button"
                    className="flower-studio__colorbtn"
                    style={{ "--swatch": pal[colors[k]].m }}
                    aria-label={`${names[k]} · ${t.colour}: ${t.colours[colors[k]]}`}
                    aria-expanded={palOpen === k}
                    onClick={() => setPalOpen((o) => (o === k ? null : k))}
                  />
                ) : null}
                {pal && palOpen === k ? (
                  <div className="flower-studio__palette" role="radiogroup" aria-label={`${names[k]} · ${t.colour}`}>
                    {Object.entries(pal).map(([c, p]) => (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={colors[k] === c}
                        aria-label={t.colours[c]}
                        title={t.colours[c]}
                        className="flower-studio__swatch"
                        style={{ "--swatch": p.m }}
                        onClick={() => { setColors((s) => ({ ...s, [k]: c })); setPalOpen(null); }}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {drag && drag.moved ? (
          <svg className="flower-studio__ghost" viewBox="-40 -150 80 160" style={{ left: drag.cx, top: drag.cy }} aria-hidden="true">
            <g transform="scale(.85)"><Stem kind={drag.kind} color={colors[drag.kind]} angle={-6} len={TILE_LEN[drag.kind] * 1.1} bend={3} /></g>
          </svg>
        ) : null}

        <footer className="flower-studio__foot">
          {/* how full the vase is: one dot per stem it can hold */}
          <div key={nudge} className={`flower-studio__slots${nudge ? " is-nudged" : ""}`} role="status" aria-label={`${list.length} / ${MAX_STEMS}${full ? ` · ${t.full}` : ""}`}>
            {Array.from({ length: MAX_STEMS }, (_, i) => <i key={i} className={i < list.length ? "is-on" : ""} />)}
          </div>
          <button type="button" className="flower-studio__btn" onClick={() => setList([])} disabled={!list.length}>{t.clear}</button>
          <button type="button" className="flower-studio__btn flower-studio__btn--primary" onClick={() => onDone(list, vase)} disabled={!list.length}>{t.done}</button>
        </footer>
      </div>
    </div>
  );
}
