import { readLS } from "./store";
import { body } from "./diet";
import { sessionKcal } from "./program";

// MET values from the Compendium of Physical Activities (approximate, general effort).
export const ACTS: [string, number][] = [
  ["Walking, slow (3 km/h)", 2.8], ["Walking, moderate (5 km/h)", 3.5], ["Walking, brisk (6 km/h)", 4.3], ["Hiking / walking uphill", 6.0],
  ["Stair climbing", 4.0], ["Running, easy (8 km/h)", 8.3], ["Running, steady (10 km/h)", 9.8], ["Running, fast (12 km/h)", 11.5],
  ["Cycling, leisurely", 4.0], ["Cycling, moderate (20 km/h)", 8.0], ["Swimming laps, moderate", 5.8],
  ["Football, casual", 7.0], ["Basketball, game", 8.0], ["Basketball, light shooting", 4.5], ["Cricket", 4.8], ["Badminton", 5.5], ["Tennis, singles", 8.0], ["Tennis, doubles", 6.0],
  ["Table tennis", 4.0], ["Volleyball, casual", 4.0], ["Squash", 7.3], ["Golf, walking", 4.8], ["Martial arts, moderate", 5.3],
  ["Elliptical, moderate", 5.0], ["Rowing machine, moderate", 7.0], ["Jump rope", 11.8], ["Circuit / HIIT", 8.0],
  ["Yoga", 2.5], ["Stretching", 2.3], ["Dancing", 5.0], ["Housework / cleaning", 3.3], ["Gardening", 3.8],
];

export type Act = { id: string; n: string; min: number; k: number };

// Same method as the training estimate: MET × resting kcal per hour × hours.
export function actKcal(met: number, min: number) { const b = body(); return sessionKcal(met, min, b.bw, b.ht, b.age).k }
export const actBurn = (acts: Act[]) => acts.reduce((a, x) => a + x.k, 0);
export const readActs = () => readLS<Record<string, Act[]>>("pl8-act", {});

console.assert(actKcal(3.5, 60) > 0 && actKcal(8, 0) === 0, "actKcal");
