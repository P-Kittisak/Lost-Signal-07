import { describe, expect, it } from 'vitest';
import { alone, ALCOVES, ARM, armAt, bodies, CALL, CREW, dosed, hidden, inOrder, joined, KEY_BODY, matched, NIGHT, objections, rodsSet, seated, SHAPES, tray, type Crew, type Night, type Piece, type Shape } from '../../src/core/puzzles2';

const perms = <T,>(a: readonly T[]): T[][] => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]]);
const tuples = <T,>(a: readonly T[], n: number): T[][] => (n ? tuples(a, n - 1).flatMap((t) => a.map((x) => [...t, x])) : [[]]);
const only = <T,>(all: T[], ok: (x: T) => boolean) => { const hits = all.filter(ok); expect(hits).toHaveLength(1); return hits[0]; };

describe('puzzles 4 to 11 have exactly one answer', () => {
  it('4: seats, and the sentences that never change lead there alone', () => {
    expect(only(perms(CREW), seated)).toEqual(['ilse', 'noor', 'sora', 'tham', 'dom']);
    const at = (p: Crew[], c: Crew) => p.indexOf(c); const beside = (a: number, b: number) => [[1, 2], [3, 4]].some((s) => s.includes(a) && s.includes(b)); const across = (a: number, b: number) => Math.abs(a - b) === 2 && a > 0 && b > 0;
    only(perms(CREW), (p) => at(p, 'ilse') === 0 && at(p, 'dom') === 4 && beside(at(p, 'dom'), at(p, 'tham')) && across(at(p, 'tham'), at(p, 'noor')) && beside(at(p, 'noor'), at(p, 'sora')));
  });
  it('5: the tray', () => {
    const sets = Array.from({ length: 32 }, (_, m) => CREW.filter((_c, i) => m & (1 << i)));
    expect(only(sets, (s) => tray(s) === 'right')).toEqual(['ilse', 'noor', 'sora']);
    expect(dosed([...CREW])).toBe(32); expect(tray(['ilse', 'dom'])).toBe('count'); expect(tray(['tham', 'noor', 'sora'])).toBe('sum');
  });
  it('6: only the signal is left, whatever the empty band does', () => {
    const hits = tuples([true, false], 6).filter(alone); expect(hits).toHaveLength(2); for (const h of hits) expect([h[0], h[1], h[2], h[3], h[5]]).toEqual([true, true, true, false, true]);
  });
  it('7: the night, and who objects', () => {
    only(perms(NIGHT), (p) => objections(p).length === 0); only(perms(NIGHT), inOrder);
    expect(objections(NIGHT.slice() as Night[])).toEqual([]);
    expect(objections(['reactor', 'vote', 'dose', 'mnemos', 'lock', 'quiet']).sort()).toEqual(['dom', 'ilse']);
  });
  it('8: rods', () => expect(only(tuples([0, 1, 2, 3, 4], 5), rodsSet)).toEqual([1, 3, 0, 4, 2]));
  it('9: the body with the key', () => {
    for (const prev of [106, 107, 240]) {
      const all = bodies(prev); const last = Math.max(...all.filter((b) => b.frost).map((b) => b.n));
      expect(only(all, (b) => b.frost && !b.burned && b.days > 7 && b.n !== last).n).toBe(KEY_BODY);
    }
  });
  it('10: lamps', () => { const s = only(tuples(SHAPES, 5), matched) as Shape[]; expect(s).toEqual([...CALL].reverse()); expect(matched(CALL)).toBe(false); });
  it('11: the pieces', () => expect(only(perms<Piece>(['A', 'B', 'C', 'D', 'E']), joined)).toEqual(['A', 'B', 'C', 'D', 'E']));
});

describe('the arm', () => {
  it('stays on its rail and comes back', () => {
    for (let t = 0; t < 80; t += 0.1) { const a = armAt(t); expect(a.x).toBeGreaterThanOrEqual(ARM.from); expect(a.x).toBeLessThanOrEqual(ARM.to); }
    expect(armAt(0).dir).toBe(1); expect(armAt(14).dir).toBe(-1);
  });
  it('cannot be passed by just walking on, however long the player looks around first', () => {
    for (const from of [62, 70]) for (let wait = 0; wait < 12; wait += 0.1) {
      let met = false; for (let t = 0; from + 50 * t < 1290 && !met; t += 0.02) { const x = from + 50 * t; met = !hidden(x) && Math.abs(armAt(ARM.start + wait + t).x - x) < ARM.reach; }
      expect(met, `from ${from} after ${wait.toFixed(1)} s`).toBe(true);
    }
  });
  it('can always be passed by someone who walks at 50 pixels a second', () => {
    // from each hiding place, some moment lets you reach the next one untouched
    const stops = [100, ...ALCOVES, 1292];
    for (let i = 0; i + 1 < stops.length; i++) {
      const ok = (start: number) => { for (let t = 0; ; t += 0.05) { const x = stops[i] + 50 * t; if (x >= stops[i + 1]) return true; if (!hidden(x) && Math.abs(armAt(start + t).x - x) < ARM.reach) return false; } };
      const moments = Array.from({ length: 280 }, (_, k) => k / 10).filter(ok);
      expect(moments.length, `from ${stops[i]}`).toBeGreaterThan(40);
    }
  });
});
