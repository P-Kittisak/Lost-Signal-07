import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { openDB } from 'idb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { newGame } from '../../src/core/state';

let save: typeof import('../../src/core/save');
beforeEach(async () => { globalThis.indexedDB = new IDBFactory(); vi.resetModules(); save = await import('../../src/core/save'); });
const poke = async (slot: string, value: unknown) => { await save.listSaves(); const db = await openDB(save.DB_NAME); await db.put('saves', value, slot); db.close(); };

describe('save', () => {
  it('returns what was stored, flags included', async () => {
    const s = { ...newGame(), room: 'life' as const, flags: { trust: 2, lied: true, knock: 'answer' }, evidence: ['band'] };
    expect(await save.writeSave('1', s)).toBe(true);
    expect(await save.readSave('1')).toEqual(s);
    expect((await save.listSaves()).map((x) => x.status)).toEqual(['empty', 'ok', 'empty', 'empty']);
  });
  it.each([['text', 'oops'], ['null', null], ['other version', { state: { ...newGame(), version: 99 }, at: 1 }], ['unknown room', { state: { ...newGame(), room: 'attic' }, at: 1 }], ['not a number', { state: { ...newGame(), stability: NaN }, at: 1 }]])(
    'marks a damaged save as broken: %s', async (_n, value) => {
      await poke('2', value);
      expect((await save.listSaves()).find((x) => x.slot === '2')!.status).toBe('broken');
      expect(await save.readSave('2')).toBeNull();
    });
  it('brings a save from chapter 1 along', async () => {
    const { chapter: _c, born: _b, ...old } = newGame(); await poke('1', { state: { ...old, version: 1, room: 'quarters', cycle: 108 }, at: 5 });
    expect(await save.readSave('1')).toMatchObject({ version: 2, chapter: 1, born: 108, cycle: 108, room: 'quarters' });
  });
  it('keeps the start of each chapter', async () => {
    expect(await save.readChapter(3)).toBeNull(); await save.writeSave(save.chapterSlot(3), { ...newGame(), chapter: 3, room: 'hall' });
    expect(await save.readChapter(3)).toMatchObject({ chapter: 3 }); expect((await save.listSaves()).every((x) => x.status === 'empty')).toBe(true);
  });
  it('keeps endings and the next body number', async () => {
    await save.saveMeta({ endings: ['loop'], nextCycle: 108 });
    expect(await save.loadMeta()).toEqual({ endings: ['loop'], nextCycle: 108 });
  });
  it('survives a browser without storage', async () => {
    vi.stubGlobal('indexedDB', { open() { throw new Error('denied'); } });
    expect(await save.writeSave('1', newGame())).toBe(false);
    expect(await save.readSave('1')).toBeNull();
    expect((await save.listSaves()).every((x) => x.status === 'empty')).toBe(true);
    expect(await save.loadMeta()).toEqual({ endings: [], nextCycle: 107 });
    vi.unstubAllGlobals();
  });
});
