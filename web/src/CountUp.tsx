import useCountUp from "./useCountUp";

// A number that counts up to its value and gives a small tick when it lands.
export default function CountUp({ v }: { v: number }) {
  const n = useCountUp(v);
  return <span className="count" key={v}>{n}</span>;
}
