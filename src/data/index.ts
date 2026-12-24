import type { Chapter, GameState, RoomId } from '../core/state';
import { CLUES1, FIRST_USE, goal1, ROOMS1 } from './chapter1';
import { CLUES2, goal2, ROOMS2, USE2 } from './chapter2';
import { CLUES3, goal3, ROOMS3, USE3 } from './chapter3';
import { CLUES4, goal4, ROOMS4, USE4 } from './chapter4';
import { CLUES5, goal5, ROOMS5, USE5 } from './chapter5';
import type { Room } from './kit';

export const ROOMS: Record<RoomId, Room> = { ...ROOMS1, ...ROOMS2, ...ROOMS3, ...ROOMS4, ...ROOMS5 };
export const CLUES: Record<Chapter, readonly string[]> = { 1: CLUES1, 2: CLUES2, 3: CLUES3, 4: CLUES4, 5: CLUES5 };
/** Small marks left after a hotspot is used the first time, so introductions are not repeated. */
export const USED: Record<string, string> = { ...FIRST_USE, gnode: 'met-mnemos', ...USE2, ...USE3, ...USE4, ...USE5 };

const GOALS: Record<Chapter, (s: GameState) => string> = { 1: goal1, 2: goal2, 3: goal3, 4: goal4, 5: goal5 };
export const objective = (s: GameState) => GOALS[s.chapter](s);
export const cluesFound = (s: GameState, c: Chapter = s.chapter) => CLUES[c].filter((id) => s.evidence.includes(id));
export const ALL_CLUES = Object.values(CLUES).flat();
