/**
 * Emotion Garden native case-study body (EN + ZH).
 *
 * v3.6 — two chapters.
 *   1 · The idea: why a garden, the mapping from feelings to flowers,
 *       patterns to reflect on (recordings).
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
  "Most mood trackers end in a score, as if the app had decided what your week meant. Emotion Garden keeps that judgment with the person. It turns the moments you record into a garden: each moment grows a flower, its petals show the feeling, its size how long it lasted, and the sky shows the weather of the whole period. I designed the idea, the mapping from feelings to flowers, and every interaction, then built the live app in code, motion and visual system included, through more than a hundred iterations. AI wrote first passes; I decided what stayed.",
];

export const EMOTION_GARDEN_SUMMARY_ZH = [
  "很多情绪记录工具最后只给一个分数，好像应用替你判断了这一周意味着什么。Emotion Garden 把这个判断留在人手里。它把你记录下的时刻种成一座花园：每个时刻长成一朵花，花瓣形状代表感受，花开多大代表持续多久，天空是这段时间整体的天气。想法本身、从感受到花的映射，以及每一个交互，都是我设计的；可运行的应用也由我用代码做出来，包括动效和视觉系统，前后迭代了一百多次。AI 负责写第一版，留下什么由我决定。",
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
    id: "patterns",
    label: "Patterns to reflect on",
    labelZh: "留给你反思的规律",
    lead: "Three views help you spot patterns.",
    body: [
      "Feelings over time shows how your mood rose and fell. What you lived most shows which feelings came most, and when and where they tend to happen. What helped lists what you did before a feeling eased, but only once it has happened on at least three different days.",
      "The garden points out the pattern. What it means, and what to do, is up to you.",
    ],
    leadZh: "三个视图，帮你看出规律。",
    bodyZh: [
      "Feelings over time 看心情怎么起落；What you lived most 看哪些感受最多，常在什么时候、什么地方出现；What helped 列出感受好转前你做过的事，但至少要在三个不同的日子里出现过才会列出。",
      "花园只负责把规律指出来，它意味着什么、要怎么做，由你决定。",
    ],
    showcase: "patterns",
  },

  /* ——— 2 · Interaction details ——— */
  {
    id: "window",
    label: "Drag the timeline",
    labelZh: "拖动时间轴",
    lead: "While you drag, the whole garden slides as one picture.",
    body: "Flowers, hills and dates all follow the same \"which day sits where\", so they move together when you drag and never drift apart. Change direction mid-drag and the picture carries its speed into the turn instead of stopping and starting again.",
    leadZh: "拖动时，整座花园作为一幅画面一起滑动。",
    bodyZh: "花、山丘和日期都按同一套“哪天在哪个位置”来摆，所以拖动时它们一起移动，不会错开。拖到一半换了方向，画面会顺着原来的速度转过去，不会卡一下再走。",
    interactive: "eg-window",
  },
  {
    id: "reading",
    label: "A reading head that glides",
    labelZh: "会滑行的读数线",
    lead: "As you move across the chart, a line glides from day to day.",
    body: "As the line glides between days, a dot tracks each curve. In the card beside it, each feeling stays in a fixed row instead of re-sorting every day: empty rows fold away, and only the numbers update.",
    leadZh: "在图上移动时，竖线从一天滑到下一天。",
    bodyZh: "竖线在日子之间平滑滑过，每条曲线上都有圆点跟着曲线起伏移动。旁边的浮窗不再每天重新排序：每种感受固定在同一行，当天没有的收起来，只更新数字。",
    interactive: "eg-reading",
  },
  {
    id: "brush",
    label: "Look closer at a stretch of days",
    labelZh: "选一段日子，看近一点",
    lead: "Pick a stretch of days and the chart zooms smoothly into it.",
    body: "Drag across the chart to pick some days. The pick stays on the chart with a short summary and a Look closer button, and you can still adjust it. Press the button and the chart zooms smoothly into those days, instead of re-cutting itself at every step of the drag.",
    leadZh: "选一段日子，图表平滑地推近到那里。",
    bodyZh: "在图上拖出一段日子，它会停在图上，附一行摘要和一个「看近一点」按钮，还能继续微调。点按钮后，图表平滑地推近到这几天，不会像早期版本那样，拖一步就重画一次。",
    interactive: "eg-brush",
  },
  {
    id: "pass",
    label: "Rows that re-sort and unfold",
    labelZh: "列表的排序与展开",
    lead: "When a list re-sorts or a row opens, the motion keeps your place.",
    body: [
      "When a list re-sorts, each row slides to its new rank, so you can follow where it went. Before, the list was redrawn and rows simply appeared in new places. A moving row has a solid background, so when two rows pass each other their text never overlaps into a mess.",
      "Open a row and its details unfold smoothly from under the name, then appear in reading order. Before, rows snapped open and shut. Closing is quicker than opening.",
    ],
    leadZh: "列表重新排序或展开一行时，动效让你不丢失位置。",
    bodyZh: [
      "列表重新排序时，每一行会滑到新的位置，你能看清它去了哪里；早期版本是整块重画，行直接出现在新位置。移动中的行带着实色背景，两行交错经过时，文字不会叠在一起显得杂乱。",
      "点开一行，详情从名字下方平滑展开，再按阅读顺序依次出现；早期版本是直接弹开、直接合上。收起比展开更快。",
    ],
    interactive: "eg-pass",
  },
  {
    id: "weather",
    label: "A week of weather",
    labelZh: "一周的天气",
    lead: "Switching days reads as one continuous change, not a reset.",
    body: "Pick another day and the whole panel moves as one: the marker slides along the week, the date rolls forward or back in the direction of time, and the ring and bars glide to their new values. The legend re-sorts so the biggest weather stays first, rows passing each other. Before, everything swapped in place, so you had to compare the numbers yourself to see what changed.",
    leadZh: "换一天时，整个面板连续地变化，而不是重置。",
    bodyZh: "选另一天，整个面板一起动：选中框滑过一周，日期按时间的方向向前或向后滚动，圆环和比例条平滑地变到新的值。图例按占比重新排序，占比最大的天气始终在第一行，行与行错开经过。早期版本是直接换成新值，要靠自己对比数字才看得出变了什么。",
    interactive: "eg-weather",
  },
];

export const EMOTION_GARDEN_DETAIL_CHAPTERS = [
  { id: "idea", label: "The idea", labelZh: "创意", sections: ["why", "mapping", "patterns"] },
  {
    id: "details",
    label: "Interaction details",
    labelZh: "交互细节",
    lead: "Each demo is a simplified version built for this page: try it, switch to the early version to compare, and read the real code behind it.",
    leadZh: "每个演示都是为这个页面做的简化版本：可以亲手试，可以切换到早期版本对比，也能看到背后的真实代码。",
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
    // `body` may be one string or an array of paragraphs.
    paragraphs: [].concat(zh ? bodyZh : body),
    ...(showcase ? { showcase: localize(MEDIA[showcase], zh) } : {}),
  }));

export const EMOTION_GARDEN_DETAIL_SECTIONS = build(false);
export const EMOTION_GARDEN_DETAIL_SECTIONS_ZH = build(true);
