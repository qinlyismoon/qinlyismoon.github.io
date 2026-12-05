/**
 * Making Feelings Tangible — MFA thesis, in progress (EN + ZH).
 * First version (Dec 2026), written from the graduation-review deck
 * and the developer log. Kept short and literal: what the question is,
 * what the prototype does today, how it was built, and where each
 * deliverable stands. Relational responses between the two feelings
 * are still being designed, so the copy does not claim them yet.
 * Media is self-hosted under public/thesis/ (recordings from Oct–Nov
 * 2026); the feeling grid is a native widget (components/caseStudies/
 * thesis).
 */

const BASE = "/thesis";

export const THESIS_SUMMARY = [
  "My MFA thesis, in progress. Feelings rarely come one at a time. In this iOS AR prototype you give a feeling to each of two physical objects, then move, turn and bring the objects together to explore how the two feelings relate.",
];

export const THESIS_SUMMARY_ZH = [
  "我的 MFA 毕业论文，进行中。情绪很少单独出现。在这个 iOS AR 原型里，你把两种情绪分别交给两个实体物件，再移动、转动、让它们靠近，去探索这两种情绪之间的关系。",
];

export const THESIS_FACTS = [
  { label: "Role", lines: ["Designer & developer", "MFA thesis, OSU"] },
  { label: "Method", lines: ["Research through Design", "Prototyping + playtesting"] },
  { label: "Tools", lines: ["Swift · ARKit · RealityKit", "Create ML"] },
  { label: "Timeline", lines: ["Sep 2026 – Apr 2027", "In progress"] },
];

export const THESIS_FACTS_ZH = [
  { label: "角色", lines: ["设计与开发", "MFA 毕业论文，OSU"] },
  { label: "方法", lines: ["设计研究（RtD）", "做原型 + 试玩"] },
  { label: "工具", lines: ["Swift · ARKit · RealityKit", "Create ML"] },
  { label: "时间", lines: ["2026 年 9 月 – 2027 年 4 月", "进行中"] },
];

// Story chapters over the sections (by section id), shared by EN + ZH.
export const THESIS_DETAIL_CHAPTERS = [
  { id: "question", label: "Question", labelZh: "问题", sections: ["question"] },
  { id: "prototype", label: "Prototype", labelZh: "原型", sections: ["prototype"] },
  { id: "build", label: "Build", labelZh: "实现", sections: ["build"] },
  { id: "status", label: "Status", labelZh: "进度", sections: ["status"] },
];

export const THESIS_DETAIL_SECTIONS = [
  {
    id: "question",
    label: "The question",
    paragraphs: [
      "A single moment often holds several feelings that change together. Telling them apart, and seeing how they relate, is part of emotional awareness. The emotion-tracking tools I reviewed show one feeling at a time.",
    ],
    quote: "How can tangible interaction and augmented reality support the exploration of relationships between emotions?",
  },
  {
    id: "prototype",
    label: "The prototype",
    items: [
      {
        title: "Set up on screen, explore with your hands",
        split: true,
        splitTop: true,
        paragraphs: [
          "Pick a feeling and give it to an object; its 3D form appears around the object and follows it. After setup the screen steps aside: you move and turn the objects, bring them together, and walk around them.",
          "One hand holds the device, so the other hand is free for the objects.",
        ],
        video: {
          src: `${BASE}/walkthrough.mp4`,
          poster: `${BASE}/walkthrough-poster.jpg`,
          aspect: "portrait",
          // The recording's own shape (720 × 1030), so the holder fits it.
          ratio: "720 / 1030",
          title: "Making Feelings Tangible — prototype walkthrough",
        },
      },
      {
        title: "16 feelings, 5 forms so far",
        paragraphs: [
          "Feelings are chosen with the Mood Meter’s two questions: how much energy, and how pleasant. The quadrant sets the color; each feeling gets its own 3D shape and motion.",
        ],
        interactive: "th-feelings",
      },
    ],
  },
  {
    id: "build",
    label: "From tracking to expression",
    paragraphs: [
      "First, the phone had to recognize two real objects and read their relationship — distance, direction, relative speed, facing angle. Then that data had to drive what appears in AR.",
    ],
    videos: [
      {
        src: `${BASE}/build-particles.mp4`,
        poster: `${BASE}/build-particles-poster.jpg`,
        ratio: "480 / 1044",
        caption: "Oct · Two tracked objects, each carrying a particle field.",
      },
      {
        src: `${BASE}/build-bloom.mp4`,
        poster: `${BASE}/build-bloom-poster.jpg`,
        ratio: "480 / 1044",
        caption: "Oct · Bringing the toy near the bottle triggers an animated lotus.",
      },
      {
        src: `${BASE}/build-forms.mp4`,
        poster: `${BASE}/build-forms-poster.jpg`,
        ratio: "600 / 858",
        caption: "Nov · Particles became 3D meshes, one shape per feeling.",
      },
    ],
  },
  {
    id: "status",
    label: "Deliverables and status",
    tables: [
      {
        headers: ["Deliverable", "What it is", "Status"],
        rows: [
          ["Prototype", "iOS AR app with two tracked physical objects", "Working; 5 of 16 feelings have a form"],
          ["Framework", "How the objects’ spatial relationship changes the two feelings’ forms", "Choosing 3–4 relationships, Dec – Jan"],
          ["Playtests", "Rounds with participants", "Feb – Mar; self-testing only so far"],
          ["Written thesis", "Six chapters, from research space to reflection", "Drafting; defense April 2027"],
        ],
      },
    ],
    items: [
      {
        title: "What the playtests will look at",
        list: [
          "Is “give a feeling to an object” clear after the intro?",
          "Can people find a word that fits, with four feelings per quadrant?",
          "Is it clear when to stop tapping and start moving the objects?",
          "Can people tell which object holds which feeling?",
        ],
      },
    ],
  },
];

export const THESIS_DETAIL_SECTIONS_ZH = [
  {
    id: "question",
    label: "问题",
    paragraphs: [
      "同一个时刻里，常常同时有好几种情绪，而且会一起变化。把它们分清楚、看到它们之间的关系，是情绪觉察的一部分。我看过的情绪记录工具，大多一次只呈现一种情绪。",
    ],
    quote: "实体交互和增强现实，可以怎样帮助人探索情绪之间的关系？",
  },
  {
    id: "prototype",
    label: "原型",
    items: [
      {
        title: "在屏幕上设置，用手去探索",
        split: true,
        splitTop: true,
        paragraphs: [
          "选一种情绪，交给一个物件，它的 3D 形体就出现在物件周围，并跟着物件走。设置完成后屏幕就退到一边：你移动、转动物件，让它们靠近，也可以绕着它们走。",
          "一只手拿着设备，另一只手留给物件。",
        ],
        video: {
          src: `${BASE}/walkthrough.mp4`,
          poster: `${BASE}/walkthrough-poster.jpg`,
          aspect: "portrait",
          ratio: "720 / 1030",
          title: "Making Feelings Tangible — 原型演示",
        },
      },
      {
        title: "16 种情绪，目前 5 种有形体",
        paragraphs: [
          "情绪用 Mood Meter 的两个问题来选：能量高不高，感受愉不愉快。象限决定颜色，每种情绪有自己的 3D 形状和动态。",
        ],
        interactive: "th-feelings",
      },
    ],
  },
  {
    id: "build",
    label: "从追踪到表达",
    paragraphs: [
      "第一步，让手机认出两个真实物件，并读出它们之间的关系——距离、方向、相对速度、朝向角。第二步，用这些数据驱动 AR 里出现的东西。",
    ],
    videos: [
      {
        src: `${BASE}/build-particles.mp4`,
        poster: `${BASE}/build-particles-poster.jpg`,
        ratio: "480 / 1044",
        caption: "10 月 · 两个被追踪的物件，各自带着一团粒子。",
      },
      {
        src: `${BASE}/build-bloom.mp4`,
        poster: `${BASE}/build-bloom-poster.jpg`,
        ratio: "480 / 1044",
        caption: "10 月 · 玩偶靠近瓶子，触发一朵会开的莲花。",
      },
      {
        src: `${BASE}/build-forms.mp4`,
        poster: `${BASE}/build-forms-poster.jpg`,
        ratio: "600 / 858",
        caption: "11 月 · 粒子换成 3D 网格，每种情绪一种形状。",
      },
    ],
  },
  {
    id: "status",
    label: "产出与进度",
    tables: [
      {
        headers: ["产出", "是什么", "进度"],
        rows: [
          ["原型", "追踪两个实体物件的 iOS AR 应用", "已可运行；16 种情绪中 5 种有形体"],
          ["框架", "物件之间的空间关系，怎样改变两种情绪的形体", "12 – 1 月选定 3–4 种关系"],
          ["试玩", "邀请参与者的多轮试玩", "2 – 3 月；目前只有自测"],
          ["论文", "六章，从研究背景到反思", "写作中；2027 年 4 月答辩"],
        ],
      },
    ],
    items: [
      {
        title: "试玩要看什么",
        list: [
          "看完引导后，「把情绪交给物件」清楚吗？",
          "每个象限四种情绪，能找到贴切的词吗？",
          "什么时候该停止点屏幕、开始动物件，清楚吗？",
          "能看出哪个物件带着哪种情绪吗？",
        ],
      },
    ],
  },
];
