/**
 * Emotion Garden native case-study body (EN + ZH).
 *
 * v3.6 — two chapters.
 *   1 · The idea: why a garden, the mapping from feelings to flowers,
 *       patterns to reflect on (recordings).
 *   2 · Interaction details: four refinements, each a demo you can try,
 *       a switch to the early version (the watercolour edition, the first
 *       build of my design) and the real code from emotion-garden/index.html.
 *
 * Demos: components/caseStudies/emotiongarden/motion/ (registered as
 * `interactive: "eg-window" | "eg-reading" | "eg-brush" | "eg-pass"`; the idea chapter uses `"eg-beads"`).
 * Media: public/emotion-garden/ (rendered by EgShowcase via `showcase`).
 */

const M = "/emotion-garden";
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
  why: [
    clip(
      "01-garden",
      WIDE,
      "A month of moments: one flower per moment, one bed per part of life, the sky as the period’s weather.",
      "一个月的时刻：每个时刻一朵花，生活的每个部分一排苗圃，天空是这段时间的天气。",
    ),
  ],
  mapping: [
    still(
      "still-petals",
      "2510 / 730",
      "Field guide: eight petal shapes, one for each feeling on Plutchik's wheel.",
      "Eight feelings, eight petal shapes.",
      "八种感受，八种花瓣。",
    ),
    clip(
      "03-flower",
      FULL,
      "Hover a flower to see its moment. When two feelings blend, the second grows as an inner ring.",
      "指向一朵花，就能看到那个时刻。两种感受混合时，第二种长成花心的一圈内环。",
    ),
  ],
  patterns: [
    clip(
      "04-feelings",
      WIDE,
      "Feelings over time: how your overall state rose and fell, feeling by feeling.",
      "Feelings over time：整体状态怎样起落，每种感受一条线。",
    ),
    clip(
      "05-lived",
      "1920 / 888",
      "What you lived most: feelings ranked by hours and by how often they came.",
      "What you lived most：按时长和次数给感受排序。",
    ),
    clip(
      "06-helped",
      "1920 / 986",
      "What helped: things you did before a feeling eased.",
      "What helped：感受缓和之前，你做过的事。",
    ),
  ],
};

const localize = (items, zh) =>
  items.map(({ caption, captionZh, ...item }) => ({
    ...item,
    caption: zh ? captionZh : caption,
  }));

export const EMOTION_GARDEN_SUMMARY = [
  "Emotion Garden is a web app for looking back on how you have felt. I designed the idea, the visual language and every interaction, then built the live app in code, motion and visual system included, over more than a hundred iterations. AI wrote first passes; I decided what stayed.",
];

export const EMOTION_GARDEN_SUMMARY_ZH = [
  "Emotion Garden 是一个回看情绪的网页应用。想法、视觉语言和每一个交互都由我设计，可运行的应用也由我用代码做出来，包括动效和视觉系统，前后迭代了一百多次。AI 负责写第一版，留下什么由我决定。",
];

export const EMOTION_GARDEN_FACTS = [
  { label: "Role", lines: ["Design engineer, solo"] },
  { label: "Stack", lines: ["Vanilla JS, Canvas 2D, SVG", "Web Animations API"] },
  { label: "Built with", lines: ["Claude", "Cursor"] },
  { label: "Output", lines: ["Live web app"] },
];

export const EMOTION_GARDEN_FACTS_ZH = [
  { label: "角色", lines: ["Design engineer，独立完成"] },
  { label: "技术", lines: ["原生 JS、Canvas 2D、SVG", "Web Animations API"] },
  { label: "工具", lines: ["Claude", "Cursor"] },
  { label: "产出", lines: ["可用的网页应用"] },
];

const SECTIONS = [
  /* ——— 1 · The idea ——— */
  {
    id: "why",
    label: "Why a garden",
    labelZh: "为什么是一座花园",
    lead: "Most mood records end up as a number.",
    body: "In most mood trackers, a moment is one feeling picked from a list, logged with nothing linking it to where you were, what you did or what came before. Over weeks that becomes scores and charts, hard to reflect on and harder to act on. A score is the app's verdict on your week; I wanted the judgment to stay with the person. So I wanted a record that keeps each feeling with its context, shows a whole stretch of time at once, and lets patterns surface for you to read and act on.",
    leadZh: "很多情绪记录，最后只剩下一个数字。",
    bodyZh: "在很多情绪记录工具里，一个时刻只是从列表里选一种感受，单独记下，和当时在哪、做了什么、之前发生了什么都没有联系。几周下来变成分数和图表，很难反思，更难行动。分数是应用对你这一周下的结论，而我希望判断留在人自己手里。所以我想要这样一种记录：每种感受连着它的情境，一整段时间一眼可见，规律自己浮现出来，由你去读、去决定怎么做。",
    showcase: "why",
  },
  {
    id: "mapping",
    label: "From a feeling to a flower",
    labelZh: "从感受到一朵花",
    lead: "Every visual property carries a meaning.",
    body: [
      "In one flower, color comes from Plutchik's wheel, one hue for each of eight feelings. Shape comes from what each feeling is for: curves read safe, points read threatening, petals that lift read good and petals that droop read low. A moment often holds two feelings, so the second grows as an inner ring, and when a pleasant one meets a painful one, a firefly glows beside the flower.",
      "Beyond the flower, its size is how long the moment lasted, each bed is a part of life, and the sky is the weather of the whole period.",
    ],
    leadZh: "每一种视觉属性都对应一个意思。",
    bodyZh: [
      "先看一朵花：颜色来自 Plutchik 情绪轮，八种感受各有一种颜色。形状来自每种感受的作用：圆润的曲线让人觉得安全，尖角让人感到威胁，向上舒展的花瓣读作好，下垂的读作低落。一个时刻常常有两种感受，第二种会长成花心的一圈内环；愉快和痛苦混在一起时，花旁边会亮起一只萤火虫。",
      "再看花之外：花开多大是持续多久，每一排苗圃是生活的一个部分，天空是整段时间的天气。",
    ],
    showcase: "mapping",
  },
  {
    id: "beads",
    label: "Feelings on a thread",
    labelZh: "一条线上的感受",
    lead: "Outside the garden, a feeling reads in layers: a line, beads, color, time.",
    leadZh: "走出花园，一种感受一层一层读：线、珠子、颜色、时间。",
    interactive: "eg-beads",
  },
  {
    id: "patterns",
    label: "Patterns to reflect on",
    labelZh: "留给你反思的规律",
    lead: "Three views help you spot patterns.",
    body: [
      "Feelings over time shows how your mood rose and fell. What you lived most shows which feelings came most, and when and where they tend to happen. What helped lists what you did before a feeling eased, but only once it has happened on at least three different days.",
    ],
    leadZh: "三个视图，帮你看出规律。",
    bodyZh: [
      "Feelings over time 看心情怎么起落；What you lived most 看哪些感受最多，常在什么时候、什么地方出现；What helped 列出感受好转前你做过的事，但至少要在三个不同的日子里出现过才会列出。",
    ],
    showcase: "patterns",
  },

  /* ——— 2 · Interaction details ——— */
  {
    id: "window",
    label: "Drag the timeline",
    labelZh: "拖动时间轴",
    lead: "While you drag, the whole garden slides as one picture.",
    leadZh: "拖动时，整座花园作为一幅画面一起滑动。",
    interactive: "eg-window",
  },
  {
    id: "reading",
    label: "A reading head that glides",
    labelZh: "会滑行的读数线",
    lead: "The line glides from day to day, and the weather follows it.",
    leadZh: "竖线从一天滑到下一天，天气跟着它变。",
    interactive: "eg-reading",
  },
  {
    id: "brush",
    label: "Look closer at a stretch of days",
    labelZh: "选一段日子，看近一点",
    lead: "Pick a stretch of days, and the chart and the weather both turn to it.",
    leadZh: "选一段日子，图表和天气一起转向那里。",
    interactive: "eg-brush",
  },
  {
    id: "pass",
    label: "Rows that re-sort and unfold",
    labelZh: "列表的排序与展开",
    lead: "When a list re-sorts or a row opens, the motion keeps your place.",
    leadZh: "列表重新排序或展开一行时，动效让你不丢失位置。",
    interactive: "eg-pass",
  },
];

export const EMOTION_GARDEN_DETAIL_CHAPTERS = [
  { id: "idea", label: "The idea", labelZh: "创意", sections: ["why", "mapping", "beads", "patterns"] },
  {
    id: "details",
    label: "Interaction details",
    labelZh: "交互细节",
    lead: "Each detail compares the early version with the refined one, then lets you try a simplified demo and read the real code.",
    leadZh: "每一处先对比早期版本和打磨后的体验，再给出可以亲手试的简化演示和真实代码。",
    sections: ["window", "reading", "brush", "pass"],
  },
];

// Same hierarchy as the other case studies: a short lead line, then the
// body as grey paragraphs.
const build = (zh) =>
  SECTIONS.map(({ labelZh, leadZh, body, bodyZh, showcase, ...section }) => ({
    ...section,
    label: zh ? labelZh : section.label,
    lead: zh ? leadZh : section.lead,
    // `body` may be one string or an array of paragraphs.
    paragraphs: [].concat(zh ? bodyZh : body).filter(Boolean),
    ...(showcase ? { showcase: localize(MEDIA[showcase], zh) } : {}),
  }));

export const EMOTION_GARDEN_DETAIL_SECTIONS = build(false);
export const EMOTION_GARDEN_DETAIL_SECTIONS_ZH = build(true);
