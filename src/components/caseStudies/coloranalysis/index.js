import "./color-analysis.css";
import SeasonFlow from "./SeasonFlow";
import LayerMapWidget from "./LayerMap";
import BoundaryShift from "./BoundaryShift";
import BuildLanes from "./BuildLanes";
import SessionState from "./SessionState";

// Case-study sections reference these by name.
export const COLOR_ANALYSIS_WIDGETS = {
  "ca-flow": SeasonFlow,
  "ca-layer-map": LayerMapWidget,
  "ca-line": BoundaryShift,
  "ca-build": BuildLanes,
  "ca-session": SessionState,
};
