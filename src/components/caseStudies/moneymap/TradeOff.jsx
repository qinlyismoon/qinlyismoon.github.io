import { useLang } from "./shared";

// Same Gain / Cost / Why it's worth it format as the Leaf Note case study.
const LABELS = {
  en: { gain: "Gain", cost: "Cost", worth: "Why it’s worth it" },
  zh: { gain: "收获", cost: "代价", worth: "为什么值得" },
};

const TRADES = {
  free: {
    en: {
      gain: "When a goal is gone, people can still put the money to a new use, without deciding on the spot.",
      cost: "One more idea for people to learn.",
      worth: "People care about their money, not just one goal. I put it on Home, next to the money in goals, so it’s easy to find.",
    },
    zh: {
      gain: "目标没了，用户还能重新安排这笔钱，也不用当场决定。",
      cost: "用户多了一个要理解的概念。",
      worth: "用户在意的是自己的钱，不只是某个目标。我把它放在首页，和「在目标里的钱」并排，方便找到。",
    },
  },
  lines: {
    en: {
      gain: "A gap under 5% is easy to catch up, so it stays On Track. Over 20%, a fifth of the target, gets a clear warning.",
      cost: "Both numbers are my starting point, and may not suit every goal.",
      worth: "One simple rule for every goal is easy to understand. The usability test will show whether the lines need to move.",
    },
    zh: {
      gain: "落后不到 5%，很容易补上，仍然算 On Track；超过 20%，也就是目标的五分之一，才明确警告。",
      cost: "这两个数是我定的起点，不一定适合每个目标。",
      worth: "所有目标用同一条简单的规则，更容易理解。两条线要不要调整，由可用性测试来验证。",
    },
  },
  monthly: {
    en: {
      gain: "It matches how pay and bills arrive. Someone who saves $500 on payday, the 25th, stays On Track all month. Checked daily, they’d show as Behind for 24 days.",
      cost: "Real problems show up a little later.",
      worth: "A label that keeps raising false alarms hurts trust more than a slightly late one.",
    },
    zh: {
      gain: "和工资、账单的节奏一致。每月 25 号发薪、当天存 $500 的人，整个月都是 On Track；按天判断，他有 24 天会显示 Behind。",
      cost: "真正落后时，会晚一点发现。",
      worth: "一个总在误报的标签，比晚一点提醒更伤信任。",
    },
  },
  confirm: {
    en: {
      gain: "People see the impact before anything changes.",
      cost: "Some changes take one more step.",
      worth: "These changes involve money. Checking first is more reassuring than hunting for the reason afterwards.",
    },
    zh: {
      gain: "改动生效之前，就能看到影响。",
      cost: "一些改动多了一步确认。",
      worth: "改动涉及钱，先看清再确认，比改完再去找原因更让人放心。",
    },
  },
};

function TradeOff({ id }) {
  const lang = useLang();
  const t = TRADES[id][lang];
  const L = LABELS[lang];
  return (
    <div className="mm-widget mm-trade">
      <div className="mm-trade__row">
        <p className="mm-trade__k"><i className="is-gain" aria-hidden="true">+</i>{L.gain}</p>
        <p className="mm-trade__v">{t.gain}</p>
      </div>
      <div className="mm-trade__row">
        <p className="mm-trade__k"><i className="is-cost" aria-hidden="true">−</i>{L.cost}</p>
        <p className="mm-trade__v">{t.cost}</p>
      </div>
      <div className="mm-trade__row mm-trade__row--worth">
        <p className="mm-trade__k">{L.worth}</p>
        <p className="mm-trade__v">{t.worth}</p>
      </div>
    </div>
  );
}

export const TradeFree = () => <TradeOff id="free" />;
export const TradeLines = () => <TradeOff id="lines" />;
export const TradeMonthly = () => <TradeOff id="monthly" />;
export const TradeConfirm = () => <TradeOff id="confirm" />;
