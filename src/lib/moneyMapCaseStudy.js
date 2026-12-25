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
    ["Money state: people know where their money went", "After taking money out and ending a goal, they can say where each amount is, and find Free to assign.", "Looking for the money inside the goal they just left; not knowing what Free to assign is"],
    ["Goal state: people feel safe changing the plan", "Asked to stop saving for three months, they choose Pause rather than End or Delete, and know the money is still there.", "Hesitating to tap; deleting by mistake; worrying the money is gone"],
    ["Progress state: the plan stays clear after a change", "Before saving a date change, they can guess the new monthly amount.", "Surprise at the new amount; doing the math themselves"],
    ["Progress state: the status is trusted", "Checking a goal mid-month, before payday, they read On Track correctly.", "Treating Behind as a false alarm; ignoring the status"],
  ],
  caption: "A moderated, task-based study. Most tasks are about changing a plan.",
};

const EVAL_TABLE_ZH = {
  headers: ["我想做到的", "怎样算成了", "我会看什么"],
  rows: [
    ["钱的状态：用户知道钱去了哪", "取出一笔、再结束一个目标后，能说出每笔钱在哪，并找到 Free to assign。", "回到刚离开的目标里找钱；说不清 Free to assign 是什么"],
    ["目标的状态：用户敢改计划", "想停三个月不存时，会选「暂停」而不是「结束」或「删除」，并知道钱还在。", "犹豫不敢点；误删；担心钱没了"],
    ["进度的状态：改完之后计划依然清楚", "改日期保存之前，能猜到新的每月金额。", "对新金额感到意外；需要自己算"],
    ["进度的状态：状态值得信任", "月中、发薪日之前查看目标，能正确理解 On Track。", "把 Behind 当成误报；忽略状态"],
  ],
  caption: "有主持的任务式测试，大部分任务都和改计划有关。",
};

export const MONEY_MAP_SUMMARY = [
  "MoneyMap is a personal finance app. I redesigned its savings goals around one aim: after a plan changes, people can still see their money and their plan. I defined three states (where the money is, what stage the goal is in, whether progress is enough), pushed every change and its edge cases through them, and landed four on-screen rules and a working prototype you can use on this page.",
];

export const MONEY_MAP_SUMMARY_ZH = [
  "MoneyMap 是一款个人理财 App。我重新设计了它的储蓄目标，只做一件事：计划变了之后，人仍然看得清自己的钱和计划。我先定义了三种状态（钱在哪里、目标在什么阶段、进度够不够），再用每一种改动和它的边界情况去压测，最后落成四条界面规则和一个可以操作的原型，就在这个页面里。",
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
  { id: "overview", label: "Problem", labelZh: "问题", sections: ["overview", "tension"] },
  { id: "focus", label: "Focus", labelZh: "聚焦", sections: ["journey"] },
  { id: "states", label: "Three states", labelZh: "三种状态", sections: ["three-states", "decision-money", "goal-state", "decision-time"] },
  { id: "edges", label: "Edge cases", labelZh: "边界情况", sections: ["change-method", "all-cases"] },
  { id: "design", label: "On screen", labelZh: "落到界面", sections: ["change-rules"] },
  { id: "testing", label: "Next", labelZh: "下一步", sections: ["evaluate", "next"] },
];

export const MONEY_MAP_DETAIL_SECTIONS = [
  {
    id: "overview",
    label: "Plans always change",
    paragraphs: [
      "Savings plans rarely stay the same. A bonus comes in, the car breaks down, a trip gets cancelled, and the goal has to change.",
      "But in MoneyMap’s Goal Tracker, after a change you couldn’t tell where the money went, what to save this month, or whether the whole plan was still on track. Users got confused, rarely came back, and left goals unfinished.",
    ],
    items: [
      {
        title: "Assumptions",
        paragraphs: [
          "The bootcamp brief described the product only in broad strokes, with no detailed scenarios. So I made a few assumptions about the current version; every “before” below refers to them:",
        ],
        list: [
          "MoneyMap only records money; it isn’t connected to a bank. Adding, taking out and moving are entries the person logs, and the app never moves real money.",
          "The goal page shows a single progress bar with the percentage saved.",
          "Deleting is the only way to stop a goal, and its money disappears with it, with nothing on screen saying so.",
          "Editing a goal’s date or target applies straight away, and the monthly amount changes without explanation.",
        ],
      },
    ],
    closingQuote: "Goals could change. But after a change, people lost track of their money and their plan.",
  },
  {
    id: "tension",
    label: "A tension in the research",
    paragraphs: [
      "I was the only designer on the team, working with UX researchers. In their personas, two people wanted opposite things. Rachel changes her plans often and wants to adjust freely. Suzie worries that one wrong move will undo months of saving.",
    ],
    closingQuote: "Give plans room to change, and keep the whole savings plan clear after every change.",
  },
  {
    id: "journey",
    label: "Only when plans change",
    lead: "The research tension sits in steps 5 and 6.",
    paragraphs: [
      "Rachel and Suzie don’t disagree about setting a goal. They disagree about what happens after: whether to change it, and what a change might break. I walked all six steps of a goal, and the disagreement all landed in the last two: plans change, and the goal finishes or ends. So this case study only covers those two.",
      "Designing those two steps meant answering one question first: after a change, what actually changed?",
    ],
    interactive: "mm-steps",
  },
  {
    id: "three-states",
    label: "Four bugs, three states",
    lead: "Every problem after a change pointed to a state I hadn’t defined.",
    paragraphs: [
      "With the scope set, I built a first prototype on the assumptions above and tried every change from steps 5 and 6 on it. Four problems came up: extra money disappeared, a difference got cut off, the monthly amount changed quietly, and the only way to stop a goal was to delete it.",
      "They looked unrelated, but they came down to three causes: money had no clear place to go, goals had no clear stage, and progress had no single way to be judged. So instead of fixing bugs one by one, I defined those three states first. Every change after that is a change to one or more of them:",
    ],
    interactive: "mm-three-states",
  },
  {
    id: "decision-money",
    label: "Where the money is",
    lead: "Money state: always in one of four places.",
    paragraphs: [
      "The first two bugs both came from here: money that stopped belonging to a goal had nowhere to go, so it disappeared.",
      "So I added that place: Free to assign. It still counts as saved, it isn’t tied to any goal, and from there you can put it into a goal or take it out. Money is always in one of four places. Since the app only keeps records, these are places in the ledger, not real accounts; before any change, the app shows which one the money will be recorded in.",
    ],
    interactive: "mm-places",
    items: [
      {
        title: "Trade-off",
        paragraphs: [
          "Pausing was the tempting fifth place. I kept it out: a paused goal still holds its money, it just stops asking for more. Pausing is a goal state, not a money state.",
          "Recording only has a cost too: the app can’t see the real bank balance, so the ledger can drift from it. I accepted that for a simpler model; when they don’t match, people can fix a past entry. Real transfers would need new states, covered in What’s next.",
        ],
      },
    ],
  },
  {
    id: "goal-state",
    label: "What stage the goal is in",
    lead: "Goal state: stopping a goal is more than one thing.",
    paragraphs: [
      "The third bug came from here: deleting was the only way to stop a goal. Yet pausing, finishing and ending all stop a goal, and each treats the money and the progress differently. So a goal has four stages, and deleting isn’t one of them: the goal is simply gone, after its money is moved out.",
      "The stage decides the other two states: only an active goal asks for money, and only an active goal gets a progress status.",
    ],
    interactive: "mm-goal-stages",
  },
  {
    id: "decision-time",
    label: "Is progress enough",
    lead: "Progress state: measured against the plan, by the month.",
    paragraphs: [
      "The fourth bug came from here: changing priority quietly changed the monthly amount, because priority was baked into it. So I split them: priority only sets the order, and the monthly amount has one rule, what’s left to save divided by the months left. And progress no longer means a percentage, which can’t say whether it’s enough; it compares what’s saved with what the plan expects by now. Only active goals get a progress status. Open the same goal up:",
    ],
    interactive: "mm-status-compare",
    items: [
      {
        title: "Why 5% and 20%",
        paragraphs: [
          "Under 5% of the target behind is a missed deposit or two and easy to catch up, so it shouldn’t raise an alarm: On Track. Over 20%, a fifth of the target, is hard to make up in the months that are left: At Risk. In between is Behind: a nudge while there’s still time. Both numbers are my starting point; the usability test checks them.",
        ],
      },
      {
        title: "Why check by the month",
        paragraphs: [
          "Pay, rent and card bills all arrive monthly, so the status only looks at months that have ended. Checking every day would mark people who save on payday as Behind for most of the month.",
        ],
        interactive: "mm-daily",
      },
      {
        title: "Trade-off",
        paragraphs: [
          "Checking by the month finds problems a little later. I accepted that: a label that keeps raising false alarms hurts trust more than a slightly late one.",
        ],
      },
    ],
  },
  {
    id: "change-method",
    label: "Testing every change",
    lead: "Push the three states through every change.",
    paragraphs: [
      "With the three states defined, I took every change someone can make after setting up a goal, and walked each one through the same three steps, then pushed it to the limit:",
    ],
    interactive: "mm-method",
    closingQuote: "The question was never whether people could change a goal. It was whether all three states stayed clear after they did.",
  },
  {
    id: "all-cases",
    label: "Every case",
    lead: "Four groups, each checked against the three states.",
    paragraphs: [
      "Pick one to see how each of the three states changes, what could go wrong, and what the app does.",
    ],
    interactive: "mm-states",
  },
  {
    id: "change-rules",
    label: "Rules every change follows",
    lead: "So every change to the three states is visible.",
    paragraphs: [
      "On screen it comes down to four rules, each tied to one state. Each says how it was before, and how it works now.",
    ],
    items: [
      {
        tag: "Money state",
        title: "When money moves, say where it went",
        paragraphs: [
          "Before (assumed): deleting a goal took its money with it, and nothing on screen said so.",
          "Now: when money leaves a goal, a message at the top says how much went where, with a link to find it.",
        ],
        image: {src: "/money-map/rules/explain-money.webp", alt: "① After a goal ends, a message says $1,800 moved to Free to assign.", caption: "① After a goal ends, a message says $1,800 moved to Free to assign."},
      },
      {
        tag: "Goal state",
        title: "Pause, end and delete are different",
        paragraphs: [
          "Before (assumed): delete was the only way to stop a goal, so pausing, finishing early and throwing it away all looked the same.",
          "Now: pause keeps the money and asks for nothing until you resume. End moves the money to Free to assign and keeps the goal as Ended. Delete moves the money out first, then removes the goal.",
        ],
        image: {src: "/money-map/rules/pause-end.webp", alt: "① Pause, End and Delete are three separate actions. ② Before ending a goal, the app says where its money will go.", caption: "① Pause, End and Delete are three separate actions. ② Before ending a goal, the app says where its money will go."},
      },
      {
        tag: "Progress state",
        title: "Show the result before you confirm",
        paragraphs: [
          "Before: in the money sheet, the “how to catch up” choices came before the result, so people had to choose before seeing what the change would do.",
          "Now: you enter the amount and see the result first, what’s still needed this month or what’s left in the goal, and whether the status changes. The catch-up question comes after.",
        ],
        image: {src: "/money-map/rules/preview.webp", alt: "① Adding money: what this month still needs, and whether the status changes, show before the button. ② Taking money out: how to catch up is asked only after the result.", caption: "① Adding money: what this month still needs, and whether the status changes, show before the button. ② Taking money out: how to catch up is asked only after the result."},
      },
      {
        tag: "Progress state",
        title: "When a number changes, say why",
        paragraphs: [
          "Before (assumed): editing a goal’s date or target applied straight away, and the monthly amount changed with no explanation.",
          "Now: before saving, you see the new monthly amount, the old one and the difference.",
        ],
        image: {src: "/money-map/rules/explain-amount.webp", alt: "① Changing the date: the new monthly amount, the old one and the difference.", caption: "① Changing the date: the new monthly amount, the old one and the difference."},
      },
      {
        title: "Trade-off",
        paragraphs: [
          "These rules add a confirm step to some changes, and one more idea to learn: Free to assign. I chose the extra step in exchange for always knowing where the money is, and put Free to assign on Home so it’s easy to find.",
        ],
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
      "I planned a moderated test. Every task is about changing a plan, and the tasks follow the three states: at least one per state, to see whether people can still see clearly after a change.",
    ],
    tables: [EVAL_TABLE_EN],
  },
  {
    id: "next",
    label: "What’s next",
    paragraphs: [
      "If MoneyMap moved real money, new cases would come up: transfers still processing, transfers that fail, and money that arrives after the month ends. That money would need its own place too, such as “in transfer”.",
      "What I learned: edge cases aren’t extra work at the end. Trying every change is what showed the three undefined states behind the bugs; once the states were clear, the rules and the screens followed.",
    ],
  },
];

export const MONEY_MAP_DETAIL_SECTIONS_ZH = [
  {
    id: "overview",
    label: "计划总会变",
    paragraphs: [
      "存钱的计划很少一成不变：发了奖金、车坏了、旅行取消了，目标就得跟着调整。",
      "可在 MoneyMap 现有的目标追踪里，改了目标之后，钱去了哪、这个月还要存多少、整个计划还跟不跟得上，都看不清。用户看不懂，很少回来，目标也常常完不成。",
    ],
    items: [
      {
        title: "前提假设",
        paragraphs: [
          "Bootcamp 只给了产品的大致描述，没有具体的使用情景。所以我先对现有版本做了几条假设，后面的「之前」都以它们为准：",
        ],
        list: [
          "MoneyMap 只记录钱，不连接银行账户：存入、取出、挪动都是用户自己记一笔，App 不会真的转账。",
          "目标页只有一条进度条，显示存了百分之几。",
          "想停下一个目标，只能删除；删除时，钱跟着目标消失，界面上没有任何提示。",
          "改目标的日期或金额会直接生效，每月金额变了也不说明。",
        ],
      },
    ],
    closingQuote: "目标可以改，可改完之后，人就看不清自己的钱和计划了。",
  },
  {
    id: "tension",
    label: "研究里的矛盾",
    paragraphs: [
      "我是团队里唯一的设计师，和 UX 研究员合作。他们做的人物画像里，有两个人想要的正好相反：Rachel 经常改计划，想随时调整；Suzie 担心动错一下，几个月的储蓄就白费了。",
    ],
    closingQuote: "给计划留出改变的空间，同时让人在每次改变之后，仍然看清整体的储蓄计划。",
  },
  {
    id: "journey",
    label: "只做计划变了的时候",
    lead: "研究里的矛盾，都出在第 5、6 步。",
    paragraphs: [
      "Rachel 和 Suzie 的分歧，不在怎么设定目标，而在设好之后：要不要改，改了会不会出错。我把一个目标从设定到完成的六步都走了一遍，分歧都落在最后两步：计划变了，以及目标完成或结束。所以这个案例只做这两步。",
      "要把这两步做好，得先回答一个问题：改动之后，到底什么变了？",
    ],
    interactive: "mm-steps",
  },
  {
    id: "three-states",
    label: "四个问题，三种状态",
    lead: "改动后出的问题，都指向一种没有定义的状态。",
    paragraphs: [
      "确定范围之后，我按上面的假设搭了第一版原型，把第 5、6 步里的每一种改动都在上面试了一遍，出了四个问题：多出来的钱消失、差额被截掉、每月金额悄悄变、想停下目标只能删除。",
      "它们看起来互不相关，追下去，原因只有三类：钱没有明确的去处，目标没有明确的阶段，进度没有统一的判断。所以我没有逐个修 bug，而是先把这三种状态定义清楚。之后的每一次改动，都只是在改变其中一种或几种：",
    ],
    interactive: "mm-three-states",
  },
  {
    id: "decision-money",
    label: "钱在哪里",
    lead: "钱的状态：永远在四个地方之一。",
    paragraphs: [
      "前两个问题都出在这里：钱一旦不再属于某个目标，就没有地方可去，于是消失了。",
      "所以我加了这个地方：Free to assign。它仍然算已存下，但不属于任何目标；可以从这里分给目标，也可以直接取出。钱永远在四个地方之一。因为 App 只记账，这四个地方是账本上的位置，不是真实的账户；每次改动之前，App 都会先告诉你这笔钱会记到哪一个。",
    ],
    interactive: "mm-places",
    items: [
      {
        title: "取舍",
        paragraphs: [
          "「暂停」很容易被做成第五个地方，我没有这样做。暂停的目标钱还在里面，只是暂时不要求存。暂停是目标的状态，不是钱的状态。",
          "只记账也有代价：App 看不到真实的银行余额，账本可能和银行对不上。我选择接受这一点，换来更简单的模型；对不上时，用户可以修改历史记录来更正。如果以后接入真实转账，就需要新的状态，见「接下来」。",
        ],
      },
    ],
  },
  {
    id: "goal-state",
    label: "目标在什么阶段",
    lead: "目标的状态：停下一个目标，不止一种方式。",
    paragraphs: [
      "第三个问题出在这里：想停下目标只能删除。可暂停、完成、结束都会让目标停下来，它们对钱和进度的处理完全不同。所以目标有四个阶段；删除不是阶段，钱先移走，目标就消失了。",
      "阶段决定了另外两种状态：只有进行中的目标会要求存钱，也只有进行中的目标才判断进度。",
    ],
    interactive: "mm-goal-stages",
  },
  {
    id: "decision-time",
    label: "进度够不够",
    lead: "进度的状态：和计划比，按月算。",
    paragraphs: [
      "第四个问题出在这里：改优先级时，每月金额悄悄变了，因为优先级被算进了每月金额。所以我把两者分开：优先级只决定先后顺序，每月金额只有一种算法，还差多少 ÷ 剩下几个月。进度也不再只看百分比，因为百分比回答不了够不够，而是拿已存的钱和计划此时应有的金额比。只有进行中的目标才判断进度。点开看看同一个目标：",
    ],
    interactive: "mm-status-compare",
    items: [
      {
        title: "为什么是 5% 和 20%",
        paragraphs: [
          "落后不到目标的 5%，差一两次存款就能补上，不该报警，所以算 On Track。落后超过 20%，也就是目标的五分之一，只靠剩下的月份已经很难补回来，所以算 At Risk。中间是 Behind：提醒一下，但还来得及。这两个数是我定的起点，会在可用性测试里验证。",
        ],
      },
      {
        title: "为什么按月判断",
        paragraphs: [
          "工资、房租、信用卡都按月来，所以状态只看已经结束的月份。如果按天判断，发薪日才存钱的人一个月里大部分时间都会显示 Behind。",
        ],
        interactive: "mm-daily",
      },
      {
        title: "取舍",
        paragraphs: [
          "按月判断会晚一点发现问题。我接受这个代价：一个总在误报的标签，比晚一点提醒更伤信任。",
        ],
      },
    ],
  },
  {
    id: "change-method",
    label: "压测每一种改动",
    lead: "用三种状态，检查每一种改动。",
    paragraphs: [
      "三种状态定义好之后，我把目标设好后能做的每一种改动都拿出来，每一种都走同样的三步，再推到极限：",
    ],
    interactive: "mm-method",
    closingQuote: "问题从来不是用户能不能改目标，而是改完之后，三种状态是否依然清楚。",
  },
  {
    id: "all-cases",
    label: "所有情况",
    lead: "四组改动，每一种都对照三种状态。",
    paragraphs: [
      "选一种，看三种状态各自怎么变、可能出什么问题、App 怎么处理。",
    ],
    interactive: "mm-states",
  },
  {
    id: "change-rules",
    label: "每次改动都遵守的规则",
    lead: "让三种状态的变化，都看得见。",
    paragraphs: [
      "落到界面上，是四条规则，每条对应一种状态。先说之前怎样，再说现在怎样。",
    ],
    items: [
      {
        tag: "钱的状态",
        title: "钱移动了，就说清去了哪",
        paragraphs: [
          "之前（前提假设）：删除目标时，钱跟着消失，界面上什么都不提。",
          "现在：钱离开一个目标，顶部会出现提示，写明多少钱去了哪里，点一下就能找到它。",
        ],
        image: {src: "/money-map/rules/explain-money.webp", alt: "① 目标结束后，提示 $1,800 进入了 Free to assign。", caption: "① 目标结束后，提示 $1,800 进入了 Free to assign。"},
      },
      {
        tag: "目标的状态",
        title: "暂停、结束、删除是三件事",
        paragraphs: [
          "之前（前提假设）：「删除」是停下一个目标的唯一方式，所以暂停、提前结束和彻底丢掉，看起来都一样。",
          "现在：暂停，钱留在目标里，恢复之前不要求存钱；结束，钱进入 Free to assign，目标以「已结束」留着；删除，先把钱移走，再删掉目标。",
        ],
        image: {src: "/money-map/rules/pause-end.webp", alt: "① 暂停、结束、删除是三个独立的操作。② 结束目标之前，先说清钱会去哪。", caption: "① 暂停、结束、删除是三个独立的操作。② 结束目标之前，先说清钱会去哪。"},
      },
      {
        tag: "进度的状态",
        title: "先看结果，再确认",
        paragraphs: [
          "之前：存取面板里，「怎么补回来」的选项排在结果前面，用户还没看到影响，就要先做选择。",
          "现在：先填金额，先看结果，也就是本月还差多少或目标里还剩多少，以及状态会不会变，之后才问怎么补。",
        ],
        image: {src: "/money-map/rules/preview.webp", alt: "① 存钱：本月还差多少、状态会不会变，都显示在按钮之前。② 取钱：先看结果，再问怎么补回来。", caption: "① 存钱：本月还差多少、状态会不会变，都显示在按钮之前。② 取钱：先看结果，再问怎么补回来。"},
      },
      {
        tag: "进度的状态",
        title: "数字变了，就说清为什么",
        paragraphs: [
          "之前（前提假设）：改目标的日期或金额会直接生效，每月金额变了，却没有任何说明。",
          "现在：保存前会显示新的每月金额、原来的金额和差额。",
        ],
        image: {src: "/money-map/rules/explain-amount.webp", alt: "① 改日期：显示新的每月金额、原来的金额和差额。", caption: "① 改日期：显示新的每月金额、原来的金额和差额。"},
      },
      {
        title: "取舍",
        paragraphs: [
          "这些规则让一些改动多了一步确认，也多了一个要理解的概念：Free to assign。我选择多这一步，换来钱的去向永远看得见；并把 Free to assign 放在首页，方便找到。",
        ],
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
      "我计划做一次有主持的测试。任务都和改计划有关，并按三种状态来设计：每种状态至少一个任务，看用户改完之后是否依然看得清。",
    ],
    tables: [EVAL_TABLE_ZH],
  },
  {
    id: "next",
    label: "接下来",
    paragraphs: [
      "如果 MoneyMap 真的帮用户转账，会出现新的情况：转账处理中、转账失败、月底之后才到账。这些钱也需要自己的位置，比如「转账中」。",
      "我学到的：边界情况不是最后补的工作。正是把每一种改动都试一遍，才看出那些 bug 背后是三种没有定义的状态；状态定清楚了，规则和界面也就跟着定了。",
    ],
  },
];
