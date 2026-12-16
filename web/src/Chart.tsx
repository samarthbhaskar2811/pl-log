import { useLayoutEffect, useRef, useState } from "react";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { EmptyState } from "@astryxdesign/core/EmptyState";

// Line chart over weeks 1–8. series: [{name,color,pts:[[x,value,tooltip]]}]. Ported from the original plot().
export type Series = { name: string; color: string; pts: [number, number, string][] };

export default function Chart({ series, dp, label, empty, unit = "kg" }: { series: Series[]; dp: number; label: string; empty: string; unit?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [W, setW] = useState(0);
  useLayoutEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect() }, []);
  const H = 260, all = series.flatMap(s => s.pts.map(p => p[1])), f = (v: number) => v.toFixed(dp);
  let g: React.ReactNode = null;
  if (all.length && W) {
    let lo = Math.min(...all), hi = Math.max(...all); const pad = Math.max(dp ? 1 : 5, (hi - lo) * .08);
    const step = [.1, .2, .5, 1, 2, 5, 10, 20, 25, 50, 100, 250, 500, 1000].find(s => (hi - lo + 2 * pad) / s <= 5) || 1000; lo = Math.floor((lo - pad) / step) * step; hi = Math.ceil((hi + pad) / step) * step;
    const m = { l: 46, r: 14, t: 12, b: 28 }, narrow = W < 520, x = (w: number) => m.l + (w - 1) / 7.85 * (W - m.l - m.r), y = (v: number) => m.t + (hi - v) / (hi - lo) * (H - m.t - m.b);
    const ticks: number[] = []; for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(v);
    const ax = { fill: "var(--color-text-secondary)", fontSize: 12, fontFamily: "var(--font-family-body)" };
    g = <>
      {ticks.map(v => <g key={v}><line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} stroke="var(--color-border)" /><text x={m.l - 8} y={y(v) + 4} textAnchor="end" style={ax}>{+v.toFixed(1)}</text></g>)}
      {[1, 2, 3, 4, 5, 6, 7, 8].map(w => <text key={w} x={x(w)} y={H - 8} textAnchor="middle" style={ax}>{narrow ? w : "Week " + w}</text>)}
      {series.filter(s => s.pts.length).map(s => <g key={s.name}>
        <path d={s.pts.map((p, i) => (i ? "L" : "M") + x(p[0]) + " " + y(p[1])).join("")} fill="none" stroke={s.color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        {s.pts.map((p, i) => <circle key={i} cx={x(p[0])} cy={y(p[1])} r={5} fill={s.color} stroke="var(--color-background-card)" strokeWidth={2}><title>{p[2]}</title></circle>)}
      </g>)}
    </>;
  }
  return (
    <VStack gap={2}>
      <HStack gap={4} wrap="wrap">
        {series.map(s => { const v = s.pts.map(p => p[1]), a = v.length ? +f(v.at(-1)!) : 0, d = v.length > 1 ? +(a - +f(v[0])).toFixed(dp) : 0; return (
          <HStack key={s.name} gap={1.5} align="center">
            <svg width="14" height="4" aria-hidden="true"><rect width="14" height="4" rx="2" fill={s.color} /></svg>
            <Text type="supporting">{s.name} <Text weight="semibold" color="primary">{v.length ? f(a) + " " + unit : "—"}</Text>{v.length > 1 ? ` (${d >= 0 ? "+" : ""}${d.toFixed(dp)} since first)` : ""}</Text>
          </HStack>) })}
      </HStack>
      {all.length ? null : <EmptyState title="Nothing to chart yet" description={empty} isCompact />}
      <svg ref={ref} role="img" aria-label={label} width="100%" height={all.length ? H : 0} style={{ display: "block" }}>{g}</svg>
    </VStack>
  );
}
