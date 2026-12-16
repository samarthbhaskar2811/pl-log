// The 8-week program and its maths, ported unchanged from the original index.html.
export const WEEKS = 8;
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const PHASE = (w: number) => w <= 2 ? "Re-entry" : w <= 5 ? "Accumulation" : w <= 7 ? "Intensification" : "Taper + test";
export type Lift = "Squat" | "Bench" | "Deadlift";
type LiftDef = { n: string; t?: Lift; rx?: string[]; test?: 1 };
export const LIFT: Record<string, LiftDef> = {
  sq1: { n: "Competition squat", t: "Squat", rx: ["4×4 @6–7", "4×4 @7", "1×4 @8 → 4×4 −5%", "1×3 @8.5 → 4×3 −5%", "1×2 @8.5 → 5×3 −8%", "1×1 @8.5 → 4×2 −7%", "1×1 @9 → 1×1 @9.5 → 3×2 −10%", "1×1 @7.5 → 2×2 −10%"] },
  cgb: { n: "Close-grip bench", rx: ["2×8 @6", "3×8 @6–7", "3×8 @7.5", "4×6 @8", "4×5 @8", "4×4 @8", "3×4 @8", "2×3 @6"] },
  bp2: { n: "Competition bench", t: "Bench", rx: ["4×4 @6–7", "4×4 @7", "1×4 @8 → 4×4 −5%", "1×3 @8.5 → 5×3 −5%", "1×2 @8.5 → 5×3 −8%", "1×1 @8.5 → 4×2 −6%", "1×1 @9 → 1×1 @9.5 → 3×2 −8%", "1×1 @7.5 → 2×2 −10%"] },
  dl3: { n: "Competition deadlift", t: "Deadlift", rx: ["3×4 @6", "3×4 @7", "1×4 @8 → 3×4 −7%", "1×3 @8.5 → 3×3 −7%", "1×2 @8.5 → 3×3 −10%", "1×1 @8.5 → 3×2 −8%", "1×1 @9 → 1×1 @9.5 → 2×2 −12%", "1×1 @7.5"] },
  sq4: { n: "Competition squat (volume)", t: "Squat", rx: ["3×6 @6", "3×6 @6–7", "4×6 @7–8", "5×5 @7–8", "1×5 @8.5 → 4×5 −8%", "5×4 @8", "4×3 @8", "2×3 @5–6"] },
  bp4: { n: "Competition bench (volume)", t: "Bench", rx: ["3×8 @6", "3×8 @7", "4×8 @7–8", "5×6 @7–8", "1×6 @8.5 → 4×6 −8%", "5×5 @8", "4×4 @8", "3×3 @6"] },
  pb5: { n: "Paused bench (2 s)", rx: ["3×3 @6", "3×4 @6–7", "4×4 @7.5", "1×3 @8.5 → 4×3 −6%", "1×2 @8.5 → 4×3 −8%", "1×1 @8.5 → 3×2 −7%", "3×2 @8.5"] },
  dl6: { n: "Deadlift variation", rx: ["3×8 @6", "3×8 @7", "4×8 @7–8", "5×3 @7.5", "1×3 @8.5 → 3×3 −7%", "4×2 @8", "3×2 @7.5"] },
  psq: { n: "Paused squat (2 s)", rx: ["2×3 @5–6", "3×3 @6", "3×4 @7", "4×4 @7.5", "4×3 @8", "3×3 @8", "3×2 @8"] },
  tsq: { n: "Squat test", t: "Squat", test: 1 }, tbp: { n: "Bench test", t: "Bench", test: 1 }, tdl: { n: "Deadlift test", t: "Deadlift", test: 1 }
};
type Acc = [string, string, string];
export const DAY: { t: string; l: string[]; a: Acc[] }[] = [
  { t: "Squat strength", l: ["sq1", "cgb"], a: [["Chest-supported row", "3", "8–12"], ["45° back extension", "3", "10–15"], ["Ab wheel or plank", "3", "8–12 / 30–45 s"], ["Standing calf raise (1 s pause at bottom)", "3", "8–12"]] },
  { t: "Bench strength", l: ["bp2"], a: [["Lat pulldown (neutral)", "3", "10–12"], ["Rear-delt fly", "3", "15–20"], ["Triceps rope pushdown", "3", "10–15"], ["Wrist curl", "3", "15–20"], ["Reverse wrist curl", "2", "15–20"]] },
  { t: "Deadlift strength", l: ["dl3"], a: [["Leg curl", "3", "10–15"], ["DB split squat", "2", "8–10 per leg"], ["Hanging knee raise or cable crunch", "3", "10–15"], ["Farmer's carry", "3", "30–40 m"]] },
  { t: "Volume", l: ["sq4", "bp4"], a: [["Seated cable row", "3", "10–12"], ["Face pull", "3", "15–20"], ["Seated calf raise", "3", "12–20"]] },
  { t: "Bench technique", l: ["pb5"], a: [["Seated DB overhead press", "3", "8–12"], ["Pull-up / assisted", "3", "6–10"], ["DB curl", "3", "10–15"], ["Overhead cable triceps ext.", "3", "10–15"], ["Reverse-grip EZ curl", "3", "10–15"]] },
  { t: "Pull + squat technique", l: ["dl6", "psq"], a: [["Leg press", "3", "10–12"], ["Side plank or Pallof press", "3", "30 s / 10 per side"], ["Standing calf raise", "3", "10–15"], ["Dead hang", "2", "max time"]] }
];
export const W8: Record<number, string | null> = { 0: "Taper: openers", 1: "Taper: bench opener", 2: "Taper: deadlift opener", 3: "Taper: light", 4: null, 5: "Test day" };
export const key = (w: number, d: number) => "w" + w + "-d" + d;
const ymd = (t: Date) => t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
export const today = () => ymd(new Date());
export const dayAgo = (n: number) => { const t = new Date(); t.setDate(t.getDate() - n); return ymd(t) };

// RTS-style chart: % of 1RM depends on reps + reps-in-reserve (10 − RPE).
const PCT = [0, 100, 95.5, 92.2, 89.2, 86.3, 83.7, 81.1, 78.6, 76.2, 73.9, 71.3, 68.0];
export function pct(reps: number, rpe: number) { const n = reps + 10 - rpe; if (!(n >= 1 && n <= 12)) return null; const lo = Math.floor(n), hi = Math.ceil(n); return PCT[lo] + (PCT[hi] - PCT[lo]) * (n - lo) }
export function e1(w: unknown, r: unknown, rpe: unknown) { const p = pct(+(r as number), +(rpe as number)); return +(w as number) > 0 && +(r as number) > 0 && +(rpe as number) >= 5 && p ? +(w as number) / (p / 100) : null }
export const mid = (s: string) => { const m = String(s).split(/[–-]/).map(Number).filter(x => !isNaN(x)); return m.length ? m.reduce((a, b) => a + b) / m.length : null };
export const r25 = (x: number) => Math.round(x / 2.5) * 2.5;

export type SetRow = { r: number; rpe: string; off: number; top: boolean; lab?: string };
// Expand "1×3 @8 → 4×3 −5%" into one row per set.
export function rows(rx: string): SetRow[] {
  const out: SetRow[] = [];
  for (const seg of rx.split("→")) {
    const m = seg.match(/(\d+)×(\d+)(?:\s*@([\d.–-]+))?/); if (!m) continue;
    const off = seg.match(/−(\d+)%/);
    for (let i = 0; i < +m[1]; i++) out.push({ r: +m[2], rpe: m[3] || "", off: off ? +off[1] : 0, top: !off });
  }
  return out;
}
export function lifts(w: number, d: number): string[] | null { if (w === 8) { if (d === 4) return null; if (d === 5) return ["tsq", "tbp", "tdl"]; return DAY[d].l.filter(k => LIFT[k].rx?.[7]) } return DAY[d].l }
export function liftName(k: string, w: number) { return k === "dl6" ? (w <= 3 ? "Romanian deadlift" : "Paused deadlift (below knee)") : LIFT[k].n }
export function accs(w: number, d: number): Acc[] {
  if (w === 8) return d < 2 ? DAY[d].a.filter((_, i) => d === 1 || i !== 1).map(a => [a[0], "2", a[2] + " light"]) : [];
  return DAY[d].a.map(a => [a[0], String(w === 1 ? 2 : w === 7 ? Math.max(1, +a[1] - 1) : w >= 4 && w <= 6 ? +a[1] + 1 : +a[1]), a[2]]);
}

// Stored session shape (localStorage "pl8-log"); must stay compatible with the original app.
export type SetVal = { w?: number | null; r?: number | null; rpe?: number | null };
// w and r ("12/11/10") stay for older backups and the original app; sets holds one row per set.
export type AccVal = { n?: string; w?: number | null; r?: string; sets?: { w: number | null; r: number | null }[] };
export type Session = { week: number; day: number; date: string; dur: number; bw: number; ht: number | null; age: number | null; kcal: number; met: number; metMode: string; notes: string; lifts: Record<string, SetVal[]>; acc: AccVal[]; savedAt: number };
export type Cfg = { bw: number; ht: number | null; age: number | null; met: string };

export function ordered(sessions: Record<string, Session>) { return Object.values(sessions).filter(s => s && s.week).sort((a, b) => a.week - b.week || a.day - b.day) }
const best = (sets: SetVal[]) => Math.max(0, ...sets.map(x => e1(x.w, x.r, x.rpe) || 0));
// Before anything is logged in a new block, the maxes carried over from the last finished block stand in.
const carried = (t: Lift): number | null => { try { const b = JSON.parse(localStorage.getItem("pl8-blocks") || "[]"); return +b.at(-1)?.maxes?.[t] || null } catch { return null } };
export function currentMax(sessions: Record<string, Session>, t: Lift) { let b: number | null = null; for (const s of ordered(sessions)) for (const [k, sets] of Object.entries(s.lifts || {})) if (LIFT[k]?.t === t) { const v = best(sets); if (v) b = v } return b ?? carried(t) }
export function maxHistory(sessions: Record<string, Session>, t: Lift) { const vals: number[] = []; for (const s of ordered(sessions)) for (const [k, sets] of Object.entries(s.lifts || {})) if (LIFT[k]?.t === t) { const v = best(sets); if (v) vals.push(v) } return vals }
export function lastWeight(sessions: Record<string, Session>, k: string) { let w: number | null = null; for (const s of ordered(sessions)) { const x = (s.lifts?.[k] || []).find(x => +(x.w ?? 0) > 0); if (x) w = x.w as number } return w }
export function weekly(sessions: Record<string, Session>) { // best e1RM per lift per week, competition lifts only
  const L: Record<Lift, number[]> = { Squat: [], Bench: [], Deadlift: [] };
  for (const s of ordered(sessions)) for (const [k, sets] of Object.entries(s.lifts || {})) { const t = LIFT[k]?.t; if (!t) continue; const v = best(sets); if (v) L[t][s.week] = Math.max(L[t][s.week] || 0, v) }
  return L;
}
export function bestText(s: Session) { let b = ""; for (const [k, sets] of Object.entries(s.lifts || {})) { const lf = LIFT[k]; if (!lf?.t) continue; const v = best(sets); if (v) b += (b ? ", " : "") + lf.t + " " + Math.round(v) } return b }
// The session after the furthest one logged in the plan (skipping week 8's rest day), even if earlier ones were missed.
export function nextOpen(sessions: Record<string, Session>) {
  const last = ordered(sessions).at(-1); if (!last) return { w: 1, d: 0 };
  let w = last.week, d = last.day + 1; if (d > 5) { w++; d = 0 } if (w === 8 && d === 4) d = 5;
  return w > 8 ? { w: 8, d: 5 } : { w, d };
}
console.assert(nextOpen({}).w === 1 && nextOpen({ a: { week: 2, day: 5 } as Session }).w === 3 && nextOpen({ a: { week: 8, day: 3 } as Session }).d === 5 && nextOpen({ a: { week: 8, day: 5 } as Session }).d === 5, "nextOpen");

// Effort from the lift mix, using 2024 Compendium codes: squat/deadlift-type sets 5.0 (02052),
// bench, upper-body and isolation sets 3.5 (02054). RPE is left out: studies find load and
// proximity to failure change total session energy little; work done and muscle mass drive it.
export const LOWER = new Set(["sq1", "sq4", "dl3", "dl6", "psq", "tsq", "tdl"]);
export const lowAcc = (n: string) => /split squat|leg press|calf|farmer/i.test(n);
export function autoMet(w: number, d: number, L: Record<string, SetVal[]>, A: AccVal[]) {
  const plan = accs(w, d); let lo = 0, up = 0;
  for (const [k, sets] of Object.entries(L)) for (const x of sets) if (+(x.w ?? 0) > 0) LOWER.has(k) ? lo++ : up++;
  A.forEach((a, i) => { if (!plan[i]) return; const n = a?.sets ? a.sets.filter(x => x.w != null || x.r != null).length : a?.w != null || a?.r ? +plan[i][1] : 0; lowAcc(plan[i][0]) ? lo += n : up += n });
  let why = `${lo} lower-body, ${up} upper/accessory sets`;
  if (!lo && !up) { // nothing logged yet: use the day's planned sets
    for (const k of lifts(w, d) || []) { const n = LIFT[k].test ? 3 : rows(LIFT[k].rx![w - 1]).length; LOWER.has(k) ? lo += n : up += n }
    for (const a of plan) lowAcc(a[0]) ? lo += +a[1] : up += +a[1]; why = "from today's planned sets";
  }
  return { met: lo + up ? Math.round((lo * 5 + up * 3.5) / (lo + up) * 10) / 10 : 4, why };
}
// Resting burn per hour. Standard METs assume 1 kcal/kg/h, which overstates it for larger bodies
// (Byrne 2005), so with age and height use revised Harris-Benedict for men (Compendium corrected-MET method).
export function restPerHour(bw: number, h: number, a: number) { return h > 0 && a > 0 ? (88.362 + 13.397 * bw + 4.799 * h - 5.677 * a) / 24 : bw }
export function sessionKcal(met: number, dur: number, bw: number, h: number, a: number) { const r = bw > 0 ? restPerHour(bw, h, a) : 0; return { r, k: dur > 0 && r > 0 ? Math.round(met * r * dur / 60) : 0 } }
