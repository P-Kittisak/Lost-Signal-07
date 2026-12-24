import { expect, test, type Page } from '@playwright/test';
import { button, inRoom, open, read, snap, state, use, walk, watch } from './helpers';

async function toCorridor(page: Page, off: string[]) {
  await button(page, 'เริ่มเกมใหม่').click();
  await page.waitForTimeout(900); await snap(page, '02-wake');
  await read(page, 'intro.accident'); await page.waitForTimeout(1500); await snap(page, '03-talk');
  await read(page);
  await walk(page, 'KeyD', 'locker'); await use(page, 'locker'); await read(page);
  await walk(page, 'KeyD', 'panel'); await use(page, 'panel'); await read(page);
  for (const name of off) await button(page, new RegExp(name)).click();
  await button(page, /^ประตู,/).click(); await snap(page, '04-power');
  await button(page, 'จ่ายไฟ').click(); await page.waitForTimeout(200); await read(page, 'h1.see'); await page.waitForTimeout(700); await snap(page, '05-after-power');
  await read(page);
  await walk(page, 'KeyD', 'medDoor'); await use(page, 'medDoor'); await inRoom(page, 'corridor');
}

async function toQuarters(page: Page, answer: string, clues: boolean) {
  await walk(page, 'KeyD', (s) => s.x > 425); await expect.poll(async () => (await state(page)).done.includes('h3')).toBe(true); await page.waitForTimeout(300); await snap(page, '06-cctv');
  await read(page);
  if (clues) {
    await walk(page, 'KeyD', 'recorder'); await use(page, 'recorder'); await read(page);
    await page.keyboard.press('Tab'); await button(page, 'อ่าน').click(); await page.waitForTimeout(500); await snap(page, '07-card'); await button(page, 'ปิด').click(); await read(page);
    await page.keyboard.press('Tab'); await button(page, 'อ่าน').click(); await button(page, 'ปิด').click(); await read(page);
  }
  await walk(page, 'KeyD', 'codeDoor'); await use(page, 'codeDoor');
  await page.keyboard.type('4196'); await page.keyboard.press('Enter'); await expect(page.locator('.readout.bad')).toBeVisible();
  for (const d of '4792') await button(page, d).click(); await snap(page, '08-code');
  await button(page, 'OK').click(); await read(page);
  if (clues) { await walk(page, 'KeyA', (s) => s.done.includes('h4')); await page.waitForTimeout(500); await snap(page, '09-window'); await read(page); await walk(page, 'KeyD', 'codeDoor'); }
  await use(page, 'codeDoor'); await inRoom(page, 'life'); await read(page);
  if (clues) { await walk(page, 'KeyD', 'graph'); if (!(await state(page)).wait) { await use(page, 'graph'); await snap(page, '10-graph'); await read(page); } }
  await walk(page, 'KeyD', (s) => s.done.includes('file-ask')); await read(page);
  await page.waitForTimeout(400); await snap(page, '11-choice'); await button(page, answer).click(); await read(page);
  await walk(page, 'KeyD', 'valves'); await use(page, 'valves'); await read(page);
}

test('plays to the end of the chapter with every clue', async ({ page }) => {
  const errors = watch(page);
  await open(page); await page.waitForTimeout(500); await snap(page, '01-menu');
  await toCorridor(page, ['ไฟห้อง', 'ระบายอากาศ']);
  await toQuarters(page, 'เก็บไว้ แล้วบอก EVA ว่าลบแล้ว', true);
  // the mistake the other one made
  for (const v of ['A', 'C', 'B', 'D']) { await button(page, new RegExp(`วาล์ว ${v} `)).click(); await page.waitForTimeout(560); if (v === 'C') await snap(page, '12-valves'); }
  expect((await state(page)).flags.bursts).toBe(1);
  await page.waitForTimeout(1700);
  for (const v of ['A', 'C', 'B']) { await button(page, new RegExp(`วาล์ว ${v} `)).click(); await page.waitForTimeout(560); }
  await button(page, 'ดึงคันโยก').first().click(); await read(page);
  await walk(page, 'KeyD', 'hatch'); await use(page, 'hatch'); await inRoom(page, 'quarters');
  await walk(page, 'KeyD', (s) => s.done.includes('h5')); await page.waitForTimeout(800); await snap(page, '13-knock'); await read(page);
  await walk(page, 'KeyD', 'gauge'); await use(page, 'gauge'); await read(page);
  await walk(page, 'KeyD', (s) => s.done.includes('answer')); await read(page); await page.waitForTimeout(400); await button(page, 'เคาะตอบสองครั้ง').click(); await read(page);
  await walk(page, 'KeyD', (s) => s.done.includes('body')); await read(page, 'body.someone'); await page.waitForTimeout(2500); await snap(page, '13b-body');
  await read(page); await page.waitForTimeout(400); await snap(page, '15-last');
  const s = await state(page); expect(s.evidence).toHaveLength(7); expect(s.flags).toMatchObject({ file: 'lied', knock: 'answer', power: 'scan' });
  await button(page, /ไปต่อ/).click(); await read(page, 'title');
  await expect(page.getByRole('heading', { name: 'ลูกเรือที่ถูกลืม' })).toBeVisible(); await page.waitForTimeout(1900); await snap(page, '16-title');
  await inRoom(page, 'hall'); await read(page); expect((await state(page)).chapter).toBe(2);
  expect(errors).toEqual([]);
});

test('going back to bed gives THE LOOP and body 108', async ({ page }) => {
  const errors = watch(page);
  await open(page);
  await toCorridor(page, ['ไฟห้อง', 'เครื่องสแกน']);
  await toQuarters(page, 'ลบไฟล์', false);
  for (const v of ['C', 'B', 'A']) { await button(page, new RegExp(`วาล์ว ${v} `)).click(); await page.waitForTimeout(560); }
  await button(page, 'ดึงคันโยก').first().click(); await read(page);
  await walk(page, 'KeyD', 'hatch'); await use(page, 'hatch'); await inRoom(page, 'quarters');
  await walk(page, 'KeyD', (s) => s.done.includes('h5')); await read(page);
  await walk(page, 'KeyD', (s) => s.done.includes('answer')); await read(page); await page.waitForTimeout(400); await button(page, 'เดินต่อ ไม่สนใจ').click(); await read(page);
  await walk(page, 'KeyD', (s) => s.done.includes('body')); await read(page); await page.waitForTimeout(400); await button(page, 'กลับไปนอน').click(); await read(page);
  await expect(page.getByRole('heading', { name: 'THE LOOP' })).toBeVisible();
  await button(page, 'กลับเมนูหลัก').click(); await expect(page.getByText('ร่าง 108')).toBeVisible();
  await button(page, 'ฉากจบ').click(); await expect(page.getByText('THE LOOP')).toBeVisible(); await expect(page.locator('.endings .found')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('language can change in the middle of a puzzle and a save brings everything back', async ({ page }) => {
  const errors = watch(page);
  await open(page); await button(page, 'เริ่มเกมใหม่').click(); await read(page);
  await walk(page, 'KeyD', 'mnemos'); await use(page, 'mnemos'); await read(page);
  await button(page, /ช่อง 2/).click(); await expect.poll(async () => (await state(page)).wait).toBeNull();
  const kept = await state(page); expect(kept.stability).toBe(90);
  await walk(page, 'KeyD', 'locker'); await use(page, 'locker'); await read(page);
  await page.keyboard.press('Escape'); await button(page, 'ตั้งค่า').click(); await button(page, 'English').click(); await button(page, 'Back').click(); await button(page, 'Resume').click();
  await expect(page.locator('.goal')).toHaveText('Get power to the door');
  await walk(page, 'KeyD', 'panel'); await use(page, 'panel'); await read(page);
  await expect(button(page, /^Lights,/)).toBeVisible();
  await page.reload(); await page.evaluate(() => (window as any).__ls.fast(6)); // eslint-disable-line
  await page.getByText('Tap to start').click(); await button(page, 'Load game').click(); await button(page, /Slot 2/).click();
  await expect.poll(async () => (await state(page)).screen).toBe('play');
  const s = await state(page); expect(s).toMatchObject({ room: 'medbay', stability: 90, items: [], cycle: 107 }); expect(Math.abs(s.x - kept.x)).toBeLessThan(2);
  expect(errors).toEqual([]);
});

test('a key held while the window loses focus does not keep walking', async ({ page }) => {
  await open(page); await button(page, 'เริ่มเกมใหม่').click(); await read(page);
  await page.keyboard.down('KeyD'); await page.waitForTimeout(150); await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForTimeout(600); const a = (await state(page)).x; await page.waitForTimeout(700); expect((await state(page)).x).toBe(a);
});
