/**
 * Teaching page copy (v2.2.0).
 *
 * Content accuracy rules — keep these four kinds of statement separate:
 *   1. Official course content  → course `focus`
 *   2. My actual responsibilities → course `role`
 *   3. Work from the course (sessions I led, projects I guided, my own
 *      technical exploration) → course `work`
 *   4. My reflections on teaching → `work[].reflection`
 * Role is always Graduate Teaching Associate — never instructor of record.
 * No invented outcomes, evaluations, testimonials or numbers. Images are
 * real documentation only: the studio photo and student AR projects come
 * from the About timeline, the session arc and recording still from the
 * Week 3 review session, and the card from the Notion
 * process log.
 *
 * Bilingual: TEACHING_COPY_ZH overrides the English copy field by field
 * (arrays merge by index), so images, links and anything not translated
 * fall back to English. Course titles, the card title and tags are proper
 * nouns / category labels and stay English in both languages. The Chinese
 * copy is a draft pending Phoebe's approval (localization rule).
 */

const TEACHING_COPY_EN = {
  sections: {
    introduction: { index: "01", label: "Introduction" },
    philosophy: { index: "02", label: "Teaching Philosophy" },
    experience: { index: "03", label: "Teaching Experience" },
  },

  introduction: {
    title: "Teaching",
    paragraphs: [
      "Since January 2025 I’ve been a Graduate Teaching Associate at The Ohio State University, supporting courses in design foundations, experiential media, and visual communication.",
      "Teaching keeps sharpening how I see my own process: to explain an idea, I have to show the reasoning — what I’d do, and why.",
    ],
  },

  philosophy: {
    title: "How I approach teaching",
    subtitle: "A way of thinking that lasts past the course.",
    paragraphs: [
      "Learning beyond the classroom matters just as much, and it continues through life. I want students to build habits they can use on problems they have never practiced: question what you see, read the situation, and trust your own judgment.",
    ],
    principles: [
      {
        index: "01",
        title: "Transferable Thinking",
        tab: "Transferable",
        description:
          "A specific technique often fits only one assignment. I help students understand why it works and connect it to their own field, so they can find a way forward when the brief or medium changes.",
        // Where the principle shows up — links to a course on this page.
        evidence: { courseId: "course-design-3505", label: "DESIGN 3505 · Review sessions" },
      },
      {
        index: "02",
        title: "Decisions, Explained",
        tab: "Decisions",
        description:
          "In critique I ask students why they made a design choice, so they can tell what is worth keeping and what needs to change. When I give feedback, I explain my reasons too.",
        evidence: { courseId: "course-design-fundamentals", label: "Design Fundamentals · Studio critiques" },
      },
      {
        index: "03",
        title: "Tested by Hand",
        tab: "By Hand",
        description:
          "Before I bring a new tool or topic into class, I build with it myself to learn what it can do and where it tends to fail. I want to stand behind what I teach and help students from real experience when they get stuck.",
        evidence: { courseId: "course-design-3106", label: "DESIGN 3106 · Sensor prototypes" },
      },
    ],
  },


  experience: {
    title: "Teaching experience",
    evidenceLabel: "Seen in",
    note: "Courses I have supported as a Graduate Teaching Associate, and the work that came out of each.",
    labels: {
      role: "My role",
      reflection: "Reflection",
    },
    // Reverse chronological order. Each course carries its own evidence
    // (`work`), so practice never lives apart from the course it came from.
    courses: [
      {
        id: "course-design-3505",
        title: "Presentation as Thinking",
        number: "DESIGN 3505",
        term: "Spring 2026 / Autumn 2026",
        thumbnail: "/teaching/design-3505.png",
        focus:
          "Visual communication, typography, hierarchy, and presentation design: developing ideas through visual thinking.",
        role: [
          "Graduate Teaching Associate under Adam Fromme.",
          "Critiqued and evaluated student work.",
          "Supported classroom discussions and activities.",
        ],
        work: [
          {
            title: "Review sessions",
            body: [
              "Under Adam Fromme’s guidance, the course runs a weekly review. I led some of those sessions across the term. Each one I led followed one arc: a single question carried from that week’s readings into each student’s own field. The shape stayed the same; only the question changed.",
            ],
            arc: [
              {
                index: "01",
                label: "Ask",
                text: "One big-picture question",
                src: "/teaching/arc-1-question.jpg",
                alt: "Slide: How do designers communicate information?",
              },
              {
                index: "02",
                label: "Revisit",
                text: "Readings, videos, lecture",
                src: "/teaching/arc-2-revisit.jpg",
                alt: "Slide: Elements of Design: readings, videos, lecture",
              },
              {
                index: "03",
                label: "Apply",
                text: "Into each student's own field",
                src: "/teaching/arc-3-apply.jpg",
                alt: "Slide: Is this something that is discussed in your field? If yes, how? If no, why?",
              },
              {
                index: "04",
                label: "Synthesize",
                text: "Back to presentation as thinking",
                src: "/teaching/arc-4-synthesize.jpg",
                alt: "Slide: Intent reveals purpose, purpose provides story, story informs the design, design delivers the content",
              },
            ],
            arcCaption: "The arc, shown with slides from a session I led.",
            reflection:
              "Each session ends where students began: in their own fields. That is where an idea proves it can travel.",
          },
        ],
      },
      {
        id: "course-design-3106",
        title: "Introduction to Experiential Media Design",
        number: "DESIGN 3106",
        term: "Autumn 2025",
        focus:
          "Experiential media, interactive technologies, and the relationship between physical interaction and digital experience.",
        role: [
          "Supported classroom activities and student projects.",
        ],
        work: [
          {
            title: "Student projects",
            body: [
              "I guided projects including a projection-mapping experience that turns physical exercise into playful, interactive movement, and AR experiences set in the Department of Design's building.",
            ],
            gallery: [
              {
                src: "/t-teaching.webp",
                alt: "A student steps through an interactive projection-mapped floor in the design studio",
              },
              {
                src: "/t-course1.webp",
                alt: "Student AR project: a visual-novel ghost story set at Hayes Hall",
              },
              {
                src: "/t-course2.webp",
                alt: "Student AR project: storyboard and screens for a Department of Design tour",
              },
            ],
            galleryCaption:
              "Projection mapping that turns movement into play (left); AR projects at Hayes Hall and for the Department of Design (right).",
          },
          {
            title: "Exploring directions for the course",
            body: [
              "To help shape where the course content could go, I explored physical inputs that could reliably trigger animation and video — light, buttons, distance — and logged each prototype along the way.",
            ],
            card: {
              title: "Sensor Prototypes for DESIGN 3106",
              description:
                "A process log of that exploration: light, button, and distance as triggers for animation and video playback.",
              tags: ["Physical Computing", "Arduino", "Prototyping"],
              // Lead image of the process log. Opens the native case study
              // (/sensor-prototypes, also on the Projects shelf) in the
              // detail overlay over Teaching; it used to link out to Notion.
              thumbnail: "/teaching/sensor-prototypes.jpg",
              projectId: "sensor-prototypes",
            },
            reflection:
              "Prototyping was how I tested which directions felt worth bringing into the course — what a medium can do, where it breaks, how it behaves.",
          },
        ],
      },
      {
        id: "course-design-fundamentals",
        title: "Design Fundamentals",
        // Course number not confirmed — intentionally omitted.
        number: null,
        term: "Spring 2025",
        thumbnail: "/teaching/design-fundamentals.webp",
        focus:
          "Foundational design principles, visual language, composition, and iterative process.",
        role: [
          "Gave individual critiques in studio.",
          "Encouraged students to articulate their decisions.",
        ],
      },
    ],
  },
};

// Chinese draft — pending Phoebe's approval.
const TEACHING_COPY_ZH = {
  sections: {
    introduction: { label: "介绍" },
    philosophy: { label: "教学理念" },
    experience: { label: "教学经历" },
  },

  introduction: {
    title: "教学",
    paragraphs: [
      "从 2025 年 1 月起，我在俄亥俄州立大学当研究生助教，带设计基础、体验媒体和视觉传达相关的课。",
      "教学让我对自己做事方式的理解不断加深：要把想法讲清楚，就得把理由摊开——怎么做、为什么。",
    ],
  },

  philosophy: {
    title: "我怎么教",
    subtitle: "课上完了还能带走的思考方式。",
    paragraphs: [
      "课堂之外的学习同样重要，学习也会伴随一生。我希望学生养成质疑所见、读懂情境、相信自己判断的习惯，遇到从没练过的问题时也能用得上。",
    ],
    principles: [
      {
        title: "能带走的思考",
        description:
          "一个具体做法往往只适合某一次作业。我会带学生弄清楚为什么这样做，再联系到他们自己的专业。以后换了题目或媒介，他们也能自己找到合适的方法。",
        evidence: { label: "DESIGN 3505 · 复习课" },
      },
      {
        title: "把决定说清楚",
        description:
          "点评时，我会请学生讲讲为什么这样设计，帮他们看清哪些地方值得保留、哪些地方需要调整。我给反馈时，也会说明自己的理由。",
        evidence: { label: "Design Fundamentals · 工作室点评" },
      },
      {
        title: "先自己动手",
        description:
          "把新的工具或内容带进课堂之前，我会先自己动手做一遍，弄清楚它能做什么、容易在哪里出问题。我希望对自己教的内容负责，学生遇到困难时，也能根据实际经验帮他们。",
        evidence: { label: "DESIGN 3106 · 传感器原型" },
      },
    ],
  },

  experience: {
    title: "教学经历",
    evidenceLabel: "见于",
    note: "我当助教带过的课，以及每门课里留下的工作。",
    labels: {
      role: "我的角色",
      reflection: "反思",
    },
    courses: [
      {
        term: "2026 春季 / 2026 秋季",
        focus: "视觉传达、字体排印、层级与演示设计：用视觉思考把想法长出来。",
        role: [
          "在 Adam Fromme 指导下担任研究生助教。",
          "评阅并点评学生作业。",
          "支持课堂讨论与活动。",
        ],
        work: [
          {
            title: "复习课",
            body: [
              "在 Adam Fromme 的指导下，这门课每周有复习课。我在学期里带过其中几节。我带的那几节沿同一条线走：从一个问题出发，把当周阅读带进每位学生自己的领域。结构不变，变的只是问题。",
            ],
            arc: [
              { label: "提问", text: "一个宏观的问题" },
              { label: "回顾", text: "阅读、视频与讲座" },
              { label: "应用", text: "放进每位学生自己的领域" },
              { label: "整合", text: "回到「演示即思考」" },
            ],
            arcCaption: "这个结构，用我主讲的一节复习课幻灯片来呈现。",
            reflection:
              "每节课都落回学生出发的地方：他们自己的领域。一个想法能不能走得更远，要在那里试。",
          },
        ],
      },
      {
        term: "2025 秋季",
        focus: "体验媒体、交互技术，以及身体交互与数字体验之间的关系。",
        role: ["支持课堂活动与学生项目。"],
        work: [
          {
            title: "学生项目",
            body: [
              "我带过的项目里，有一个把身体运动变成游戏式互动的投影映射作品，也有设定在设计学院大楼里的 AR 体验。",
            ],
            gallery: [
              { alt: "学生在设计工作室里踏过可互动的投影地面" },
              { alt: "学生 AR 项目：以 Hayes Hall 为背景的视觉小说式鬼故事" },
              { alt: "学生 AR 项目：设计学院导览的分镜与界面" },
            ],
            galleryCaption:
              "左：把运动变成游戏的投影映射；右：在 Hayes Hall 与为设计学院做的 AR 项目。",
          },
          {
            title: "为课程内容探方向",
            body: [
              "为了帮课程内容找可以走的方向，我试过哪些物理输入能稳定触发动画和视频——光、按钮、距离——并一路记下每个原型。",
            ],
            card: {
              description:
                "那次探索的过程记录：用光线、按钮与距离输入，触发动画和视频播放。",
            },
            reflection:
              "动手搭、动手测，是我判断哪些方向值得带进课里的方式——一种媒介能做什么、卡在哪里、会怎么动。",
          },
        ],
      },
      {
        term: "2025 春季",
        focus: "基础设计原则、视觉语言、构图与迭代过程。",
        role: ["在工作室里做一对一点评。", "鼓励学生把设计决定说清楚。"],
      },
    ],
  },
};

/** Field-by-field merge: objects merge by key, arrays by index. */
function mergeCopy(base, override) {
  if (override === undefined) return base;
  if (Array.isArray(base)) {
    return base.map((item, index) => mergeCopy(item, override?.[index]));
  }
  if (base && typeof base === "object") {
    const result = { ...base };
    Object.keys(override).forEach((key) => {
      result[key] = mergeCopy(base[key], override[key]);
    });
    return result;
  }
  return override;
}

const TEACHING_COPY = {
  en: TEACHING_COPY_EN,
  zh: mergeCopy(TEACHING_COPY_EN, TEACHING_COPY_ZH),
};

export function getTeachingCopy(language = "en") {
  return TEACHING_COPY[language] ?? TEACHING_COPY.en;
}
