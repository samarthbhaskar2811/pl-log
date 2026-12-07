// Diet tracker: search foods, log amounts, see daily calories and macros against targets.
// Built-in values are per 100 g (or 100 ml for drinks), rounded from USDA FoodData Central.
// Online search uses Open Food Facts for packaged foods. Data stays on this device.
{
// [name, kcal, protein, carbs, fat, serving label, serving grams, liquid?]
const BASE = [
  ["Chicken breast, cooked", 165, 31, 0, 3.6, "piece", 120],
  ["Chicken breast, raw", 120, 22.5, 0, 2.6, "piece", 170],
  ["Chicken thigh, cooked, skinless", 179, 24.8, 0, 8.2, "thigh", 80],
  ["Turkey breast, cooked", 135, 30, 0, 0.7, "slice", 28],
  ["Beef mince 85% lean, cooked", 250, 25.9, 0, 15.4, "portion", 100],
  ["Beef sirloin steak, lean, cooked", 196, 30, 0, 8, "steak", 170],
  ["Bacon, cooked", 541, 37, 1.4, 42, "slice", 8],
  ["Salmon, cooked", 206, 22, 0, 12.4, "fillet", 150],
  ["Tuna, canned in water, drained", 116, 25.5, 0, 0.8, "can", 120],
  ["White fish (cod), cooked", 105, 22.8, 0, 0.9, "fillet", 150],
  ["Prawns / shrimp, cooked", 99, 24, 0.2, 0.3, "portion", 100],
  ["Egg, whole", 143, 12.6, 0.7, 9.5, "egg", 50],
  ["Egg white", 52, 10.9, 0.7, 0.2, "white", 33],
  ["Paneer", 265, 18.3, 1.2, 20.8, "portion", 100],
  ["Tofu, firm", 144, 17.3, 2.8, 8.7, "portion", 100],
  ["Soya chunks, dry", 345, 52, 33, 0.5, "portion", 50],
  ["Whey protein powder", 400, 80, 8, 6, "scoop", 30],
  ["Greek yogurt, non-fat", 59, 10.3, 3.6, 0.4, "pot", 170],
  ["Greek yogurt, full-fat", 97, 9, 4, 5, "pot", 170],
  ["Plain yogurt / curd, whole milk", 61, 3.5, 4.7, 3.3, "bowl", 150],
  ["Cottage cheese, low-fat", 84, 11, 4.3, 2.3, "cup", 225],
  ["Cheddar cheese", 403, 24.9, 1.3, 33.1, "slice", 20],
  ["Milk, whole", 61, 3.2, 4.8, 3.3, "glass", 250, 1],
  ["Milk, skimmed", 34, 3.4, 5, 0.1, "glass", 250, 1],
  ["Lentils / dal, cooked", 116, 9, 20.1, 0.4, "bowl", 200],
  ["Chickpeas, cooked", 164, 8.9, 27.4, 2.6, "bowl", 165],
  ["Kidney beans / rajma, cooked", 127, 8.7, 22.8, 0.5, "bowl", 180],
  ["Mung bean sprouts", 30, 3, 5.9, 0.2, "cup", 100],
  ["Hummus", 166, 7.9, 14.3, 9.6, "tbsp", 15],
  ["White rice, cooked", 130, 2.7, 28.2, 0.3, "cup", 158],
  ["Brown rice, cooked", 112, 2.3, 23.5, 0.8, "cup", 195],
  ["Quinoa, cooked", 120, 4.4, 21.3, 1.9, "cup", 185],
  ["Oats, dry", 389, 16.9, 66.3, 6.9, "serving", 40],
  ["Roti / chapati, whole wheat", 297, 9.8, 46.4, 7.5, "roti", 40],
  ["Bread, white", 266, 7.6, 49.4, 3.3, "slice", 28],
  ["Bread, whole wheat", 252, 12.4, 42.7, 3.5, "slice", 32],
  ["Pasta, cooked", 158, 5.8, 30.9, 0.9, "cup", 140],
  ["Potato, boiled", 87, 1.9, 20.1, 0.1, "medium", 170],
  ["Sweet potato, baked", 90, 2, 20.7, 0.2, "medium", 130],
  ["Sweetcorn, boiled", 96, 3.4, 21, 1.5, "cob", 90],
  ["Cornflakes", 357, 7.5, 84, 0.4, "bowl", 30],
  ["Banana", 89, 1.1, 22.8, 0.3, "medium", 118],
  ["Apple", 52, 0.3, 13.8, 0.2, "medium", 182],
  ["Orange", 47, 0.9, 11.8, 0.1, "medium", 130],
  ["Mango", 60, 0.8, 15, 0.4, "cup sliced", 165],
  ["Grapes", 69, 0.7, 18.1, 0.2, "cup", 150],
  ["Dates", 277, 1.8, 75, 0.2, "date", 24],
  ["Raisins", 299, 3.1, 79.2, 0.5, "handful", 30],
  ["Avocado", 160, 2, 8.5, 14.7, "half", 100],
  ["Broccoli", 35, 2.4, 7.2, 0.4, "cup", 90],
  ["Spinach", 23, 2.9, 3.6, 0.4, "cup", 30],
  ["Lettuce / salad leaves", 15, 1.4, 2.9, 0.2, "bowl", 50],
  ["Tomato", 18, 0.9, 3.9, 0.2, "medium", 123],
  ["Onion", 40, 1.1, 9.3, 0.1, "medium", 110],
  ["Carrot", 41, 0.9, 9.6, 0.2, "medium", 61],
  ["Cucumber", 15, 0.7, 3.6, 0.1, "half", 150],
  ["Green peas, cooked", 84, 5.4, 15.6, 0.2, "cup", 160],
  ["Peanut butter", 588, 25, 20, 50, "tbsp", 16],
  ["Peanuts", 567, 25.8, 16.1, 49.2, "handful", 30],
  ["Almonds", 579, 21.2, 21.6, 49.9, "handful", 28],
  ["Cashews", 553, 18.2, 30.2, 43.9, "handful", 28],
  ["Walnuts", 654, 15.2, 13.7, 65.2, "handful", 28],
  ["Olive oil", 884, 0, 0, 100, "tbsp", 13.5],
  ["Cooking oil (any)", 884, 0, 0, 100, "tbsp", 13.5],
  ["Ghee", 900, 0, 0, 99.5, "tsp", 5],
  ["Butter", 717, 0.9, 0.1, 81.1, "tbsp", 14],
  ["Mayonnaise", 680, 1, 0.6, 75, "tbsp", 14],
  ["Honey", 304, 0.3, 82.4, 0, "tbsp", 21],
  ["Jam", 278, 0.4, 68.9, 0.1, "tbsp", 20],
  ["Sugar", 387, 0, 100, 0, "tsp", 4],
  ["Dark chocolate 70–85%", 598, 7.8, 45.9, 42.6, "square", 10],
  ["Milk chocolate", 535, 7.6, 59.4, 29.7, "bar", 45],
  ["Pizza, cheese", 266, 11.4, 33.3, 9.7, "slice", 107],
  ["French fries", 312, 3.4, 41, 15, "medium", 117],
  ["Orange juice", 45, 0.7, 10.4, 0.2, "glass", 250, 1],
  ["Cola", 42, 0, 10.6, 0, "can", 330, 1],
  ["Beer", 43, 0.5, 3.6, 0, "bottle", 330, 1],
  ["Coconut water", 19, 0.7, 3.7, 0.2, "glass", 250, 1]
].map(a => ({ n: a[0], k: a[1], p: a[2], c: a[3], f: a[4], sl: a[5], sg: a[6], ml: !!a[7], src: "USDA" }));

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => { const t = new Date(); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0") };
const r1 = x => Math.round(x * 10) / 10;
const num = (v, max = 5000) => { const x = +v; return isFinite(x) && x >= 0 && x <= max ? x : 0 };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };

let log = load("pl8-diet", {});        // { "YYYY-MM-DD": [{id,n,g,k,p,c,f}] }
let mine = load("pl8-foods", []);      // custom and saved online foods, same shape as BASE
let tgt = load("pl8-diet-tgt", {});    // { kcal, pro }
let day = today(), pick = null, unit = "g";

// Maintenance: revised Harris-Benedict (men) × 1.55 for 6 training days a week.
function body() { const c = load("pl8-log", {}).cfg || {}; return { bw: +c.bw || 129, ht: +c.ht || 188, age: +c.age || 26 } }
function maint() { const b = body(); return Math.round((88.362 + 13.397 * b.bw + 4.799 * b.ht - 5.677 * b.age) * 1.55 / 10) * 10 }

const root = $("dietView");
root.innerHTML = `
<header class="band"><div class="wrap">
  <h1>Diet</h1>
  <p>Add what you eat; calories and macros are worked out from the food database.</p>
  <div class="two" style="margin-top:16px;max-width:420px"><label style="color:inherit">Day<input id="dDay" type="date"></label></div>
</div></header>
<main class="band"><div class="wrap">
  <div class="dtot" id="dTot"></div>
  <h2 style="margin-top:32px">Add food</h2>
  <label class="vh" for="dQ">Search foods</label>
  <input id="dQ" type="search" placeholder="Search: chicken, rice, eggs, whey…" autocomplete="off" style="margin-top:10px">
  <div id="dRes" class="dres"></div>
  <div id="dPick"></div>
  <div class="actions"><button class="btn" id="dOnline">Search packaged foods online</button><button class="btn" id="dNew">Create a food</button></div>
  <div id="dForm"></div>
  <div class="status" id="dMsg"></div>
  <h2 style="margin-top:32px">Eaten <span id="dDayLbl" style="color:var(--mute);font-size:20px"></span></h2>
  <div id="dList"></div>
  <h2 style="margin-top:40px">Targets</h2>
  <div class="two" style="max-width:420px;margin-top:10px">
    <label>Calories (kcal)<input id="tK" type="number" inputmode="numeric" min="0" step="50"></label>
    <label>Protein (g)<input id="tP" type="number" inputmode="numeric" min="0" step="5"></label>
  </div>
  <p class="note" id="tNote"></p>
</div></main>`;

function defaults() { const bw = body().bw; return { kcal: maint(), pro: Math.round(bw * 2) } }
function targets() { const d = defaults(); return { kcal: +tgt.kcal || d.kcal, pro: +tgt.pro || d.pro } }

function totals(list) { return list.reduce((a, e) => ({ k: a.k + e.k, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { k: 0, p: 0, c: 0, f: 0 }) }
function bar(label, val, goal, unitTxt, color) {
  const pct = goal ? Math.min(100, val / goal * 100) : 0;
  return `<div class="dbar"><div class="dbl"><span>${label}</span><b>${Math.round(val)}${goal ? " / " + goal : ""} ${unitTxt}</b></div><div class="dtr"><i style="width:${pct}%;background:${color}"></i></div></div>`;
}
function renderTotals() {
  const t = totals(log[day] || []), g = targets(), kc = t.k || 1;
  $("dTot").innerHTML = `<div class="dbig"><span class="kcal" style="font-size:clamp(48px,8vw,72px)">${Math.round(t.k)}<small>kcal</small></span><span class="f">${t.k >= g.kcal ? "Target reached" : Math.round(g.kcal - t.k) + " kcal left of " + g.kcal}</span></div>` +
    bar("Calories", t.k, g.kcal, "kcal", "var(--red)") + bar("Protein", t.p, g.pro, "g", "var(--blue)") +
    bar("Carbs", t.c, 0, `g · ${Math.round(t.c * 4 / kc * 100)}% of kcal`, "var(--mute)") + bar("Fat", t.f, 0, `g · ${Math.round(t.f * 9 / kc * 100)}% of kcal`, "var(--mute)");
}
function renderList() {
  const L = log[day] || [];
  $("dDayLbl").textContent = day === today() ? "today" : day;
  $("dList").innerHTML = L.length ? `<table class="hist"><thead><tr><th>Food</th><th class="r">Amount</th><th class="r">kcal</th><th class="r">P</th><th class="r">C</th><th class="r">F</th><th></th></tr></thead><tbody>${L.map(e => `<tr><td>${esc(e.n)}</td><td class="r">${r1(e.g)} ${e.ml ? "ml" : "g"}</td><td class="r">${Math.round(e.k)}</td><td class="r">${r1(e.p)}</td><td class="r">${r1(e.c)}</td><td class="r">${r1(e.f)}</td><td class="r"><button class="btn add" data-rm="${esc(e.id)}" aria-label="Remove ${esc(e.n)}">✕</button></td></tr>`).join("")}</tbody></table>`
    : `<p style="color:var(--mute)">Nothing logged for this day yet.</p>`;
}
function renderTargets() {
  const d = defaults(), b = body();
  $("tK").placeholder = d.kcal; $("tP").placeholder = d.pro; $("tK").value = tgt.kcal || ""; $("tP").value = tgt.pro || "";
  $("tNote").textContent = `Defaults come from your training profile (${b.bw} kg, ${b.ht} cm, age ${b.age}). Calories: maintenance from the revised Harris-Benedict equation × 1.55 for six training days a week; your program says to eat at least maintenance during this block. Protein: 2.0 g/kg, inside the program's 1.6–2.2 g/kg range (${Math.round(b.bw * 1.6)}–${Math.round(b.bw * 2.2)} g). Leave a box empty to use the default.`;
}
function render() { $("dDay").value = day; renderTotals(); renderList(); renderTargets() }

// Search: every word must appear in the name; your own foods first.
function search(q) {
  const w = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length) return [];
  return mine.concat(BASE).filter(f => w.every(x => f.n.toLowerCase().includes(x))).slice(0, 8);
}
function showResults(list, online) {
  $("dRes").innerHTML = list.map((f, i) => `<button class="dopt" data-i="${i}"><span>${esc(f.n)}</span><small>${Math.round(f.k)} kcal · P ${r1(f.p)} · C ${r1(f.c)} · F ${r1(f.f)} per 100 ${f.ml ? "ml" : "g"}${online ? " · Open Food Facts" : f.src === "you" ? " · yours" : ""}</small></button>`).join("");
  $("dRes")._list = list;
}
function choose(f) {
  pick = f; unit = f.sg ? "s" : "g"; $("dRes").innerHTML = ""; $("dQ").value = "";
  $("dPick").innerHTML = `<div class="dpick"><h3>${esc(f.n)}</h3>
    <div class="two" style="margin-top:10px"><label>Amount<input id="pAmt" type="number" inputmode="decimal" min="0" step="0.5" value="${f.sg ? 1 : 100}"></label>
    <label>Unit<select id="pUnit">${f.sg ? `<option value="s">${esc(f.sl || "serving")} (${r1(f.sg)} ${f.ml ? "ml" : "g"})</option>` : ""}<option value="g">${f.ml ? "ml" : "grams"}</option></select></label></div>
    <p class="f" id="pPrev" style="margin:10px 0 0"></p>
    <div class="actions"><button class="btn go" id="pAdd">Add to ${day === today() ? "today" : day}</button><button class="btn" id="pX">Cancel</button></div></div>`;
  preview(); $("pAmt").focus();
}
function grams() { const a = num($("pAmt").value); return $("pUnit").value === "s" ? a * pick.sg : a }
function preview() { const g = grams(), m = g / 100; $("pPrev").textContent = `${r1(g)} ${pick.ml ? "ml" : "g"}: ${Math.round(pick.k * m)} kcal · protein ${r1(pick.p * m)} g · carbs ${r1(pick.c * m)} g · fat ${r1(pick.f * m)} g` }
function addPicked() {
  const g = grams(); if (!(g > 0)) { msg("Enter an amount above zero."); return }
  const m = g / 100, e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: pick.n, g, ml: pick.ml, k: pick.k * m, p: pick.p * m, c: pick.c * m, f: pick.f * m };
  (log[day] ??= []).push(e);
  if (pick.src === "OFF" && !mine.some(x => x.n === pick.n)) { mine.unshift({ ...pick, src: "you" }); mine = mine.slice(0, 200); store("pl8-foods", mine) }
  if (!store("pl8-diet", log)) msg("Phone storage is full; this entry may not be kept."); else msg(`Added ${pick.n}.`);
  pick = null; $("dPick").innerHTML = ""; render();
}
const msg = t => $("dMsg").textContent = t;

async function online() {
  const q = $("dQ").value.trim(); if (!q) { msg("Type a food or brand name first."); $("dQ").focus(); return }
  if (!navigator.onLine) { msg("You're offline. Online search needs a connection."); return }
  msg("Searching Open Food Facts…");
  try {
    const u = "https://search.openfoodfacts.org/search?page_size=15&fields=product_name,brands,nutriments,serving_quantity&q=" + encodeURIComponent(q);
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    const res = await fetch(u, { signal: ctl.signal }); clearTimeout(t);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const j = await res.json();
    const list = (j.hits || []).map(p => {
      const n = p.nutriments || {}, k = +n["energy-kcal_100g"];
      if (!p.product_name || !(k >= 0 && k <= 950)) return null;
      const brand = String([].concat(p.brands || [])[0] || "").replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
      return { n: String(p.product_name).slice(0, 80) + (brand ? " (" + brand.slice(0, 40) + ")" : ""), k, p: num(n.proteins_100g, 100), c: num(n.carbohydrates_100g, 100), f: num(n.fat_100g, 100), sl: +p.serving_quantity > 0 ? "serving" : "", sg: +p.serving_quantity > 0 && +p.serving_quantity < 2000 ? +p.serving_quantity : 0, src: "OFF" };
    }).filter(Boolean).slice(0, 8);
    showResults(list, true);
    msg(list.length ? "Results from Open Food Facts, a crowd-sourced database: check them against the label." : "No matches online. Try a brand name, or create the food yourself.");
  } catch (e) { msg("Online search failed. Check your connection, or create the food yourself.") }
}
function newForm() {
  $("dForm").innerHTML = `<div class="dpick"><h3>Create a food</h3><p class="f" style="margin:4px 0 10px">Copy the values per 100 g from the label.</p>
    <label>Name<input id="nN" type="text" maxlength="80"></label>
    <div class="two" style="margin-top:10px"><label>kcal per 100 g<input id="nK" type="number" inputmode="decimal" min="0"></label><label>Protein g<input id="nP" type="number" inputmode="decimal" min="0"></label>
    <label>Carbs g<input id="nC" type="number" inputmode="decimal" min="0"></label><label>Fat g<input id="nF" type="number" inputmode="decimal" min="0"></label>
    <label>Serving name (optional)<input id="nSl" type="text" maxlength="20" placeholder="bar, scoop"></label><label>Serving size g<input id="nSg" type="number" inputmode="decimal" min="0"></label></div>
    <div class="actions"><button class="btn go" id="nSave">Save food</button><button class="btn" id="nX">Cancel</button></div></div>`;
  $("nN").value = $("dQ").value.trim(); $("nN").focus();
}
function saveNew() {
  const n = $("nN").value.trim(), k = num($("nK").value, 950);
  if (!n || !(k > 0 || num($("nP").value) > 0)) { msg("Give the food a name and its calories per 100 g."); return }
  const sg = num($("nSg").value, 2000), f = { n, k, p: num($("nP").value, 100), c: num($("nC").value, 100), f: num($("nF").value, 100), sl: sg ? $("nSl").value.trim() || "serving" : "", sg, src: "you" };
  mine = [f].concat(mine.filter(x => x.n !== n)).slice(0, 200); store("pl8-foods", mine);
  $("dForm").innerHTML = ""; choose(f);
}

$("dDay").addEventListener("change", e => { day = e.target.value || today(); pick = null; $("dPick").innerHTML = ""; render() });
$("dQ").addEventListener("input", e => { const l = search(e.target.value); showResults(l, false); msg(e.target.value.trim() && !l.length ? "Not in the built-in list. Try the online search or create it." : "") });
$("dRes").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) choose($("dRes")._list[+b.dataset.i]) });
root.addEventListener("input", e => { if (e.target.id === "pAmt") preview() });
root.addEventListener("change", e => {
  if (e.target.id === "pUnit") { const a = num($("pAmt").value); $("pAmt").value = e.target.value === "g" ? r1(a * pick.sg) : r1(a / pick.sg) || 1; preview() }
  if (e.target.id === "tK" || e.target.id === "tP") { tgt = { kcal: num($("tK").value, 15000) || null, pro: num($("tP").value, 1000) || null }; store("pl8-diet-tgt", tgt); renderTotals() }
});
root.addEventListener("click", e => {
  const id = e.target.id;
  if (id === "pAdd") addPicked();
  else if (id === "pX") { pick = null; $("dPick").innerHTML = "" }
  else if (id === "dOnline") online();
  else if (id === "dNew") newForm();
  else if (id === "nSave") saveNew();
  else if (id === "nX") $("dForm").innerHTML = "";
  const rm = e.target.closest("[data-rm]");
  if (rm) { log[day] = (log[day] || []).filter(x => x.id !== rm.dataset.rm); if (!log[day].length) delete log[day]; store("pl8-diet", log); render() }
});
$("dQ").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const l = $("dRes")._list; if (l?.length) choose(l[0]); else online() } });

// Called by the backup restore in index.html after it merges diet data.
window.dietReload = () => { log = load("pl8-diet", {}); mine = load("pl8-foods", []); tgt = load("pl8-diet-tgt", {}); render() };
window.dietRender = render;
render();
}
