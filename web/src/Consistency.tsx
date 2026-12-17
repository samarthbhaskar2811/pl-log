import { useState } from "react";
import { VStack, HStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Icon } from "@astryxdesign/core/Icon";
import { Grid } from "@astryxdesign/core/Grid";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { addDays } from "./logic/body";
import { monday, streak } from "./logic/review";
import { today } from "./logic/program";

const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Month view of what you logged each day: training (amber), food (green), weigh-in (grey), plus streaks.
export default function Consistency({ trained, food, weighed }: { trained: Set<string>; food: (d: string) => boolean; weighed: (d: string) => boolean }) {
  const td = today();
  const [month, setMonth] = useState(td.slice(0, 7));
  const first = month + "-01", start = monday(first), days: string[] = [];
  for (let d = start; d.slice(0, 7) <= month; d = addDays(d, 1)) days.push(d);
  const inMonth = days.filter(d => d.slice(0, 7) === month && d <= td);
  const shift = (n: number) => { const t = new Date(first + "T12:00"); t.setMonth(t.getMonth() + n); setMonth(t.toISOString().slice(0, 7)) };
  const label = new Date(first + "T12:00").toLocaleDateString(undefined, { month: "long", year: "numeric" });
  return (
    <Card elevation="low">
      <VStack gap={3}>
        <Heading level={2}>Consistency</Heading>
        <HStack gap={6} wrap="wrap">
          <Text type="supporting"><Text weight="semibold" color="primary">{streak(food, td)}</Text> days in a row with food logged</Text>
          <Text type="supporting"><Text weight="semibold" color="primary">{streak(weighed, td)}</Text> days in a row weighed in</Text>
        </HStack>
        <HStack gap={2} align="center" hAlign="between">
          <IconButton variant="ghost" size="sm" label="Previous month" icon={<Icon icon="chevronLeft" />} onClick={() => shift(-1)} />
          <Text weight="semibold">{label}</Text>
          <IconButton variant="ghost" size="sm" label="Next month" icon={<Icon icon="chevronRight" />} onClick={() => shift(1)} isDisabled={month >= td.slice(0, 7)} />
        </HStack>
        <Grid columns={7} gap={1} role="grid" aria-label={label}>
          {WD.map(x => <Text key={x} type="supporting" size="xsm" justify="center">{x}</Text>)}
          {days.map(d => {
            const inM = d.slice(0, 7) === month, t = trained.has(d), f = food(d), w = weighed(d);
            return <VStack key={d} gap={0.5} align="center" paddingBlock={1} style={{ borderRadius: "var(--radius-md)", background: d === td ? "color-mix(in srgb, var(--color-accent) 22%, transparent)" : undefined, opacity: inM ? 1 : 0 }} aria-hidden={!inM || undefined}>
              <Text size="sm" hasTabularNumbers weight={d === td ? "semibold" : undefined}>{+d.slice(8)}</Text>
              <HStack gap={0.5} style={{ minHeight: "var(--spacing-2)" }}>
                {t ? <StatusDot variant="warning" label="trained" /> : null}
                {f ? <StatusDot variant="success" label="food logged" /> : null}
                {w ? <StatusDot variant="neutral" label="weighed in" /> : null}
              </HStack>
            </VStack>;
          })}
        </Grid>
        <HStack gap={4} wrap="wrap">
          <HStack gap={1} align="center"><StatusDot variant="warning" label="" /><Text type="supporting" size="xsm">Trained</Text></HStack>
          <HStack gap={1} align="center"><StatusDot variant="success" label="" /><Text type="supporting" size="xsm">Food logged</Text></HStack>
          <HStack gap={1} align="center"><StatusDot variant="neutral" label="" /><Text type="supporting" size="xsm">Weighed in</Text></HStack>
        </HStack>
        <Text type="supporting" size="xsm">{(() => { const tn = inMonth.filter(d => trained.has(d)).length, wn = inMonth.filter(weighed).length; return `This month so far: ${tn} training day${tn === 1 ? "" : "s"}, food on ${inMonth.filter(food).length} of ${inMonth.length} days, ${wn} weigh-in${wn === 1 ? "" : "s"}.` })()} Today doesn't break a streak until it's over.</Text>
      </VStack>
    </Card>
  );
}
