import JourneyDemo from "./JourneyDemo";
import MonthlyAmountDemo from "./MonthlyAmountDemo";
import StatusRuleDemo from "./StatusRuleDemo";
import MoneyStatesDemo from "./MoneyStatesDemo";
import { ChangePlanFlow, CreateGoalFlow } from "./LiveFlow";
import MoneyPlaces from "./MoneyPlaces";
import StatusThresholds from "./StatusThresholds";
import DailyVsMonthly from "./DailyVsMonthly";
import StatusCompare from "./StatusCompare";
import AmountCompare from "./AmountCompare";
import FlowSteps from "./FlowSteps";
import MethodLanes from "./MethodLanes";
import ThreeStates from "./ThreeStates";
import GoalStages, { StopOptions } from "./GoalStages";
import MoneyAfter from "./MoneyAfter";
import { TradeConfirm, TradeFree, TradeLines, TradeMonthly } from "./TradeOff";

// Case-study sections reference these by name: `interactive: "mm-journey"`.
export const MONEY_MAP_WIDGETS = {
  "mm-journey": JourneyDemo,
  "mm-monthly": MonthlyAmountDemo,
  "mm-status": StatusRuleDemo,
  "mm-states": MoneyStatesDemo,
  "mm-live-create": CreateGoalFlow,
  "mm-live-change": ChangePlanFlow,
  "mm-places": MoneyPlaces,
  "mm-thresholds": StatusThresholds,
  "mm-daily": DailyVsMonthly,
  "mm-status-compare": StatusCompare,
  "mm-amount-compare": AmountCompare,
  "mm-steps": FlowSteps,
  "mm-method": MethodLanes,
  "mm-three-states": ThreeStates,
  "mm-goal-stages": GoalStages,
  "mm-stop-options": StopOptions,
  "mm-money-after": MoneyAfter,
  "mm-trade-free": TradeFree,
  "mm-trade-lines": TradeLines,
  "mm-trade-monthly": TradeMonthly,
  "mm-trade-confirm": TradeConfirm,
};
