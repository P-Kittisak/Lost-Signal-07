// ---- 1: share out the power
export interface Power { light: boolean; scan: boolean; vent: boolean; door: boolean }
export const POWER_COST: Record<keyof Power, number> = { light: 2, scan: 2, vent: 1, door: 3 };
export const POWER_TOTAL = 9;
/** What M-07 takes. It cannot be switched off. */
export const POWER_LOCKED = 4;
export const POWER_START: Power = { light: true, scan: true, vent: true, door: false };

export const powerTotal = (p: Power) =>
  (Object.keys(POWER_COST) as (keyof Power)[]).reduce((sum, k) => sum + (p[k] ? POWER_COST[k] : 0), 0);

export function powerResult(p: Power): 'over' | 'closed' | 'open' {
  if (powerTotal(p) > POWER_TOTAL - POWER_LOCKED) return 'over';
  return p.door ? 'open' : 'closed';
}

// ---- 2: the number that will not hold still
const CODE = '4792';
const READINGS = ['4196', '4398', '4590'];
/** What the card says on the n-th look (from 1). Only the true digits stay. */
export const cardReading = (n: number) => READINGS[(n - 1) % READINGS.length];
export const checkCode = (code: string) => code === CODE;
export const WORN_KEYS = ['2', '4', '7', '9'];

// ---- 3: the other one on the screen
export type ValveId = 'A' | 'B' | 'C' | 'D';
export interface ValveState { pressure: number; used: ValveId[]; burst: boolean }
export const VALVES: Record<ValveId, number> = { A: 30, B: 25, C: -15, D: 20 };
export const PRESSURE = { start: 20, min: 57, max: 63, limit: 70, top: 100 };
/** What the other one did, in order. The last turn burned their hand. */
export const OTHER_TURNS: ValveId[] = ['A', 'C', 'B', 'D'];

export const newValves = (): ValveState => ({ pressure: PRESSURE.start, used: [], burst: false });

export function turnValve(v: ValveState, id: ValveId): ValveState {
  if (v.burst || v.used.includes(id)) return v;
  const pressure = v.pressure + VALVES[id];
  return { pressure, used: [...v.used, id], burst: pressure > PRESSURE.limit };
}

export const pullLever = (v: ValveState) => !v.burst && v.pressure >= PRESSURE.min && v.pressure <= PRESSURE.max;
