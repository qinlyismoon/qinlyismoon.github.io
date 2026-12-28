/**
 * Money Map native case-study body (EN + ZH).
 * From the Notion case study (Erdős Institute UXR Bootcamp).
 * Story: research → HMW → three design decisions → usability plan.
 * Each decision: the tension → what I chose → screens or interactive where it helps.
 */

const PERSONA_TABLE_EN = {
  headers: ["Research input", "Need I carried into the design"],
  rows: [
    [
      "Suzie, the Financial Starter — knows her target and deadline, but needs help calculating contributions and whether she is keeping up.",
      "Tell her how much to save each month, and whether she’s keeping up.",
    ],
    [
      "David, the Financial Organizer — manages several goals and needs to compare them without opening screen after screen.",
      "One page that shows every goal side by side.",
    ],
    [
      "Rachel, the Financial Optimizer — checks calculations and adjusts plans when circumstances change.",
      "Show how each number is worked out, and let her change the plan.",
    ],
  ],
  caption: "Three personas from the team’s research, and the need each one carried into my design.",
};

const PERSONA_TABLE_ZH = {
  headers: ["研究输入", "我带进设计的需求"],
  rows: [
    [
      "Suzie（起步者）——知道目标和期限，但需要帮忙算每月该存多少、自己有没有跟上。",
      "告诉她每月该存多少、有没有跟上。",
    ],
    [
      "David（统筹者）——同时管好几个目标，需要一眼比较，而不用反复进出不同页面。",
      "一个页面看清所有目标。",
    ],
    [
      "Rachel（优化者）——会核对计算，情况变了就会改计划。",
      "看得到每个数字怎么算出来，也能自己改计划。",
    ],
  ],
  caption: "团队研究里的三个人物，以及各自带进我设计的需求。",
};

const EVAL_TABLE_EN = {
  headers: ["What I’m aiming for", "It works if…", "I’d watch for…"],
  rows: [
    ["Goal state: people feel safe changing the plan", "Asked to stop saving for three months, they choose Pause rather than ending or deleting the goal, and know the money is still there.", "Hesitating to tap; deleting by mistake; worrying the money is gone"],
    ["Money state: people know where their money went", "After taking money out and ending a goal early, they can say where each amount is, and find Free to assign.", "Looking for the money inside the goal they just left; not knowing what Free to assign is"],
    ["Progress state: the plan stays clear after a change", "Before saving a date change, they can guess the new monthly amount.", "Surprise at the new amount; doing the math themselves"],
    ["Progress state: the status is trusted", "Checking a goal mid-month, before payday, they read On Track correctly.", "Treating Behind as a false alarm; ignoring the status"],
  ],
};

const EVAL_TABLE_ZH = {
  headers: ["我想做到的", "怎样算成了", "我会看什么"],
  rows: [
    ["目标的状态：用户敢改计划", "想停三个月不存时，会选「暂停」而不是「提前结束」或「删除」，并知道钱还在。", "犹豫不敢点；误删；担心钱没了"],
    ["钱的状态：用户知道钱去了哪", "取出一笔、再提前结束一个目标后，能说出每笔钱在哪，并找到 Free to assign。", "回到刚离开的目标里找钱；说不清 Free to assign 是什么"],
    ["进度的状态：改完之后计划依然清楚", "改日期保存之前，能猜到新的每月金额。", "对新金额感到意外；需要自己算"],
    ["进度的状态：状态值得信任", "月中、发薪日之前查看目标，能正确理解 On Track。", "把 Behind 当成误报；忽略状态"],
  ],
};

export const MONEY_MAP_SUMMARY = [
  "MoneyMap is a personal finance app. Savings goals rarely stay as they were set: money gets added, taken out and moved, and plans get delayed, paused or dropped. Each change affects the goal, but afterwards people often can’t tell where the money went, whether they’re still saving enough, or what to do next.",
  "I mapped the whole saving flow and found that the problems fall into three kinds of state: the goal, the money and the progress. I then looked at every change and its edge cases from both the person’s and the app’s side, and organized the design around three moments of a change: pick the right action before starting, see the impact before confirming, and know where the money went and how to use it afterwards.",
];

export const MONEY_MAP_SUMMARY_ZH = [
  "MoneyMap 是一款个人理财 App。储蓄目标设好之后，很少一直不变：钱会存入、取出、挪动，计划也会延期、暂停，或者干脆不要了。每次改动都会牵动目标本身，可改完之后，钱去了哪、进度还够不够、下一步该怎么做，用户往往不清楚。",
  "我梳理了储蓄的整个流程，发现问题可以归到三类状态：目标、钱和进度。接着从用户和系统两个角度，逐一分析每种改动和边界情况，最后把设计归成一次改动的三个时刻：动手前选对操作，确认前看到影响，完成后知道钱去了哪、还能怎么用。",
];

export const MONEY_MAP_FACTS = [
  { label: "Role", lines: ["Solo product designer", "Worked with UX researchers"] },
  { label: "Background", lines: ["Erdős Institute", "UXR Bootcamp"] },
  { label: "Deliverables", lines: ["Product strategy", "Interactive prototype", "Usability test plan"] },
  { label: "Timeline", lines: ["5 weeks", "2026"] },
];

export const MONEY_MAP_FACTS_ZH = [
  { label: "角色", lines: ["唯一的产品设计师", "与 UX 研究员合作"] },
  { label: "背景", lines: ["Erdős Institute", "UXR Bootcamp"] },
  { label: "交付物", lines: ["产品策略", "可交互原型", "可用性测试计划"] },
  { label: "时间", lines: ["5 周", "2026"] },
];

// Story chapters over the sections (by section id), shared by EN + ZH.
// The weight sits on "When plans change"; the baseline is the short setup.
export const MONEY_MAP_DETAIL_CHAPTERS = [
  { id: "overview", label: "Problem", labelZh: "问题", sections: ["tension", "overview"] },
  { id: "focus", label: "Focus", labelZh: "聚焦", sections: ["journey"] },
  { id: "states", label: "Findings", labelZh: "分析发现", sections: ["three-states", "goal-state", "decision-money", "decision-time"] },
  { id: "edges", label: "Edge cases", labelZh: "边界情况", sections: ["change-method", "all-cases"] },
  { id: "design", label: "Design", labelZh: "设计方案", sections: ["change-rules"] },
  { id: "testing", label: "Next", labelZh: "下一步", sections: ["evaluate", "next", "learned"] },
];

export const MONEY_MAP_DETAIL_SECTIONS = [
  {
    id: "tension",
    label: "What two personas share",
    paragraphs: [
      "MoneyMap is a record-keeping savings app: it tracks how much someone has saved and for which goal, but it isn’t connected to a bank and never moves real money. I was the only designer on the team, working with UX researchers. Two of their personas pointed me to the same thing, what happens when a plan changes:",
    ],
    list: [
      "Rachel makes the change: she adjusts her plan when things shift, but can’t see what else it affects.",
      "Suzie holds back: she worries that one wrong move will undo months of saving, so she leaves the plan alone even when it needs to change.",
    ],
    closingQuote: "Changing a plan causes problems, and worrying about those problems keeps people from doing what they wanted to do.",
  },
  {
    id: "overview",
    label: "When the plan changes",
    paragraphs: [
      "Savings plans rarely stay the same. A bonus comes in, the car breaks down, a trip gets cancelled, and the goal has to change. The current Goal Tracker works while the plan holds. Once it has to change, a few kinds of problems tend to show up:",
    ],
    list: [
      "Extra money has no clear place to go, for example after adding more than needed or lowering a target below what’s saved.",
      "Stopping a goal mostly means deleting it, and where its money goes isn’t clear.",
      "The goal page leans on a single progress bar with the percentage saved, which can’t say whether it’s enough.",
      "Changing the date, target or priority shifts the monthly amount, with little on screen to say why.",
    ],
    closingQuote: "Give plans room to change, and keep the whole savings plan clear after every change.",
  },
  {
    id: "journey",
    label: "Finding the key steps",
    lead: "Look at the whole flow first, then at where the problems gather.",
    paragraphs: [
      "I walked all six steps of a goal, from setting it up to finishing it, to see where each persona gets stuck. The first four, setting a goal, saving each month and checking progress, follow a fairly fixed path. Most of the problems above show up in steps 5 and 6: plans change, and the goal is reached or dropped. So that’s where I focused.",
      "The next question was: what does a change actually affect?",
    ],
    interactive: "mm-steps",
  },
  {
    id: "three-states",
    label: "Three kinds of problems",
    lead: "The problems look scattered, but three questions sit behind them.",
    paragraphs: [
      "For each problem, I asked what the person was trying to figure out when they got stuck. The answers fell into three groups, and one change can affect several at once:",
    ],
    interactive: "mm-three-states",
  },
  {
    id: "goal-state",
    label: "What stage the goal is in",
    lead: "Starting from what the person wants to do.",
    paragraphs: [
      "I listed what someone might want to do once a goal is set up. Some are adjustments: changing the date or target, or shifting money to a goal that now matters more. The goals stay active and the amounts are recalculated. Others are about stopping: taking a few months off, having reached the goal, or dropping it before it’s reached. The last two both stop the goal, but they’re different things: once it’s reached, the money gets spent on what it was for; if it’s dropped, the money no longer has a purpose.",
    ],
    interactive: "mm-goal-stages",
    closingQuote: "Stopping a goal can mean three different things: pausing it, reaching it, or dropping it.",
  },
  {
    id: "decision-money",
    label: "Where the money counts",
    lead: "A goal can be dropped, but the money saved is still theirs. The app should help people manage their money, not just finish one goal.",
    paragraphs: [
      "MoneyMap only keeps records and never touches real money. So this isn’t about which bank account the money is in, but what it counts as in the record: not saved yet, saved toward a goal, or taken out.",
      "If the record only follows goals, the money is left hanging once a goal is gone. Say someone has saved $1,800 and decides not to go on. They might want to give it to another goal, take it out to use, or they might not know yet. Or a goal is $200 short and someone adds $300: the extra $100 needs somewhere to go too.",
      "So I added a fourth: Free to assign, for money that’s saved but not given to any goal yet. People don’t have to decide right away. When they’re ready, they can put it toward another goal or take it out to use:",
    ],
    interactive: "mm-places",
    items: [
      {
        title: "Trade-off: adding Free to assign",
        interactive: "mm-trade-free",
      },
      {
        title: "Limit",
        paragraphs: [
          "The app can’t see the real bank balance, so the record can drift from it. When they don’t match, people can fix a past entry.",
        ],
      },
    ],
  },
  {
    id: "decision-time",
    label: "Is progress enough",
    lead: "Last, the goals still active: is this enough?",
    paragraphs: [
      "A percentage can’t say whether it’s enough, and the monthly amount shifted quietly with priority. So I split them: priority only sets the order, and the monthly amount has one rule, what’s left to save divided by the months left. Progress then compares what’s saved with what the plan expects by now. Only active goals get a progress status. Open the same goal up:",
    ],
    interactive: "mm-status-compare",
    items: [
      {
        title: "Trade-off: lines at 5% and 20%",
        interactive: "mm-trade-lines",
      },
      {
        title: "Trade-off: checking monthly, not daily",
        interactive: "mm-trade-monthly",
      },
    ],
  },
  {
    id: "change-method",
    label: "What happens after a change",
    lead: "What the person changed, what the app changed, and whether it makes sense to them.",
    paragraphs: [
      "With the three kinds of state sorted out, I followed a change from both sides: the person makes it, the app updates the goal, money and progress states, and then the question is whether the person can understand what changed.",
    ],
    interactive: "mm-method",
  },
  {
    id: "all-cases",
    label: "Every case",
    lead: "Walking through common changes and edge cases.",
    paragraphs: [
      "I sorted the changes into four groups; the last is invalid input, such as taking out more than is saved. Pick one to see how the goal, money and progress states change, what could go wrong, and what the app does.",
    ],
    interactive: "mm-states",
  },
  {
    id: "change-rules",
    label: "Three moments of a change",
    lead: "Before starting, before confirming, and after: each answers one question.",
    paragraphs: [
      "After walking through every case, I found that people’s questions gather at three moments of a change, and each moment matches one kind of state. So I organized the design by moment:",
    ],
    list: [
      "Before starting, the goal: which action should I pick?",
      "Before confirming, the progress: what will this change do?",
      "Afterwards, the money: where did it go, and how can I use it?",
    ],
    items: [
      {
        tag: "Before starting · Goal state",
        title: "Pick an action by purpose",
        paragraphs: [
          "Before: stopping a goal mostly meant deleting it. Someone taking a few months off and someone done saving used the same button, without knowing how the money would be recorded. For someone like Suzie, who worries about a wrong move, that’s hard to tap.",
          "Now: each purpose has its own action. To finish a more important goal first, they move money over; to stop, they can pause, end early or delete. The actions differ in whether the goal stays and where its savings count, and each one says so before asking to confirm.",
        ],
        interactive: "mm-stop-options",
        image: {
          src: "/money-map/rules/pause-end.webp",
          alt: "① Three separate ways to stop. ② Before confirming, where the savings will count.",
          caption: "① Three separate ways to stop. ② Before confirming, where the savings will count.",
        },
      },
      {
        tag: "Before confirming · Progress state",
        title: "See the impact, then decide",
        paragraphs: [
          "Taking money out: Japan Adventure has $2,250 saved and is On Track, and the person wants to take out $500. Before, the app first asked how to catch up, when they didn’t yet know what taking out $500 would do. Now they see the result first: $1,750 left, and progress becomes Behind. Then they choose how to catch up: $583 a month, or a June date.",
          "Moving the date: someone pushes the date back so they can save less each month. Before, saving applied it straight away, and the monthly amount went from $500 to $273 without explanation. Now the old and new amounts are compared before saving, so it’s clear the date caused the change.",
        ],
        images: [
          {
            src: "/money-map/rules/preview-withdraw.webp",
            alt: "Taking money out: ① the result, ② then how to catch up.",
            caption: "Taking money out: ① the result, ② then how to catch up.",
          },
          {
            src: "/money-map/rules/explain-amount.webp",
            alt: "Moving the date: ① the new amount, the old one and the difference.",
            caption: "Moving the date: ① the new amount, the old one and the difference.",
          },
        ],
      },
      {
        tag: "Afterwards · Money state",
        title: "Know where the money went, and how to use it",
        paragraphs: [
          "Before: someone stops saving for Retirement Boost and deletes the goal, with $1,800 still in it. That money could still be useful, in another goal or for something else. But nothing on screen said so, so they didn’t know they could use it, and lost control of money they had saved.",
          "Now: each time the record changes, a message at the top gives the amount and where it counts now, plus a next step:",
        ],
        interactive: "mm-money-after",
      },
      {
        title: "Trade-off: one more step to confirm",
        interactive: "mm-trade-confirm",
      },
      {
        title: "Try it",
        interactive: "mm-live-change",
      },
    ],
  },
  {
    id: "evaluate",
    label: "What I’d test",
    paragraphs: [
      "I planned a moderated test. Every task is about changing a plan, and the tasks follow the goal, money and progress states: at least one for each, to see whether people can still see clearly after a change.",
    ],
    tables: [EVAL_TABLE_EN],
  },
  {
    id: "next",
    label: "What’s next",
    paragraphs: [
      "First, run the test above. Then use the results to settle two things I’m not sure about yet: whether people understand the name Free to assign, and whether 5% and 20% are the right lines.",
    ],
  },
  {
    id: "learned",
    label: "What I learned",
    paragraphs: [],
    items: [
      {
        title: "Find what the problems share",
        paragraphs: [
          "When a plan changes, the problems look scattered. Side by side, they all ask three things: what stage is the goal in, where does the money count, and is progress enough? I then worked through 22 changes and edge cases, and they all fit within this framework, which supported the idea. Each pass also helped me refine how the states were divided.",
        ],
      },
      {
        title: "Define the states, and focus on the gray areas",
        paragraphs: [
          "Most states are easy to separate. The hard part is what sits between them. Does “ended” mean reached, or dropped? If a goal is gone, what is the money already saved? Is slightly short the same as behind? Focusing there led to separating Completed from End early, adding Free to assign, and drawing the lines at 5% and 20%.",
        ],
      },
    ],
  },
];

export const MONEY_MAP_DETAIL_SECTIONS_ZH = [
  {
    id: "tension",
    label: "两个 persona 的共同问题",
    paragraphs: [
      "MoneyMap 是一款记账式的储蓄 App：它记录用户存了多少、存给哪个目标，但不连接银行账户，也不会真的转账。我是团队里唯一的设计师，和 UX 研究员合作。他们整理的 persona 里，有两个人让我注意到同一件事，计划变动带来的影响：",
    ],
    list: [
      "Rachel 会改：情况一变就调整计划，但看不清这一改会牵动什么。",
      "Suzie 不敢改：担心动错一下，几个月的储蓄就白费了，所以该调整的时候也不去动。",
    ],
    closingQuote: "计划变动会引发问题，而对这些问题的担心，又限制了用户本来想做的事。",
  },
  {
    id: "overview",
    label: "计划一变，问题就出现了",
    paragraphs: [
      "存钱的计划很少一成不变：发了奖金、车坏了、旅行取消了，目标就得跟着调整。现有的目标追踪在计划不变时够用，可一旦要改，就容易出现几类问题：",
    ],
    list: [
      "多出来的钱没有明确的去处，比如存入超过所需，或把目标改到低于已存。",
      "想停下一个目标，基本只能删除，钱的去向也不太清楚。",
      "目标页主要靠一条进度条，只显示存了百分之几，看不出够不够。",
      "改日期、金额或优先级时，每月金额会跟着变，界面却很少说明原因。",
    ],
    closingQuote: "给计划留出改变的空间，同时让人在每次改变之后，仍然看清整体的储蓄计划。",
  },
  {
    id: "journey",
    label: "找到关键环节",
    lead: "先看整个流程，再看问题集中在哪。",
    paragraphs: [
      "我把一个目标从设定到完成的六步都走了一遍，看两个 persona 分别在哪里卡住。前四步是设定目标、按月存钱、查看进度，路径比较固定。上面那几类问题，大多出现在第 5、6 步：计划变了，以及目标达成或中途放弃。所以我把重点放在这里。",
      "接下来要弄清楚的是：一次改动，到底牵动了什么？",
    ],
    interactive: "mm-steps",
  },
  {
    id: "three-states",
    label: "问题可以归成三类",
    lead: "问题看起来零散，背后其实是三个疑问。",
    paragraphs: [
      "我逐个追问：用户卡在这里时，最想弄清楚的是什么？答案可以归成三类，一次改动可能同时牵动其中几类：",
    ],
    interactive: "mm-three-states",
  },
  {
    id: "goal-state",
    label: "目标在什么阶段",
    lead: "从用户想做什么开始看。",
    paragraphs: [
      "我把目标设好之后，用户可能想做的事列了出来。有些是调整：改日期或金额，或者优先级变了，想把钱先给更重要的目标。这时目标都还在进行中，只是金额要重新算。有些是停下来：先歇几个月、已经达成了，或者没达成但不打算存了。后两种都会让目标停下，却是两回事：达成了，钱就按原来的用途花掉；没达成就不要了，这笔钱原来的用途也没了。",
    ],
    interactive: "mm-goal-stages",
    closingQuote: "同样是停下来，其实有三种：暂停、达成、中途放弃。",
  },
  {
    id: "decision-money",
    label: "钱记在哪里",
    lead: "目标可以不要，存下的钱还是用户的。App 要帮的不只是完成某个目标，更是让用户安排好自己的钱。",
    paragraphs: [
      "MoneyMap 只记账，不碰真实的钱。所以这里说的不是钱在哪个银行账户，而是它在记录里算作什么：还没存、算在某个目标名下，或已经取出。",
      "如果只围着目标来记，目标一没，钱就没了着落。比如用户存了 $1,800，后来不打算继续了：他可能想分给另一个目标，可能想取出来用，也可能还没想好。又比如目标只差 $200，用户存了 $300，多出来的 $100 也要有地方安排。",
      "所以我加了第四种：Free to assign（待分配），表示已经存下、但还没分给任何目标。用户不用马上决定，想好了再分给别的目标，或者取出来用：",
    ],
    interactive: "mm-places",
    items: [
      {
        title: "取舍：加入 Free to assign",
        interactive: "mm-trade-free",
      },
      {
        title: "局限",
        paragraphs: [
          "App 看不到真实的银行余额，记录可能和银行对不上。对不上时，用户可以修改历史记录来更正。",
        ],
      },
    ],
  },
  {
    id: "decision-time",
    label: "进度够不够",
    lead: "最后看进行中的目标：这样存，够不够？",
    paragraphs: [
      "只看百分比，回答不了够不够；每月金额还会随着优先级悄悄变。所以我把两者分开：优先级只决定先后顺序，每月金额只有一种算法，还差多少 ÷ 剩下几个月。进度则拿已存的钱和计划此时应有的金额比。只有进行中的目标才判断进度。点开看看同一个目标：",
    ],
    interactive: "mm-status-compare",
    items: [
      {
        title: "取舍：用 5% 和 20% 划分状态",
        interactive: "mm-trade-lines",
      },
      {
        title: "取舍：按月判断，而不是按天",
        interactive: "mm-trade-monthly",
      },
    ],
  },
  {
    id: "change-method",
    label: "一次改动，会发生什么",
    lead: "用户改了什么，系统变了什么，用户看不看得懂。",
    paragraphs: [
      "三类状态理清之后，我从用户和系统两个角度，看一次改动的完整来回：用户做出改动，系统更新目标、钱和进度的状态，最后看用户能不能看懂这些变化。",
    ],
    interactive: "mm-method",
  },
  {
    id: "all-cases",
    label: "所有情况",
    lead: "把常见的改动和边界情况都走一遍。",
    paragraphs: [
      "我把改动分成四组，最后一组是不合理的输入，比如取的比存的多。选一种，看目标、钱和进度的状态各自怎么变，可能出什么问题，App 怎么处理。",
    ],
    interactive: "mm-states",
  },
  {
    id: "change-rules",
    label: "一次改动的三个时刻",
    lead: "动手前、确认前、完成后，各解决一个问题。",
    paragraphs: [
      "走完所有情况，我发现用户的疑问集中在一次改动的三个时刻，而且正好对应三类状态。所以我按时刻来组织设计：",
    ],
    list: [
      "动手前，看目标：我该选哪个操作？",
      "确认前，看进度：这样改，会有什么影响？",
      "完成后，看钱：钱去了哪，还能怎么用？",
    ],
    items: [
      {
        tag: "动手前 · 目标的状态",
        title: "按目的选择操作",
        paragraphs: [
          "之前：停下一个目标基本只能「删除」。只想歇几个月的人，和不打算再存的人，用的是同一个按钮，也不清楚已存的钱会怎么算。像 Suzie 这样怕动错的人，自然不敢点。",
          "现在：每种目的都有对应的操作。想先完成更重要的目标，就把钱挪过去；想停下来，可以暂停、提前结束或删除。它们的区别在于目标还在不在、已存的钱算在哪里，点进去会先说明，再让用户确认。",
        ],
        interactive: "mm-stop-options",
        image: {
          src: "/money-map/rules/pause-end.webp",
          alt: "① 停下来的三个操作分开列出。② 确认之前，先说明已存的钱会算在哪里。",
          caption: "① 停下来的三个操作分开列出。② 确认之前，先说明已存的钱会算在哪里。",
        },
      },
      {
        tag: "确认前 · 进度的状态",
        title: "先看到影响，再做决定",
        paragraphs: [
          "取钱的例子：日本旅行存了 $2,250，进度是 On Track，用户想取出 $500。之前，App 先问怎么补回来，可用户还不知道取出 $500 有什么影响，没有依据可以选。现在，先看到结果：剩 $1,750，进度变成 Behind；再选怎么补，每月存 $583，或推迟到 6 月。",
          "改日期的例子：用户把日期往后推，每月可以少存一点。之前，保存就直接生效，每月金额从 $500 变成 $273，却没有说明。现在，保存前先对比新旧金额，用户知道是改日期带来的变化。",
        ],
        images: [
          {
            src: "/money-map/rules/preview-withdraw.webp",
            alt: "取钱：① 先看结果，② 再选怎么补。",
            caption: "取钱：① 先看结果，② 再选怎么补。",
          },
          {
            src: "/money-map/rules/explain-amount.webp",
            alt: "改日期：① 新金额、原金额和差额。",
            caption: "改日期：① 新金额、原金额和差额。",
          },
        ],
      },
      {
        tag: "完成后 · 钱的状态",
        title: "知道钱去了哪，还能怎么用",
        paragraphs: [
          "之前：用户不再为 Retirement Boost 存钱，删掉了这个目标，里面还有 $1,800。这笔钱本来可以继续用：分给别的目标，或者拿去做别的事。但界面没有交代，用户也就不知道它还能用，对自己存下的钱失去了掌控。",
          "现在：每次记录变动之后，顶部的提示都会写明金额和它现在算在哪里，并给出下一步：",
        ],
        interactive: "mm-money-after",
      },
      {
        title: "取舍：多一步确认",
        interactive: "mm-trade-confirm",
      },
      {
        title: "试一试",
        interactive: "mm-live-change",
      },
    ],
  },
  {
    id: "evaluate",
    label: "我会怎么测试",
    paragraphs: [
      "我计划做一次有主持的测试。任务都和改计划有关，并按目标、钱和进度的状态来设计：每种至少一个任务，看用户改完之后是否依然看得清。",
    ],
    tables: [EVAL_TABLE_ZH],
  },
  {
    id: "next",
    label: "接下来",
    paragraphs: [
      "先把上面的测试做完，再根据结果调整两件我还不确定的事：用户能不能看懂 Free to assign 这个名字，以及 5% 和 20% 这两条线定得合不合适。",
    ],
  },
  {
    id: "learned",
    label: "我学到的",
    paragraphs: [],
    items: [
      {
        title: "先找到问题的共同点",
        paragraphs: [
          "计划一变，冒出来的问题看起来很零散。放在一起看，它们其实都在问三件事：目标在什么阶段，钱记在哪里，进度够不够。之后我用 22 种改动和边界情况反复推导，发现它们都落在这个框架里，也印证了这个想法。每推导一次，状态的划分也会更准确一点。",
        ],
      },
      {
        title: "划分清楚状态，重点突破模糊地带",
        paragraphs: [
          "大部分状态很好分，难的是中间那些说不清的地方：「结束」是达成了，还是中途不要了？目标没了，已经存下的钱算什么？进度差一点，算不算落后？我把重点放在这些地方，才有了「达成」和「提前结束」的区分、Free to assign，以及 5% 和 20% 两条线。",
        ],
      },
    ],
  },
];
