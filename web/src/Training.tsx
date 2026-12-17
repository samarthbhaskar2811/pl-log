import { useMemo, useState } from "react";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Badge } from "@astryxdesign/core/Badge";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { ToggleButtonGroup, ToggleButton } from "@astryxdesign/core/ToggleButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { DateInput } from "@astryxdesign/core/DateInput";
import { FileInput } from "@astryxdesign/core/FileInput";
import { Grid } from "@astryxdesign/core/Grid";
import { Divider } from "@astryxdesign/core/Divider";
import { Table } from "@astryxdesign/core/Table";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import Critter from "./Critter";
import CountUp from "./CountUp";
import {
  DAYS, DAY, LIFT, PHASE, W8, key, today, dayAgo, pct, e1, mid, r25, rows, lifts, liftName, accs, ordered, currentMax, maxHistory,
  lastWeight, weekly, bestText, nextOpen, autoMet, sessionKcal, type Lift, type Session, type Cfg, type SetVal, type SetRow,
  type AccVal,
} from "./logic/program";
import { loadLog, saveLog, exportBackup, restoreBackup, writeLS } from "./logic/store";
import { lastLift, lastAcc, warmups, plates as platesFor, backoffs, tonnage, readBlocks, blockMaxes, allSessions, repRecords, newPRs, dots, TLIFTS, ALT, accChoice, missed } from "./logic/lifting";
import { latestBw } from "./logic/body";
import Plates from "./Plates";
import Chart from "./Chart";

type SetIn = { w: string; r: string; rpe: string };
type Form = { lifts: Record<string, SetIn[]>; acc: { w: string; r: string }[][]; an: string[]; dur: string; bw: string; ht: string; age: string; met: string; notes: string; date: string };
const s2 = (v: unknown) => v == null ? "" : String(v);
const n0 = (v: string) => v === "" ? null : +v;
const LIFT_COLOR: Record<Lift, string> = { Squat: "var(--color-background-red)", Bench: "var(--color-background-blue)", Deadlift: "var(--color-background-yellow)" };
const BADGE: Record<Lift, "red" | "blue" | "yellow"> = { Squat: "red", Bench: "blue", Deadlift: "yellow" };
const TEST: SetRow[] = [{ r: 1, rpe: "7–8", off: 0, top: true, lab: "Opener" }, { r: 1, rpe: "8.5–9", off: 0, top: true, lab: "2nd" }, { r: 1, rpe: "PR", off: 0, top: true, lab: "3rd" }];
const plan = (k: string, w: number) => LIFT[k].test ? TEST : rows(LIFT[k].rx![w - 1]);

// Older saves kept one weight and a reps string like "12/11/10": spread them across the sets.
function accSets(v: AccVal | undefined, planned: number) {
  if (v?.sets) return Array.from({ length: Math.max(planned, v.sets.length) }, (_, j) => ({ w: s2(v.sets![j]?.w), r: s2(v.sets![j]?.r) }));
  const reps = (v?.r || "").split(/[\/,\s]+/).filter(Boolean);
  return Array.from({ length: Math.max(planned, reps.length) }, (_, j) => ({ w: v?.w != null && (j < reps.length || !reps.length && j === 0) ? s2(v.w) : "", r: reps[j] ?? "" }));
}

const blankSets = (k: string, w: number): SetIn[] => plan(k, w).map(x => ({ w: "", r: String(x.r), rpe: "" }));
function fillForm(S: Record<string, Session>, s: Session | undefined, cfg: Cfg, w: number, d: number): Form {
  const L: Form["lifts"] = {};
  // The plan's lifts plus any lift moved in from a missed day and saved with this session.
  const keys = lifts(w, d) ? [...new Set([...lifts(w, d)!, ...Object.keys(s?.lifts || {})])].filter(k => LIFT[k] && (LIFT[k].test || LIFT[k].rx?.[w - 1])) : [];
  for (const k of keys) {
    const R = plan(k, w), saved = s?.lifts?.[k] || [];
    L[k] = Array.from({ length: Math.max(R.length, saved.length) }, (_, i) => ({ w: s2(saved[i]?.w), r: i < R.length ? s2(saved[i]?.r ?? R[i].r) : s2(saved[i]?.r), rpe: s2(saved[i]?.rpe) }));
  }
  const A = accs(w, d), an = A.map(a => accChoice(S, s, a[0]));
  // Saved accessories are matched by name (week 8 drops some, so positions shift).
  return { lifts: L, an, acc: A.map((a, i) => accSets(s?.acc?.find(x => x?.n === an[i]) ?? s?.acc?.[i], +a[1])), dur: s2(s?.dur || ""), bw: s2(s?.bw ?? latestBw() ?? cfg.bw), ht: s2(s?.ht ?? cfg.ht ?? ""), age: s2(s?.age ?? cfg.age ?? ""), met: String(s?.metMode ?? cfg.met), notes: s?.notes ?? "", date: s?.date ?? today() };
}

export default function Training() {
  const [{ sessions, cfg }, setData] = useState(loadLog);
  const [sel, setSel] = useState(() => nextOpen(sessions));
  const [form, setForm] = useState(() => fillForm(sessions, sessions[key(sel.w, sel.d)], cfg, sel.w, sel.d));
  const [swap, setSwap] = useState<number | null>(null);
  const [status, setStatus] = useState("Saved on this phone.");
  const [armed, setArmed] = useState(false);
  const [bk, setBk] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [newArmed, setNewArmed] = useState(false);
  const { w, d } = sel, s = sessions[key(w, d)], L = lifts(w, d), A = accs(w, d);
  const title = w === 8 ? W8[d] : DAY[d].t;

  const go = (nw: number, nd: number) => { setSel({ w: nw, d: nd }); setForm(fillForm(sessions, sessions[key(nw, nd)], cfg, nw, nd)); setArmed(false); setNewArmed(false); setSwap(null) };
  const upd = (p: Partial<Form>) => setForm(f => ({ ...f, ...p }));
  const setSet = (k: string, i: number, fld: keyof SetIn, v: string) => setForm(f => {
    const old = f.lifts[k], rows = old.map((x, j) => j === i ? { ...x, [fld]: v } : x), R = plan(k, w);
    // Changing a top set (weight, reps or RPE) refills the back-off sets from it. A back-off weight you
    // changed by hand is kept; one that is empty or still holds the old automatic value follows.
    if (R[i]?.top && !R[i]?.off && R.some(r => r.off)) {
      const a = backoffs(R, old).w, b = backoffs(R, rows).w;
      rows.forEach((x, j) => { if (R[j]?.off && (x.w === "" || x.w === a[j])) rows[j] = { ...x, w: b[j] } });
    }
    return { ...f, lifts: { ...f.lifts, [k]: rows } };
  });
  const delSet = (k: string, i: number) => setForm(f => ({ ...f, lifts: { ...f.lifts, [k]: f.lifts[k].filter((_, j) => j !== i) } }));
  const delAcc = (i: number, j: number) => setForm(f => ({ ...f, acc: f.acc.map((x, a) => a === i ? x.filter((_, b) => b !== j) : x) }));
  const setAcc = (i: number, j: number, fld: "w" | "r", v: string) => setForm(f => ({ ...f, acc: f.acc.map((x, a) => a === i ? x.map((y, b) => b === j ? { ...y, [fld]: v } : y) : x) }));

  const parsed = useMemo(() => { const P: Record<string, SetVal[]> = {}; for (const [k, sets] of Object.entries(form.lifts)) P[k] = sets.map(x => ({ w: n0(x.w), r: n0(x.r), rpe: n0(x.rpe) })); return P }, [form.lifts]);
  const accVals: AccVal[] = form.acc.map((a, i) => { const sets = a.map(x => ({ w: n0(x.w), r: n0(x.r) })), done = sets.filter(x => x.w != null || x.r != null); return { n: form.an[i] ?? A[i]?.[0], w: done.find(x => x.w != null)?.w ?? null, r: done.map(x => x.r ?? "").join("/"), sets } });
  const effort = form.met === "auto" ? autoMet(w, d, parsed, accVals) : { met: +form.met, why: "" };
  const { r: restH, k: kcal } = sessionKcal(effort.met, +form.dur || 0, +form.bw || 0, +form.ht || 0, +form.age || 0);

  const plates = (["Squat", "Bench", "Deadlift"] as Lift[]).map(t => { const v = maxHistory(sessions, t), cur = v.at(-1) ?? null; return { t, cur, d: v.length > 1 ? Math.round(cur!) - Math.round(v[0]) : null } });
  const S = ordered(sessions), tm = S.reduce((a, x) => a + (x.dur || 0), 0), tk = S.reduce((a, x) => a + (x.kcal || 0), 0);
  const wk = weekly(sessions), ton = tonnage(sessions), blocks = useMemo(readBlocks, [sessions]);
  // History across blocks for records; the open session is left out so its own sets can show as new records.
  const all = useMemo(() => allSessions(sessions), [sessions]), others = useMemo(() => all.filter(x => x !== s), [all, s]);
  const recs = useMemo(() => repRecords(all), [all]), prevRecs = useMemo(() => repRecords(others), [others]);
  const keys = L ? [...Object.keys(form.lifts).filter(k => !L.includes(k)), ...L] : [];
  // Within today's sheet only the heaviest set at each rep count can be the new record (first one on a tie).
  const bestToday = useMemo(() => { const B: Record<string, string> = {}, W: Record<string, number> = {};
    for (const [k, rs] of Object.entries(form.lifts)) { const t = LIFT[k]?.t; if (t) rs.forEach((x, i) => { const r = Math.min(10, Math.floor(+x.r || 0)); if (+x.w > 0 && r >= 1 && +x.w > (W[t + r] ?? 0)) { W[t + r] = +x.w; B[t + r] = k + i } }) }
    return B }, [form.lifts]);
  const miss = L && !s ? missed(sessions, w, d) : null, offer = miss?.ks.filter(k => !form.lifts[k]) ?? [];
  const bwNow = latestBw() ?? cfg.bw, mx = blockMaxes(sessions, t => currentMax(sessions, t)), total = TLIFTS.every(t => mx[t]) ? TLIFTS.reduce((a, t) => a + mx[t]!, 0) : 0;
  function newBlock() {
    if (!newArmed) { setNewArmed(true); return }
    const B = [...readBlocks(), { started: S[0]?.date || today(), ended: today(), sessions, maxes: blockMaxes(sessions, t => currentMax(sessions, t)) }];
    // Archive first; only clear the log if the archive was written.
    if (!writeLS("pl8-blocks", B) || !saveLog({}, cfg)) { setStatus("Couldn't start a new block (phone storage is full or blocked). Nothing was changed."); setNewArmed(false); return }
    setData({ sessions: {}, cfg }); setSel({ w: 1, d: 0 }); setForm(fillForm({}, undefined, cfg, 1, 0)); setNewArmed(false);
    setStatus("New block started. Your last block is saved under Past blocks, and its maxes carry over.");
  }

  async function save() {
    if (!L) { setStatus("Week 8 Friday is a rest day; nothing to log."); return }
    const doc: Session = { week: w, day: d, date: form.date || today(), dur: +form.dur || 0, bw: +form.bw || cfg.bw, ht: +form.ht || null, age: +form.age || null, kcal, met: effort.met, metMode: form.met, notes: form.notes.slice(0, 300), lifts: parsed, acc: accVals, savedAt: Date.now() };
    const next = { ...sessions, [key(w, d)]: doc };
    const nc = doc.bw !== cfg.bw || doc.ht !== cfg.ht || doc.age !== cfg.age || doc.metMode !== String(cfg.met) ? { bw: doc.bw, ht: doc.ht, age: doc.age, met: doc.metMode } : cfg;
    if (!saveLog(next, nc)) { setStatus("Couldn't save (phone storage is full or blocked). Your entries are still on screen."); return }
    const prs = newPRs(others, doc);
    setData({ sessions: next, cfg: nc });
    setStatus(`Saved ${DAYS[d]}, week ${w}: ${doc.kcal} kcal, counted in Diet on ${doc.date === today() ? "today" : doc.date === dayAgo(1) ? "yesterday" : doc.date}.${prs.length ? ` New rep record${prs.length > 1 ? "s" : ""}: ${prs.join(", ")}.` : ""}`);
  }
  function del() {
    if (!armed) { setArmed(true); return }
    const next = { ...sessions }; delete next[key(w, d)]; saveLog(next, cfg); setData({ sessions: next, cfg }); setForm(fillForm(next, undefined, cfg, w, d)); setArmed(false); setStatus("Log deleted.");
  }
  async function restore(f: File | null) {
    setFile(f); if (!f) return;
    try { const ns = { ...sessions }, nc = { ...cfg }; const m = await restoreBackup(f, ns, nc); setData({ sessions: ns, cfg: nc }); setForm(fillForm(ns, ns[key(w, d)], nc, w, d)); setBk(m) }
    catch (e) { setBk("Couldn't restore: " + ((e as Error)?.message || "unreadable file") + ".") }
    setFile(null);
  }

  return (
    <VStack gap={0}>
      <VStack as="header" style={{ background: "radial-gradient(55% 90% at 10% 10%, color-mix(in srgb, var(--color-background-green) 40%, transparent), transparent 70%), radial-gradient(50% 80% at 90% 0%, color-mix(in srgb, var(--color-background-teal) 35%, transparent), transparent 70%), radial-gradient(60% 90% at 50% 100%, color-mix(in srgb, var(--color-accent) 45%, transparent), transparent 70%), linear-gradient(160deg, rgba(255,255,255,.12), rgba(255,255,255,.03))", backgroundSize: "170% 170%, 170% 170%, 170% 170%, auto", animation: "aurora 18s ease-in-out infinite alternate", borderEndStartRadius: "var(--radius-page)", borderEndEndRadius: "var(--radius-page)", paddingTop: "calc(var(--spacing-10) + env(safe-area-inset-top))", paddingBottom: "var(--spacing-6)", paddingInline: "var(--spacing-4)", boxShadow: "inset 0 -1px 0 rgba(255,255,255,.25), inset 0 0 0 1px rgba(255,255,255,.06), 0 20px 50px -20px rgba(0,0,0,.6)" }}>
        <VStack gap={5} maxWidth={1600} className="hero" style={{ marginInline: "auto", width: "100%" }}>
          <HStack gap={3} align="end">
            <VStack gap={2} style={{ flex: 1, minWidth: 0 }}>
              <Heading level={1}>8-week powerlifting log</Heading>
              <Text type="supporting">DUP with RPE loading, 6 days a week. Log your sets and session time; maxes and calories are estimated as you go.</Text>
            </VStack>
            <Critter kind="panda" pose="lift" size={92} />
          </HStack>
          <Plates data={plates} />
          <Text type="supporting">Estimated one-rep maxes. Tap a plate to see how far it has moved.</Text>
        </VStack>
      </VStack>

      <VStack gap={6} padding={4} className="cols" style={{ maxWidth: 1600, marginInline: "auto", width: "100%", boxSizing: "border-box" }}>
        <VStack gap={6}>
        <VStack gap={3}>
          <Text type="label">Week</Text>
          <SegmentedControl label="Week" layout="fill" value={String(w)} onChange={v => go(+v, d)}>
            {Array.from({ length: 8 }, (_, i) => i + 1).map(n => <SegmentedControlItem key={n} value={String(n)} label={String(n)} />)}
          </SegmentedControl>
          <Text type="label">Day</Text>
          <SegmentedControl label="Day" layout="fill" size="sm" value={String(d)} onChange={v => go(w, +v)}>
            {DAYS.map((x, i) => <SegmentedControlItem key={x} value={String(i)} label={x} />)}
          </SegmentedControl>
          <HStack gap={2} align="center" wrap="wrap">
            <StatusDot variant="success" label="logged" />
            <Text type="supporting">{(() => { const wd = Array.from({ length: 8 }, (_, i) => i + 1).filter(n => DAY.every((_, x) => (n === 8 && x === 4) || sessions[key(n, x)])), dd = DAYS.filter((_, i) => sessions[key(w, i)]);
              return `Logged in week ${w}: ${dd.length ? dd.join(", ") : "none yet"}${wd.length ? ` · weeks done: ${wd.join(", ")}` : ""}` })()}</Text>
          </HStack>
        </VStack>

        <Card elevation="med" padding={0}>
          <VStack gap={0}>
            <HStack padding={4} gap={2} hAlign="between" align="end" wrap="wrap">
              <Heading level={2}>{DAYS[d]} · {title || "Rest"}</Heading>
              <Text type="supporting">Week {w} · {PHASE(w)}{s ? " · logged " + s.date : ""}</Text>
            </HStack>
            <Divider />
            {offer.length ? <VStack gap={2} padding={4}>
              <Text>{DAYS[miss!.d]} isn't logged. If you skipped it, move its main lift into today and do it first. The plan's other work that day can be dropped.</Text>
              <HStack gap={2} wrap="wrap">{offer.map(k => <Button key={k} size="sm" label={`Add ${DAYS[miss!.d]}'s ${liftName(k, w).toLowerCase()}`} onClick={() => setForm(f => ({ ...f, lifts: { [k]: blankSets(k, w), ...f.lifts } }))} />)}</HStack>
            </VStack> : null}
            {!L ? <EmptyState icon={<Critter kind="panda" pose="sleep" size={110} />} title="Rest day" description="Week 8 Friday is off before Saturday's test. Eat, sleep, stay loose." /> : keys.map(k => {
              const lf = LIFT[k], R = plan(k, w), max = lf.t ? currentMax(sessions, lf.t) : null, lw = lastWeight(sessions, k);
              let topSug: number | null = null;
              const sug = R.map((x, i) => { let v: number | null = null;
                if (max && !lf.test) { const p = pct(x.r, mid(x.rpe) ?? 8); if (x.top && p) topSug = v = r25(max * p / 100); else if (topSug) v = r25(topSug * (1 - x.off / 100)) }
                else if (lf.test && max) v = r25(max * [.91, .96, 1.01][i]); return v });
              return (
                <VStack key={k} gap={2} padding={4} style={{ borderInlineStart: `var(--spacing-1) solid ${lf.t ? LIFT_COLOR[lf.t] : "var(--color-border-emphasized)"}` }}>
                  <HStack gap={2} align="center" wrap="wrap">
                    <Heading level={3}>{liftName(k, w)}</Heading>
                    {lf.t ? <Badge variant={BADGE[lf.t]} label={lf.t} /> : null}
                    {!L.includes(k) ? <><Text type="supporting">moved in from a missed day</Text><Button size="sm" variant="ghost" label="Remove" onClick={() => setForm(f => { const l = { ...f.lifts }; delete l[k]; return { ...f, lifts: l } })} /></> : null}
                  </HStack>
                  <Text type="supporting">{lf.test ? "Warm up, then three attempts. Suggestions use your current e1RM." : <>Today: <Text weight="semibold" color="primary">{lf.rx![w - 1]}</Text>{max ? ` · e1RM ${Math.round(max)} kg, weights shown as ~suggestions` : w === 1 && lf.t ? " · calibration week: your top set sets your e1RM" : ""}</>}</Text>
                  <VStack gap={1.5} role="table" aria-label={`${liftName(k, w)} sets`}>
                    <HStack gap={1.5} role="row">
                      <Text type="supporting" role="columnheader" style={{ width: "2.25rem" }}>Set</Text>
                      <Text type="supporting" role="columnheader" style={{ flex: 1 }}>kg</Text>
                      <Text type="supporting" role="columnheader" style={{ width: "3rem" }}>Reps</Text>
                      <Text type="supporting" role="columnheader" style={{ width: "3.25rem" }}>RPE</Text>
                      <Text type="supporting" role="columnheader" justify="end" style={{ width: "4.5rem" }}>e1RM</Text>
                      {form.lifts[k]?.length > R.length ? <Text role="columnheader" style={{ width: "2rem" }}> </Text> : null}
                    </HStack>
                    {form.lifts[k]?.map((x, i) => { const est = e1(n0(x.w), n0(x.r), n0(x.rpe)), rr = Math.min(10, Math.floor(+x.r || 0));
                      const pr = !!lf.t && bestToday[lf.t + rr] === k + i && prevRecs[lf.t].some(Boolean) && +x.w > (prevRecs[lf.t][rr]?.w ?? 0); return (
                      <HStack key={i} gap={1.5} align="center" role="row">
                        <Text type="supporting" style={{ width: "2.25rem" }}>{R[i]?.lab || i + 1}</Text>
                        <TextInput size="sm" width="100%" containerStyle={{ flex: 1 }} isLabelHidden label={`${lf.n} set ${i + 1} weight`} inputMode="decimal" value={x.w} onChange={v => setSet(k, i, "w", v)} placeholder={sug[i] ? "~" + sug[i] : lw ? String(lw) : "kg"} />
                        <TextInput size="sm" width="3rem" isLabelHidden label={`set ${i + 1} reps`} inputMode="numeric" value={x.r} onChange={v => setSet(k, i, "r", v)} />
                        <TextInput size="sm" width="3.25rem" isLabelHidden label={`set ${i + 1} RPE`} inputMode="decimal" value={x.rpe} onChange={v => setSet(k, i, "rpe", v)} placeholder={R[i]?.rpe || ""} />
                        <Text weight="semibold" hasTabularNumbers justify="end" style={{ width: "4.5rem" }}>{pr ? <Text color="accent" aria-label={`new ${rr}-rep record, `}>★ </Text> : null}{est ? Math.round(est) + " kg" : "—"}</Text>
                        {form.lifts[k].length > R.length ? i >= R.length ? <IconButton variant="ghost" size="sm" label={`Remove ${lf.n} set ${i + 1}`} icon={<Icon icon="close" />} onClick={() => delSet(k, i)} /> : <Text style={{ width: "2rem" }}> </Text> : null}
                      </HStack>) })}
                  </VStack>
                  {(() => {
                    const rowsK = form.lifts[k] || [], bo = backoffs(R, rowsK), last = lastLift(sessions, w, d, k);
                    // Warm up to the first work set (the top set, the first single, or the test-day opener), typed or suggested.
                    const topW = +(rowsK[0]?.w || 0) || sug[0] || 0;
                    const wu = warmups(topW), kgs = [...new Set(rowsK.map((x, i) => +x.w || sug[i] || 0).filter(v => v >= 20))].sort((a, b) => b - a);
                    return <VStack gap={1}>
                      {R.some(r => r.off) ? <Text type="supporting" size="xsm">Back-off sets fill in from your heaviest top set at the plan's drop{bo.extra > 0.5 ? `, plus ${bo.extra.toFixed(1)}% because the top set was harder than planned` : ""}.</Text> : null}
                      {last ? <Text type="supporting" size="xsm">Last time ({last.split(": ")[0]}): {last.split(": ")[1]}</Text> : null}
                      {wu.length ? <Text type="supporting" size="xsm">Warm-up to {topW} kg: {wu.map(([kg, r]) => (kg === 20 ? "bar" : kg) + " × " + r).join(", ")}</Text> : null}
                      {kgs.length ? <Text type="supporting" size="xsm">Plates per side (20 kg bar): {kgs.slice(0, 3).map(kg => { const p = platesFor(kg); return p ? `${kg} → ${p.out.join(" + ") || "bar only"}${p.left ? ` (+${p.left} kg won't load)` : ""}` : "" }).join(" · ")}</Text> : null}
                    </VStack>;
                  })()}
                  <HStack><Button size="sm" variant="ghost" label="+ Add set" onClick={() => setForm(f => ({ ...f, lifts: { ...f.lifts, [k]: [...f.lifts[k], { w: "", r: "", rpe: "" }] } }))} /></HStack>
                </VStack>);
            })}
            {A.length ? <>
              <Divider />
              <VStack gap={2} padding={4}>
                <Heading level={3}>Accessories</Heading>
                <Text type="supporting">When every set hits the top of the range at about RPE 8, add weight next time.</Text>
                {A.map((a, i) => <VStack key={a[0]} gap={2} paddingBlock={2}>
                  {i ? <Divider /> : null}
                  <HStack gap={2} hAlign="between" align="center" wrap="wrap">
                    <HStack gap={1} align="center" wrap="wrap"><Text weight="medium">{form.an[i]}</Text>{ALT[a[0]] ? <Button size="sm" variant="ghost" label={swap === i ? "Done" : "Swap"} onClick={() => setSwap(swap === i ? null : i)} /> : null}</HStack>
                    <Text type="supporting">{a[1]} × {a[2]}</Text></HStack>
                  {form.an[i] !== a[0] ? <Text type="supporting" size="xsm">Swapped from {a[0]}. Stays swapped in later sessions until you switch back.</Text> : null}
                  {swap === i ? <Selector label={`Exercise instead of ${a[0]}`} value={form.an[i]} presentation="adaptive" onChange={v => { if (v) setForm(f => ({ ...f, an: f.an.map((x, j) => j === i ? v : x) })); setSwap(null) }}
                    options={[{ value: a[0], label: a[0] + " (plan)" }, ...ALT[a[0]].map(x => ({ value: x, label: x }))]} /> : null}
                  {(() => { const l = lastAcc(sessions, w, d, form.an[i], a[2].replace(/ light$/, "")); return l ? <Text type="supporting" size="xsm">Last time ({l.text.split(": ")[0]}): {l.text.split(": ")[1]}{l.heavier ? <Text weight="semibold" color="accent" size="xsm"> · You hit the top of the range: go heavier.</Text> : null}</Text> : null })()}
                  <VStack gap={1.5} role="table" aria-label={`${form.an[i]} sets`}>
                    <HStack gap={1.5} role="row">
                      <Text type="supporting" role="columnheader" style={{ width: "2.25rem" }}>Set</Text>
                      <Text type="supporting" role="columnheader" style={{ flex: 1 }}>kg</Text>
                      <Text type="supporting" role="columnheader" style={{ width: "4rem" }}>Reps</Text>
                      {form.acc[i]?.length > +a[1] ? <Text role="columnheader" style={{ width: "2rem" }}> </Text> : null}
                    </HStack>
                    {form.acc[i]?.map((x, j) => <HStack key={j} gap={1.5} align="center" role="row">
                      <Text type="supporting" style={{ width: "2.25rem" }}>{j + 1}</Text>
                      <TextInput size="sm" width="100%" containerStyle={{ flex: 1 }} isLabelHidden label={`${form.an[i]} set ${j + 1} weight`} inputMode="decimal" placeholder={j && form.acc[i][j - 1].w ? form.acc[i][j - 1].w : "kg"} value={x.w} onChange={v => setAcc(i, j, "w", v)} />
                      <TextInput size="sm" width="4rem" isLabelHidden label={`${form.an[i]} set ${j + 1} reps`} inputMode="numeric" placeholder={a[2].replace(/[^\d–-].*$/, "")} value={x.r} onChange={v => setAcc(i, j, "r", v)} />
                      {form.acc[i].length > +a[1] ? j >= +a[1] ? <IconButton variant="ghost" size="sm" label={`Remove ${form.an[i]} set ${j + 1}`} icon={<Icon icon="close" />} onClick={() => delAcc(i, j)} /> : <Text style={{ width: "2rem" }}> </Text> : null}
                    </HStack>)}
                  </VStack>
                  <HStack><Button size="sm" variant="ghost" label="+ Add set" onClick={() => setForm(f => ({ ...f, acc: f.acc.map((x, a) => a === i ? [...x, { w: "", r: "" }] : x) }))} /></HStack>
                </VStack>)}
              </VStack></> : null}
          </VStack>
        </Card>
        </VStack>

        <VStack gap={6}>
        <Card elevation="med">
          <VStack gap={4}>
            <VStack gap={1}>
              <Heading level={2}>Session energy</Heading>
              <HStack gap={2} align="end"><Text type="display-1" color="accent" hasTabularNumbers><CountUp v={kcal} /></Text><Text type="large">kcal</Text></HStack>
              <Text type="supporting">{kcal ? `MET ${effort.met.toFixed(1)}${effort.why ? " (" + effort.why + ")" : ""} × resting ${Math.round(restH)} kcal/h${+form.age ? " (Harris-Benedict)" : " (standard; add age to correct)"} × ${((+form.dur || 0) / 60).toFixed(2)} h` : "Enter a duration to estimate."}</Text>
            </VStack>
            <Grid columns={2} gap={3}>
              <TextInput label="Duration (min)" inputMode="numeric" placeholder="75" value={form.dur} onChange={v => upd({ dur: v })} />
              <TextInput label="Bodyweight (kg)" inputMode="decimal" value={form.bw} onChange={v => upd({ bw: v })} />
              <TextInput label="Height (cm)" inputMode="numeric" value={form.ht} onChange={v => upd({ ht: v })} />
              <TextInput label="Age" inputMode="numeric" placeholder="for accuracy" value={form.age} onChange={v => upd({ age: v })} />
            </Grid>
            <Selector label="Effort level" value={form.met} onChange={v => upd({ met: v ?? "auto" })} presentation="adaptive" options={[
              { value: "auto", label: "Auto: from the lifts you logged" }, { value: "3.5", label: "Light: long rests, mostly accessories (MET 3.5)" },
              { value: "5", label: "Moderate: typical heavy session (MET 5.0)" }, { value: "6", label: "Vigorous: short rests, high volume (MET 6.0)" }]} />
            <TextInput label="Notes" placeholder="Sleep, aches, cues" value={form.notes} onChange={v => upd({ notes: v.slice(0, 300) })} />
            <VStack gap={2}>
              <Text type="label">Workout done on</Text>
              <ToggleButtonGroup label="Workout done on" value={form.date === today() ? "0" : form.date === dayAgo(1) ? "1" : null} onChange={v => { if (typeof v === "string") upd({ date: dayAgo(+v) }) }}>
                <ToggleButton value="0" label="Today" /><ToggleButton value="1" label="Yesterday" />
              </ToggleButtonGroup>
              <DateInput label="Or pick a date" value={form.date as never} onChange={v => upd({ date: v || today() })} />
            </VStack>
            <HStack gap={2} wrap="wrap">
              <Button variant="primary" size="lg" label="Save session" onClick={save} />
              {s ? <Button variant="destructive" size="lg" label={armed ? "Tap again to delete" : "Delete log"} onClick={del} /> : null}
            </HStack>
            <HStack gap={2} align="center">
              {status.startsWith("Saved ") && status.includes(" kcal") ? <Critter kind="bear" pose="wave" size={48} /> : null}
              <Text type="supporting" aria-live="polite">{status}</Text>
            </HStack>
            <Text type="supporting" size="xsm">Calories = MET × your resting burn per hour × hours. Auto effort weights the 2024 Compendium of Physical Activities values by the sets you log: squat and deadlift work 5.0, bench, upper-body and isolation work 3.5. RPE is not used because studies find intensity and closeness to failure change session calories little. With your age, resting burn comes from the revised Harris-Benedict equation instead of the standard 1 kcal/kg/h, which overstates it at higher bodyweights. Treat this as a rough estimate.</Text>
          </VStack>
        </Card>

        <Card elevation="low">
          <VStack gap={3}>
            <Heading level={2}>e1RM progress</Heading>
            <Chart label="Best estimated one-rep max per week for squat, bench and deadlift" dp={0} empty="Log a competition squat, bench or deadlift with weight, reps and RPE."
              series={(Object.keys(wk) as Lift[]).map(t => ({ name: t, color: LIFT_COLOR[t], pts: wk[t].map((v, x) => v ? [x, v, `${t}, week ${x}: ${Math.round(v)} kg`] as [number, number, string] : null).filter(Boolean) as [number, number, string][] }))} />
          </VStack>
        </Card>

        <Card elevation="low">
          <VStack gap={3}>
            <Heading level={2}>Records</Heading>
            {Object.keys(mx).length ? <Text>{TLIFTS.filter(t => mx[t]).map(t => `${t} ${mx[t]} kg (${(mx[t]! / bwNow).toFixed(2)}× bodyweight)`).join(" · ")}</Text> : null}
            {total ? <Text>Total <Text weight="semibold" color="primary">{total} kg</Text> · DOTS <Text weight="semibold" color="accent">{dots(total, bwNow).toFixed(1)}</Text> at {bwNow} kg</Text> : null}
            <Table<{ id: number }> density="compact" idKey="id" data={Array.from({ length: 10 }, (_, i) => ({ id: i + 1 })).filter(x => TLIFTS.some(t => recs[t][x.id]))}
              emptyState={<EmptyState title="No records yet" description="Log a competition squat, bench or deadlift with weight and reps." isCompact />}
              columns={[{ key: "id", header: "Reps", renderCell: x => <Text hasTabularNumbers>{x.id}{x.id === 10 ? "+" : ""}</Text> },
                ...TLIFTS.map(t => ({ key: t as never, header: t, renderCell: (x: { id: number }) => { const r = recs[t][x.id]; return r ? <VStack gap={0.5}><Text weight="semibold" hasTabularNumbers>{r.w} kg</Text><Text type="supporting" size="xsm">{r.date}</Text></VStack> : <Text type="supporting">—</Text> } }))]} />
            <Text type="supporting" size="xsm">Heaviest weight for that many reps or more, from every block, test day included. Maxes are your best test-day attempts, else estimated maxes, so the total and DOTS are estimates until you test. DOTS compares strength across bodyweights (men's formula): as you cut, the same total scores higher. A ★ beside a set means it beats your record for that rep count.</Text>
          </VStack>
        </Card>

        <Card elevation="low">
          <VStack gap={3}>
            <Heading level={2}>Weekly volume</Heading>
            <Chart label="Tonnage per week for squat, bench and deadlift" dp={1} unit="t" empty="Log a competition squat, bench or deadlift with weight and reps."
              series={(Object.keys(ton) as Lift[]).map(t => ({ name: t, color: LIFT_COLOR[t], pts: ton[t].map((v, x) => v ? [x, v / 1000, `${t}, week ${x}: ${(v / 1000).toFixed(1)} t`] as [number, number, string] : null).filter(Boolean) as [number, number, string][] }))} />
            <Text type="supporting" size="xsm">Tonnage is weight × reps added up for the competition lifts (main and volume days), in tonnes. Accessories and variations aren't counted. A sudden jump week to week is a sign to watch recovery.</Text>
          </VStack>
        </Card>

        <Card elevation="low">
          <VStack gap={3}>
            <Heading level={2}>Bodyweight at sessions</Heading>
            <Chart label="Bodyweight recorded with each logged session" dp={1} empty="Your bodyweight is saved with each session. Update the Bodyweight box and save."
              series={[{ name: "Bodyweight", color: "var(--color-text-primary)", pts: S.filter(x => +x.bw > 0).map(x => [x.week + x.day / 6, +x.bw, `Week ${x.week} ${DAYS[x.day]} (${x.date}): ${x.bw} kg`] as [number, number, string]) }]} />
          </VStack>
        </Card>

        <VStack gap={3}>
          <Heading level={2}>History</Heading>
          <HStack gap={6} wrap="wrap">
            <Text type="supporting"><Text weight="semibold" color="primary">{S.length}</Text> of 47 sessions</Text>
            <Text type="supporting"><Text weight="semibold" color="primary">{Math.floor(tm / 60)} h {tm % 60} min</Text> trained</Text>
            <Text type="supporting"><Text weight="semibold" color="primary">{tk.toLocaleString()}</Text> kcal est.</Text>
          </HStack>
          <Table<Session & { id: string }> density="compact" idKey="id" data={S.slice().reverse().map(x => ({ ...x, id: key(x.week, x.day) }))}
            emptyState={<EmptyState icon={<Critter kind="bear" pose="wave" size={80} />} title="No sessions logged yet" description="Fill in today's sheet and press Save session." isCompact />}
            columns={[
              { key: "id", header: "Session", renderCell: x => <VStack gap={0.5}><Text weight="medium">W{x.week} {DAYS[x.day] ?? ""}</Text><Text type="supporting">{x.date}</Text></VStack> },
              { key: "lifts", header: "Best e1RM", renderCell: x => <VStack gap={0.5}><Text>{bestText(x) || "—"}</Text>{x.notes ? <Text type="supporting">{x.notes}</Text> : null}</VStack> },
              { key: "kcal", header: "Energy", renderCell: x => <VStack gap={0.5}><Text hasTabularNumbers>{+x.kcal || 0} kcal</Text><Text type="supporting">{+x.dur || 0} min</Text></VStack> },
            ]} />
        </VStack>

        {w === 8 || S.some(x => x.week === 8) || blocks.length ? <Card elevation="low">
          <VStack gap={3}>
            <Heading level={2}>Next block</Heading>
            {(() => { const m = blockMaxes(sessions, t => currentMax(sessions, t)); return <Text>When you finish week 8, start a new 8-week block. These weeks are saved under Past blocks, the log starts again at week 1, and your maxes carry over for the weight suggestions{Object.keys(m).length ? `: ${Object.entries(m).map(([t, v]) => `${t} ${v} kg`).join(", ")}` : ""}. Test-day attempts count first; otherwise your best estimate.</Text> })()}
            <HStack><Button variant={newArmed ? "destructive" : "secondary"} label={newArmed ? "Tap again to start a new block" : "Start a new block"} onClick={newBlock} isDisabled={!S.length} /></HStack>
            {blocks.length ? <VStack gap={1}>
              <Text type="label">Past blocks</Text>
              {blocks.map((b, i) => <Text key={b.started} type="supporting">Block {i + 1}: {b.started} to {b.ended}, {Object.keys(b.sessions || {}).length} sessions{Object.keys(b.maxes || {}).length ? " · " + Object.entries(b.maxes).map(([t, v]) => `${t} ${v}`).join(", ") + " kg" : ""}</Text>)}
            </VStack> : null}
          </VStack>
        </Card> : null}

        <Card variant="muted">
          <VStack gap={3}>
            <Heading level={2}>Backup</Heading>
            <Text>Your training log and diet log are stored only on this phone. Export a backup every week or so and save it to Files or iCloud Drive. Restoring merges a backup into this log; where both have the same session, the newer save wins.</Text>
            <HStack gap={2} wrap="wrap" align="end">
              <Button label="Export backup" clickAction={async () => setBk(await exportBackup(sessions, cfg))} />
              <FileInput label="Restore from backup" isLabelHidden placeholder="Restore from backup" accept=".json,application/json" value={file} onChange={x => restore(x as File | null)} />
            </HStack>
            {bk ? <Text type="supporting" aria-live="polite">{bk}</Text> : null}
          </VStack>
        </Card>
        </VStack>
      </VStack>
    </VStack>
  );
}
