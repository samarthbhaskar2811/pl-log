import { defineTheme } from "@astryxdesign/core/theme";
import { gothicTheme } from "@astryxdesign/theme-gothic";

// Gothic's type and shapes, with a saturated palette on a deep violet-navy base.
// Dark only, so each token gives the same value for light and dark.
const t = (v: string): [string, string] => [v, v];

export const vividTheme = defineTheme({
  name: "vivid",
  extends: gothicTheme,
  tokens: {
    "--color-background-body": t("#0d0a1f"),
    "--color-background-surface": t("#0d0a1f"),
    "--color-background-card": t("#191338"),
    "--color-background-muted": t("#251b52"),
    "--color-background-popover": t("#251b52"),
    "--color-border-emphasized": t("#4a3c8f"),
    "--color-border-control": t("#6a5bb8"),
    "--color-border": t("#c9c2ff26"),
    "--color-text-primary": t("#f6f3ff"),
    "--color-text-secondary": t("#b9b0e8"),
    "--color-accent": t("#8b5cff"),
    "--color-accent-muted": t("#8b5cff33"),
    "--color-text-accent": t("#c4a8ff"),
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
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), inset 0 -2px 0 rgba(0,0,0,.28), 0 4px 0 #120c2e, 0 8px 18px rgba(0,0,0,.45)",
      },
      "variant:primary": { boxShadow: "inset 0 1px 0 rgba(255,255,255,.45), inset 0 -2px 0 rgba(0,0,0,.25), 0 4px 0 #4a24b8, 0 10px 24px rgba(139,92,255,.45)" },
      "variant:destructive": { boxShadow: "inset 0 1px 0 rgba(255,255,255,.4), inset 0 -2px 0 rgba(0,0,0,.25), 0 4px 0 #a3203a, 0 10px 22px rgba(255,93,115,.35)" },
      "variant:ghost": { backgroundImage: "none", boxShadow: "none" },
    },
    card: {
      base: {
        backgroundImage: "linear-gradient(160deg, rgba(255,255,255,.07), rgba(255,255,255,0) 40%)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.12), 0 2px 0 #0a0718, 0 18px 40px -12px rgba(0,0,0,.7), 0 6px 14px rgba(0,0,0,.35)",
      },
    },
    "segmented-control": {
      base: { boxShadow: "inset 0 2px 6px rgba(0,0,0,.55), inset 0 -1px 0 rgba(255,255,255,.08)" },
    },
    "segmented-control-item": {
      selected: {
        backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,0) 60%)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 3px 0 #120c2e, 0 6px 14px rgba(0,0,0,.45)",
      },
    },
    "text-input": {
      base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" },
    },
    selector: { base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" } },
    "date-input": { base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" } },
    "file-input": { base: { boxShadow: "inset 0 2px 5px rgba(0,0,0,.5), inset 0 -1px 0 rgba(255,255,255,.06)" } },
    "progress-bar": { base: { boxShadow: "inset 0 2px 4px rgba(0,0,0,.6)" } },
    "progress-bar-fill": { base: { backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.35), rgba(255,255,255,0) 60%)", boxShadow: "0 0 12px currentColor" } },
  },
});
