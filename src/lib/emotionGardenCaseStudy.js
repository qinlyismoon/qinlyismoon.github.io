/**
 * Emotion Garden native case-study body (EN + ZH).
 *
 * v3.5 — two chapters.
 *   1 · How it works: planting a moment, reading the garden, the patterns
 *       it surfaces (recordings).
 *   2 · Interaction details: five refinements, each a demo you can try,
 *       a switch to the early version (the watercolour edition, the first
 *       build of my design) and the real code from emotion-garden/index.html.
 *
 * Demos: components/caseStudies/emotiongarden/motion/ (registered as
 * `interactive: "eg-window" | "eg-reading" | "eg-brush" | "eg-pass" | "eg-weather"`).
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
  plant: [
    clip(
      "07-plant",
      FULL,
      "Planting starts from your own words, read only on your device. The seed grows with each step.",
      "从你自己的话开始记录，只在你的设备上读取。每走一步，种子就长大一点。",
    ),
  ],
  garden: [
    clip(
      "01-garden",
      WIDE,
      "A month of moments: one flower per moment, one bed per part of life, the sky as the period’s weather.",
      "一个月的时刻：每个时刻一朵花，生活的每个部分一排苗圃，天空是这段时间的天气。",
    ),
    still(
      "still-petals",
      "2510 / 730",
      "Field guide: eight petal shapes, one for each feeling on Plutchik's wheel.",
      "How to read a flower: eight feelings, eight petal shapes.",
      "怎么读一朵花：八种感受，八种花瓣。",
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
  "Emotion Garden turns the moments you record into a garden. Each moment grows a flower: its petals show the feeling, its size how long it lasted, and the sky shows the weather of the whole period. The idea, the mapping from feelings to flowers and every interaction are my own design. The live app is front-end craft in code: motion, a visual system, and well over a hundred iterations.",
  "How it works walks through planting a moment, reading the garden and the patterns it brings out. Interaction details covers five of the refinements: dragging the timeline, the reading head, looking closer at a stretch of days, re-sorting lists and a week of weather. Each one has a simplified demo you can try, a switch to the early version and the code behind it.",
];

export const EMOTION_GARDEN_SUMMARY_ZH = [
  "Emotion Garden 把你记录下的时刻种成一座花园。每个时刻长成一朵花：花瓣形状代表感受，花开多大代表持续多久，天空是这段时间整体的天气。想法本身、从感受到花的映射，以及每一个交互，都是我设计的。这个可运行的应用是用代码做出来的前端工艺：动效、视觉系统，以及一百多次迭代。",
  "「怎么用」介绍怎样种下一个时刻、怎样读这座花园，以及它能帮你看出的规律。「交互细节」展示其中五处打磨：拖动时间轴、读数线、选一段日子看近一点、列表重新排序、一周的天气。每一处都配了一个简化的演示，可以亲手试，可以切换到早期版本对比，也附上了背后的代码。",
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
  /* ——— 1 · How it works ——— */
  {
    id: "plant",
    label: "Plant a moment",
    labelZh: "种下一个时刻",
    lead: "Planting starts from your own words.",
    body: "Write what happened in your own words, then choose the feelings, the part of life it belongs to and how long it lasted, and note anything you did about it. Your words stay on your device. A seed grows with each step until the moment is planted.",
    leadZh: "从你自己的话开始。",
    bodyZh: "先用自己的话写下发生了什么，再选感受、它属于生活的哪个部分、持续了多久，也可以记下你为此做了什么。你写的字只留在你的设备上。每走一步，种子就长大一点，直到这个时刻被种下。",
    showcase: "plant",
  },
  {
    id: "garden",
    label: "See the garden",
    labelZh: "看见你的花园",
    lead: "Every moment becomes a flower.",
    body: "The petal shape is the feeling (eight, from Plutchik's wheel), the bloom size is how long it lasted, each bed is a part of life, and days run left to right. The sky turns into the weather of the period, so one look tells you how the stretch felt overall.",
    leadZh: "每个时刻变成一朵花。",
    bodyZh: "花瓣形状是感受（来自 Plutchik 情绪轮的八种），花开多大是持续多久，每一排苗圃是生活的一个部分，日子从左往右排。天空会变成这段时间的天气，看一眼就知道这段日子整体是什么感觉。",
    showcase: "garden",
  },
  {
    id: "patterns",
    label: "Find patterns",
    labelZh: "发现规律",
    lead: "Three views turn the garden into answers.",
    body: "Feelings over time shows how your overall state rose and fell. What you lived most ranks feelings by hours and by how often they came. What helped lists things you did before a feeling eased; an action appears there only after it has come before relief on at least three separate days, often enough that luck can't explain it.",
    leadZh: "三个视图把花园变成答案。",
    bodyZh: "Feelings over time 显示整体状态怎样起落；What you lived most 按时长和次数给感受排序；What helped 列出在感受缓和之前你做过的事。一件事要在至少三个不同的日子里出现在缓和之前，并且次数多到不能用运气解释，才会出现在这里。",
    showcase: "patterns",
  },

  /* ——— 2 · Interaction details ——— */
  {
    id: "window",
    label: "Drag the timeline",
    labelZh: "拖动时间轴",
    lead: "While you drag, the whole garden slides as one picture.",
    body: "Every flower, hill and date sits on one shared map from day to position, so a drag only moves that map, and when the target changes mid-drag the picture keeps chasing it with the speed it already has.",
    leadZh: "拖动时，整座花园作为一幅画面一起滑动。",
    bodyZh: "每朵花、每座山丘和每个日期都放在同一个「日期 → 位置」的映射上，拖动只移动这个映射；拖到一半目标变了，画面会带着已有的速度继续追过去。",
    interactive: "eg-window",
  },
  {
    id: "reading",
    label: "A reading head that glides",
    labelZh: "会滑行的读数线",
    lead: "As you move across the chart, a line glides from day to day.",
    body: "A dot rides each ridge at its height. The label travels with the line: every feeling keeps its row, empty ones fold away, and only the numbers change.",
    leadZh: "在图上移动时，竖线从一天滑到下一天。",
    bodyZh: "每条起伏线上有一个小圆点沿着它的高度走。标签跟着竖线移动：每种感受都留在自己那一行，没有的就收起来，变的只有数字。",
    interactive: "eg-reading",
  },
  {
    id: "brush",
    label: "Look closer at a stretch of days",
    labelZh: "选一段日子，看近一点",
    lead: "Pick a stretch of days, check it, then step into it.",
    body: "Drag across the chart to pick some days. The stretch waits on the chart with a short summary (the dates, how many days and moments, the main feeling) and a Look closer button. Its edges and middle can still be dragged, and Esc or a click elsewhere lets it go. Confirming zooms the chart into those days.",
    leadZh: "先选一段日子，看过摘要，再推近进去。",
    bodyZh: "在图上拖出一段日子。这段选区会停在图上，附一行摘要（日期、几天、几个时刻、主要的感受）和一个「看近一点」按钮。选区的两边和中间都还能拖动调整，按 Esc 或点别处就取消。确认之后，图表推近到这几天。",
    interactive: "eg-brush",
  },
  {
    id: "pass",
    label: "Rows that re-sort and unfold",
    labelZh: "列表的排序与展开",
    lead: "When a list re-sorts or a row opens, the motion keeps your place.",
    body: "Lists such as What you lived most can be ranked by time or by how often. When the order changes, each row slides to its new rank; a moving row is opaque and the rising one passes in front, so text from two rows never overlaps. Open a row and its sheet unfolds under the name: the height opens, the sheet surfaces with a small drop, then its three parts (its pattern, your words, what you did) arrive in reading order. Closing is quicker than opening, so it never feels like waiting.",
    leadZh: "列表重新排序或展开一行时，动效让你不丢失位置。",
    bodyZh: "What you lived most 这类列表可以按时长或次数排序。顺序一变，每一行滑到新的名次；移动中的行是不透明的，往上走的那行从前面经过，两行的文字不会叠在一起。点开一行，下面的详情从名字下方展开：先打开高度，详情轻轻落下浮现，再按阅读顺序依次出现规律、你写的话、你做了什么三部分。收起比展开更快，不会让人等。",
    interactive: "eg-pass",
  },
  {
    id: "weather",
    label: "A week of weather",
    labelZh: "一周的天气",
    lead: "Step through a week of weather.",
    body: "Each day's moments also read as weather. The selection slides to the new day, only the part of the date that changes rolls, the weather ring and each share glide to their new values, and the legend re-orders so the largest weather always comes first.",
    leadZh: "一天天看过这一周的天气。",
    bodyZh: "每一天的时刻也可以读成天气。选中框滑到新的一天，日期里只有变了的那一位会滚动，天气圆环和每个比例滑到新的值，图例重新排序，占比最大的天气总在第一行。",
    interactive: "eg-weather",
  },
];

export const EMOTION_GARDEN_DETAIL_CHAPTERS = [
  { id: "how", label: "How it works", labelZh: "怎么用", sections: ["plant", "garden", "patterns"] },
  {
    id: "details",
    label: "Interaction details",
    labelZh: "交互细节",
    lead: "The demos in this chapter are simplified versions built for this page, so each detail can be seen and tried on its own.",
    leadZh: "这一章的演示是为这个页面做的简化版本，方便单独看清、亲手试每一个细节。",
    sections: ["window", "reading", "brush", "pass", "weather"],
  },
];

// Same hierarchy as the other case studies: a short lead line, then the
// body as grey paragraphs.
const build = (zh) =>
  SECTIONS.map(({ labelZh, leadZh, body, bodyZh, showcase, ...section }) => ({
    ...section,
    label: zh ? labelZh : section.label,
    lead: zh ? leadZh : section.lead,
    paragraphs: [zh ? bodyZh : body],
    ...(showcase ? { showcase: localize(MEDIA[showcase], zh) } : {}),
  }));

export const EMOTION_GARDEN_DETAIL_SECTIONS = build(false);
export const EMOTION_GARDEN_DETAIL_SECTIONS_ZH = build(true);
