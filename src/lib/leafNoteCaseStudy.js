/**
 * Leaf Note native case-study body (EN + ZH).
 * Problem → priority (2×2) → milestones in the order of that priority:
 * 1 the caregiver's check, 2 whose job it is at every step (+ film,
 * trade-offs, edge cases), visual system, 3 the concept that comes next.
 * Milestone openers name whose side they show (avatars + label).
 *
 * The richer blocks are widgets in components/caseStudies/leafnote.
 */

export const LEAF_NOTE_FACTS = [
  { label: "Role", lines: ["Product Designer & Engineer", "Solo: research, design, and build"] },
  { label: "Research", lines: ["My own care routine", "2 short interviews"] },
  { label: "Deliverables", lines: ["Coded web prototype", "Research synthesis"] },
  { label: "Timeline", lines: ["About 1 month", "2026"] },
];

export const LEAF_NOTE_FACTS_ZH = [
  { label: "角色", lines: ["产品设计师 & 工程实现", "独立完成：研究、设计、开发"] },
  { label: "研究", lines: ["我自己的照料习惯", "2 次简短访谈"] },
  { label: "交付物", lines: ["可运行的网页原型", "研究整理"] },
  { label: "时间", lines: ["约 1 个月", "2026"] },
];

const ASSUMPTIONS_TABLE_EN = {
  headerColumn: true,
  headers: ["I assumed", "What I heard", "So"],
  rows: [
    [
      "1. Casual owners go by feel, with no real system.",
      "The owner checked for soft leaves or an empty watering can. The caregiver followed the notes and felt the soil.",
      "True, and more specific: people read cues that others can learn too. There's just no fixed schedule.",
    ],
    [
      "2. Without a care log, owners can't tell what's been done.",
      "For routine watering, a quick \u201cdone\u201d was enough. Nobody asked for a long history.",
      "Half right: what's due now matters more. Whether anyone needs a long log is still open.",
    ],
    [
      "3. Instructions hand over easily; the know-how behind them doesn't.",
      "The caregiver had the notes but still asked how to water, what to do with the tray, when to stop, and what to do if something went wrong. More plants meant more questions.",
      "True: a handoff should carry the how-to with the task. More plants or a newer caregiver means more detail.",
    ],
    [
      "4. After handing off, the owner still keeps the schedule and the reminders.",
      "One caregiver expected the owner to remember dates and remind them. Another owner handed off one plant and never followed up.",
      "It depends on how many plants, how well the caregiver knows them, and how long the trip is.",
    ],
    [
      "Not on my list: routine care and problems need different messages.",
      "Routine watering needed one line. When a plant looked wrong, people wanted a photo, more context, or someone to ask.",
      "New: keep routine check-ins light, and give problems a clear way to be reported.",
    ],
  ],
};

const ASSUMPTIONS_TABLE_ZH = {
  headerColumn: true,
  headers: ["我原以为", "聊下来发现", "所以"],
  rows: [
    [
      "1. 随性养植物的人靠感觉，没有固定做法。",
      "主人看叶子软不软、水壶空没空；照料者照着说明，再摸摸土干不干。",
      "成立，而且更具体：大家靠看线索，别人也学得会，只是没有固定日程。",
    ],
    [
      "2. 没有照料记录，主人就不知道浇过没有。",
      "日常浇水，一句「浇好了」就够，没人提到要看很长的记录。",
      "只对了一半：眼下该做什么更要紧，长期记录要不要还说不准。",
    ],
    [
      "3. 交接时，说明好交，背后的门道难交。",
      "照料者拿到说明，还是会问怎么浇、托盘怎么处理、浇到什么程度停、出问题怎么办。植物越多，问题越多。",
      "成立：交接要把具体做法一起交出去。植物越多、照料者越生疏，越要交代细。",
    ],
    [
      "4. 活交出去了，排程和提醒还是主人的事。",
      "一位照料者希望主人记着日子、到时提醒；另一位主人只托了一株，就没再跟进。",
      "看情况：植物多少、照料者熟不熟、托多久，决定主人要管多少。",
    ],
    [
      "一开始没想到：日常和出问题，需要不同的沟通。",
      "日常浇水一句话就够。植物看着不对时，大家想要照片、多点说明，或者找个人问问。",
      "新发现：日常确认要轻，出问题时要有清楚的办法说出来。",
    ],
  ],
};

const EVALUATION_TABLE_EN = {
  headers: ["What I’m aiming for", "It works if…", "I’d watch for…"],
  rows: [
    [
      "The caregiver gets enough to act",
      "What they think they should do matches what the owner meant to leave behind.",
      "Misread instructions; questions that shouldn’t still need answering; gaps in pot setup or stopping cues",
    ],
    [
      "Both people know who’s on the hook",
      "It’s obvious who does the next check, and who only follows along.",
      "Hesitation about “is this mine?”; reminders that feel like nagging; work that falls between them",
    ],
    [
      "Everyday care stays easy",
      "The caregiver can finish a routine check without hunting through the app.",
      "Extra taps; lost confidence; time spent figuring out the UI",
    ],
  ],
  caption: "How I’d tell whether the prototype answers the reframed How Might We.",
};

const EVALUATION_TABLE_ZH = {
  headers: ["我想做到的", "怎样算成了", "我会看什么"],
  rows: [
    [
      "照料者有足够信息能动手",
      "他们以为该做的事，和主人想留下的说明对得上。",
      "读歪的说明；本不该再问的问题；花盆设置或「何时停」的缺口",
    ],
    [
      "两边都清楚谁负责下一步",
      "谁去做下一次检查、谁只是跟着看，一眼能分清。",
      "「这算我的吗」的犹豫；像在催人的提醒；掉在两人中间的活",
    ],
    [
      "日常照料仍然简单",
      "照料者能做完一次例行检查，而不用在应用里找半天。",
      "多余的点击；没把握；时间都花在摸索界面上",
    ],
  ],
  caption: "我会怎样判断原型有没有回答重新框定的 How Might We。",
};

// Story chapters over the sections (by section id), shared by EN + ZH:
// the contents bar shows these, each opening onto its sections.
export const LEAF_NOTE_DETAIL_CHAPTERS = [
  { id: "problem", label: "Problem", labelZh: "问题", sections: ["started", "heard"] },
  { id: "priority", label: "Priority", labelZh: "优先级", sections: ["priority"] },
  { id: "system", label: "Design system", labelZh: "设计系统", sections: ["first-build", "system"] },
  { id: "m1", label: "Milestone 1", labelZh: "里程碑 1", sections: ["m1", "m1-trade"] },
  {
    id: "m2",
    label: "Milestone 2",
    labelZh: "里程碑 2",
    sections: ["m2", "m2-states", "handoff-film", "m2-trade"],
  },
  { id: "next", label: "Next", labelZh: "下一步", sections: ["hooks", "evaluate"] },
];


export const LEAF_NOTE_DETAIL_SECTIONS = [
  {
    id: "started",
    label: "Leaving plants behind",
    paragraphs: [
      "I like having plants, but I’m not good at looking after them. As an international student I’m often away, and the notes, the last watering and the calls I make in my head are hard to hand over. I mapped how that actually went.",
    ],
    images: [
      {
        src: "/work/leaf-note/research-everyday.webp",
        alt: "Journey map of everyday plant care: noticing, deciding, watering, and the mental load in between",
        caption: "1. Everyday care",
      },
      {
        src: "/work/leaf-note/research-handoff.png",
        alt: "Journey map of handing off plant care while traveling, from preparing instructions to remote follow-up",
        caption: "2. Handing care off while travelling",
      },
    ],
    closingQuote:
      "I could hand off the watering. Knowing how to water, what had been done, and when to check stayed with me.",
  },
  {
    id: "heard",
    label: "What I heard",
    paragraphs: [
      "Then I talked with a plant owner and a temporary caregiver about their latest handoff, to test four starting bets.",
    ],
    tables: [ASSUMPTIONS_TABLE_EN],
    closingQuote:
      "The watering moved easily. Knowing how to do it, and whose job it was, didn’t.",
  },
  {
    id: "priority",
    label: "What to solve first",
    paragraphs: [
      "I sorted everything the research raised by two questions: is it core to a handoff, and does it come up on every check? The top-right corner became the first two milestones; the numbers are the order I built in.",
    ],
    interactive: "ln-priority",
  },
  {
    id: "first-build",
    label: "The first build",
    paragraphs: [
      "With the priorities set, I had AI build the most basic version first. It worked, but it didn’t feel like a tool you could rely on.",
    ],
    interactive: "ln-first-build",
  },
  {
    id: "system",
    label: "Design system",
    paragraphs: [
      "So before going further, I set up a design system to guide every screen after it. Looking after someone else’s plants is a small promise, so Leaf Note should feel like something you can count on, not a cute plant toy: a white ground, tighter corners, calm motion, short labels, and colour only when something needs you or shows what happened. This is the current version; it kept getting refined through the milestones.",
    ],
    image: {
      src: "/work/leaf-note/v2/system-board.jpg",
      alt: "Leaf Note visual system: type, colour, shape and the main components",
    },
  },
  { id: "m1", label: "A check anyone can do", interactive: "ln-m1" },
  { id: "m1-trade", label: "Trade-off", interactive: "ln-trade-check" },
  { id: "m2", label: "Whose job is it", interactive: "ln-m2" },
  {
    id: "m2-states",
    label: "Five states",
    paragraphs: ["Each step says whose job the next check is, and the edge case it has to handle. Scroll sideways for all five."],
    interactive: "ln-flow",
  },
  {
    id: "handoff-film",
    label: "One handoff, both sides",
    paragraphs: ["The same handoff from start to finish, Maya on the left and Jordan on the right."],
    interactive: "ln-handoff-film",
  },
  { id: "m2-trade", label: "Trade-offs", interactive: "ln-trade-handoff" },
  {
    id: "hooks",
    label: "Where the next pieces plug in",
    paragraphs: [
      "The “Next” corner of the priority map isn’t built yet, on purpose. Each piece already has a place waiting in what is.",
    ],
    interactive: "ln-hooks",
  },
  {
    id: "evaluate",
    label: "What I’d test",
    paragraphs: [
      "Before building any of that, I’d put the prototype in front of a first-time caregiver and an owner who travels, and check these three things.",
    ],
    tables: [EVALUATION_TABLE_EN],
  },
];

export const LEAF_NOTE_DETAIL_SECTIONS_ZH = [
  {
    id: "started",
    label: "离家时的植物",
    paragraphs: [
      "我喜欢养植物，但不太会照顾。作为留学生经常要出门，怎么浇、上次浇过没有、平时在脑子里做的那些判断，都很难交出去。我先把这件事实际是怎么发生的画了出来。",
    ],
    images: [
      {
        src: "/work/leaf-note/research-everyday.webp",
        alt: "日常照料旅程图：注意到植物、判断、浇水，以及其间的心理负担",
        caption: "1. 日常照料",
      },
      {
        src: "/work/leaf-note/research-handoff.png",
        alt: "出行时交接照料的旅程图：从准备说明到远程跟进",
        caption: "2. 出门时把照料交出去",
      },
    ],
    closingQuote: "浇水可以托给别人，可怎么浇、浇过没有、什么时候该看，还是得我自己记着。",
  },
  {
    id: "heard",
    label: "聊下来发现",
    paragraphs: ["接着我和一位养植物的主人、一位临时照料者聊了他们最近一次交接，用来检验四条起点判断。"],
    tables: [ASSUMPTIONS_TABLE_ZH],
    closingQuote: "浇水很容易交出去。怎么浇、这事归谁，却没跟着交过去。",
  },
  {
    id: "priority",
    label: "先解决什么",
    paragraphs: [
      "我用两个问题给研究里提到的东西排序：它是不是交接的核心？是不是每次检查都会用到？右上角的那些成了前两个里程碑，数字是我动手的顺序。",
    ],
    interactive: "ln-priority",
  },
  {
    id: "first-build",
    label: "第一版",
    paragraphs: [
      "优先级定下来之后，我先让 AI 搭了一个最基础的版本。功能是通的，但用起来不像一个靠得住的工具。",
    ],
    interactive: "ln-first-build",
  },
  {
    id: "system",
    label: "设计系统",
    paragraphs: [
      "所以在继续之前，我先建了一套设计系统，作为后面每一屏的指导。替别人照顾植物是一个小小的承诺，Leaf Note 应该像一个靠得住的工具，而不是可爱的植物小玩具：白色底、更利落的圆角、安静的动效、简短的文字，颜色只在需要你处理、或者记录发生了什么的时候出现。下面是现在的版本，做里程碑的过程中一直在修。",
    ],
    image: {
      src: "/work/leaf-note/v2/system-board.jpg",
      alt: "Leaf Note 视觉系统：字体、颜色、形状和主要组件",
    },
  },
  { id: "m1", label: "谁都能做的检查", interactive: "ln-m1" },
  { id: "m1-trade", label: "取舍", interactive: "ln-trade-check" },
  { id: "m2", label: "每一步都清楚归谁", interactive: "ln-m2" },
  {
    id: "m2-states",
    label: "五个状态",
    paragraphs: ["每一步都写明下一次检查归谁，以及这一步要处理的边界情况。左右滑动看完五步。"],
    interactive: "ln-flow",
  },
  {
    id: "handoff-film",
    label: "一次交接，两边视角",
    paragraphs: ["同一次交接从头到尾，左边是 Maya，右边是 Jordan。"],
    interactive: "ln-handoff-film",
  },
  { id: "m2-trade", label: "取舍", interactive: "ln-trade-handoff" },
  {
    id: "hooks",
    label: "下一步接在哪里",
    paragraphs: ["优先级图里「下一步」那一格，是有意先不做的。每一样在现在的版本里都已经留好了位置。"],
    interactive: "ln-hooks",
  },
  {
    id: "evaluate",
    label: "我会怎么测试",
    paragraphs: [
      "做这些之前，我会先请一位第一次当照料者的人和一位经常出门的主人来用原型，对照下面三点看结果。",
    ],
    tables: [EVALUATION_TABLE_ZH],
  },
];
