import { useState } from "react";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { DateInput } from "@astryxdesign/core/DateInput";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Grid } from "@astryxdesign/core/Grid";
import { Divider } from "@astryxdesign/core/Divider";
import { List, ListItem } from "@astryxdesign/core/List";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Table, pixel } from "@astryxdesign/core/Table";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import Critter from "./Critter";
import CountUp from "./CountUp";
import type { Food } from "./logic/foods";
import { type Entry, type Tgt, r1, num, defaults, targets, totals, workoutBurn, body, maint, amount, perText, search, searchOnline } from "./logic/diet";
import { readLS, writeLS } from "./logic/store";
import { today } from "./logic/program";
import { ACTS, type Act, actKcal, actBurn, readActs } from "./logic/activities";

const VERSION = "Version 18 · liquid glass";

export default function Diet() {
  const [log, setLog] = useState(() => readLS<Record<string, Entry[]>>("pl8-diet", {}));
  const [mine, setMine] = useState(() => readLS<Food[]>("pl8-foods", []));
  const [tgt, setTgt] = useState(() => readLS<Tgt>("pl8-diet-tgt", {}));
  const [day, setDay] = useState(today);
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ list: Food[]; online: boolean }>({ list: [], online: false });
  const [pick, setPick] = useState<Food | null>(null);
  const [amt, setAmt] = useState("100");
  const [unit, setUnit] = useState("g");
  const [msg, setMsg] = useState("");
  const [creating, setCreating] = useState(false);
  const [acts, setActs] = useState(readActs);
  const [act, setAct] = useState({ i: "1", min: "30", n: "", k: "" });
  const [aMsg, setAMsg] = useState("");
  const [nf, setNf] = useState({ n: "", k: "", p: "", c: "", f: "", sl: "", sg: "" });

  const list = log[day] || [], t = totals(list), g = targets(tgt), kc = t.k || 1, wBurn = workoutBurn(day), dayActs = acts[day] || [], aBurn = actBurn(dayActs), burn = wBurn + aBurn, goal = g.kcal + burn, b = body();
  const dayLbl = day === today() ? "today" : day;

  const onQ = (v: string) => { setQ(v); const l = search(v, mine); setRes({ list: l, online: false }); setMsg(v.trim() && !l.length ? "Not in the built-in list. Try the online search or create it." : "") };
  const choose = (f: Food) => { setPick(f); setUnit(f.sg ? "s" : "g"); setAmt(f.sg ? "1" : "100"); setRes({ list: [], online: false }); setQ("") };
  const grams = () => { const a = num(amt); return unit === "s" && pick ? a * pick.sg : a };
  function addPicked() {
    if (!pick) return; const gr = grams(); if (!(gr > 0)) { setMsg("Enter an amount above zero."); return }
    const m = gr / 100, e: Entry = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: pick.n, g: gr, ml: pick.ml, u: pick.u, k: pick.k * m, p: pick.p * m, c: pick.c * m, f: pick.f * m };
    const nl = { ...log, [day]: [...list, e] }; setLog(nl);
    if (pick.src === "OFF" && !mine.some(x => x.n === pick.n)) { const nm = [{ ...pick, src: "you" }, ...mine].slice(0, 200); setMine(nm); writeLS("pl8-foods", nm) }
    setMsg(writeLS("pl8-diet", nl) ? `Added ${pick.n}.` : "Phone storage is full; this entry may not be kept."); setPick(null);
  }
  function remove(id: string) { const l = list.filter(x => x.id !== id), nl = { ...log }; if (l.length) nl[day] = l; else delete nl[day]; setLog(nl); writeLS("pl8-diet", nl) }
  async function online() {
    const s = q.trim(); if (!s) { setMsg("Type a food or brand name first."); return }
    if (!navigator.onLine) { setMsg("You're offline. Online search needs a connection."); return }
    setMsg("Searching Open Food Facts…");
    try { const l = await searchOnline(s); setRes({ list: l, online: true }); setMsg(l.length ? "Results from Open Food Facts, a crowd-sourced database: check them against the label." : "No matches online. Try a brand name, or create the food yourself.") }
    catch { setMsg("Online search failed. Check your connection, or create the food yourself.") }
  }
  function saveNew() {
    const n = nf.n.trim(), k = num(nf.k, 950);
    if (!n || !(k > 0 || num(nf.p) > 0)) { setMsg("Give the food a name and its calories per 100 g."); return }
    const sg = num(nf.sg, 2000), f: Food = { n, k, p: num(nf.p, 100), c: num(nf.c, 100), f: num(nf.f, 100), sl: sg ? nf.sl.trim() || "serving" : "", sg, src: "you" };
    const nm = [f, ...mine.filter(x => x.n !== n)].slice(0, 200); setMine(nm); writeLS("pl8-foods", nm); setCreating(false); choose(f);
  }
  const setT = (p: Partial<Record<"kcal" | "pro" | "carb", string>>) => {
    const raw = { kcal: tgt.kcal ?? "", pro: tgt.pro ?? "", carb: tgt.carb ?? "", ...p };
    const nt = { kcal: num(raw.kcal, 15000) || null, pro: num(raw.pro, 1000) || null, carb: num(raw.carb, 1000) || null }; setTgt(nt); writeLS("pl8-diet-tgt", nt);
  };
  const pm = grams() / 100;
  const own = act.i === "own", actMin = num(act.min, 1440), actEst = own ? Math.round(num(act.k, 5000)) : actKcal(ACTS[+act.i][1], actMin);
  function addAct() {
    if (!(actEst > 0)) { setAMsg(own ? "Enter the calories burned." : "Enter the minutes."); return }
    const a: Act = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: own ? act.n.trim().slice(0, 60) || "Other activity" : ACTS[+act.i][0], min: actMin, k: actEst };
    const na = { ...acts, [day]: [...dayActs, a] }; setActs(na);
    setAMsg(writeLS("pl8-act", na) ? `Added ${a.n}: ${a.k} kcal.` : "Phone storage is full; this entry may not be kept.");
  }
  function removeAct(id: string) { const l = dayActs.filter(x => x.id !== id), na = { ...acts }; if (l.length) na[day] = l; else delete na[day]; setActs(na); writeLS("pl8-act", na) }


  return (
    <VStack gap={0}>
      <VStack as="header" gap={4} style={{ background: "radial-gradient(55% 90% at 10% 10%, color-mix(in srgb, var(--color-background-green) 40%, transparent), transparent 70%), radial-gradient(50% 80% at 90% 0%, color-mix(in srgb, var(--color-background-teal) 35%, transparent), transparent 70%), radial-gradient(60% 90% at 50% 100%, color-mix(in srgb, var(--color-accent) 45%, transparent), transparent 70%), linear-gradient(160deg, rgba(255,255,255,.12), rgba(255,255,255,.03))", backgroundSize: "170% 170%, 170% 170%, 170% 170%, auto", animation: "aurora 18s ease-in-out infinite alternate", borderEndStartRadius: "var(--radius-page)", borderEndEndRadius: "var(--radius-page)", paddingTop: "calc(var(--spacing-10) + env(safe-area-inset-top))", paddingBottom: "var(--spacing-6)", paddingInline: "var(--spacing-4)", boxShadow: "inset 0 -1px 0 rgba(255,255,255,.25), inset 0 0 0 1px rgba(255,255,255,.06), 0 20px 50px -20px rgba(0,0,0,.6)" }}>
        <VStack gap={4} maxWidth={1600} style={{ marginInline: "auto", width: "100%" }}>
          <HStack gap={3} align="end">
            <VStack gap={2} style={{ flex: 1, minWidth: 0 }}>
              <Heading level={1}>Diet</Heading>
              <Text type="supporting">Add what you eat; calories and macros are worked out from the food database.</Text>
              <Text type="supporting" size="xsm">{VERSION}</Text>
            </VStack>
            <Critter kind="bear" pose="eat" size={92} />
          </HStack>
          <DateInput label="Day" value={day as never} onChange={v => { setDay(v || today()); setPick(null) }} width="16rem" />
        </VStack>
      </VStack>

      <VStack gap={6} padding={4} className="cols" style={{ maxWidth: 1600, marginInline: "auto", width: "100%", boxSizing: "border-box" }}>
        <VStack gap={6}>
        <Card elevation="med">
          <VStack gap={4}>
            <HStack gap={3} align="end" wrap="wrap">
              <HStack gap={2} align="end"><Text type="display-1" color="accent" hasTabularNumbers><CountUp v={Math.round(t.k)} /></Text><Text type="large">kcal</Text></HStack>
              <Text type="supporting">{t.k >= goal ? "Target reached" : Math.round(goal - t.k) + " kcal left of " + goal}{burn ? ` (${g.kcal} + ${burn} burned)` : ""}</Text>
            </HStack>
            <MetadataList>
              <MetadataListItem label={"Burned in workout" + (wBurn ? "" : " (no session logged)")}>{wBurn} kcal</MetadataListItem>
              <MetadataListItem label="Burned in activities">{aBurn} kcal</MetadataListItem>
              <MetadataListItem label="Net (eaten − burned)">{Math.round(t.k - burn)} kcal</MetadataListItem>
            </MetadataList>
            <ProgressBar label="Calories" value={Math.min(t.k, goal)} max={goal} hasValueLabel formatValueLabel={() => `${Math.round(t.k)} / ${goal} kcal`} variant="accent" />
            <ProgressBar label="Protein" value={Math.min(t.p, g.pro)} max={g.pro} hasValueLabel formatValueLabel={() => `${Math.round(t.p)} / ${g.pro} g`} variant="success" />
            <ProgressBar label={t.c > g.carb ? "Carbs: over limit" : "Carbs (limit)"} value={Math.min(t.c, g.carb)} max={g.carb || 1} hasValueLabel formatValueLabel={() => `${Math.round(t.c)} / ${g.carb} g · ${Math.round(t.c * 4 / kc * 100)}% of kcal`} variant={t.c > g.carb ? "error" : "warning"} />
            <ProgressBar label="Fat" value={Math.min(t.f, g.fat)} max={g.fat || 1} hasValueLabel formatValueLabel={() => `${Math.round(t.f)} / ${g.fat} g · ${Math.round(t.f * 9 / kc * 100)}% of kcal`} variant="neutral" />
          </VStack>
        </Card>

        <VStack gap={3}>
          <Heading level={2}>Add food</Heading>
          <TextInput type="search" label="Search foods" isLabelHidden startIcon="search" placeholder="Search: chicken, rice, eggs, whey…" value={q} onChange={onQ} hasClear enterKeyHint="search"
            onEnter={() => { if (res.list.length) choose(res.list[0]); else online() }} />
          {res.list.length ? <Card elevation="low" padding={1}>
            <List hasDividers>
              {res.list.map((f, i) => <ListItem key={i + f.n} label={f.n} description={perText(f) + (res.online ? " · Open Food Facts" : f.src === "you" ? " · yours" : "")} onClick={() => choose(f)} endContent={<Icon icon="chevronRight" color="secondary" />} />)}
            </List>
          </Card> : null}
          {pick ? <Card elevation="med">
            <VStack gap={3}>
              <Heading level={3}>{pick.n}</Heading>
              <Grid columns={2} gap={3}>
                <TextInput label="Amount" inputMode="decimal" value={amt} onChange={setAmt} hasAutoFocus />
                <Selector label="Unit" value={unit} presentation="adaptive" onChange={v => { if (!v || v === unit) return; const a = num(amt); setAmt(String(v === "g" ? r1(a * pick.sg) : r1(a / pick.sg) || 1)); setUnit(v) }}
                  options={[...(pick.sg ? [{ value: "s", label: (pick.sl || "serving") + (pick.u ? "" : ` (${r1(pick.sg)} ${pick.ml ? "ml" : "g"})`) }] : []), ...(pick.u ? [] : [{ value: "g", label: pick.ml ? "ml" : "grams" }])]} />
              </Grid>
              <Text type="supporting">{amount(grams(), pick)}: {Math.round(pick.k * pm)} kcal · protein {r1(pick.p * pm)} g · carbs {r1(pick.c * pm)} g · fat {r1(pick.f * pm)} g</Text>
              <HStack gap={2}><Button variant="primary" label={`Add to ${dayLbl}`} onClick={addPicked} /><Button variant="ghost" label="Cancel" onClick={() => setPick(null)} /></HStack>
            </VStack>
          </Card> : null}
          <HStack gap={2} wrap="wrap">
            <Button label="Search packaged foods online" icon={<Icon icon="search" />} clickAction={online} />
            <Button label="Create a food" onClick={() => { setNf(f => ({ ...f, n: q.trim() })); setCreating(true) }} />
          </HStack>
          {creating ? <Card elevation="med">
            <VStack gap={3}>
              <Heading level={3}>Create a food</Heading>
              <Text type="supporting">Copy the values per 100 g from the label.</Text>
              <TextInput label="Name" value={nf.n} onChange={v => setNf({ ...nf, n: v.slice(0, 80) })} hasAutoFocus />
              <Grid columns={2} gap={3}>
                <TextInput label="kcal per 100 g" inputMode="decimal" value={nf.k} onChange={v => setNf({ ...nf, k: v })} />
                <TextInput label="Protein g" inputMode="decimal" value={nf.p} onChange={v => setNf({ ...nf, p: v })} />
                <TextInput label="Carbs g" inputMode="decimal" value={nf.c} onChange={v => setNf({ ...nf, c: v })} />
                <TextInput label="Fat g" inputMode="decimal" value={nf.f} onChange={v => setNf({ ...nf, f: v })} />
                <TextInput label="Serving name" isOptional placeholder="bar, scoop" value={nf.sl} onChange={v => setNf({ ...nf, sl: v.slice(0, 20) })} />
                <TextInput label="Serving size g" isOptional inputMode="decimal" value={nf.sg} onChange={v => setNf({ ...nf, sg: v })} />
              </Grid>
              <HStack gap={2}><Button variant="primary" label="Save food" onClick={saveNew} /><Button variant="ghost" label="Cancel" onClick={() => setCreating(false)} /></HStack>
            </VStack>
          </Card> : null}
          {msg ? <Text type="supporting" aria-live="polite">{msg}</Text> : null}
        </VStack>
        </VStack>

        <VStack gap={6}>
        <VStack gap={3}>
          <Heading level={2}>Eaten {dayLbl}</Heading>
          <Table<Entry> density="compact" idKey="id" data={list}
            emptyState={<EmptyState icon={<Critter kind="panda" pose="eat" size={80} />} title="Nothing logged for this day yet" description="Search above to add your first food." isCompact />}
            columns={[
              { key: "n", header: "Food", renderCell: e => <VStack gap={0.5}><Text>{e.n}</Text><Text type="supporting" size="xsm">{amount(e.g, e)} · P {r1(e.p)} · C {r1(e.c)} · F {r1(e.f)}</Text></VStack> },
              { key: "k", header: "kcal", width: pixel(64), renderCell: e => <Text weight="semibold" hasTabularNumbers>{Math.round(e.k)}</Text> },
              { key: "id", header: "", width: pixel(48), renderCell: e => <IconButton variant="ghost" size="sm" label={`Remove ${e.n}`} icon={<Icon icon="close" />} onClick={() => remove(e.id)} /> },
            ]} />
        </VStack>

        <VStack gap={3}>
          <Heading level={2}>Activities {dayLbl}</Heading>
          <Card elevation="med">
            <VStack gap={3}>
              <Selector label="Activity" value={act.i} presentation="adaptive" onChange={v => v && setAct({ ...act, i: v })}
                options={[...ACTS.map(([n, m], i) => ({ value: String(i), label: `${n} (MET ${m})` })), { value: "own", label: "Other: enter calories yourself" }]} />
              <Grid columns={2} gap={3}>
                <TextInput label="Minutes" inputMode="numeric" value={act.min} onChange={v => setAct({ ...act, min: v })} />
                {own ? <TextInput label="Name" isOptional placeholder="e.g. Watch: evening walk" value={act.n} onChange={v => setAct({ ...act, n: v })} /> : null}
                {own ? <TextInput label="Calories burned" inputMode="numeric" value={act.k} onChange={v => setAct({ ...act, k: v })} /> : null}
              </Grid>
              <Text type="supporting">{own ? "Use the number from your watch or the machine." : `About ${actEst} kcal: MET × your resting burn per hour × hours, the same method as the workout estimate.`}</Text>
              <HStack gap={2}><Button variant="primary" label={`Add to ${dayLbl}`} onClick={addAct} /></HStack>
              {aMsg ? <Text type="supporting" aria-live="polite">{aMsg}</Text> : null}
            </VStack>
          </Card>
          {dayActs.length ? <Table<Act> density="compact" idKey="id" data={dayActs}
            columns={[
              { key: "n", header: "Activity", renderCell: a => <VStack gap={0.5}><Text>{a.n}</Text>{a.min ? <Text type="supporting" size="xsm">{r1(a.min)} min</Text> : null}</VStack> },
              { key: "k", header: "kcal", width: pixel(64), renderCell: a => <Text weight="semibold" hasTabularNumbers>{a.k}</Text> },
              { key: "id", header: "", width: pixel(48), renderCell: a => <IconButton variant="ghost" size="sm" label={`Remove ${a.n}`} icon={<Icon icon="close" />} onClick={() => removeAct(a.id)} /> },
            ]} /> : null}
        </VStack>

        <Divider />
        <VStack gap={3}>
          <Heading level={2}>Targets</Heading>
          <Grid columns={2} gap={3}>
            <TextInput label="Calories (kcal)" inputMode="numeric" placeholder={String(defaults().kcal)} value={tgt.kcal ? String(tgt.kcal) : ""} onChange={v => setT({ kcal: v })} />
            <TextInput label="Protein (g)" inputMode="numeric" placeholder={String(defaults().pro)} value={tgt.pro ? String(tgt.pro) : ""} onChange={v => setT({ pro: v })} />
            <TextInput label="Carbs, max (g)" inputMode="numeric" placeholder={String(defaults().carb)} value={tgt.carb ? String(tgt.carb) : ""} onChange={v => setT({ carb: v })} />
            <TextInput label="Fat (g)" value={String(g.fat)} isReadOnly />
          </Grid>
          <Text type="supporting">Your plan: 1600 kcal, high protein, high fat, low carb. Defaults are 180 g protein (45% of calories), carbs capped at 40 g (10%), and fat filling the rest (about 80 g, 45%). Fat is worked out from the other three. For reference, your estimated maintenance is about {maint()} kcal (revised Harris-Benedict × 1.55 at {b.bw} kg, {b.ht} cm, age {b.age}), so 1600 kcal is a deficit of about {maint() - 1600} kcal a day. Leave a box empty to use the default.</Text>
        </VStack>
        </VStack>
      </VStack>
    </VStack>
  );
}
