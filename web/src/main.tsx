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

// iPhones set to a region that writes "2,5" show a comma on the decimal keypad, but the app reads numbers with a
// point. Swap it as you type, in every decimal box, before React sees the change (capture phase on window).
// The native setter is used because React watches `value` assignments and would then miss the edit.
const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
addEventListener("input", e => {
  const i = e.target as HTMLInputElement;
  if (i?.inputMode === "decimal" && i.value.includes(",")) { const p = i.selectionStart; setValue.call(i, i.value.replace(/,/g, ".")); if (p != null) i.setSelectionRange(p, p) }
}, true);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Theme theme={vividTheme} mode="dark">
      <App />
    </Theme>
  </StrictMode>,
);

// Cards lean a few degrees toward the mouse (desktop only; phones keep cards flat).
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let cur: HTMLElement | null = null;
  const reset = (c: HTMLElement) => { c.style.removeProperty("--tx"); c.style.removeProperty("--ty"); c.style.removeProperty("--lift") };
  addEventListener("pointermove", e => {
    const c = (e.target as Element).closest?.<HTMLElement>(".astryx-card:not(nav .astryx-card)") ?? null;
    if (cur && cur !== c) reset(cur);
    cur = c; if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.setProperty("--ty", (x * 4).toFixed(2) + "deg"); c.style.setProperty("--tx", (-y * 3).toFixed(2) + "deg"); c.style.setProperty("--lift", "-3px");
  }, { passive: true });
}

if ("serviceWorker" in navigator) {
  // A new version takes over in the background; reload once so it shows straight away (not on first install).
  const had = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had && !reloaded) { reloaded = true; location.reload() } });
  navigator.serviceWorker.register("sw.js").then(r => document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}) })).catch(() => {});
}
