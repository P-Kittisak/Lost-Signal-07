// What a chapter is made of, and the short words its script is written in.
import type { Action, Speaker, Trigger } from '../core/engine';
import type { Chapter, Flag, GameState, RoomId } from '../core/state';

/** `mark` is the height of the small arrow, where the usual one would cover something. */
export interface Hotspot extends Trigger { x: number; w: number; mark?: number }
/** `auto` begins by itself; the others need the player to walk into them. */
export interface Zone extends Trigger { x0: number; x1: number; auto?: boolean }
export type Lamp = { x: number; y: number; w: number; color: 'cyan' | 'red' };
export interface Room {
  width: number; min: number; max: number; hotspots: Hotspot[]; zones: Zone[];
  pic: (s: GameState) => string;
  /** Sprite sheet of whoever the player is here. */
  who?: (s: GameState) => string;
  tint?: (s: GameState) => number | null;
  lamps?: (s: GameState) => Lamp[];
  /** Seconds of air, in the one room that has no more than that. */
  air?: number;
}

export const say = (who: Speaker, ...keys: string[]): Action[] => keys.map((key) => ({ t: 'say', who, key }));
export const has = (s: GameState, id: string) => s.done.includes(id);
export const owns = (s: GameState, id: string) => s.items.includes(id);
export const wait = (ms: number): Action => ({ t: 'wait', ms });
export const sfx = (id: string): Action => ({ t: 'sfx', id });
export const fx = (id: string): Action => ({ t: 'fx', id });
export const flag = (id: string, value: Flag): Action => ({ t: 'flag', id, value });
export const add = (id: string, n: number): Action => ({ t: 'add', id, n });
export const clue = (id: string): Action => ({ t: 'evidence', id });
export const mark = (id: string): Action => ({ t: 'done', id });
export const mind = (n: number): Action => ({ t: 'stability', n });
export const go = (room: RoomId, x: number, dir: 1 | -1 = 1): Action => ({ t: 'goto', room, x, dir });
export const pick = (key: string, ...options: [string, Action[]][]): Action => ({ t: 'choice', key, options: options.map(([k, act]) => ({ key: k, act })) });
export const cond = (test: (s: GameState) => boolean, then: Action[], other: Action[] = []): Action => ({ t: 'if', test, then, else: other });

/** The way into the next chapter: its title on black, its first room, and a copy to start from again. */
export const nextChapter = (n: Chapter, room: RoomId, x: number, dir: 1 | -1 = 1): Action[] => [{ t: 'chapter', n }, { t: 'title' }, go(room, x, dir), { t: 'snapshot' }];

/** A door to another room, or a reason why not. */
export const way = (id: string, x: number, room: RoomId, tx: number, dir: 1 | -1, open?: (s: GameState) => boolean, shut: Action[] = [], sound = 'door'): Hotspot => ({
  id, x, w: 56, act: (s) => (!open || open(s) ? [sfx(sound), go(room, tx, dir)] : [sfx('locked'), ...shut]),
});

export const syncPoint = (id: string, x: number, meet: Action[] = [], after: (s: GameState) => Action[] = () => []): Hotspot => ({
  id, x, w: 60,
  act: (s) => [
    ...(has(s, 'met-mnemos') ? [] : meet),
    // the first sync at each machine steadies the mind
    cond((g) => !g.flags[`sync-${id}`], [flag(`sync-${id}`, true), mind(10)]),
    sfx('sync'), { t: 'save' }, ...after(s),
  ],
});

/** Dominic's knocking. It learns two more beats if it was answered, and stops for good after an apology. */
export const knocking = (s: GameState): Action[] => (s.flags.dom === 'sorry' ? [] : s.flags.knock === 'answer' ? [sfx('knock372'), wait(6200)] : [sfx('knock37'), wait(4300)]);

/** MIRROR events the player has seen. */
export const MIRRORS = ['h4', 'h9', 'h14', 'h16', 'h17'];
export const mirrors = (s: GameState) => MIRRORS.filter((id) => has(s, id)).length;
export const syncs = (s: GameState) => Object.keys(s.flags).filter((k) => k.startsWith('sync-')).length;
export const side = (x: number, on: boolean): Lamp => ({ x: x - 17, y: 71, w: 34, color: on ? 'cyan' : 'red' });
