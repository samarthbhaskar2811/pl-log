// Storage: this device only (localStorage), same keys and shapes as the original app.
import type { Cfg, Session } from "./program";
import { today } from "./program";

export const readLS = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) as string) ?? d } catch { return d } };
export const writeLS = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } };

export function loadLog(): { sessions: Record<string, Session>; cfg: Cfg } {
  const cfg: Cfg = { bw: 129, ht: 188, age: 26, met: "auto" };
  try { const j = JSON.parse(localStorage.getItem("pl8-log") || "{}"); return { sessions: j.sessions || {}, cfg: Object.assign(cfg, j.cfg || {}) } } catch { return { sessions: {}, cfg } }
}
export const saveLog = (sessions: Record<string, Session>, cfg: Cfg) => writeLS("pl8-log", { sessions, cfg });

export async function exportBackup(sessions: Record<string, Session>, cfg: Cfg): Promise<string> {
  const name = "pl-log-backup-" + today() + ".json", blob = new Blob([JSON.stringify({ app: "pl8-log", v: 2, exported: today(), sessions, cfg, diet: readLS("pl8-diet", {}), foods: readLS("pl8-foods", []), dietTgt: readLS("pl8-diet-tgt", {}), acts: readLS("pl8-act", {}), bw: readLS("pl8-bw", {}), fav: readLS("pl8-fav", []), blocks: readLS("pl8-blocks", []), meals: readLS("pl8-meals", []) }, null, 1)], { type: "application/json" });
  const file = new File([blob], name, { type: "application/json" });
  try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: name }); writeLS("pl8-lastbk", today()); return "Backup shared. Choose Save to Files to keep it." } } catch (e) { if ((e as Error)?.name === "AbortError") return "Export cancelled." }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  writeLS("pl8-lastbk", today());
  return "Backup saved as " + name + ".";
}

// Restore merges a backup into this phone's data. The file is untrusted: only well-formed records are taken.
export async function restoreBackup(f: File, sessions: Record<string, Session>, cfg: Cfg): Promise<string> {
  const j = JSON.parse(await f.text());
  if (j?.app !== "pl8-log" || typeof j.sessions !== "object" || !j.sessions) throw new Error("not a PL Log backup");
  let n = 0;
  for (const [k, v] of Object.entries(j.sessions) as [string, Session][]) {
    const m = /^w([1-8])-d([0-5])$/.exec(k); if (!m || typeof v !== "object" || !v || +v.week !== +m[1] || +v.day !== +m[2]) continue;
    if (!sessions[k] || (+v.savedAt || 0) > (+sessions[k].savedAt || 0)) { sessions[k] = v; n++ }
  }
  if (j.cfg && typeof j.cfg === "object") for (const c of ["bw", "ht", "age"] as const) if (+j.cfg[c] > 0) cfg[c] = +j.cfg[c];
  // diet: union of entries per day by id; saved foods by name; targets only if none set here
  const merge = (key: string, src: unknown, ok: (x: any) => boolean) => {
    if (!src || typeof src !== "object") return;
    const D = readLS<Record<string, any[]>>(key, {});
    for (const [dk, list] of Object.entries(src)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dk) || !Array.isArray(list)) continue;
      const cur = D[dk] || [], ids = new Set(cur.map(x => x.id));
      for (const x of list) if (x && typeof x === "object" && typeof x.n === "string" && x.id && ok(x) && !ids.has(x.id)) { cur.push(x); n++ }
      if (cur.length) D[dk] = cur;
    }
    writeLS(key, D);
  };
  const isNum = (v: unknown) => typeof v === "number" && isFinite(v);
  merge("pl8-diet", j.diet, x => ["g", "k", "p", "c", "f"].every(q => isNum(x[q])));
  merge("pl8-act", j.acts, x => isNum(x.k) && isNum(x.min));
  if (Array.isArray(j.foods)) { const F = readLS<any[]>("pl8-foods", []), names = new Set(F.map(x => x.n)); for (const x of j.foods) if (x && typeof x.n === "string" && !names.has(x.n)) F.push(x); writeLS("pl8-foods", F.slice(0, 200)) }
  if (j.bw && typeof j.bw === "object") { const B = readLS<Record<string, number>>("pl8-bw", {}); for (const [d, v] of Object.entries(j.bw)) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && isNum(v) && (v as number) > 20 && (v as number) < 400 && !(d in B)) { B[d] = v as number; n++ } writeLS("pl8-bw", B) }
  if (Array.isArray(j.fav)) { const F = new Set(readLS<string[]>("pl8-fav", [])); for (const x of j.fav) if (typeof x === "string" && x.length < 120) F.add(x); writeLS("pl8-fav", [...F].slice(0, 100)) }
  // Finished blocks: add any this phone doesn't have (matched by start date); their sessions get the same checks.
  if (Array.isArray(j.blocks)) { const B = readLS<any[]>("pl8-blocks", []), have = new Set(B.map(b => b.started));
    for (const b of j.blocks) if (b && typeof b.started === "string" && !have.has(b.started) && b.sessions && typeof b.sessions === "object") {
      const S: Record<string, Session> = {}; for (const [k, v] of Object.entries(b.sessions) as [string, Session][]) { const m = /^w([1-8])-d([0-5])$/.exec(k); if (m && v && typeof v === "object" && +v.week === +m[1] && +v.day === +m[2]) S[k] = v }
      B.push({ started: b.started, ended: String(b.ended || ""), sessions: S, maxes: typeof b.maxes === "object" && b.maxes ? b.maxes : {} }); n++ }
    writeLS("pl8-blocks", B.sort((a, b) => a.started < b.started ? -1 : 1)) }
  // Saved meals: added by name if missing; every item needs a name and finite amounts.
  if (Array.isArray(j.meals)) { const M = readLS<any[]>("pl8-meals", []), have = new Set(M.map(m => m.n));
    for (const m of j.meals) if (m && typeof m.n === "string" && m.n.length <= 60 && !have.has(m.n) && Array.isArray(m.items) && m.items.length && m.items.length <= 30
      && m.items.every((x: any) => x && typeof x.n === "string" && ["g", "k", "p", "c", "f"].every(q => isNum(x[q])))) { M.push({ n: m.n, items: m.items }); have.add(m.n); n++ }
    writeLS("pl8-meals", M.slice(0, 50)) }
  if (j.dietTgt && typeof j.dietTgt === "object" && !localStorage.getItem("pl8-diet-tgt")) writeLS("pl8-diet-tgt", j.dietTgt);
  if (!saveLog(sessions, cfg)) throw new Error("phone storage is full or blocked");
  return `Restored ${n} new item${n === 1 ? "" : "s"} (sessions, food and activity entries) from ${f.name}.`;
}
