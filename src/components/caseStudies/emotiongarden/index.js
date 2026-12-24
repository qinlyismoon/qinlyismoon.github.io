import { Fragment, createElement } from "react";
import "./emotion-garden.css";
import FlowerLab from "./FlowerLab";
import IterationLoop from "./IterationLoop";
import VersionTimeline from "./VersionTimeline";
import { deferred } from "./motion/MotionKit";
import WindowDemo from "./motion/WindowDemo";
import ReadingHeadDemo from "./motion/ReadingHeadDemo";
import BrushDemo from "./motion/BrushDemo";
import PassDemo from "./motion/PassDemo";
import WeatherDemo from "./motion/WeatherDemo";
import EgCompare from "./motion/EgCompare";

// Before / after first (always visible), then the hands-on demo (mounted
// when it nears the screen).
const withCompare = (kind, Demo) => {
  function DetailWithCompare(props) {
    return createElement(Fragment, null, createElement(EgCompare, { kind }), createElement(Demo, props));
  }
  return DetailWithCompare;
};

// Case-study sections reference these by name: `interactive: "eg-window"`.
export const EMOTION_GARDEN_WIDGETS = {
  "eg-flower": FlowerLab,
  "eg-loop": IterationLoop,
  "eg-versions": VersionTimeline,
  // Interaction details (demo + early version / refined switch + real code)
  // Each mounts when it nears the screen, so opening the page stays light.
  "eg-window": withCompare("window", deferred(WindowDemo, 560)),
  "eg-reading": withCompare("reading", deferred(ReadingHeadDemo, 640)),
  "eg-brush": withCompare("brush", deferred(BrushDemo, 660)),
  "eg-pass": withCompare("pass", deferred(PassDemo, 760)),
  "eg-weather": withCompare("weather", deferred(WeatherDemo, 760)),
};
