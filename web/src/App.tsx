import { useEffect, useState } from "react";
import { VStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import Training from "./Training";
import Diet from "./Diet";
import RestTimer from "./RestTimer";
import { HStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { loadLog, exportBackup, readLS } from "./logic/store";
import { today } from "./logic/program";

// Ask the browser not to clear this app's storage when the phone runs low (ignored where unsupported).
navigator.storage?.persist?.().catch(() => {});

// Days since the last backup, or null when there is nothing worth backing up yet / it was done this week.
function backupDue() {
  const n = Object.keys(loadLog().sessions).length + Object.keys(readLS<object>("pl8-diet", {})).length + Object.keys(readLS<object>("pl8-bw", {})).length;
  const last = readLS<string>("pl8-lastbk", ""), days = last ? Math.round((Date.parse(today()) - Date.parse(last)) / 864e5) : null;
  return n >= 3 && (days == null || days >= 7) ? days ?? -1 : null;
}

// Training / Diet tabs, routed on the hash so the app reopens where you left it.
const view = () => location.hash === "#diet" ? "diet" : "training";

export default function App() {
  const [v, setV] = useState(view);
  const [due, setDue] = useState(backupDue), [bk, setBk] = useState("");
  // On Sundays, point to the weekly check-in in Diet.
  const [sunday, setSunday] = useState(() => new Date().getDay() === 0);
  const openCheckIn = () => { setSunday(false); location.hash = "diet"; setTimeout(() => document.getElementById("checkin")?.scrollIntoView({ behavior: "smooth", block: "start" }), 400) };
  useEffect(() => { const f = () => { setV(view()); scrollTo(0, 0) }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f) }, []);
  return (
    <VStack gap={0} style={{ minHeight: "100dvh", paddingBottom: "calc(var(--spacing-10) * 2 + env(safe-area-inset-bottom))" }}>
      {due != null ? <Card elevation="med" padding={3} maxWidth={1600} style={{ marginInline: "auto", marginTop: "calc(var(--spacing-3) + env(safe-area-inset-top))", width: "calc(100% - 2 * var(--spacing-4))" }}>
        <HStack gap={3} align="center" hAlign="between" wrap="wrap">
          <Text>{bk || (due < 0 ? "You haven't backed up yet. Your log lives only on this phone." : `Last backup ${due} days ago. Your log lives only on this phone.`)}</Text>
          <HStack gap={2}>
            <Button size="sm" variant="primary" label="Back up now" clickAction={async () => { const m = await exportBackup(loadLog().sessions, loadLog().cfg); setBk(m); if (backupDue() == null) setTimeout(() => setDue(null), 2500) }} />
            <Button size="sm" variant="ghost" label="Later" onClick={() => setDue(null)} />
          </HStack>
        </HStack>
      </Card> : null}
      {sunday && v !== "diet" ? <Card elevation="med" padding={3} maxWidth={1600} style={{ marginInline: "auto", marginTop: "calc(var(--spacing-3) + env(safe-area-inset-top))", width: "calc(100% - 2 * var(--spacing-4))" }}>
        <HStack gap={3} align="center" hAlign="between" wrap="wrap">
          <Text>Your weekly check-in is ready: how the week went and one thing to change.</Text>
          <HStack gap={2}><Button size="sm" variant="primary" label="Open check-in" onClick={openCheckIn} /><Button size="sm" variant="ghost" label="Later" onClick={() => setSunday(false)} /></HStack>
        </HStack>
      </Card> : null}
      {/* Training stays mounted so unsaved sets survive a look at Diet; Diet mounts fresh to re-read storage. */}
      <VStack gap={0} style={v === "diet" ? { display: "none" } : { animation: "viewIn .3s var(--ease-out)" }}><Training /></VStack>
      {v === "diet" ? <VStack gap={0} style={{ animation: "viewIn .3s var(--ease-out)" }}><Diet /></VStack> : null}
      <VStack as="nav" gap={2} aria-label="Sections" style={{ position: "fixed", insetInline: 0, bottom: 0, zIndex: 5, paddingInline: "var(--spacing-4)", paddingBottom: "calc(var(--spacing-3) + env(safe-area-inset-bottom))" }}>
        <RestTimer />
        <Card elevation="high" padding={1} maxWidth={440} style={{ marginInline: "auto", width: "100%" }}>
          <SegmentedControl label="Sections" layout="fill" size="lg" value={v} onChange={x => { location.hash = x }}>
            <SegmentedControlItem value="training" label="Training" />
            <SegmentedControlItem value="diet" label="Diet" />
          </SegmentedControl>
        </Card>
      </VStack>
    </VStack>
  );
}
