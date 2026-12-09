// After `vite build`: point the service worker at this build's files and give it a new cache version.
// If a file listed in CORE is missing, the new worker never installs and phones stay on the old app.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const out = path.resolve(import.meta.dirname, "../..");
const assets = fs.readdirSync(path.join(out, "assets")).filter(f => /\.(js|css)$/.test(f)).map(f => "assets/" + f);
const core = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", ...assets];
for (const f of core.slice(1)) if (!fs.existsSync(path.join(out, f))) throw new Error("missing " + f);
const v = "pl-log-" + crypto.createHash("sha1").update(core.join()).digest("hex").slice(0, 10);
const sw = path.join(out, "sw.js");
let t = fs.readFileSync(sw, "utf8");
t = t.replace(/const VERSION = "[^"]*";/, `const VERSION = "${v}";`).replace(/const CORE = \[[^\]]*\];/, `const CORE = ${JSON.stringify(core)};`);
fs.writeFileSync(sw, t);
console.log("sw.js:", v, core.length, "files");
