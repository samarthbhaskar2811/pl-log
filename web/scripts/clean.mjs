// Before `vite build`: remove the previous build's hashed files so they don't pile up in the repo.
import fs from "node:fs";
import path from "node:path";
fs.rmSync(path.resolve(import.meta.dirname, "../../assets"), { recursive: true, force: true });
