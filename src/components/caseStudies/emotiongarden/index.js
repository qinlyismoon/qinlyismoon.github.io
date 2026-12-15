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

// Case-study sections reference these by name: `interactive: "eg-window"`.
export const EMOTION_GARDEN_WIDGETS = {
  "eg-flower": FlowerLab,
  "eg-loop": IterationLoop,
  "eg-versions": VersionTimeline,
  // Interaction details (demo + early version / refined switch + real code)
  // Each mounts when it nears the screen, so opening the page stays light.
  "eg-window": deferred(WindowDemo, 560),
  "eg-reading": deferred(ReadingHeadDemo, 640),
  "eg-brush": deferred(BrushDemo, 660),
  "eg-pass": deferred(PassDemo, 760),
  "eg-weather": deferred(WeatherDemo, 760),
};
