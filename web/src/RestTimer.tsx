import { useEffect, useState } from "react";
import { HStack } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";

// Rest timer: starts when you leave a set's weight box after entering a weight (3 min for main lifts,
// 90 s for accessories). It keeps an end time rather than counting ticks, so a backgrounded tab stays right.
// iPhone has no vibration for web apps and sleeps pages when locked, so the alert is a beep while the app is open.
let ctx: AudioContext | null = null;
// Audio can only start inside a real tap; on touch screens that is the finger lifting (pointerup/touchend).
const unlock = () => { try { ctx ??= new AudioContext(); if (ctx.state === "suspended") ctx.resume() } catch { /* no audio */ } };
for (const ev of ["pointerup", "touchend", "keydown"]) addEventListener(ev, unlock, { passive: true });
function beep() {
  navigator.vibrate?.([300, 120, 300]);
  if (!ctx) return;
  for (const at of [0, .35, .7]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25, ctx.currentTime + at); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + at + .25); o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + .3) }
}

const LIFTS = /^(Competition|Close-grip|Paused|Deadlift variation|Squat test|Bench test|Deadlift test)/;

export default function RestTimer() {
  const [end, setEnd] = useState<number | null>(null), [, tick] = useState(0), [leaving, setLeaving] = useState(false);
  // Exits are shorter than entrances: play a 140 ms fade, then remove.
  const close = () => { setLeaving(true); setTimeout(() => { setEnd(null); setLeaving(false) }, 140) };
  useEffect(() => {
    let was = "";
    const on = (e: FocusEvent) => { const i = e.target as HTMLInputElement, l = i.labels?.[0]?.textContent || ""; if (/set \d+ weight$/.test(l)) was = i.value };
    const off = (e: FocusEvent) => {
      const i = e.target as HTMLInputElement, l = i.labels?.[0]?.textContent || "";
      if (/set \d+ weight$/.test(l) && i.value && i.value !== was) setEnd(Date.now() + (LIFTS.test(l) ? 180 : 90) * 1000);
    };
    addEventListener("focusin", on); addEventListener("focusout", off);
    return () => { removeEventListener("focusin", on); removeEventListener("focusout", off) };
  }, []);
  useEffect(() => {
    if (!end) return;
    const id = setInterval(() => { if (Date.now() >= end) { beep(); close() } else tick(x => x + 1) }, 250);
    return () => clearInterval(id);
  }, [end]);
  if (!end) return null;
  const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  return (
    <Card elevation="high" padding={2} role="timer" className={leaving ? "timer-out" : "timer-in"} aria-label="Rest timer" maxWidth={440} style={{ marginInline: "auto", width: "100%" }}>
      <HStack gap={2} align="center" hAlign="between">
        <Text weight="semibold" hasTabularNumbers aria-live="off">Rest {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</Text>
        <HStack gap={1}>
          <Button size="sm" variant="ghost" label="−30 s" onClick={() => setEnd(e => e && Math.max(Date.now() + 1000, e - 30000))} />
          <Button size="sm" variant="ghost" label="+30 s" onClick={() => setEnd(e => e && e + 30000)} />
          <Button size="sm" label="Skip" onClick={close} />
        </HStack>
      </HStack>
    </Card>
  );
}
