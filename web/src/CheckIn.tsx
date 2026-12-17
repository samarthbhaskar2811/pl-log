import { useState } from "react";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { addDays, trend, type Weighins } from "./logic/body";
import { advise, reviewWeek } from "./logic/review";
import { today, type Session } from "./logic/program";
import { repRecords, TLIFTS } from "./logic/lifting";
import { readLS, writeLS } from "./logic/store";

const short = (d: string) => new Date(d + "T12:00").toLocaleDateString(undefined, { day: "numeric", month: "short" });

// One card summarising last Mon–Sun (this week, on a Sunday), with a single suggested change.
export default function CheckIn({ bw, eaten, all, target, pro, goalFor, onKcal }: {
  bw: Weighins; eaten: (d: string) => { k: number; p: number } | null; all: Session[]; target: number; pro: number;
  goalFor: (d: string) => number; onKcal: (k: number) => void;
}) {
  const { from, to } = reviewWeek(today()), days = Array.from({ length: 7 }, (_, i) => addDays(from, i)).filter(d => d < today() || d === to);
  const tr = trend(bw), endT = tr.filter(([d]) => d <= to).at(-1), startT = tr.filter(([d]) => d < from).at(-1);
  const weighins = Object.keys(bw).filter(d => d >= from && d <= to).length, change = endT && startT ? endT[2] - startT[2] : null;
  const food = days.map(d => ({ d, e: eaten(d) })).filter(x => x.e) as { d: string; e: { k: number; p: number } }[];
  const avg = food.length ? food.reduce((a, x) => a + x.e.k, 0) / food.length : 0, goal = food.length ? food.reduce((a, x) => a + goalFor(x.d), 0) / food.length : target;
  const proDays = food.filter(x => x.e.p >= pro).length, wk = all.filter(s => s.date >= from && s.date <= to);
  // A suggestion applied once stays applied for that week ("pl8-checkin"), so it doesn't stack +200 again.
  const [set, setSet] = useState(() => { const c = readLS<{ week?: string; kcal?: number }>("pl8-checkin", {}); return c.week === to ? c.kcal ?? null : null });
  const firstBw = Object.keys(bw).sort()[0], early = !!firstBw && firstBw > addDays(to, -21);
  // Records still standing that were set this week, one line per set (its heaviest rep count).
  const R = repRecords(all), seen = new Map<string, string>();
  for (const t of TLIFTS) R[t].forEach((r, n) => { if (r && r.date >= from && r.date <= to) seen.set(t + r.w + r.date, `${t} ${r.w} kg × ${n}${n === 10 ? "+" : ""}`) });
  const a = advise({ weighins, change, bw: endT?.[2] ?? 0, early, logged: food.length, avg, goal, target, proDays, sessions: wk.length });
  return (
    <Card elevation="med" id="checkin">
      <VStack gap={3}>
        <VStack gap={1}>
          <Heading level={2}>Weekly check-in</Heading>
          <Text type="supporting">{short(from)} to {short(to)}{to === today() ? " (this week)" : ""}</Text>
        </VStack>
        <MetadataList>
          <MetadataListItem label="Weight trend">{change == null ? `${weighins} weigh-ins` : `${change <= 0 ? "" : "+"}${change.toFixed(1)} kg (${weighins} weigh-ins)`}</MetadataListItem>
          <MetadataListItem label="Average eaten">{food.length ? `${Math.round(avg)} kcal on ${food.length} days logged` : "No food logged"}</MetadataListItem>
          <MetadataListItem label="Protein target hit">{`${proDays} of ${food.length} days`}</MetadataListItem>
          <MetadataListItem label="Sessions">{`${wk.length} of 6 · ${wk.reduce((x, s) => x + (+s.dur || 0), 0)} min`}</MetadataListItem>
          <MetadataListItem label="Records">{seen.size ? [...seen.values()].join(", ") : "None this week"}</MetadataListItem>
        </MetadataList>
        <VStack gap={2}>
          <Text type="label">Next week</Text>
          <Text>{set && a.kcal ? `Done: you raised your target to ${set} kcal for this week's suggestion. Check how the next week goes before changing it again.` : a.text}</Text>
          {a.kcal && !set ? <HStack><Button variant="primary" size="sm" label={`Set calorie target to ${a.kcal}`} onClick={() => { onKcal(a.kcal!); setSet(a.kcal!); writeLS("pl8-checkin", { week: to, kcal: a.kcal }) }} /></HStack> : null}
          {set ? <Text type="supporting" aria-live="polite">Calorie target set to {set} kcal. You can change it under Targets.</Text> : null}
        </VStack>
      </VStack>
    </Card>
  );
}
