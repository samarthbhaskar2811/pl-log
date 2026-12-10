import { useEffect, useState } from "react";
import { VStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import Training from "./Training";
import Diet from "./Diet";

// Training / Diet tabs, routed on the hash so the app reopens where you left it.
const view = () => location.hash === "#diet" ? "diet" : "training";

export default function App() {
  const [v, setV] = useState(view);
  useEffect(() => { const f = () => { setV(view()); scrollTo(0, 0) }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f) }, []);
  return (
    <VStack gap={0} style={{ minHeight: "100dvh", paddingBottom: "calc(var(--spacing-10) * 2 + env(safe-area-inset-bottom))" }}>
      {/* Training stays mounted so unsaved sets survive a look at Diet; Diet mounts fresh to re-read storage. */}
      <VStack gap={0} style={v === "diet" ? { display: "none" } : { animation: "viewIn .45s ease-out" }}><Training /></VStack>
      {v === "diet" ? <VStack gap={0} style={{ animation: "viewIn .45s ease-out" }}><Diet /></VStack> : null}
      <VStack as="nav" aria-label="Sections" style={{ position: "fixed", insetInline: 0, bottom: 0, zIndex: 5, paddingInline: "var(--spacing-4)", paddingBottom: "calc(var(--spacing-3) + env(safe-area-inset-bottom))" }}>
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
