import { openDB, type IDBPDatabase } from 'idb';
import { FIRST_CYCLE, ROOM_IDS, type GameState } from './state';

export const DB_NAME = 'lost-signal-07';
export const SLOTS = ['auto', '1', '2', '3'] as const;
export type Slot = (typeof SLOTS)[number];
export type SlotInfo = { slot: Slot; status: 'empty' | 'broken' } | { slot: Slot; status: 'ok'; state: GameState; at: number };
export interface Meta { endings: string[]; nextCycle: number }
/** The game as it was at the start of each chapter the player has reached. */
export const chapterSlot = (n: number) => `c${n}`;

let opening: Promise<IDBPDatabase> | null = null;
async function db() {
  opening ??= (async () => openDB(DB_NAME, 1, { upgrade(d) { d.createObjectStore('saves'); d.createObjectStore('meta'); } }))();
  try { return await opening; } catch (e) { opening = null; throw e; }
}

const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

/** Saves from before chapter 2 existed. */
function upgrade(v: unknown): unknown {
  const s = v as { version?: number; cycle?: number } | null;
  return s && typeof s === 'object' && s.version === 1 ? { ...s, version: 2, chapter: 1, born: s.cycle } : v;
}

/** A save is used only if every part of it makes sense. */
function valid(v: unknown): v is GameState {
  const s = v as GameState;
  return !!s && typeof s === 'object' && s.version === 2
    && [1, 2, 3, 4, 5].includes(s.chapter)
    && (ROOM_IDS as readonly string[]).includes(s.room)
    && [s.cycle, s.born, s.x, s.stability, s.reality, s.playTime].every(Number.isFinite)
    && (s.dir === 1 || s.dir === -1)
    && !!s.flags && typeof s.flags === 'object'
    && strings(s.items) && strings(s.evidence) && strings(s.done);
}

export async function listSaves(): Promise<SlotInfo[]> {
  try {
    const d = await db();
    return await Promise.all(SLOTS.map(async (slot): Promise<SlotInfo> => {
      const v = await d.get('saves', slot);
      if (v === undefined) return { slot, status: 'empty' };
      const state = upgrade(v?.state);
      if (!valid(state)) return { slot, status: 'broken' };
      return { slot, status: 'ok', state, at: Number(v.at) || 0 };
    }));
  } catch { return SLOTS.map((slot) => ({ slot, status: 'empty' })); }
}

export async function writeSave(slot: string, state: GameState): Promise<boolean> {
  try { await (await db()).put('saves', { state, at: Date.now() }, slot); return true; } catch { return false; }
}

export async function readSave(slot: Slot): Promise<GameState | null> {
  const hit = (await listSaves()).find((s) => s.slot === slot);
  return hit?.status === 'ok' ? hit.state : null;
}

export async function readChapter(n: number): Promise<GameState | null> {
  try { const v = upgrade((await (await db()).get('saves', chapterSlot(n)))?.state); return valid(v) ? v : null; } catch { return null; }
}

export async function loadMeta(): Promise<Meta> {
  try {
    const m = await (await db()).get('meta', 'meta');
    if (m && strings(m.endings) && Number.isFinite(m.nextCycle)) return { endings: m.endings, nextCycle: m.nextCycle };
  } catch { /* no storage: start fresh */ }
  return { endings: [], nextCycle: FIRST_CYCLE };
}

export async function saveMeta(m: Meta): Promise<boolean> {
  try { await (await db()).put('meta', m, 'meta'); return true; } catch { return false; }
}
