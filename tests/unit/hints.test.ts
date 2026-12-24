import { describe, expect, it } from 'vitest';
import { HINT_AT, hintsReady, spend } from '../../src/core/hints';
import { TEXT } from '../../src/i18n';

describe('hints', () => {
  it('open one after the other, and never more than were written', () => {
    const [a, b] = HINT_AT;
    expect([0, a - 1, a, b - 1, b, 9999].map((s) => hintsReady({ code: s }, 'code', 2))).toEqual([0, 0, 1, 1, 2, 2]);
    expect(hintsReady({ chairs: 9999 }, 'chairs', 1)).toBe(1); expect(hintsReady({ palm: 9999 }, 'palm', 0)).toBe(0); expect(hintsReady({}, 'code', 2)).toBe(0);
  });
  it('count time for the goal, and for a puzzle opened out of order', () => {
    let s = spend({}, 'doses', null, 100); expect(s).toEqual({ doses: 100 });
    s = spend(s, 'doses', 'doses', 10); expect(s).toEqual({ doses: 110 });
    s = spend(s, 'doses', 'bands', 5); expect(s).toEqual({ doses: 115, bands: 5 });
  });
  it('exist for every puzzle that has to be thought out', () => {
    for (const p of ['power', 'code', 'valves', 'seats', 'doses', 'bands', 'order', 'rods', 'bodies', 'lamps', 'wave']) for (const n of [1, 2]) expect(TEXT.en[`hint.${p}.${n}`], `${p}.${n}`).toBeTruthy();
  });
});
