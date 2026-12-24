import { changeReality, changeStability, type Chapter, type Flag, type GameState, type RoomId } from './state';

export type Speaker = 'eva' | 'self' | 'rec' | 'tham' | 'file' | 'none' | 'mTham' | 'mIlse' | 'mNoor' | 'mSora' | 'mDom' | 'radio' | 'voice';
export type PuzzleId = 'power' | 'code' | 'valves' | 'seats' | 'doses' | 'bands' | 'palm' | 'order' | 'bar' | 'rods' | 'bodies' | 'lamps' | 'wave';
export const ENDINGS = ['acceptance', 'denial', 'rescue', 'loop', 'awakening', 'observer'] as const;
export type EndId = (typeof ENDINGS)[number];

/** Things that happen and are over at once, outside the rules: sound, picture and storage. */
export type Emit = { t: 'sfx'; id: string } | { t: 'fx'; id: string } | { t: 'autosave' } | { t: 'snapshot' };

/** Things that need the player, or time, before the story goes on. */
export type Wait =
  | { t: 'say'; who: Speaker; key: string }
  | { t: 'choice'; key: string; options: { key: string; act: Action[] }[] }
  | { t: 'puzzle'; id: PuzzleId }
  | { t: 'doc'; id: string }
  | { t: 'title' }
  | { t: 'save' }
  | { t: 'wait'; ms: number }
  | { t: 'goto'; room: RoomId; x: number; dir: 1 | -1 }
  | { t: 'end'; id: EndId };

export type Action =
  | Emit
  | Wait
  | { t: 'flag'; id: string; value: Flag }
  | { t: 'add'; id: string; n: number }
  | { t: 'item'; id: string }
  | { t: 'evidence'; id: string }
  | { t: 'stability'; n: number }
  | { t: 'reality'; n: number }
  | { t: 'chapter'; n: Chapter }
  | { t: 'cycle' }
  | { t: 'done'; id: string }
  | { t: 'if'; test: (s: GameState) => boolean; then: Action[]; else?: Action[] }
  /** Worked out only when it is reached, so a talk can come back to its own question. */
  | { t: 'do'; id: string; act: (s: GameState) => Action[] };

export interface Trigger {
  id: string;
  once?: boolean;
  when?: (s: GameState) => boolean;
  act: (s: GameState) => Action[];
}

export interface Step { state: GameState; emit: Emit[]; wait: Wait | null; rest: Action[] }

const withId = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);

/** Applies actions until one of them has to wait. */
export function run(state: GameState, actions: Action[]): Step {
  let s = state;
  const emit: Emit[] = [];
  const queue = [...actions];
  while (queue.length) {
    const a = queue.shift()!;
    switch (a.t) {
      case 'flag': s = { ...s, flags: { ...s.flags, [a.id]: a.value } }; break;
      case 'add': s = { ...s, flags: { ...s.flags, [a.id]: Number(s.flags[a.id] ?? 0) + a.n } }; break;
      case 'item': s = { ...s, items: withId(s.items, a.id) }; break;
      case 'evidence': s = { ...s, evidence: withId(s.evidence, a.id) }; break;
      case 'stability': s = changeStability(s, a.n); break;
      case 'reality': s = changeReality(s, a.n); break;
      case 'chapter': s = { ...s, chapter: a.n }; break;
      case 'cycle': s = { ...s, cycle: s.cycle + 1 }; break;
      case 'done': s = { ...s, done: withId(s.done, a.id) }; break;
      case 'if': queue.unshift(...(a.test(s) ? a.then : a.else ?? [])); break;
      case 'do': queue.unshift(...a.act(s)); break;
      case 'sfx': case 'fx': case 'autosave': case 'snapshot': emit.push(a); break;
      default: return { state: s, emit, wait: a, rest: queue };
    }
  }
  return { state: s, emit, wait: null, rest: [] };
}

export const canBegin = (s: GameState, tr: Trigger) => !(tr.once && s.done.includes(tr.id)) && (tr.when?.(s) ?? true);

/** Starts an event, or returns null if it may not happen (again). */
export function begin(s: GameState, tr: Trigger): { state: GameState; actions: Action[] } | null {
  if (!canBegin(s, tr)) return null;
  const state = tr.once ? { ...s, done: [...s.done, tr.id] } : s;
  return { state, actions: tr.act(state) };
}
