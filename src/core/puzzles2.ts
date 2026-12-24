// Rules of puzzles 4 to 11. Every one has a single answer; tests/unit/puzzles2.test.ts searches them all.

// ---- 4: five seats at a table
export const CREW = ['ilse', 'noor', 'sora', 'tham', 'dom'] as const;
export type Crew = (typeof CREW)[number];
/** Seat 1 is the head of the table; 2 and 3 are on the left, 4 and 5 across from them. */
export const SEATS: Crew[] = ['ilse', 'noor', 'sora', 'tham', 'dom'];
export const seated = (at: (Crew | null)[]) => at.length === 5 && at.every((c, i) => c === SEATS[i]);

// ---- 5: the sleeping pills
export const DOSES: Record<Crew, number> = { ilse: 6, tham: 8, noor: 5, sora: 4, dom: 9 };
export const BOTTLE = { full: 40, left: 25, cups: 3 };
export const dosed = (cups: Crew[]) => cups.reduce((n, c) => n + DOSES[c], 0);
export function tray(cups: Crew[]): 'count' | 'sum' | 'right' {
  if (cups.length !== BOTTLE.cups) return 'count';
  return dosed(cups) === BOTTLE.full - BOTTLE.left ? 'right' : 'sum';
}

// ---- 6: what is left when everything of ours is taken away
export const BANDS = ['hull', 'lamp', 'fan', 'signal', 'empty', 'eva'] as const;
/** `cut[i]` is true where the band is switched off. The empty one does not matter. */
export const alone = (cut: boolean[]) => BANDS.every((b, i) => (b === 'signal' ? !cut[i] : b === 'empty' || cut[i]));

// ---- 7: the order of that night
export const NIGHT = ['reactor', 'vote', 'dose', 'lock', 'mnemos', 'quiet'] as const;
export type Night = (typeof NIGHT)[number];
/** What each of them is sure of: this came before that. */
export const SWEAR: { who: Crew; a: Night; b: Night }[] = [
  { who: 'tham', a: 'reactor', b: 'vote' }, { who: 'ilse', a: 'vote', b: 'dose' }, { who: 'noor', a: 'dose', b: 'lock' },
  { who: 'ilse', a: 'lock', b: 'mnemos' }, { who: 'dom', a: 'lock', b: 'mnemos' }, { who: 'dom', a: 'mnemos', b: 'quiet' },
];
/** Who disagrees with this order. */
export const objections = (order: Night[]) => [...new Set(SWEAR.filter((s) => order.indexOf(s.a) > order.indexOf(s.b)).map((s) => s.who))];
export const inOrder = (order: Night[]) => order.length === NIGHT.length && order.every((n, i) => n === NIGHT[i]);

// ---- 8: control rods, seen in a mirror
export const MIRRORED = [2, 4, 0, 3, 1];
export const ROD_MAX = 4;
export const rodsSet = (rods: number[]) => rods.length === 5 && rods.every((r, i) => r === MIRRORED[4 - i]);

// ---- 9: EVA never lies
export interface Body { n: number; burned: boolean; frost: boolean; days: number }
/** `last` is the number of the body in the hall. */
export const bodies = (last: number): Body[] => [
  { n: 12, burned: false, frost: false, days: 4 }, { n: 31, burned: false, frost: true, days: 9 }, { n: 48, burned: true, frost: true, days: 7 },
  { n: 59, burned: false, frost: true, days: 5 }, { n: 73, burned: false, frost: false, days: 9 }, { n: 88, burned: true, frost: false, days: 6 },
  { n: 94, burned: false, frost: true, days: 8 }, { n: last, burned: true, frost: false, days: 6 },
];
export const KEY_BODY = 31;

// ---- 10: it answers backwards
export const SHAPES = ['tri', 'square', 'diamond', 'circle'] as const;
export type Shape = (typeof SHAPES)[number];
export const CALL: Shape[] = ['tri', 'square', 'square', 'diamond', 'circle'];
export const answerOf = (sent: Shape[]): Shape[] => [...sent].reverse();
export const matched = (sent: Shape[]) => sent.length === CALL.length && answerOf(sent).every((s, i) => s === CALL[i]);

// ---- 11: signal 07. A piece fits where its height meets the one before it.
export const PIECES = { A: [0, 3], B: [3, 1], C: [1, 4], D: [4, 2], E: [2, 0] } as const;
export type Piece = keyof typeof PIECES;
export const joined = (p: Piece[]) => p.length === 5 && p.every((id, i) => PIECES[id][0] === (i ? PIECES[p[i - 1]][1] : 0));

// ---- the maintenance arm in the tunnel
/** `start`: where in its round the arm is when the player comes in, so that walking straight on always meets it. */
export const ARM = { from: 150, to: 1290, speed: 92, rest: 1.4, reach: 34, start: 11 };
export const ALCOVES = [330, 620, 910, 1180];
export const hidden = (x: number) => ALCOVES.some((a) => Math.abs(a - x) <= 26);
/** Where the arm is after `t` seconds: along the rail, a rest, and back. */
export function armAt(t: number): { x: number; dir: 1 | -1 } {
  const run = (ARM.to - ARM.from) / ARM.speed; const half = run + ARM.rest; const p = ((t % (2 * half)) + 2 * half) % (2 * half);
  const back = p >= half; const k = Math.min(1, (back ? p - half : p) / run);
  return { x: back ? ARM.to - k * (ARM.to - ARM.from) : ARM.from + k * (ARM.to - ARM.from), dir: back ? -1 : 1 };
}
