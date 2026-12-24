import { describe, expect, it } from 'vitest';
import { begin, run, type Action } from '../../src/core/engine';
import { changeStability, newGame } from '../../src/core/state';

describe('state', () => {
  it('starts as body 107 at 80', () => {
    expect(newGame()).toMatchObject({ cycle: 107, stability: 80, room: 'medbay' });
    expect(newGame(108).cycle).toBe(108);
  });
  it('lets the later chapters shake the player further', () => expect(changeStability({ ...newGame(), chapter: 2 }, -500).stability).toBe(10));
  it('keeps stability between 20 and 100 in chapter 1', () => {
    expect(changeStability(newGame(), -500).stability).toBe(20);
    expect(changeStability(newGame(), 500).stability).toBe(100);
  });
});

describe('engine', () => {
  it('applies instant actions and stops at the first one that waits', () => {
    const acts: Action[] = [{ t: 'flag', id: 'a', value: 1 }, { t: 'sfx', id: 'click' }, { t: 'say', who: 'eva', key: 'x' }, { t: 'item', id: 'card' }];
    const r = run(newGame(), acts);
    expect(r.state.flags.a).toBe(1);
    expect(r.emit).toEqual([{ t: 'sfx', id: 'click' }]);
    expect(r.wait).toMatchObject({ t: 'say', key: 'x' });
    expect(r.state.items).toEqual([]);
    expect(run(r.state, r.rest).state.items).toEqual(['card']);
  });
  it('reads conditions when it reaches them', () => {
    const r = run(newGame(), [{ t: 'flag', id: 'a', value: 2 }, { t: 'if', test: (s) => s.flags.a === 2, then: [{ t: 'item', id: 'yes' }], else: [{ t: 'item', id: 'no' }] }]);
    expect(r.state.items).toEqual(['yes']);
  });
  it('never stores the same item or clue twice', () => {
    const twice: Action[] = [{ t: 'item', id: 'c' }, { t: 'item', id: 'c' }, { t: 'evidence', id: 'e' }, { t: 'evidence', id: 'e' }];
    expect(run(newGame(), twice).state).toMatchObject({ items: ['c'], evidence: ['e'] });
  });
  it('starts a once-only event a single time', () => {
    const ev = { id: 'h5', once: true, act: () => [{ t: 'stability', n: -5 }] as Action[] };
    const first = begin(newGame(), ev)!;
    expect(first.actions).toHaveLength(1);
    expect(begin(first.state, ev)).toBeNull();
  });
  it('does not change the state it was given', () => {
    const s = newGame(); const copy = structuredClone(s);
    run(s, [{ t: 'flag', id: 'z', value: 1 }, { t: 'stability', n: -5 }, { t: 'item', id: 'i' }]);
    expect(s).toEqual(copy);
  });
});
