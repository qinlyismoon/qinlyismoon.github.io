import HandoffFilm from "./HandoffFilm";
import { LnFirstBuild, LnFlow, LnHooks, LnM1, LnM2, LnPriority, LnTradeCheck, LnTradeHandoff } from "./LeafNoteWidgets";
import "./leafnote.css";

// Case-study sections reference these by name: `interactive: "ln-flow"`.
export const LEAF_NOTE_WIDGETS = {
  "ln-handoff-film": HandoffFilm,
  "ln-priority": LnPriority,
  "ln-first-build": LnFirstBuild,
  "ln-m1": LnM1,
  "ln-m2": LnM2,
  "ln-hooks": LnHooks,
  "ln-flow": LnFlow,
  "ln-trade-check": LnTradeCheck,
  "ln-trade-handoff": LnTradeHandoff,
};
