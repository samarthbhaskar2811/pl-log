import { useEffect, useRef, useState } from "react";

// Eases a displayed number from its last value to the new one.
export default function useCountUp(target: number, ms = 700) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = target; setShown(target); return }
    const start = performance.now(), a = from.current;
    let id = requestAnimationFrame(function step(now) {
      const p = Math.min(1, (now - start) / ms), v = Math.round(a + (target - a) * (1 - (1 - p) ** 3));
      setShown(v); from.current = v;
      if (p < 1) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [target, ms]);
  return shown;
}
