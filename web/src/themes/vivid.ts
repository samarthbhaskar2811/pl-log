import { defineTheme } from "@astryxdesign/core/theme";
import { gothicTheme } from "@astryxdesign/theme-gothic";

// Gothic's type on liquid glass over deep forest-green gradients, with bright lift colours on top.
// Dark only, so each token gives the same value for light and dark.
const t = (v: string): [string, string] => [v, v];

export const vividTheme = defineTheme({
  name: "vivid",
  extends: gothicTheme,
  tokens: {
    // Liquid glass: surfaces are translucent white over a deep green backdrop; motion.css adds the blur.
    "--color-background-body": t("#03140c"),
    "--color-background-surface": t("#03140c"),
    "--color-background-card": t("#ffffff0f"),
    "--color-background-muted": t("#ffffff14"),
    "--color-background-popover": t("#0c2a1bd9"),
    "--color-border-emphasized": t("#ffffff2e"),
    "--color-border-control": t("#ffffff38"),
    "--color-border": t("#ffffff1f"),
    "--color-text-primary": t("#f4fff9"),
    "--color-text-secondary": t("#b9dcc8"),
    "--color-accent": t("#22c97a"),
    "--color-accent-muted": t("#22c97a33"),
    "--color-text-accent": t("#7ff5b5"),
    "--color-on-accent": t("#ffffff"),
    "--radius-container": t("1.5rem"),
    "--radius-element": t("0.9rem"),
    "--radius-inner": t("0.6rem"),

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
  // Glass: a bright specular rim on top, a faint inner edge, a sheen that fades down the surface and a soft
  // shadow underneath. Fields are a darker frosted well. Blur and press motion live in src/motion.css.
  components: {
    button: {
      base: {
        borderRadius: "9999px",
        backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,.07) 50%, rgba(255,255,255,.12))",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.55), inset 0 0 0 1px rgba(255,255,255,.14), inset 0 -1px 1px rgba(255,255,255,.12), 0 8px 22px rgba(0,0,0,.28)",
      },
      "variant:primary": { boxShadow: "inset 0 1px 0 rgba(255,255,255,.6), inset 0 0 0 1px rgba(255,255,255,.2), inset 0 -2px 4px rgba(0,60,30,.25), 0 10px 26px rgba(34,201,122,.4)" },
      "variant:destructive": { boxShadow: "inset 0 1px 0 rgba(255,255,255,.55), inset 0 0 0 1px rgba(255,255,255,.18), 0 10px 24px rgba(255,93,115,.32)" },
      "variant:ghost": { backgroundImage: "none", boxShadow: "none" },
    },
    card: {
      base: {
        backgroundImage: "linear-gradient(150deg, rgba(255,255,255,.14), rgba(255,255,255,.03) 38%, rgba(255,255,255,.02) 70%, rgba(255,255,255,.06))",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.4), inset 0 0 0 1px rgba(255,255,255,.1), inset 0 -1px 0 rgba(255,255,255,.06), 0 24px 60px -24px rgba(0,0,0,.65)",
      },
    },
    "segmented-control": {
      base: { borderRadius: "9999px", backgroundColor: "rgba(0,0,0,.22)", boxShadow: "inset 0 1px 3px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.08)" },
    },
    "segmented-control-item": {
      base: { borderRadius: "9999px" },
      selected: {
        backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.34), rgba(255,255,255,.1))",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.65), inset 0 0 0 1px rgba(255,255,255,.18), 0 4px 14px rgba(0,0,0,.3)",
      },
    },
    "text-input": {
      base: { backgroundColor: "rgba(0,0,0,.22)", boxShadow: "inset 0 1px 2px rgba(0,0,0,.35), inset 0 -1px 0 rgba(255,255,255,.08)" },
    },
    selector: { base: { backgroundColor: "rgba(0,0,0,.22)", boxShadow: "inset 0 1px 2px rgba(0,0,0,.35), inset 0 -1px 0 rgba(255,255,255,.08)" } },
    "date-input": { base: { backgroundColor: "rgba(0,0,0,.22)", boxShadow: "inset 0 1px 2px rgba(0,0,0,.35), inset 0 -1px 0 rgba(255,255,255,.08)" } },
    "file-input": { base: { backgroundColor: "rgba(0,0,0,.22)", boxShadow: "inset 0 1px 2px rgba(0,0,0,.35), inset 0 -1px 0 rgba(255,255,255,.08)" } },
    "progress-bar-fill": { base: { backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.45), rgba(255,255,255,0) 70%)", boxShadow: "0 0 14px currentColor" } },
  },
});
