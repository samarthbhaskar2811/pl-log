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
  const name = "pl-log-backup-" + today() + ".json", blob = new Blob([JSON.stringify({ app: "pl8-log", v: 2, exported: today(), sessions, cfg, diet: readLS("pl8-diet", {}), foods: readLS("pl8-foods", []), dietTgt: readLS("pl8-diet-tgt", {}), acts: readLS("pl8-act", {}) }, null, 1)], { type: "application/json" });
  const file = new File([blob], name, { type: "application/json" });
  try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: name }); return "Backup shared. Choose Save to Files to keep it." } } catch (e) { if ((e as Error)?.name === "AbortError") return "Export cancelled." }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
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
  if (j.dietTgt && typeof j.dietTgt === "object" && !localStorage.getItem("pl8-diet-tgt")) writeLS("pl8-diet-tgt", j.dietTgt);
  if (!saveLog(sessions, cfg)) throw new Error("phone storage is full or blocked");
  return `Restored ${n} new item${n === 1 ? "" : "s"} (sessions, food and activity entries) from ${f.name}.`;
}
