import { useLayoutEffect, useRef, useState } from "react";

// Weigh-ins by date: a dot per morning and the smoothed trend as a line. pts: [date, weight, trend].
export default function WeightChart({ pts }: { pts: [string, number, number][] }) {
  const ref = useRef<SVGSVGElement>(null), [W, setW] = useState(0);
  useLayoutEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect() }, []);
  const H = 180, m = { l: 42, r: 10, t: 10, b: 24 };
  let g: React.ReactNode = null;
  if (pts.length && W) {
    const t = (d: string) => Date.parse(d), t0 = t(pts[0][0]), t1 = Math.max(t(pts.at(-1)![0]), t0 + 864e5);
    const v = pts.flatMap(p => [p[1], p[2]]), lo = Math.floor(Math.min(...v) - .5), hi = Math.ceil(Math.max(...v) + .5);
    const x = (d: string) => m.l + (t(d) - t0) / (t1 - t0) * (W - m.l - m.r), y = (k: number) => m.t + (hi - k) / (hi - lo) * (H - m.t - m.b);
    const ax = { fill: "var(--color-text-secondary)", fontSize: 12, fontFamily: "var(--font-family-body)" }, step = Math.max(1, Math.ceil((hi - lo) / 4));
    const ticks: number[] = []; for (let k = lo; k <= hi; k += step) ticks.push(k);
    g = <>
      {ticks.map(k => <g key={k}><line x1={m.l} x2={W - m.r} y1={y(k)} y2={y(k)} stroke="var(--color-border)" /><text x={m.l - 6} y={y(k) + 4} textAnchor="end" style={ax}>{k}</text></g>)}
      {[pts[0][0], pts.at(-1)![0]].map((d, i) => <text key={i} x={x(d)} y={H - 6} textAnchor={i ? "end" : "start"} style={ax}>{d.slice(5)}</text>)}
      {pts.map(p => <circle key={p[0]} cx={x(p[0])} cy={y(p[1])} r={3} fill="var(--color-text-secondary)"><title>{p[0]}: {p[1]} kg</title></circle>)}
      <path d={pts.map((p, i) => (i ? "L" : "M") + x(p[0]) + " " + y(p[2])).join("")} fill="none" stroke="var(--color-accent)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </>;
  }
  return <svg ref={ref} role="img" aria-label="Morning weigh-ins with the smoothed trend line" width="100%" height={pts.length ? H : 0} style={{ display: "block" }}>{g}</svg>;
}
