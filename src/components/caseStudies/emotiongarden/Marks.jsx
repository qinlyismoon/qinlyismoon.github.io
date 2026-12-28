import { EMO } from "./motion/MotionKit";
import { buildPlant } from "./flowerGeometry";
import "./marks.css";

/* ---------------------------------------------------------------------------
 * The app's small marks, drawn as they are in emotion-garden/index.html:
 * - Bead (`.kn`): one moment. A blend is dyed in both colours.
 * - Wash (`lvDisc`): time spent. Radius grows with the square root of the
 *   hours; a blend overlaps two translucent discs, multiplied.
 * - Bloom: the flower head beside a row.
 * `feel` is one or two feelings, e.g. ["fear", "anticipation"].
 * ------------------------------------------------------------------------- */

export const BLEND = {
  remorse: { feel: ["sadness", "disgust"], en: "Remorse", zh: "悔恨" },
  anxiety: { feel: ["fear", "anticipation"], en: "Anxiety", zh: "焦虑" },
  optimism: { feel: ["anticipation", "joy"], en: "Optimism", zh: "乐观" },
  curiosity: { feel: ["trust", "surprise"], en: "Curiosity", zh: "好奇" },
  despair: { feel: ["fear", "sadness"], en: "Despair", zh: "绝望" },
  joy: { feel: ["joy"], en: "Joy", zh: "喜悦" },
  trust: { feel: ["trust"], en: "Trust", zh: "信任" },
  sadness: { feel: ["sadness"], en: "Sadness", zh: "悲伤" },
  anticipation: { feel: ["anticipation"], en: "Anticipation", zh: "期待" },
  anger: { feel: ["anger"], en: "Anger", zh: "愤怒" },
};

export const FEEL_ZH = {
  joy: "喜悦",
  trust: "信任",
  fear: "恐惧",
  surprise: "惊讶",
  sadness: "悲伤",
  disgust: "厌恶",
  anger: "愤怒",
  anticipation: "期待",
};

export const madeOf = (feel, zh) =>
  feel.length > 1 ? feel.map((e) => (zh ? FEEL_ZH[e] : e)).join(" + ") : "";

export function Bead({ feel, className = "", style }) {
  const c = feel.map((e) => EMO[e].c[1]);
  const dye = c.length > 1 ? `linear-gradient(120deg, ${c[0]} 38%, ${c[1]} 62%)` : c[0];
  return <i className={`eg-bead ${className}`} style={{ "--k": dye, ...style }} aria-hidden="true" />;
}

export const washR = (h, max, lo = 5, span = 11) => lo + span * Math.sqrt(h / max);

export function Wash({ feel, r, box = 44, className = "" }) {
  const c = feel.map((e) => EMO[e].c[1]);
  const m = box / 2;
  return (
    <svg className={`eg-wash ${className}`} viewBox={`0 0 ${box} ${box}`} aria-hidden="true">
      {c.length > 1 ? (
        <>
          <circle cx={m - r * 0.32} cy={m} r={r * 0.82} fill={c[0]} fillOpacity=".6" />
          <circle cx={m + r * 0.32} cy={m} r={r * 0.82} fill={c[1]} fillOpacity=".6" />
        </>
      ) : (
        <circle cx={m} cy={m} r={r} fill={c[0]} fillOpacity=".6" />
      )}
    </svg>
  );
}

export function Bloom({ feel }) {
  const p = buildPlant({ first: feel[0], second: feel[1], body: 40 });
  return (
    <svg className="eg-bloom" viewBox="-64 -64 128 128" aria-hidden="true">
      {p.petals.map((pt, i) => (
        <path key={`p${i}`} d={pt.d} fill={EMO[feel[0]].c[pt.back ? 0 : 1]} />
      ))}
      {p.inner.map((pt, i) => (
        <path key={`i${i}`} d={pt.d} fill={EMO[feel[1]].c[1]} />
      ))}
      <circle r="7" fill={EMO[feel[feel.length - 1]].k[2]} opacity=".75" />
    </svg>
  );
}
