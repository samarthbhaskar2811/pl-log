// Diet maths and search, ported unchanged from diet.js.
import { BASE, PER, type Food } from "./foods";
import { readLS, writeLS } from "./store";

export type Entry = { id: string; n: string; g: number; ml?: boolean; u?: string; k: number; p: number; c: number; f: number };
// A saved meal ("pl8-meals"): a named group of foods added together, scaled by a portion.
export type Meal = { n: string; items: Omit<Entry, "id">[] };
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
// Includes sessions from finished blocks ("pl8-blocks"), so past days keep their burn after a new block starts.
export function burnByDate(): Record<string, number> {
  const m: Record<string, number> = {};
  for (const s of [readLS<any>("pl8-log", {}).sessions || {}, ...readLS<any[]>("pl8-blocks", []).map(b => b?.sessions || {})].flatMap(S => Object.values(S)) as any[]) if (s?.date) m[s.date] = (m[s.date] || 0) + (+s.kcal || 0);
  return m;
}
export const workoutBurn = (d: string) => burnByDate()[d] || 0;
// Maintenance: revised Harris-Benedict (men) × 1.55 for 6 training days a week.
// Bodyweight: the latest morning weigh-in if you log them, else the one saved with your sessions.
export function body() { const c = readLS<any>("pl8-log", {}).cfg || {}, w = readLS<Record<string, number>>("pl8-bw", {}), d = Object.keys(w).sort().at(-1); return { bw: (d && +w[d]) || +c.bw || 129, ht: +c.ht || 188, age: +c.age || 26 } }
export function maint() { const b = body(); return Math.round((88.362 + 13.397 * b.bw + 4.799 * b.ht - 5.677 * b.age) * 1.55 / 10) * 10 }
export const amount = (g: number, f: { u?: string; ml?: boolean }) => f.u ? `${r1(g)} × ${f.u}` : `${r1(g)} ${f.ml ? "ml" : "g"}`;
export const perText = (f: Food) => f.u ? `${Math.round(f.k / 100)} kcal · P ${r1(f.p / 100)} · C ${r1(f.c / 100)} · F ${r1(f.f / 100)} per ${f.u}` : `${Math.round(f.k)} kcal · P ${r1(f.p)} · C ${r1(f.c)} · F ${r1(f.f)} per 100 ${f.ml ? "ml" : "g"}`;

// Search: every word must appear in the name; your own foods first.
export function search(q: string, mine: Food[]) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length) return [];
  return mine.concat(BASE, PER).filter(f => w.every(x => f.n.toLowerCase().includes(x))).slice(0, 12);
}
// One Open Food Facts product as a Food (per 100 g), or null when it has no usable calories.
function offFood(p: any): Food | null {
  const n = p?.nutriments || {}, k = +n["energy-kcal_100g"];
  if (!p?.product_name || !(k >= 0 && k <= 950)) return null;
  const brand = String([].concat(p.brands || [])[0] || "").replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
  return { n: String(p.product_name).slice(0, 80) + (brand ? " (" + brand.slice(0, 40) + ")" : ""), k, p: num(n.proteins_100g, 100), c: num(n.carbohydrates_100g, 100), f: num(n.fat_100g, 100), sl: +p.serving_quantity > 0 ? "serving" : "", sg: +p.serving_quantity > 0 && +p.serving_quantity < 2000 ? +p.serving_quantity : 0, src: "OFF" };
}
async function getJSON(u: string) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
  const res = await fetch(u, { signal: ctl.signal }); clearTimeout(t);
  if (!res.ok && res.status !== 404) throw new Error("HTTP " + res.status);
  return res.json();
}
export async function searchOnline(q: string): Promise<Food[]> {
  const j = await getJSON("https://search.openfoodfacts.org/search?page_size=15&fields=product_name,brands,nutriments,serving_quantity&q=" + encodeURIComponent(q));
  return (j.hits || []).map(offFood).filter(Boolean).slice(0, 12);
}
// A packaged food by its barcode (EAN/UPC digits), or null when Open Food Facts doesn't have it.
export async function lookupBarcode(code: string): Promise<Food | null> {
  if (!/^\d{6,14}$/.test(code)) return null;
  const j = await getJSON(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_quantity`);
  return j?.status === 1 ? offFood(j.product) : null;
}
// Read a barcode from a photo: the browser's own detector where there is one (Android Chrome), else a decoder
// that loads only when needed (iPhone Safari has no built-in detector).
export async function readBarcode(file: File): Promise<string | null> {
  const BD = (globalThis as any).BarcodeDetector;
  if (BD) { try { const r = await new BD().detect(await createImageBitmap(file)); if (r[0]?.rawValue) return r[0].rawValue } catch { /* fall through to the decoder */ } }
  const { BrowserMultiFormatReader } = await import("@zxing/library");
  const url = URL.createObjectURL(file);
  try { return (await new BrowserMultiFormatReader().decodeFromImageUrl(url)).getText() } catch { return null } finally { URL.revokeObjectURL(url) }
}

// The user's cutting plan, seeded once as saved meals (one serving each) with matching targets.
const PLAN: [string, string, number, number, number, number][] = [
  ["Breakfast", "4 whole eggs, 1 tsp olive oil", 325, 25, 2, 24],
  ["Lunch", "200 g chicken breast, 70 g durum pasta, 200 g carrots, 1 tsp oil", 605, 56, 69, 12],
  ["Pre-workout", "100 g guava, 1 scoop whey", 190, 26, 17, 3],
  ["Dinner", "200 g chicken breast, 70 g durum pasta, 200 g broccoli, 1 tsp oil", 595, 60, 63, 12],
  ["Evening", "1 scoop whey in water", 120, 24, 3, 2],
  ["Isabgol", "2 tbsp isabgol in 2 glasses of water", 30, 0, 8, 0],
];
export function seedPlan() {
  if (readLS("pl8-plan", 0)) return;
  const meals = PLAN.map(([m, n, k, p, c, f]): Meal => ({ n: "Plan: " + m, items: [{ n, g: 1, u: "serving", k, p, c, f }] }));
  const mine = readLS<Meal[]>("pl8-meals", []).filter(x => !meals.some(m => m.n === x.n));
  if (writeLS("pl8-meals", [...mine, ...meals].slice(0, 50)) && writeLS("pl8-diet-tgt", { kcal: 1865, pro: 191, carb: 162 })) writeLS("pl8-plan", 1);
}
