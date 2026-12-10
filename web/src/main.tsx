import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import { Theme } from "@astryxdesign/core/theme";
import "@astryxdesign/theme-gothic/fonts.css";
import { vividTheme } from "./themes/vivid.js";
import "./themes/vivid.css";
import "./motion.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Theme theme={vividTheme} mode="dark">
      <App />
    </Theme>
  </StrictMode>,
);

if ("serviceWorker" in navigator) {
  // A new version takes over in the background; reload once so it shows straight away (not on first install).
  const had = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !reloaded) { reloaded = true; location.reload() } });
  navigator.serviceWorker.register("sw.js").then(r => document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}) })).catch(() => {});
}
