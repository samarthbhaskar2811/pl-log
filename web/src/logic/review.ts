// Weekly check-in and consistency streaks.
import { addDays } from "./body";

export const monday = (d: string) => addDays(d, -((new Date(d + "T12:00").getDay() + 6) % 7));
// The week to review: this Mon–Sun on a Sunday, otherwise the last full Mon–Sun.
export function reviewWeek(td: string) { const m = monday(td), sun = addDays(m, 6); return sun === td ? { from: m, to: td } : { from: addDays(m, -7), to: addDays(m, -1) } }

// Days in a row with `has`, ending today, or yesterday while today is still empty.
export function streak(has: (d: string) => boolean, td: string) { let d = has(td) ? td : addDays(td, -1), n = 0; while (has(d) && n < 3660) { n++; d = addDays(d, -1) } return n }

export type WeekFacts = {
  weighins: number; change: number | null; bw: number; early: boolean; // trend change over the week (kg), first 3 weeks of weigh-ins
  logged: number; avg: number; goal: number; target: number; // food days logged, average kcal eaten, average daily goal incl. burns, base target
  proDays: number; sessions: number;
};
// One suggestion, most important first. The base target is already a deep deficit, so this never says to eat
// below it: "eat less" only ever means "get back to your target".
export function advise(x: WeekFacts): { text: string; kcal?: number } {
  if (x.weighins < 4) return { text: `Weigh in on at least 4 mornings this week (${x.weighins} last week), so the next check-in can judge your rate of loss.` };
  if (x.logged < 4) return { text: `Log your food on most days (${x.logged} of 7 last week). Without it the check-in can't tell why your weight moved.` };
  const pct = -(x.change ?? 0) / x.bw * 100, lost = (-(x.change ?? 0)).toFixed(1);
  if (pct > 1) return x.early
    ? { text: `You lost ${lost} kg (${pct.toFixed(1)}% of bodyweight). In the first 2–3 weeks of low-carb much of that is water, so keep everything the same for another week.` }
    : { text: `You lost ${lost} kg (${pct.toFixed(1)}% of bodyweight), faster than the 0.5–1% a week that protects strength. Eat about 200 kcal more a day.`, kcal: x.target + 200 };
  if (pct < 0.25) return x.avg > x.goal + 100
    ? { text: `Your weight barely moved and you averaged ${Math.round(x.avg)} kcal against a goal of about ${Math.round(x.goal)}. Get back to your target before changing anything else.` }
    : { text: "Your weight barely moved while you were on target. Check your logging for a week (cooking oil, sauces, drinks, bites) before eating less." };
  if (x.proDays < Math.min(5, x.logged)) return { text: `You hit your protein target on ${x.proDays} days. Add a shake or an extra portion of chicken or paneer to reach it every day: it protects muscle on a cut.` };
  if (x.sessions < 5) return { text: `You trained ${x.sessions} times. Aim for all 6 planned sessions; if one gets missed, move its main lift into the next day.` };
  return { text: `On track: down ${lost} kg (${pct.toFixed(1)}% of bodyweight), protein hit and training done. Keep everything the same.` };
}

{ // self-checks
  console.assert(monday("2026-12-17") === "2026-12-14" && monday("2026-12-20") === "2026-12-14", "monday");
  console.assert(reviewWeek("2026-12-20").to === "2026-12-20" && reviewWeek("2026-12-17").to === "2026-12-13", "reviewWeek");
  const S = new Set(["2026-12-15", "2026-12-16"]);
  console.assert(streak(d => S.has(d), "2026-12-17") === 2 && streak(d => S.has(d), "2026-12-16") === 2 && streak(() => false, "2026-12-17") === 0, "streak");
  const base: WeekFacts = { weighins: 7, change: -1.0, bw: 128, early: false, logged: 7, avg: 1600, goal: 2100, target: 1600, proDays: 7, sessions: 6 };
  console.assert(advise(base).text.startsWith("On track") && advise({ ...base, change: -2 }).kcal === 1800 && !advise({ ...base, change: -2, early: true }).kcal, "advise fast");
  console.assert(!advise({ ...base, change: 0 }).kcal && advise({ ...base, change: 0, avg: 2400 }).text.includes("Get back") && advise({ ...base, weighins: 2 }).text.startsWith("Weigh"), "advise flat");
}
