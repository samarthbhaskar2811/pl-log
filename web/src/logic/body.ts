// Morning weigh-ins ("pl8-bw": { "2026-12-17": 128.4 }) and the burn they imply.
import { readLS, writeLS } from "./store";

export type Weighins = Record<string, number>;
export const readBw = () => readLS<Weighins>("pl8-bw", {});
export const writeBw = (w: Weighins) => writeLS("pl8-bw", w);
export const latestBw = (w: Weighins = readBw()) => { const d = Object.keys(w).sort().at(-1); return d ? w[d] : null };

const DAY = 864e5, t = (d: string) => Date.parse(d + "T12:00:00");
export const addDays = (d: string, n: number) => new Date(t(d) + n * DAY).toISOString().slice(0, 10);

// Smoothed trend: each day moves 10% of the way toward that morning's weight, so water swings average out.
export function trend(w: Weighins) {
  const out: [string, number, number][] = []; let e: number | null = null;
  for (const d of Object.keys(w).sort()) { e = e == null ? w[d] : e + 0.1 * (w[d] - e); out.push([d, w[d], e]) }
  return out;
}

// Real daily burn from the last 28 days: what you ate on average, plus the energy in the weight you lost
// (7700 kcal per kg, from the least-squares slope of the weigh-ins). Needs enough data to mean anything.
export function realBurn(w: Weighins, eaten: (d: string) => number | null, end: string) {
  const from = addDays(end, -27), days = Object.keys(w).filter(d => d >= from && d <= end).sort();
  if (days.length < 2) return { need: `Weigh in on at least 10 mornings over 2 weeks (${days.length} so far).` };
  const span = (t(days.at(-1)!) - t(days[0])) / DAY + 1;
  let logged = 0, kcal = 0;
  for (let d = days[0]; d <= days.at(-1)!; d = addDays(d, 1)) { const k = eaten(d); if (k != null) { logged++; kcal += k } }
  if (span < 14 || days.length < 10) return { need: `Needs 2 weeks with 10 or more weigh-ins: ${days.length} weigh-ins over ${Math.round(span)} days so far.` };
  if (logged / span < 0.8) return { need: `Log your food on most days: ${logged} of ${Math.round(span)} days logged (needs 80%).` };
  const xs = days.map(d => (t(d) - t(days[0])) / DAY), ys = days.map(d => w[d]), mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  const intake = kcal / logged;
  return { burn: Math.round((intake - slope * 7700) / 10) * 10, intake: Math.round(intake), perWeek: slope * 7, days: Math.round(span), logged };
}

{ // self-check: 2000 kcal a day while losing 0.1 kg a day means a burn of 2770
  const w: Weighins = {}; for (let i = 0; i < 21; i++) w[addDays("2026-01-01", i)] = 130 - 0.1 * i;
  const r = realBurn(w, () => 2000, "2026-01-21");
  console.assert("burn" in r && r.burn === 2770, "realBurn", r);
  console.assert("need" in realBurn(w, d => d < "2026-01-10" ? 2000 : null, "2026-01-21"), "realBurn coverage");
}
