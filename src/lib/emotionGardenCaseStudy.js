/**
 * Emotion Garden native case-study body (EN + ZH).
 *
 * v3.3 — results, not process. Like a gallery: a short intro, then the
 * working prototype shown section by section in large screen recordings,
 * each with one line of copy. The older process sections (AI loop,
 * version log, evidence rule) were retired from the page; their widgets
 * still live in components/caseStudies/emotiongarden.
 *
 * Media: public/emotion-garden/ (cut from one 2026-12 screen recording of
 * the live sample garden; 1920 px, 60 fps, posters are each clip's first
 * frame). Rendered by EgShowcase via `showcase` on each section.
 */

const M = "/emotion-garden";

// Clip shapes: the tight crop (content column) and the full window
// (side sheets and the planting panel reach the right edge).
const WIDE = "1920 / 1240";
const FULL = "1920 / 1046";

const clip = (name, ratio, caption, captionZh) => ({
  type: "video",
  src: `${M}/${name}.mp4`,
  poster: `${M}/${name}.webp`,
  ratio,
  caption,
  captionZh,
});

const still = (name, ratio, alt, caption, captionZh) => ({
  type: "image",
  src: `${M}/${name}.webp`,
  ratio,
  alt,
  caption,
  captionZh,
});

const MEDIA = {
  garden: [
    clip(
      "01-garden",
      WIDE,
      "A month of moments. Hover a flower for its feeling, day and duration; switch to a week, a season or everything.",
      "一个月的时刻。把鼠标停在花上，看它的感受、日期和时长；也可以切换成一周、一个季度或全部。",
    ),
  ],
  time: [
    clip(
      "02-time",
      WIDE,
      "Drag the window along the strip below and the garden regrows for those days.",
      "拖动下方的时间条，花园会按这几天重新长出来。",
    ),
    still(
      "still-season",
      "2510 / 1066",
      "A season of moments in the garden: thin, tall flowers across six rows, one per part of life.",
      "A whole season at once.",
      "一整个季度，一眼看完。",
    ),
  ],
  flower: [
    clip(
      "03-flower",
      FULL,
      "Open a flower to read the moment back: what you felt, where, for how long, and what has helped before.",
      "点开一朵花，读回那个时刻：感受、地点、时长，以及以前什么帮到过你。",
    ),
  ],
  plant: [
    clip(
      "07-plant",
      FULL,
      "Planting starts from your own words, read on the device. The seed grows as you go.",
      "从你自己的话开始记录，只在本机读取。种子会随着每一步长大。",
    ),
  ],
  feelings: [
    clip(
      "04-feelings",
      WIDE,
      "Scrub the ridgeline to see any day; drag across it and the whole page follows that stretch.",
      "在起伏线上滑动查看任意一天；拖选一段，整个页面都跟着切换到这几天。",
    ),
  ],
  lived: [
    clip(
      "05-lived",
      "1920 / 888",
      "Each feeling or blend, with a knot for every time it came. Open one to see where, when and in which words.",
      "每种感受或复合情绪，每出现一次就是一个结。点开一行，看它在哪里、什么时候、用什么话出现。",
    ),
  ],
  helped: [
    clip(
      "06-helped",
      "1920 / 986",
      "Each action measured against how often feelings eased on their own. Too few tries stays dashed.",
      "每个做法都和「什么都不做时情绪自己缓解的比例」比较。尝试太少的，保持虚线。",
    ),
  ],
  guide: [
    clip(
      "08-guide",
      WIDE,
      "Build a flower part by part.",
      "一部分一部分地拼出一朵花。",
    ),
    still(
      "still-petals",
      "2510 / 730",
      "Field guide: eight petal shapes, one for each feeling on Plutchik's wheel.",
      "Eight feelings, eight petal shapes.",
      "八种感受，八种花瓣。",
    ),
    clip(
      "09-weather",
      "1920 / 666",
      "The sky is the period's weather: clear, rain, mist or wind.",
      "天空是这段时间的天气：晴、雨、雾或风。",
    ),
  ],
};

// Captions follow the page language.
const localize = (items, zh) =>
  items.map(({ caption, captionZh, ...item }) => ({
    ...item,
    caption: zh ? captionZh : caption,
  }));

export const EMOTION_GARDEN_SUMMARY = [
  "Emotion Garden turns the feelings you record into a garden. Each moment grows one flower — its petals hold what you felt, its core where you were, its leaves what you did about it — and any stretch of time becomes a place you can walk through. Below is the working prototype, as it is today.",
];

export const EMOTION_GARDEN_SUMMARY_ZH = [
  "Emotion Garden 把你记录的情绪种成一座花园。每个时刻长成一朵花——花瓣是你的感受，花心是在哪里，叶子是你做了什么——任何一段时间都变成一个可以走进去的地方。下面是这个可用原型现在的样子。",
];

export const EMOTION_GARDEN_FACTS = [
  { label: "Role", lines: ["Designer & engineer, solo", "Directing AI as builder"] },
  { label: "Context", lines: ["Thesis: emotional personal informatics"] },
  { label: "Tools", lines: ["Claude", "Cursor", "p5.js", "Vercel"] },
  { label: "Output", lines: ["Live web prototype", "135+ versions"] },
];

export const EMOTION_GARDEN_FACTS_ZH = [
  { label: "角色", lines: ["设计 & 工程，独立完成", "指挥 AI 搭建"] },
  { label: "背景", lines: ["论文：情绪个人信息学"] },
  { label: "工具", lines: ["Claude", "Cursor", "p5.js", "Vercel"] },
  { label: "产出", lines: ["可用的网页原型", "135+ 个版本"] },
];

const SECTIONS = [
  {
    id: "garden",
    label: "A garden, not a chart",
    labelZh: "一座花园，而不是图表",
    lead: "One flower per moment, one row per part of life. The sky above is how the period felt.",
    leadZh: "每个时刻一朵花，生活的每个部分一排苗圃。上方的天空，是这段时间的感觉。",
  },
  {
    id: "time",
    label: "Any stretch of time",
    labelZh: "任意一段时间",
    lead: "A week, a month, a season, or exactly the days you choose.",
    leadZh: "一周、一个月、一个季度，或者你挑的那几天。",
  },
  {
    id: "flower",
    label: "Every flower is a moment",
    labelZh: "每朵花都是一个时刻",
    lead: "Shape, colour and posture hold the record; the sheet reads it back in words.",
    leadZh: "形状、颜色和姿态记下了这一刻；信息卡再用文字读给你听。",
  },
  {
    id: "plant",
    label: "Planting a moment",
    labelZh: "种下一个时刻",
    lead: "Five short steps: words, feeling, when, what you did, plant.",
    leadZh: "五个简短的步骤：文字、感受、时间、应对、种下。",
  },
  {
    id: "feelings",
    label: "Feelings over time",
    labelZh: "情绪的起伏",
    lead: "Eight feelings as one ridgeline, with the weather of the days you pick.",
    leadZh: "八种感受排成一条起伏线，旁边是你选中那几天的天气。",
  },
  {
    id: "lived",
    label: "What you lived most",
    labelZh: "最常经历的",
    lead: "Sorted by the hours it took, or by how often it came.",
    leadZh: "按持续时长排序，或按出现次数排序。",
  },
  {
    id: "helped",
    label: "What helped",
    labelZh: "什么有帮助",
    lead: "Only actions that clear an honest bar are shown as steady.",
    leadZh: "只有过了严格标准的做法，才会显示为稳定有效。",
  },
  {
    id: "guide",
    label: "Field guide",
    labelZh: "图鉴",
    lead: "How to read a flower, and the garden it grows in.",
    leadZh: "怎么读一朵花，以及它所在的花园。",
  },
];

const build = (zh) =>
  SECTIONS.map(({ labelZh, leadZh, ...section }) => ({
    ...section,
    label: zh ? labelZh : section.label,
    lead: zh ? leadZh : section.lead,
    showcase: localize(MEDIA[section.id], zh),
  }));

export const EMOTION_GARDEN_DETAIL_SECTIONS = build(false);
export const EMOTION_GARDEN_DETAIL_SECTIONS_ZH = build(true);
