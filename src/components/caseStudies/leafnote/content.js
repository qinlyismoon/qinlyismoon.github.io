// Copy for the Leaf Note case-study widgets (EN + ZH).
const V = "/work/leaf-note/v2/";
export const img = (name) => `${V}${name}.jpg`;
export const AVATAR = { maya: `${V}maya.svg`, jordan: `${V}jordan.svg` };

// Priority: how central to the handoff × how often it comes up.
export const QUADRANT = {
  en: {
    yAxis: "More core to the handoff",
    xAxis: "Used in more checks",
    cells: [
      { key: "now", title: "Build well now", items: ["Guided check", "Whose job it is", "What’s due now"] },
      { key: "simple", title: "Keep it simple", items: ["Photo after a check", "One-line reply", "One reminder a day"] },
      { key: "next", title: "Next", items: ["Reporting a plant that looks wrong", "AI explanations"] },
      { key: "not", title: "Not now", items: ["Long care history", "Accounts and push"] },
    ],
  },
  zh: {
    yAxis: "越是交接的核心",
    xAxis: "检查时用得越多",
    cells: [
      { key: "now", title: "现在就做好", items: ["引导检查", "现在归谁负责", "现在该做什么"] },
      { key: "simple", title: "先做到够用", items: ["检查后拍张照", "一句回复", "每天最多提醒一次"] },
      { key: "next", title: "下一步", items: ["植物看着不对时的上报", "AI 解释"] },
      { key: "not", title: "暂不做", items: ["完整的长期记录", "账号和推送"] },
    ],
  },
};

export const MILESTONES = {
  m1: {
    side: "jordan",
    shots: ["after-question", "flow-check", "flow-photo"],
    en: { label: "Milestone 1 · Jordan’s side", title: "A check anyone can do",
      text: "Jordan doesn’t know plants. A check is two questions about what he can see and touch, then one action. A photo goes back to Maya." },
    zh: { label: "里程碑 1 · Jordan 这一边", title: "谁都能做的检查",
      text: "Jordan 不懂植物。一次检查是两个关于看得见、摸得着的问题，然后只有一个动作。做完一张照片回到 Maya 那里。" },
  },
  m2: {
    side: "both",
    shots: ["flow-waiting-maya", "flow-caring"],
    en: { label: "Milestone 2 · Both sides", title: "Whose job is it, at every step",
      text: "A handoff moves through five states. At each one, both phones agree on who does the next check." },
    zh: { label: "里程碑 2 · 两边", title: "每一步，都清楚归谁",
      text: "一次交接会经过五个状态。每一个状态下，两边的手机对「下一次检查归谁」的答案都一致。" },
  },
  m3: {
    side: "concept",
    shots: [],
    en: { label: "Milestone 3 · Concept", title: "When a plant looks wrong",
      text: "Next: a report with a photo and a note, the owner’s answer, and AI that explains what the cues mean. The data already keeps room for it; the everyday check works without it." },
    zh: { label: "里程碑 3 · 概念阶段", title: "植物看着不对的时候",
      text: "下一步：带照片和描述的上报、主人的回复，以及解释这些线索是什么意思的 AI。数据结构已经留好了位置；日常检查不依赖它。" },
  },
};

export const FLOW_NEXT = { en: "Next check", zh: "下一次检查" };
export const FLOW_EDGE = { en: "Edge case", zh: "边界情况" };
export const FLOW = {
  en: [
    { side: "maya", who: "Maya", title: "Request", text: "Maya picks plants and sends one request.", shot: "flow-request", edge: "Everything already handed off? Hand off still opens, with current handoffs to cancel or end." },
    { side: "maya", who: "Still Maya", title: "Waiting", text: "Jordan hasn’t said yes, so nothing has moved.", shot: "flow-waiting-maya", edge: "Declined or cancelled: the plants and their records come back as they were." },
    { side: "jordan", who: "Jordan", title: "Accepted", text: "Jordan accepts; the checks are his now.", shot: "flow-caring", edge: "Only Jordan can record a check now; Maya can look." },
    { side: "jordan", who: "Jordan · Maya watches", title: "Following along", text: "Maya sees what’s due and can remind once a day.", shot: "flow-remind", edge: "One reminder per plant per day, so following along never turns into nagging." },
    { side: "maya", who: "Back to Maya", title: "Ended", text: "She ends it; plants and records come back.", shot: "flow-end", edge: "Ending asks once more, and the history stays with each plant." },
  ],
  zh: [
    { side: "maya", who: "Maya", title: "发出请求", text: "Maya 勾选植物，发出一个请求。", shot: "flow-request", edge: "植物全都交出去了？Hand off 照样能打开，可以取消或结束现有的交接。" },
    { side: "maya", who: "仍然是 Maya", title: "等待接手", text: "Jordan 还没同意，什么都没转过去。", shot: "flow-waiting-maya", edge: "被拒绝或取消：植物和记录原样回来。" },
    { side: "jordan", who: "Jordan", title: "已接受", text: "Jordan 接受后，检查就归他了。", shot: "flow-caring", edge: "现在只有 Jordan 能记录检查，Maya 只能看。" },
    { side: "jordan", who: "Jordan · Maya 在看", title: "远程跟进", text: "Maya 看得到哪些该检查，每天最多提醒一次。", shot: "flow-remind", edge: "每盆植物每天最多提醒一次，跟进不会变成催促。" },
    { side: "maya", who: "回到 Maya", title: "结束", text: "她结束交接，植物和记录一起回来。", shot: "flow-end", edge: "结束前会再确认一次，记录留在每盆植物上。" },
  ],
};

const T = (en, zh) => ({ en, zh });
export const TRADE_LABELS = {
  en: { before: "Early version", after: "Refined", gain: "Gain", cost: "Cost", worth: "Why it’s worth it", n: "Trade-off" },
  zh: { before: "早期版本", after: "调整后", gain: "收获", cost: "代价", worth: "为什么值得", n: "取舍" },
};

export const TRADEOFFS = {
  check: {
    title: T("Short steps over one long page", "拆成几步，代替一整页"),
    before: { shots: [["before-article", [[5.4, 30.5, 89.2, 69.5]]], ["before-judgment", [[5.1, 59.3, 89.7, 33.5]]]],
      text: T("Everything on one page: what to look for, how to water, when to stop. Then pick an outcome.", "所有内容挤在一页：看什么、怎么浇、浇到什么时候停，最后再自己选结果。") },
    after: { shots: [["after-question", [[5.1, 14.1, 89.7, 38.3]]], ["after-action", [[5.1, 14.1, 89.7, 48]]]],
      text: T("One question per screen. The answers lead to a single next step.", "一屏只问一件事，回答完直接给出下一步。") },
    gain: T("Each screen asks one thing, so a caregiver always knows what to do next without reading ahead.", "每屏只问一件事，照料者不用往下读，也知道下一步做什么。"),
    cost: T("More taps, and the whole routine is no longer visible at a glance.", "多点几下，也没法一眼看到整套流程。"),
    worth: T("A check is short either way. Knowing the next step matters more than seeing everything at once, and the full care basics still sit on the plant page.", "一次检查本来就很短。知道下一步做什么，比一次看到全部更重要；完整的照料说明也还在植物页面上。"),
  },
  tabs: {
    title: T("Two tabs over one page with a switch", "用两个 tab，代替一个带切换的页面"),
    before: { shots: [["before-pending", [[5.1, 18.5, 89.7, 7.4], [5.1, 43.5, 89.7, 20.5]], "390 / 648"], ["before-request", [[5.1, 18.5, 89.7, 7.4], [5.1, 37.7, 89.7, 32.4]], "390 / 648"]],
      text: T("One Care page with a switch. Personal held my plants, even ones I’d handed off (“Pending handoff”). Shared held other people’s plants, with their requests mixed into the same list.", "一个 Care 页面加一个切换。Personal 放我的植物，连交出去的也在（标着「Pending handoff」）；Shared 放别人的植物，请求也混在同一个列表里。") },
    after: { shots: [["after-care", []], ["after-shared", [[5.1, 19.5, 89.7, 5.9]]]],
      text: T("One system for every role: Care for my own plants, Shared for handoffs, split by my role.", "一套系统适用于不同角色：Care 放我自己的植物，Shared 放交接，按我的角色分开。") },
    gain: T("Owner or caregiver, whoever opens the app finds their own tasks in the same place.", "不管是委托人还是被委托人，打开同一个 app，就能找到自己该做的事。"),
    cost: T("One more tab, and a plant I handed off now sits one tab away from my other plants.", "多一个 tab；交出去的植物不再和我其他植物放在一起。"),
    worth: T("The old switch mixed whose plant it is with whose job it is. Sorting by role keeps both clear, without a separate app for caregivers.", "原来的切换把「植物是谁的」和「这事归谁」混在一起。按角色来分，两件事都清楚，也不用给照料者另做一个 app。"),
  },
  once: {
    title: T("Putting the action first, over three versions", "把行动放到最前面：三个版本"),
    versions: [
      { tag: T("V1 · First build", "V1 · 第一版"), shots: [["before-v1", [[5.2, 27, 89.6, 12.4]]]],
        text: T("The plant name led, in a big serif. What to do was a grey line under it.", "植物名称最突出，用大号衬线字；要做的事只是下面一行灰字。") },
      { tag: T("V2 · Handoff added", "V2 · 加入交接"), shots: [["before-seats", [[5.2, 23.6, 89.6, 13.2], [5.2, 38.6, 89.6, 13.3]]]],
        text: T("Photos and tags came in, but the name still led, and every handed-off card carried the same avatars. The action got lost.", "加了照片和标签，但名字还是最大；交接后每张卡都带着同一对头像，要做的事被淹没了。") },
      { tag: T("V3 · Now", "V3 · 现在"), ok: true, shots: [["after-waiting", [[5.1, 19.5, 89.7, 29]]]],
        text: T("The action is the title. Name and label share one small line, and the handoff is said once, in the group heading.", "行动就是标题。名字和标签缩成一行小字，交接关系只在分组标题里说一次。") },
    ],
    gain: T("Each card answers one question first: what do I need to do for this plant? Name, label and status step back.", "每张卡先回答一个问题：这棵植物我要做什么？名称、标签和状态都退到次要位置。"),
    cost: T("A plant’s handoff shows on its group, not on its card.", "植物在哪个交接里，要看分组才知道。"),
    worth: T("Plants in one request always move together, so the group is where that answer lives anyway.", "同一个请求里的植物总是一起转移，答案本来就在分组上。"),
  },
  now: {
    title: T("A timeline with icons over a list of text", "带图标的时间线，代替一串文字记录"),
    before: { wide: true, shots: [["before-history-crop", [[3, 40.5, 94, 55]], "1170 / 1013"]],
      text: T("Records were words and dates at the bottom of the page: “Checked, 4 days ago”. You had to read every line to see a rhythm or a gap.", "记录只是页面底部的一串文字和日期，比如「Checked，4 天前」。要一行行读，才看得出节奏或者漏掉了哪天。") },
    after: { shots: [["after-calendar", [[5.1, 25.6, 89.7, 48.9]]], ["after-track", [[5.1, 51, 89.7, 42.4]]]],
      text: T("A calendar shows the rhythm and how overdue it is. Below, a dated timeline with icons shows what was done and by whom.", "日历显示照料的节奏和逾期了多久；下面是带日期和图标的时间线，做了什么、谁做的，一眼就知道。") },
    gain: T("What happened and what’s due can be seen at a glance, without reading each line.", "发生了什么、现在该做什么，不用逐行读就能看出来。"),
    cost: T("It takes more room, and the colours and icons need a legend.", "占的位置更多，颜色和图标也需要图例来说明。"),
    worth: T("The legend is one line and uses the same three colours as the check, so nothing new to learn. In exchange, a gap or a late check shows without reading.", "图例只有一行，用的也是检查结果的同一套三种颜色，不用额外学。换来的是：漏了或拖了，不用读就看得到。"),
  },
};

// Next: what isn't built yet, shown where it plugs into what is.
export const HOOKS = {
  en: { now: "Now", next: "Next", items: [
    { title: "Talking it through", shot: "flow-updates", marks: [[5.1, 29.6, 89.7, 47.7]],
      now: "Updates already carry a photo, a heart and a one-line reply.",
      next: "A report for a plant that looks wrong: photo, note, the owner’s answer, solved or not." },
    { title: "Asking for help", shot: "next-notsure", marks: [[5.1, 14.1, 89.7, 24]],
      now: "“Not sure” saves the check without guessing.",
      next: "From here, send the photo to the owner, or ask AI what the cues mean." },
    { title: "Explaining why", shot: "next-basics", marks: [[5.1, 51, 89.7, 35.2]],
      now: "Every plant page has care basics for its species.",
      next: "AI explanations behind them: why leaves yellow, when to repot." },
  ] },
  zh: { now: "现在", next: "下一步", items: [
    { title: "把话说清楚", shot: "flow-updates", marks: [[5.1, 29.6, 89.7, 47.7]],
      now: "Updates 已经能带照片、点赞和一句回复。",
      next: "植物看着不对时的上报：照片、描述、主人的回复、有没有解决。" },
    { title: "需要帮忙时", shot: "next-notsure", marks: [[5.1, 14.1, 89.7, 24]],
      now: "「不确定」可以先把检查记下来，不用硬猜。",
      next: "从这里把照片发给主人，或者问 AI 这些线索是什么意思。" },
    { title: "解释为什么", shot: "next-basics", marks: [[5.1, 51, 89.7, 35.2]],
      now: "每个植物页面都有这个品种的照料要点。",
      next: "在它背后接上 AI 解释：为什么黄叶、什么时候换盆。" },
  ] },
};

export const FIRST_BUILD = {
  shots: ["base-home", "base-detail"],
  en: { issues: [
    { k: "Yellow everywhere", v: "A warm cream wash on every surface, so nothing stood out as needing you." },
    { k: "Too many words", v: "Every card and section explained itself in full sentences." },
    { k: "No first step", v: "Serif titles, small caps labels and long notes all competed. What to do came last." },
  ] },
  zh: { issues: [
    { k: "整体偏黄", v: "每个界面都铺着暖黄色，看不出哪里需要你处理。" },
    { k: "文字太多", v: "每张卡片、每个区块都用整句话解释自己。" },
    { k: "看不出第一步", v: "衬线标题、小号大写标签和长段说明抢着被看见，要做的事反而排在最后。" },
  ] },
};
