import { describe, expect, it } from 'vitest';
import { cardReading, checkCode, newValves, powerResult, pullLever, turnValve, type Power, type ValveId } from '../../src/core/puzzles';

const subsets = <T,>(all: T[]) => all.reduce<T[][]>((sets, x) => sets.concat(sets.map((s) => [...s, x])), [[]]);
const orders = <T,>(all: T[]): T[][] => (all.length < 2 ? [all] : all.flatMap((x, i) => orders(all.filter((_, j) => j !== i)).map((r) => [x, ...r])));

describe('power', () => {
  const all = subsets<keyof Power>(['light', 'scan', 'vent', 'door']).map((on) => ({
    on, result: powerResult({ light: on.includes('light'), scan: on.includes('scan'), vent: on.includes('vent'), door: on.includes('door') }),
  }));
  it('opens the door in exactly four ways', () => {
    expect(all.filter((a) => a.result === 'open').map((a) => a.on.join('+')).sort()).toEqual(['door', 'light+door', 'scan+door', 'vent+door']);
  });
  it('starts closed and reports an overload', () => {
    expect(powerResult({ light: true, scan: true, vent: true, door: false })).toBe('closed');
    expect(powerResult({ light: true, scan: false, vent: true, door: true })).toBe('over');
  });
});

describe('code', () => {
  it('keeps the first and third digit and never shows the answer', () => {
    const seen = Array.from({ length: 50 }, (_, i) => cardReading(i + 1));
    expect(seen[0]).toBe('4196');
    expect(seen.every((c) => c[0] === '4' && c[2] === '9' && !checkCode(c))).toBe(true);
    expect(new Set(seen).size).toBeGreaterThan(2);
    expect(seen.every((c, i) => i === 0 || c !== seen[i - 1])).toBe(true);
  });
  it('accepts only 4792', () => {
    expect(checkCode('4792')).toBe(true);
    for (const bad of ['4297', '4196', '479', '47922', '']) expect(checkCode(bad)).toBe(false);
  });
});

describe('valves', () => {
  const turn = (ids: ValveId[]) => ids.reduce(turnValve, newValves());
  it('has one winning set, and only when C comes before both A and B are open', () => {
    const wins = subsets<ValveId>(['A', 'B', 'C', 'D']).flatMap(orders).filter((o) => pullLever(turn(o))).map((o) => o.join(''));
    expect(wins.sort()).toEqual(['ACB', 'BCA', 'CAB', 'CBA']);
  });
  it('bursts like it did for the other one', () => {
    expect(turn(['A', 'C', 'B']).pressure).toBe(60);
    expect(turn(['A', 'C', 'B', 'D'])).toMatchObject({ pressure: 80, burst: true });
    expect(turn(['A', 'B']).burst).toBe(true);
  });
  it('turns each valve once', () => {
    expect(turn(['A', 'A']).pressure).toBe(50);
  });
});
