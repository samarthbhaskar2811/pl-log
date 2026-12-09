// Diet maths and search, ported unchanged from diet.js.
import { BASE, PER, type Food } from "./foods";
import { readLS } from "./store";

export type Entry = { id: string; n: string; g: number; ml?: boolean; u?: string; k: number; p: number; c: number; f: number };
export type Tgt = { kcal?: number | null; pro?: number | null; carb?: number | null };
export const r1 = (x: number) => Math.round(x * 10) / 10;
export const num = (v: unknown, max = 5000) => { const x = +(v as number); return isFinite(x) && x >= 0 && x <= max ? x : 0 };

// Cutting plan: 1600 kcal, high protein, low carb; fat fills the remaining calories.
export const defaults = () => ({ kcal: 1600, pro: 180, carb: 40 });
export function targets(tgt: Tgt) {
  const d = defaults(), t = { kcal: +(tgt.kcal ?? 0) || d.kcal, pro: +(tgt.pro ?? 0) || d.pro, carb: +(tgt.carb ?? 0) || d.carb, fat: 0 };
  t.fat = Math.max(0, Math.round((t.kcal - 4 * t.pro - 4 * t.carb) / 9)); return t;
}
export const totals = (list: Entry[]) => list.reduce((a, e) => ({ k: a.k + e.k, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { k: 0, p: 0, c: 0, f: 0 });
// Calories burned in training sessions logged with this date (Training tab estimate).
export const workoutBurn = (d: string) => Object.values(readLS<any>("pl8-log", {}).sessions || {}).filter((s: any) => s && s.date === d).reduce((a: number, s: any) => a + (+s.kcal || 0), 0);
// Maintenance: revised Harris-Benedict (men) × 1.55 for 6 training days a week.
export function body() { const c = readLS<any>("pl8-log", {}).cfg || {}; return { bw: +c.bw || 129, ht: +c.ht || 188, age: +c.age || 26 } }
export function maint() { const b = body(); return Math.round((88.362 + 13.397 * b.bw + 4.799 * b.ht - 5.677 * b.age) * 1.55 / 10) * 10 }
export const amount = (g: number, f: { u?: string; ml?: boolean }) => f.u ? `${r1(g)} × ${f.u}` : `${r1(g)} ${f.ml ? "ml" : "g"}`;
export const perText = (f: Food) => f.u ? `${Math.round(f.k / 100)} kcal · P ${r1(f.p / 100)} · C ${r1(f.c / 100)} · F ${r1(f.f / 100)} per ${f.u}` : `${Math.round(f.k)} kcal · P ${r1(f.p)} · C ${r1(f.c)} · F ${r1(f.f)} per 100 ${f.ml ? "ml" : "g"}`;

// Search: every word must appear in the name; your own foods first.
export function search(q: string, mine: Food[]) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length) return [];
  return mine.concat(BASE, PER).filter(f => w.every(x => f.n.toLowerCase().includes(x))).slice(0, 12);
}
export async function searchOnline(q: string): Promise<Food[]> {
  const u = "https://search.openfoodfacts.org/search?page_size=15&fields=product_name,brands,nutriments,serving_quantity&q=" + encodeURIComponent(q);
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  const res = await fetch(u, { signal: ctl.signal }); clearTimeout(t);
  if (!res.ok) throw new Error("HTTP " + res.status);
  const j = await res.json();
  return (j.hits || []).map((p: any) => {
    const n = p.nutriments || {}, k = +n["energy-kcal_100g"];
    if (!p.product_name || !(k >= 0 && k <= 950)) return null;
    const brand = String([].concat(p.brands || [])[0] || "").replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
    return { n: String(p.product_name).slice(0, 80) + (brand ? " (" + brand.slice(0, 40) + ")" : ""), k, p: num(n.proteins_100g, 100), c: num(n.carbohydrates_100g, 100), f: num(n.fat_100g, 100), sl: +p.serving_quantity > 0 ? "serving" : "", sg: +p.serving_quantity > 0 && +p.serving_quantity < 2000 ? +p.serving_quantity : 0, src: "OFF" };
  }).filter(Boolean).slice(0, 12);
}
