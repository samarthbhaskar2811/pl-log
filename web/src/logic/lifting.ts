// Helpers for the Training sheet: last time's numbers, warm-ups, plates, back-offs, volume, past blocks.
import { DAYS, LIFT, ordered, pct, mid, r25, type AccVal, type Lift, type Session, type SetRow, type SetVal } from "./program";

const done = (x: { w?: number | null; r?: number | null }) => +(x.w ?? 0) > 0 || +(x.r ?? 0) > 0;
const before = (s: Session, w: number, d: number) => s.week < w || (s.week === w && s.day < d);
const fmt = (x: { w?: number | null; r?: number | null; rpe?: number | null }) => `${x.w ?? "—"}×${x.r ?? "—"}${x.rpe ? " @" + x.rpe : ""}`;

// The most recent earlier session that did this lift (by its key) or accessory (by its name; indexes shift in week 8).
export function lastLift(S: Record<string, Session>, w: number, d: number, k: string) {
  const s = ordered(S).filter(s => before(s, w, d) && (s.lifts?.[k] || []).some(done)).at(-1);
  return s ? `W${s.week} ${DAYS[s.day]}: ${s.lifts[k].filter(done).map(fmt).join(", ")}` : null;
}
export const accRows = (v: AccVal) => v.sets ?? (v.r || "").split(/[/,\s]+/).filter(Boolean).map(r => ({ w: v.w ?? null, r: +r || null }));
export function lastAcc(S: Record<string, Session>, w: number, d: number, name: string, range: string) {
  for (const s of ordered(S).filter(s => before(s, w, d)).reverse()) {
    const v = (s.acc || []).find(a => a?.n === name), sets = v ? accRows(v).filter(done) : [];
    if (!sets.length) continue;
    // "Go heavier" only for plain rep ranges like 10–12, not times or distances.
    const m = /^(\d+)\s*[–-]\s*(\d+)$/.exec(range.trim()), top = m ? +m[2] : 0;
    return { text: `W${s.week} ${DAYS[s.day]}: ${sets.map(fmt).join(", ")}`, heavier: !!top && sets.every(x => +(x.r ?? 0) >= top) };
  }
  return null;
}

// Warm-up ladder up to a top set: bar, then about 40/60/75/85/92% (heavier sets get more steps).
export function warmups(top: number) {
  if (!(top > 40)) return [];
  const steps: [number, number][] = [[0, 10], [.4, 5], [.6, 3], [.75, 2], [.85, 1]]; if (top >= 140) steps.push([.92, 1]);
  return steps.map(([p, r]) => [p ? Math.max(20, r25(top * p)) : 20, r] as [number, number]).filter(([kg], i, a) => i === 0 || kg > a[i - 1][0]);
}

// Plates per side on a 20 kg bar, heaviest first, from 25/20/15/10/5/2.5/1.25 kg plates.
export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
export function plates(kg: number) {
  let side = (kg - 20) / 2; if (!(side >= 0)) return null;
  const out: number[] = []; for (const p of PLATES) while (side >= p - 1e-9) { out.push(p); side -= p }
  return { out, left: Math.round(side * 2 * 100) / 100 };
}

// Back-off weights from the heaviest top set. When the top set felt harder than planned, the drop grows by the
// load-chart gap between the planned and logged RPE (e.g. 3 reps at RPE 9 instead of 8: about 3.3% more).
export function backoffs(R: SetRow[], rows: { w: string; r: string; rpe: string }[]) {
  const tops = rows.map((x, i) => ({ x, i })).filter(({ i }) => R[i]?.top && !R[i]?.off), best = tops.reduce((a, b) => +b.x.w > +(a?.x.w ?? 0) ? b : a, null as null | typeof tops[0]);
  const base = best ? +best.x.w || 0 : 0;
  let extra = 0;
  if (best && +best.x.rpe) {
    const plan = mid(R[best.i].rpe), reps = +best.x.r || R[best.i].r, a = plan ? pct(reps, plan) : null, b = pct(reps, +best.x.rpe);
    if (plan && a && b && +best.x.rpe > plan) extra = (1 - a / b) * 100;
  }
  return { extra, w: R.map(r => r.off && base ? String(r25(base * (1 - (r.off + extra) / 100))) : "") };
}

// Weekly tonnage (kg × reps) for the competition lifts.
export function tonnage(S: Record<string, Session>) {
  const T: Record<Lift, number[]> = { Squat: [], Bench: [], Deadlift: [] };
  for (const s of ordered(S)) for (const [k, sets] of Object.entries(s.lifts || {})) { const t = LIFT[k]?.t; if (!t) continue; T[t][s.week] = (T[t][s.week] || 0) + (sets as SetVal[]).reduce((a, x) => a + (+(x.w ?? 0)) * (+(x.r ?? 0)), 0) }
  return T;
}

// Finished 8-week blocks ("pl8-blocks"), newest last. Their sessions still count in Diet's burn for their dates.
export type Block = { started: string; ended: string; sessions: Record<string, Session>; maxes: Partial<Record<Lift, number>> };
export const readBlocks = (): Block[] => { try { return JSON.parse(localStorage.getItem("pl8-blocks") || "[]") || [] } catch { return [] } };
// Maxes to carry into a new block: the heaviest test-day attempt (often logged without RPE), else the best e1RM.
export function blockMaxes(S: Record<string, Session>, e1max: (t: Lift) => number | null) {
  const m: Partial<Record<Lift, number>> = {};
  for (const t of ["Squat", "Bench", "Deadlift"] as Lift[]) {
    const test = Math.max(0, ...ordered(S).flatMap(s => Object.entries(s.lifts || {}).filter(([k]) => LIFT[k]?.t === t && LIFT[k]?.test).flatMap(([, sets]) => (sets as SetVal[]).filter(x => +(x.r ?? 0) >= 1).map(x => +(x.w ?? 0)))));
    const v = test || e1max(t); if (v) m[t] = Math.round(v);
  }
  return m;
}

{ // self-checks
  console.assert(JSON.stringify(plates(170)) === JSON.stringify({ out: [25, 25, 25], left: 0 }), "plates 170");
  console.assert(plates(101.25)?.left === 1.25 || plates(101.25)?.left === 0, "plates odd");
  console.assert(warmups(180)[0][0] === 20 && warmups(180).at(-1)![0] < 180, "warmups");
  const R: SetRow[] = [{ r: 3, rpe: "8", off: 0, top: true }, { r: 3, rpe: "", off: 5, top: false }];
  console.assert(backoffs(R, [{ w: "180", r: "3", rpe: "8" }, { w: "", r: "3", rpe: "" }]).w[1] === "170", "backoff plain");
  const hard = backoffs(R, [{ w: "180", r: "3", rpe: "9" }, { w: "", r: "3", rpe: "" }]);
  console.assert(hard.extra > 2 && hard.w[1] === "165", "backoff rpe", hard);
}
