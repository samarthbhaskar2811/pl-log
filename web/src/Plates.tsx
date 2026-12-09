import { useRef, useState } from "react";
import type { Lift } from "./logic/program";
import "./plates.css";

// Your maxes as 3D bumper plates: they roll in once, tilt under your finger, and flip on tap to show progress.
// Astryx has no 3D primitive, so this one component carries its own small stylesheet (theme tokens only).
export type PlateData = { t: Lift; cur: number | null; d: number | null };
let rolled = false;

export default function Plates({ data }: { data: PlateData[] }) {
  const [flip, setFlip] = useState<Record<string, boolean>>({});
  const ref = useRef<HTMLElement>(null);
  const [roll] = useState(() => { const r = !rolled; rolled = true; return r });
  const tilt = (e: React.PointerEvent) => {
    const m = ref.current!, r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    m.style.setProperty("--ry", (x * 50).toFixed(1) + "deg"); m.style.setProperty("--rx", (-y * 40 + 8).toFixed(1) + "deg");
  };
  const rest = () => { ref.current?.style.removeProperty("--ry"); ref.current?.style.removeProperty("--rx") };
  return (
    <section ref={ref} className={"plates" + (roll ? " roll-in" : "")} onPointerMove={tilt} onPointerLeave={rest} onPointerCancel={rest} onPointerUp={e => { if (e.pointerType !== "mouse") rest() }}>
      {data.map(({ t, cur, d }) => {
        const back = d === null ? (cur ? "First estimate" : "Log a top set to estimate") : (d >= 0 ? "+" : "") + d + " kg since first";
        return (
          <button key={t} type="button" className={"plate " + t.toLowerCase() + (cur ? "" : " noval")} aria-pressed={!!flip[t]}
            aria-label={`${t} e1RM ${cur ? Math.round(cur) + " kg" : "not estimated yet"}. ${back}.`} onClick={() => setFlip(f => ({ ...f, [t]: !f[t] }))}>
            <span className="tilt"><span className="roll"><span className="disc" aria-hidden="true">
              <span className="ear" /><span className="ear r" />
              <span className="rim" /><span className="rim" /><span className="rim" />
              <span className="face"><span className="lab">{t}</span><b>{cur ? <>{Math.round(cur)}<small>kg</small></> : "—"}</b></span>
              <span className="face back"><span className="lab">{d === null ? back : "since first"}</span><b>{d === null ? "—" : <>{(d >= 0 ? "+" : "") + d}<small>kg</small></>}</b></span>
            </span></span></span>
          </button>
        );
      })}
    </section>
  );
}
