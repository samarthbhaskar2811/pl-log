import "./critter.css";

// Original panda and bear mascots, drawn inline so they take the theme's colour tokens.
type Kind = "panda" | "bear";
type Pose = "lift" | "eat" | "sleep" | "wave";

const C = {
  ink: "var(--color-background-body)",
  white: "var(--color-text-primary)",
  bear: "color-mix(in srgb, var(--color-background-red) 55%, var(--color-background-yellow))",
  muzzle: "color-mix(in srgb, var(--color-text-primary) 70%, var(--color-background-yellow))",
  blush: "color-mix(in srgb, var(--color-background-red) 80%, transparent)",
  red: "var(--color-background-red)", blue: "var(--color-background-blue)", yellow: "var(--color-background-yellow)",
};

export default function Critter({ kind, pose, size = 96 }: { kind: Kind; pose: Pose; size?: number }) {
  const p = kind === "panda", fur = p ? C.white : C.bear, limb = p ? C.ink : C.bear, line = { stroke: C.ink, strokeWidth: 2.5, strokeLinecap: "round" as const, fill: "none" };
  const closed = pose === "sleep";
  const arm = (d: string) => <path d={d} stroke={limb} strokeWidth={13} strokeLinecap="round" fill="none" />;
  return (
    <svg className={"critter " + pose} viewBox="0 0 120 132" width={size} height={size * 1.1} aria-hidden="true" focusable="false">
      {/* body + feet */}
      <ellipse cx="60" cy="104" rx="28" ry="22" fill={fur} />
      {p ? null : <ellipse cx="60" cy="108" rx="16" ry="13" fill={C.muzzle} />}
      <ellipse cx="42" cy="123" rx="11" ry="7" fill={limb} /><ellipse cx="78" cy="123" rx="11" ry="7" fill={limb} />

      {/* arms (behind the head) */}
      {pose === "lift" ? <g className="bar">{arm("M38 92 L24 14")}{arm("M82 92 L96 14")}
        <line x1="2" y1="12" x2="118" y2="12" stroke={C.white} strokeWidth={3} strokeLinecap="round" />
        <rect x="4" y="2" width="8" height="20" rx="3" fill={C.red} /><rect x="13" y="5" width="6" height="14" rx="2" fill={C.blue} />
        <rect x="108" y="2" width="8" height="20" rx="3" fill={C.red} /><rect x="101" y="5" width="6" height="14" rx="2" fill={C.blue} /></g> : null}
      {pose === "wave" ? <>{arm("M38 94 L30 112")}<g className="paw">{arm("M82 92 L100 62")}</g></> : null}
      {pose === "sleep" ? <>{arm("M38 96 L34 114")}{arm("M82 96 L86 114")}</> : null}

      {/* head */}
      <circle cx="36" cy="34" r="11" fill={limb} /><circle cx="84" cy="34" r="11" fill={limb} />
      {p ? null : <><circle cx="36" cy="34" r="5.5" fill={C.muzzle} /><circle cx="84" cy="34" r="5.5" fill={C.muzzle} /></>}
      <ellipse cx="60" cy="58" rx="32" ry="29" fill={fur} />
      {p ? <><ellipse cx="46" cy="58" rx="8" ry="10.5" fill={C.ink} transform="rotate(25 46 58)" /><ellipse cx="74" cy="58" rx="8" ry="10.5" fill={C.ink} transform="rotate(-25 74 58)" /></> : null}
      {closed
        ? <><path d="M41 59 q5 4 10 0" {...line} stroke={p ? C.white : C.ink} /><path d="M69 59 q5 4 10 0" {...line} stroke={p ? C.white : C.ink} /></>
        : <><circle cx="47" cy="58" r="4" fill={p ? C.white : C.ink} /><circle cx="73" cy="58" r="4" fill={p ? C.white : C.ink} />
          <circle cx="48.3" cy="56.6" r="1.4" fill={p ? C.ink : C.white} /><circle cx="74.3" cy="56.6" r="1.4" fill={p ? C.ink : C.white} /></>}
      {p ? null : <ellipse cx="60" cy="71" rx="11" ry="8" fill={C.muzzle} />}
      <ellipse cx="60" cy="67" rx="4.5" ry="3.2" fill={C.ink} />
      <path d="M54 73 q3 3 6 0 q3 3 6 0" {...line} strokeWidth={2} />
      <ellipse cx="38" cy="70" rx="5.5" ry="3.2" fill={C.blush} /><ellipse cx="82" cy="70" rx="5.5" ry="3.2" fill={C.blush} />

      {/* props in front */}
      {pose === "eat" ? <>{arm("M38 92 L50 104")}{arm("M82 92 L70 104")}
        <path d="M38 100 h44 a22 18 0 0 1 -44 0z" fill={C.yellow} /><path d="M38 100 h44" stroke={C.ink} strokeWidth={2} strokeOpacity={.3} />
        <line x1="70" y1="98" x2="92" y2="80" stroke={C.white} strokeWidth={2.5} strokeLinecap="round" /><line x1="74" y1="99" x2="97" y2="84" stroke={C.white} strokeWidth={2.5} strokeLinecap="round" />
        <g className="steam" {...line} stroke={C.white} strokeOpacity={.6}><path d="M52 94 q-3 -5 0 -10" /><path d="M60 92 q-3 -5 0 -10" /></g></> : null}
      {pose === "sleep" ? <g className="zz" fill={C.white} fontFamily="var(--font-family-heading)" fontWeight="700"><text x="94" y="30" fontSize="16">z</text><text x="106" y="16" fontSize="11">z</text></g> : null}
    </svg>
  );
}
