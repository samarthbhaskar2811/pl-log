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
});
