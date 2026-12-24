// Leaving and coming back: after an ending, by chapter, and in the middle of a memory.
import { expect, test } from '@playwright/test';
import { answer, begin, button, go, inRoom, read, snap, state, watch } from './helpers';

const KEYS = { items: ['card', 'card1', 'card2', 'card3'], evidence: ['band'], done: ['galley-in', 'c5-start', 'h17', 'bay-in', 'intro', 'lab-in', 'tried-wave'] };

test('an ending can be taken back, and the other door is still open', async ({ page }) => {
  const errors = watch(page);
  await begin(page, { ...KEYS, chapter: 5, room: 'command', x: 440, flags: { waveSolved: true } });
  await go(page, 'askEva', 440); const s = await read(page); expect(s.wait?.t).toBe('choice'); await page.locator('.choice .btn').last().click(); await read(page);
  const before = await state(page);
  await go(page, 'bayDoor', 912); await inRoom(page, 'bay'); await go(page, 'airlock', 366); await read(page); await button(page, 'เปิดประตู').click();
  await expect.poll(async () => { await read(page).catch(() => {}); return (await state(page)).screen; }, { timeout: 30_000 }).toBe('end');
  await button(page, 'กลับไปก่อนตัดสินใจ').click(); await expect.poll(async () => (await state(page)).screen).toBe('play');
  const back = await state(page); expect(back.flags.over).toBeFalsy(); expect(back.flags.who).toBe(before.flags.who); expect(['command', 'bay']).toContain(back.room);
  await go(page, 'airlock', 366); const again = await read(page); expect(again.wait?.t).toBe('choice');
  expect(errors).toEqual([]);
});

test('a chapter starts again from the menu, and a save inside a memory comes back there', async ({ page }) => {
  const errors = watch(page);
  await begin(page, { ...KEYS, chapter: 2, room: 'hall', x: 846, flags: { open1: true, open2: true, open3: true, open4: 'bypass', open5: true, msg: 'trust', power: 'scan' }, done: ['intro', 'galley-in', 'c2-start', 'h8', 'h10', 'message', 'air-warn', 'room4-in'] }); await read(page);
  await go(page, 'door5', 846); await inRoom(page, 'room5');
  await read(page, 'after5.choice'); await answer(page, '"แล้วเธอหมายความว่ายังไง"');
  await expect.poll(async () => { const n = await state(page); return `${n.chapter} ${n.room}`; }, { timeout: 15_000 }).toBe('3 hall'); await read(page);
  await go(page, 'galleyDoor', 1082); await inRoom(page, 'galley'); await go(page, 'labDoor', 712); await inRoom(page, 'lab'); await read(page);
  await go(page, 'chair-tham', 474); await read(page, 'choice'); await page.locator('.choice .btn').first().click(); await read(page); const inside = await state(page); expect(inside.room).toBe('memTham');
  await page.waitForTimeout(300); await page.reload(); // slots are only written at a MNEMOS; the game keeps this one itself
  await page.locator('.splash.splash:is(button)').click(); await snap(page, 'r-menu'); await button(page, 'เล่นต่อ').click(); await expect.poll(async () => (await state(page)).room).toBe('memTham');
  await page.keyboard.press('Escape'); await button(page, 'กลับเมนูหลัก').click(); await button(page, 'เลือกบท').click(); await expect(button(page, /บทที่ 3/)).toBeEnabled(); await expect(button(page, /บทที่ 4/)).toBeDisabled(); await snap(page, 'r-chapters');
  await button(page, /บทที่ 3/).click(); await expect.poll(async () => { const s = await state(page); return [s.chapter, s.room]; }).toEqual([3, 'hall']);
  expect(errors).toEqual([]);
});
