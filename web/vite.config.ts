import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Builds into the repo root (ios-app/), which GitHub Pages serves at /pl-log/. base "./" keeps paths relative.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { outDir: "..", emptyOutDir: false, assetsDir: "assets" },
});
