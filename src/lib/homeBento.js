/**
 * Home bento (v3) — narrative bridges + modular shows.
 */

export const HOME_BENTO_COPY = {
  en: {
    rotatingLines: [
      { id: "try", label: "Up for trying" },
      { id: "curious", label: "Curious" },
      { id: "adaptable", label: "Adaptable" },
      { id: "detail", label: "Eye for detail" },
    ],
    aboutTitle: "about",
    aboutMore: "more about me",
    // Lead = what I do. Body = how I work, then background.
    aboutLead: [
      {
        t: "I design interactive products and build them myself: I prototype in code until people can use them with confidence. That includes AI products, where I work out what the system should judge and what stays with the person.",
      },
    ],
    aboutBody: [
      [
        { t: "My work spans the " },
        { t: "digital", strong: true },
        { t: " and the " },
        { t: "physical", strong: true },
        { t: ". I also care about " },
        { t: "fresh ideas", strong: true },
        { t: " and the " },
        { t: "motion and micro-interactions", strong: true },
        { t: " that make something delightful to use." },
      ],
      [
        { t: "I come from an " },
        { t: "engineering background", strong: true },
        { t: " and am now an MFA student in " },
        { t: "Design", strong: true },
        { t: " at " },
        {
          t: "The Ohio State University",
          href: "https://design.osu.edu/",
          org: "osu",
        },
        { t: ". I’ve built products at " },
        { t: "startups", strong: true },
        { t: " and in HCI research, and I teach as a Graduate Teaching Associate." },
      ],
      [
        {
          t: "Teaching taught me to listen, take another person’s standpoint, and figure out how to explain.",
        },
      ],
    ],
    experienceTitle: "Experience",
    // Not shown anywhere for now. Kept for a future XR project write-up
    // on the Projects page, where the direction can be shown with work.
    xrDirection:
      "I’m also drawn to where physical and digital meet — XR interaction, and research along that edge. Spatial complexity opens a lot of interesting ground: how bodies, places, and screens talk to each other.",
    experience: [
      {
        period: "2026",
        role: "Product Design Intern",
        org: "fAIshion",
        icon: "/experience/faishion.png",
        href: "https://faishion.ai/en",
      },
      {
        period: "2024 — 2025",
        role: "HCI Research Assistant",
        org: "Southern University of Science and Technology",
        icon: "/experience/sustech.png",
      },
      {
        period: "2024",
        role: "Product Manager Intern",
        org: "CS Energy Technology",
        icon: "/experience/cs-energy.png",
      },
    ],
    openToWork: "Open to work",
    photoAlt: "Portrait of Phoebe Qin",
    workTitle: "digital product design",
    selectedWorkLabel: "Selected work",
    selectedWorkAll: "All projects",
    spatialLabel: "Spatial & physical work",
    spatialAll: "See all",
    vibeBridge:
      "Side experiments I build to try an idea live — open them and play.",
    notebookLabel: "photography",
    notebookOpen: "open",
    visitorsLabel: "visitors",
    teachingBridge:
      "Teaching keeps sharpening how I see my own process. To explain an idea, I have to make the reasoning clear: what I’d do, and why. Every student comes at a problem from a different place, so I’ve learned to look at the same question from where they stand: listen first, shape feedback to the person, and leave room to try things and get them wrong.",
    teachingNote:
      "Presentation as Thinking · Experiential Media · Design Foundations",
    statusBridge:
      "Based in Columbus, Ohio — open to relocating. Born and raised in Chongqing, China.",
    chongqingLabel: "Chongqing, China",
    allProjects: "all projects",
    furinLabel: "Onomichi Furin",
    furinCta: "Make a wish",
    deskLabel: "desk",
    deskTitle: "Phoebe’s Desk",
    teachingLabel: "teaching",
    teachingMore: "more",
    vibeFolderLabel: "playground",
    vibeFolderAll: "all 3",
    hobbiesLabel: "away from the screen",
    hobbies: [
      {
        id: "plants",
        title: "Plants",
        note: "Tending, slowing down, a little green",
        sticker: "/hobbies/plants.jpg",
        tilt: -6,
      },
      {
        id: "swimming",
        title: "Swimming",
        note: "Building shape and strength",
        sticker: "/hobbies/swimming.jpg",
        tilt: 4,
      },
      {
        id: "hiking",
        title: "Hiking",
        note: "Connecting with nature",
        sticker: "/hobbies/hiking.webp",
        tilt: -3,
      },
      {
        id: "yoga",
        title: "Yoga",
        note: "Stretching, and focusing on myself",
        sticker: "/hobbies/yoga.jpg",
        tilt: 5,
      },
    ],
    statusLabel: "Local status",
    clockLabel: "local time",
    weatherLabel: "weather",
    highShort: "H",
    lowShort: "L",
  },
  zh: {
    rotatingLines: [
      { id: "try", label: "爱试新东西" },
      { id: "curious", label: "强好奇心" },
      { id: "adaptable", label: "适应能力强" },
      { id: "detail", label: "在意细节" },
    ],
    aboutTitle: "关于",
    aboutMore: "了解更多",
    aboutLead: [
      {
        t: "我设计交互产品，也亲手把它们做出来：我用代码做原型，直到人用起来心里有底。做 AI 产品时，我也会理清哪些判断该交给系统、哪些该留给人。",
      },
    ],
    aboutBody: [
      [
        { t: "我的作品横跨" },
        { t: "数字", strong: true },
        { t: "与" },
        { t: "实体", strong: true },
        { t: "，也在意" },
        { t: "新鲜的点子", strong: true },
        { t: "，以及让东西用起来舒服的" },
        { t: "动效和微交互", strong: true },
        { t: "。" },
      ],
      [
        { t: "我是" },
        { t: "工程背景", strong: true },
        { t: "，目前在俄亥俄州立大学" },
        {
          t: "设计系",
          href: "https://design.osu.edu/",
          org: "osu",
          strong: true,
        },
        { t: "读 MFA。我在" },
        { t: "创业公司", strong: true },
        { t: "做过产品，也做过 HCI 研究，现在也当研究生助教。" },
      ],
      [
        {
          t: "教学让我学会听、换位想，也学会怎么讲清楚。",
        },
      ],
    ],
    experienceTitle: "经历",
    xrDirection:
      "我也对物理与数字交界的交互感兴趣，做过一些 XR 交互和研究。空间一复杂，就多出很多有趣的地带——身体、场所和屏幕怎样互相说话。",
    experience: [
      {
        period: "2026",
        role: "产品设计实习生",
        org: "fAIshion",
        icon: "/experience/faishion.png",
        href: "https://faishion.ai/en",
      },
      {
        period: "2024 — 2025",
        role: "HCI 研究助理",
        org: "南方科技大学",
        icon: "/experience/sustech.png",
      },
      {
        period: "2024",
        role: "产品经理实习生",
        org: "CS Energy Technology",
        icon: "/experience/cs-energy.png",
      },
    ],
    openToWork: "在找机会",
    photoAlt: "Phoebe Qin 的肖像",
    workTitle: "数字产品设计",
    selectedWorkLabel: "精选作品",
    selectedWorkAll: "全部作品",
    spatialLabel: "空间与实体作品",
    spatialAll: "查看全部",
    vibeBridge:
      "随手搭起来试想法的小实验——打开就能玩。",
    notebookLabel: "摄影",
    notebookOpen: "打开",
    visitorsLabel: "访客",
    teachingBridge:
      "教学让我对自己做事方式的理解不断加深。要把一个想法讲清楚，就得把理由说明白：怎么做，为什么这样做。每个学生的出发点都不一样，这让我学会站到不同的角度看同一个问题：先听，再按每个人调整反馈，也给尝试和犯错留出空间。",
    teachingNote: "Presentation as Thinking · 体验媒体 · 设计基础",
    statusBridge:
      "住在哥伦布，也愿意搬。重庆出生、长大。",
    chongqingLabel: "重庆",
    allProjects: "全部作品",
    furinLabel: "尾道风铃",
    furinCta: "许个愿",
    deskLabel: "工作台",
    deskTitle: "Phoebe 的工作台",
    teachingLabel: "教学",
    teachingMore: "更多",
    vibeFolderLabel: "playground",
    vibeFolderAll: "全部 3",
    hobbiesLabel: "离开屏幕之后",
    hobbies: [
      {
        id: "plants",
        title: "养植物",
        note: "照料它们，慢下来，身边多一点绿",
        sticker: "/hobbies/plants.jpg",
        tilt: -6,
      },
      {
        id: "swimming",
        title: "游泳",
        note: "塑形，也练强度",
        sticker: "/hobbies/swimming.jpg",
        tilt: 4,
      },
      {
        id: "hiking",
        title: "徒步",
        note: "与自然相连",
        sticker: "/hobbies/hiking.webp",
        tilt: -3,
      },
      {
        id: "yoga",
        title: "瑜伽",
        note: "拉伸身体，专注在自己身上",
        sticker: "/hobbies/yoga.jpg",
        tilt: 5,
      },
    ],
    statusLabel: "本地状态",
    clockLabel: "本地时间",
    weatherLabel: "天气",
    highShort: "高",
    lowShort: "低",
  },
};

/**
 * Entry-link variants (see audienceLens.js). Only the About lead and the
 * first body paragraph change; background and everything else is shared.
 */
const HOME_BENTO_LENS_COPY = {
  technologist: {
    en: {
      aboutLead: [
        {
          t: "I design and build interactive systems across screens, physical objects and space. I prototype in code and hardware to find out what a technology can do for people, then refine it until it feels natural to use.",
        },
      ],
      aboutBodyFirst: [
        { t: "My tools run from " },
        { t: "web code", strong: true },
        { t: " to " },
        { t: "Arduino, Unity and Houdini", strong: true },
        { t: ". I also care about " },
        { t: "fresh ideas", strong: true },
        { t: " and the " },
        { t: "motion and micro-interactions", strong: true },
        { t: " that make something delightful to use." },
      ],
    },
    zh: {
      aboutLead: [
        {
          t: "我设计并亲手搭建交互系统，从屏幕延伸到实物和空间。我用代码和硬件做原型，弄清一项技术能为人做什么，再一版版打磨到用起来自然。",
        },
      ],
      aboutBodyFirst: [
        { t: "我用的工具从" },
        { t: "网页代码", strong: true },
        { t: "到" },
        { t: "Arduino、Unity 和 Houdini", strong: true },
        { t: "，也在意" },
        { t: "新鲜的点子", strong: true },
        { t: "，以及让东西用起来舒服的" },
        { t: "动效和微交互", strong: true },
        { t: "。" },
      ],
    },
  },
};

export function getHomeBentoCopy(language, lens = null) {
  const base = HOME_BENTO_COPY[language] ?? HOME_BENTO_COPY.en;
  const variant = HOME_BENTO_LENS_COPY[lens]?.[language === "zh" ? "zh" : "en"];
  if (!variant) return base;
  return {
    ...base,
    aboutLead: variant.aboutLead,
    aboutBody: [variant.aboutBodyFirst, ...base.aboutBody.slice(1)],
  };
}
