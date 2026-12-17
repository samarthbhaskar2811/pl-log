// Helpers for the Training sheet: last time's numbers, warm-ups, plates, back-offs, volume, past blocks.
import { DAY, DAYS, LIFT, key, ordered, pct, mid, r25, type AccVal, type Lift, type Session, type SetRow, type SetVal } from "./program";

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

// Every logged session, this block's and finished blocks', oldest first by date (plan weeks repeat across blocks).
export function allSessions(S: Record<string, Session>) {
  return [...Object.values(S), ...readBlocks().flatMap(b => Object.values(b?.sessions || {}))].filter(s => s && s.date)
    .sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (+a.savedAt || 0) - (+b.savedAt || 0));
}

// Rep records: the heaviest weight lifted for r reps or more (r = 1–10), from weight × reps alone, so test-day
// singles without an RPE count. "Or more" keeps the table sensible: a 5-rep best also beats your 3-rep best.
export type Rec = { w: number; date: string };
export const TLIFTS: Lift[] = ["Squat", "Bench", "Deadlift"];
const reps = (x: SetVal) => Math.min(10, Math.floor(+(x.r ?? 0)));
export function repRecords(list: Session[]) {
  const R: Record<Lift, (Rec | undefined)[]> = { Squat: [], Bench: [], Deadlift: [] };
  for (const s of list) for (const [k, sets] of Object.entries(s.lifts || {})) {
    const t = LIFT[k]?.t; if (!t) continue;
    for (const x of sets as SetVal[]) { const w = +(x.w ?? 0), r = reps(x); if (w > 0 && r >= 1) for (let i = 1; i <= r; i++) if (w > (R[t][i]?.w ?? 0)) R[t][i] = { w, date: s.date } }
  }
  return R;
}
// Sets in `doc` that beat the records from `prev` at their own rep count ("Squat 150×5"). Nothing counts as a
// record for a lift you had never logged before.
export function newPRs(prev: Session[], doc: Session) {
  const R = repRecords(prev), out = new Map<string, [number, number]>();
  for (const [k, sets] of Object.entries(doc.lifts || {})) {
    const t = LIFT[k]?.t; if (!t || !R[t].some(Boolean)) continue;
    for (const x of sets as SetVal[]) { const w = +(x.w ?? 0), r = reps(x); if (w > 0 && r >= 1 && w > (R[t][r]?.w ?? 0) && w > (out.get(t + r)?.[0] ?? 0)) out.set(t + r, [w, r]) }
  }
  return [...out].map(([tr, [w, r]]) => `${tr.replace(/\d+$/, "")} ${w}×${r}`);
}

// DOTS score (IPF, men's coefficients; bodyweight clamped to 40–210 kg): total × 500 / polynomial in bodyweight.
export function dots(total: number, bw: number) {
  const x = Math.min(210, Math.max(40, bw));
  return total * 500 / (-0.000001093 * x ** 4 + 0.0007391293 * x ** 3 - 0.1918759221 * x ** 2 + 24.0900756 * x - 307.75076);
}

// Swaps for accessories, each in the same movement class as the planned one (so the effort estimate holds).
export const ALT: Record<string, string[]> = {
  "Chest-supported row": ["Seated cable row", "One-arm DB row", "T-bar row"],
  "45° back extension": ["Reverse hyper", "Cable pull-through", "Good morning (light)"],
  "Ab wheel or plank": ["Dead bug", "Cable crunch", "Hanging knee raise"],
  "Standing calf raise (1 s pause at bottom)": ["Seated calf raise", "Leg press calf raise", "Single-leg DB calf raise"],
  "Lat pulldown (neutral)": ["Pull-up / assisted", "Lat pulldown (wide)", "One-arm DB row"],
  "Rear-delt fly": ["Face pull", "Reverse pec deck", "Band pull-apart"],
  "Triceps rope pushdown": ["Overhead cable triceps ext.", "Skull crusher", "Straight-bar pushdown"],
  "Wrist curl": ["DB wrist curl", "Behind-the-back barbell wrist curl"],
  "Reverse wrist curl": ["DB reverse wrist curl", "Reverse-grip EZ curl"],
  "Leg curl": ["Swiss-ball leg curl", "Nordic curl (assisted)", "Romanian deadlift (light)"],
  "DB split squat": ["Reverse lunge", "Walking lunge", "Single-leg leg press"],
  "Hanging knee raise or cable crunch": ["Ab wheel or plank", "Dead bug", "Decline sit-up"],
  "Farmer's carry": ["Suitcase carry", "Trap-bar hold", "Plate pinch hold"],
  "Seated cable row": ["Chest-supported row", "One-arm DB row", "T-bar row"],
  "Face pull": ["Rear-delt fly", "Band pull-apart", "Reverse pec deck"],
  "Seated calf raise": ["Standing calf raise", "Leg press calf raise"],
  "Seated DB overhead press": ["Landmine press", "Machine shoulder press", "Standing barbell press"],
  "Pull-up / assisted": ["Lat pulldown (neutral)", "Lat pulldown (wide)", "One-arm DB row"],
  "DB curl": ["EZ-bar curl", "Cable curl", "Hammer curl"],
  "Overhead cable triceps ext.": ["Triceps rope pushdown", "Skull crusher", "DB overhead triceps ext."],
  "Reverse-grip EZ curl": ["Hammer curl", "DB reverse wrist curl"],
  "Leg press": ["Hack squat", "Belt squat", "Goblet squat"],
  "Side plank or Pallof press": ["Suitcase carry", "Dead bug", "Bird dog"],
  "Standing calf raise": ["Seated calf raise", "Leg press calf raise"],
  "Dead hang": ["Farmer's carry", "Plate pinch hold"],
};
// The exercise for a planned accessory slot: the one saved in this session, else the latest one you chose for
// that slot in an earlier session (so a swap sticks until you switch back), else the plan's.
export function accChoice(S: Record<string, Session>, s: Session | undefined, plan: string) {
  const ok = [plan, ...(ALT[plan] || [])], saved = s?.acc?.find(a => a?.n && ok.includes(a.n))?.n;
  if (s) return saved || plan;
  for (const x of ordered(S).reverse()) { const n = (x.acc || []).find(a => a?.n && ok.includes(a.n))?.n; if (n) return n }
  return plan;
}

// A skipped day this week: walking back from day d, the unlogged days since your last session. Offers the latest
// one's competition lifts (only if they have a prescription this week). Never into week 8's taper.
export function missed(S: Record<string, Session>, w: number, d: number) {
  if (w >= 8 || d === 0) return null;
  const prev = ordered(S).filter(s => s.week < w || (s.week === w && s.day < d)).at(-1);
  if (!prev || prev.week < w - 1) return null;
  for (let x = d - 1; x >= (prev.week === w ? prev.day + 1 : 0); x--) {
    const ks = DAY[x].l.filter(k => LIFT[k].t && LIFT[k].rx?.[w - 1]);
    if (ks.length && !S[key(w, x)]) return { d: x, ks };
  }
  return null;
}

{ // self-checks
  console.assert(JSON.stringify(plates(170)) === JSON.stringify({ out: [25, 25, 25], left: 0 }), "plates 170");
  console.assert(plates(101.25)?.left === 1.25 || plates(101.25)?.left === 0, "plates odd");
  console.assert(warmups(180)[0][0] === 20 && warmups(180).at(-1)![0] < 180, "warmups");
  const R: SetRow[] = [{ r: 3, rpe: "8", off: 0, top: true }, { r: 3, rpe: "", off: 5, top: false }];
  console.assert(backoffs(R, [{ w: "180", r: "3", rpe: "8" }, { w: "", r: "3", rpe: "" }]).w[1] === "170", "backoff plain");
  const hard = backoffs(R, [{ w: "180", r: "3", rpe: "9" }, { w: "", r: "3", rpe: "" }]);
  console.assert(hard.extra > 2 && hard.w[1] === "165", "backoff rpe", hard);
  console.assert(Math.abs(dots(600, 90) - 387.96) < 0.05, "dots", dots(600, 90));
  const sx = (w: number, d: number, date: string, lifts: Record<string, SetVal[]>) => ({ week: w, day: d, date, lifts, acc: [] } as unknown as Session);
  const a = sx(1, 0, "2026-01-01", { sq1: [{ w: 150, r: 5 }] }), b = sx(1, 3, "2026-01-04", { sq4: [{ w: 155, r: 3 }, { w: 140, r: 6 }] });
  const RR = repRecords([a, b]);
  console.assert(RR.Squat[3]?.w === 155 && RR.Squat[5]?.w === 150 && RR.Squat[6]?.w === 140 && !RR.Bench[1], "repRecords", RR);
  console.assert(newPRs([a], b).join() === "Squat 155×3,Squat 140×6" && newPRs([], a).length === 0, "newPRs", newPRs([a], b));
  const M = { "w1-d0": sx(1, 0, "2026-01-01", {}) };
  console.assert(missed(M, 1, 2)?.d === 1 && missed(M, 1, 2)?.ks.join() === "bp2" && missed(M, 1, 1) === null, "missed");
  console.assert(missed({ "w2-d5": sx(2, 5, "x", {}) }, 3, 1)?.ks.join() === "sq1" && missed({ "w7-d4": sx(7, 4, "x", {}) }, 8, 0) === null, "missed weeks");
  console.assert(missed({ "w7-d0": sx(7, 0, "x", {}) }, 8, 2) === null && missed({ "w1-d0": sx(1, 0, "x", {}) }, 1, 5)?.d === 3, "missed w8 / volume");
}
