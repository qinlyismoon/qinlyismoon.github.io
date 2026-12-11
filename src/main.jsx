import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import {
  DEFAULT_SETTINGS,
  loadTypeVoiceFonts,
  TYPE_VOICES,
} from "./lib/settings.js";

const root = ReactDOM.createRoot(document.getElementById("root"));

function dismissLoader() {
  const loader = document.getElementById("site-loader");
  if (!loader) return;
  loader.classList.add("is-complete");
  window.setTimeout(() => loader.remove(), 220);
}

function readSavedTypeVoice() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("phoebe-site-settings") || "null",
    );
    if (saved && TYPE_VOICES.includes(saved.typeVoice)) return saved.typeVoice;
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS.typeVoice;
}

// Mount right away under the loader. Hold the reveal until the active type
// voice has faces (or the timeout) so the page never flashes system metrics
// then shrinks into Geist / STIX.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

loadTypeVoiceFonts(readSavedTypeVoice()).finally(() => {
  requestAnimationFrame(() => {
    requestAnimationFrame(dismissLoader);
  });
});
