export const ROOM_IDS = [
  'medbay', 'corridor', 'life', 'quarters',
  'hall', 'galley', 'room1', 'room2', 'room3', 'room4', 'room5',
  'lab', 'memTham', 'memIlse', 'memNoor', 'memSora', 'memDom', 'reactor',
  'tunnel', 'printer', 'deck',
  'command', 'bay',
] as const;
export type RoomId = (typeof ROOM_IDS)[number];
export type Flag = string | number | boolean;
export type Chapter = 1 | 2 | 3 | 4 | 5;

export interface GameState {
  version: 2;
  chapter: Chapter;
  /** Which body the player is now. The first one is 107. */
  cycle: number;
  /** Which body began this game; the one found in the hall is the one before it. */
  born: number;
  room: RoomId;
  x: number;
  dir: 1 | -1;
  /** How far the mind can be trusted. */
  stability: number;
  /** How far the ship can be trusted. */
  reality: number;
  flags: Record<string, Flag>;
  items: string[];
  evidence: string[];
  /** Once-only events that have happened. */
  done: string[];
  playTime: number;
}

export const FIRST_CYCLE = 107;
const clamp = (n: number, low: number) => Math.max(low, Math.min(100, n));

export function newGame(cycle = FIRST_CYCLE): GameState {
  return { version: 2, chapter: 1, cycle, born: cycle, room: 'medbay', x: 118, dir: 1, stability: 80, reality: 100, flags: {}, items: [], evidence: [], done: [], playTime: 0 };
}

/** Chapter 1 cannot shake the player as far as the later ones, while they are still learning. */
export const changeStability = (s: GameState, delta: number): GameState => ({ ...s, stability: clamp(s.stability + delta, s.chapter === 1 ? 20 : 10) });
export const changeReality = (s: GameState, delta: number): GameState => ({ ...s, reality: clamp(s.reality + delta, 10) });
