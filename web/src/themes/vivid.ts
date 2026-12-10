import { defineTheme } from "@astryxdesign/core/theme";
import { gothicTheme } from "@astryxdesign/theme-gothic";

// Gothic's type and shapes on deep forest-green gradients, with bright lift colours on top.
// Dark only, so each token gives the same value for light and dark.
const t = (v: string): [string, string] => [v, v];

export const vividTheme = defineTheme({
  name: "vivid",
  extends: gothicTheme,
  tokens: {
    "--color-background-body": t("#03140c"),
    "--color-background-surface": t("#03140c"),
    "--color-background-card": t("#0a2618"),
    "--color-background-muted": t("#0f3522"),
    "--color-background-popover": t("#0f3522"),
    "--color-border-emphasized": t("#1f5c3e"),
    "--color-border-control": t("#2f7d56"),
    "--color-border": t("#b8ffd826"),
    "--color-text-primary": t("#eefff5"),
    "--color-text-secondary": t("#a3d1b6"),
    "--color-accent": t("#1fbf73"),
    "--color-accent-muted": t("#1fbf7333"),
    "--color-text-accent": t("#6ff0aa"),
    "--color-on-accent": t("#ffffff"),

    // Lift colours: squat coral, bench electric blue, deadlift gold.
    "--color-background-red": t("#ff5d73"),
    "--color-text-red": t("#3d0612"),
    "--color-border-red": t("#ff8a9a"),
    "--color-background-blue": t("#3da5ff"),
    "--color-text-blue": t("#031d3d"),
    "--color-border-blue": t("#7cc2ff"),
    "--color-background-yellow": t("#ffc93c"),
    "--color-text-yellow": t("#3d2800"),
    "--color-border-yellow": t("#ffdb7a"),
    "--color-background-green": t("#3ee08f"),
    "--color-text-green": t("#033d1f"),
    "--color-background-pink": t("#ff6fcf"),
    "--color-text-pink": t("#3d0630"),
    "--color-background-purple": t("#a77bff"),
    "--color-text-purple": t("#200a4d"),
    "--color-background-cyan": t("#2fe0f0"),
    "--color-text-cyan": t("#033a3f"),
    "--color-background-orange": t("#ff9443"),
    "--color-text-orange": t("#3d1a00"),
    "--color-background-teal": t("#2fe0b5"),
    "--color-text-teal": t("#033d30"),

    "--color-success": t("#3ee08f"),
    "--color-text-success": t("#5ff0a5"),
    "--color-warning": t("#ffc93c"),
    "--color-text-warning": t("#ffd76b"),
    "--color-error": t("#ff5d73"),
    "--color-text-error": t("#ff8a9a"),
    "--color-info": t("#3da5ff"),
    "--color-text-info": t("#7cc2ff"),
  },
  // 3D surfaces: a light top edge, a darker underside lip, and a soft drop shadow, so controls read as raised
  // and fields as recessed. Hover/press motion lives in src/motion.css.
  components: {
    button: {
      base: {
        backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,.04) 55%, rgba(0,0,0,.16))",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.28), 0 4px 0 #021009, 0 8px 18px rgba(0,0,0,.45)",
      },
      "variant:primary": { boxShadow: "inset 0 1px 0 rgba(255,255,255,.45), inset 0 -2px 0 rgba(0,0,0,.25), 0 4px 0 #0b6b3c, 0 10px 24px rgba(31,191,115,.45)" },
      "variant:destructive": { boxShadow: "inset 0 1px 0 rgba(255,255,255,.4), inset 0 -2px 0 rgba(0,0,0,.25), 0 4px 0 #a3203a, 0 10px 22px rgba(255,93,115,.35)" },
      "variant:ghost": { backgroundImage: "none", boxShadow: "none" },
    },
    card: {
      base: {
        backgroundImage: "linear-gradient(160deg, rgba(90,240,160,.10), rgba(90,240,160,0) 45%, rgba(0,0,0,.18))",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.12), 0 2px 0 #010a05, 0 18px 40px -12px rgba(0,0,0,.7), 0 6px 14px rgba(0,0,0,.35)",
      },
    },
    "segmented-control": {
      base: { boxShadow: "inset 0 2px 6px rgba(0,0,0,.55), inset 0 -1px 0 rgba(255,255,255,.08)" },
    },
    "segmented-control-item": {
      selected: {
        backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,0) 60%)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 #021009, 0 6px 14px rgba(0,0,0,.45)",
      },
    },
    "text-input": {
      base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" },
    },
    selector: { base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" } },
    "date-input": { base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" } },
    "file-input": { base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" } },
    "progress-bar-fill": { base: { backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0) 60%)", boxShadow: "0 0 12px currentColor" } },
  },
});
