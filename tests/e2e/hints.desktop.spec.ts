import { expect, test } from '@playwright/test';
import { begin, button, snap, state, watch } from './helpers';
import { BASE } from './puzzles';

const stuck = (page: import('@playwright/test').Page, s: object) => page.evaluate((x) => (window as any).__ls.stuck(x), s); // eslint-disable-line

test('the hint button comes after three minutes, belongs to the open puzzle and keeps what was entered', async ({ page }) => {
  const errors = watch(page);
  // cabin 2 is still closed, so the goal is the pills, but the player has opened the headset
  await begin(page, { ...BASE, chapter: 2, room: 'galley', x: 604, items: ['card', 'card1'], flags: { ...BASE.flags, open1: true } });
  await expect.poll(async () => (await state(page)).near).toBe('headset'); const hint = page.locator('.hintbtn');
  await expect(hint).toHaveCount(0); await page.keyboard.press('KeyH'); expect((await state(page)).panel).toBeNull();
  await stuck(page, { doses: 178.5 }); await expect(hint).toHaveCount(1, { timeout: 5000 }); await expect(page.locator('.toast')).toContainText('คำใบ้'); await snap(page, 'hint-room');
  await hint.click(); await expect(page.locator('.hints')).toContainText('ยาหายไปจากขวด'); await expect(button(page, 'ขอชัดกว่านี้')).toHaveCount(0); await expect(page.getByText('อีกสักพัก')).toBeVisible(); await snap(page, 'hint-one'); await page.keyboard.press('Escape'); await expect(page.locator('.hints')).toHaveCount(0);
  await page.keyboard.press('KeyE'); await expect.poll(async () => (await state(page)).wait?.id).toBe('bands');
  await expect(page.locator('.dialog .hintbtn')).toHaveCount(0); const before = await page.locator('.dialog').boundingBox();
  await stuck(page, { doses: 200, bands: 361 }); await expect(page.locator('.dialog .hintbtn')).toHaveCount(1); expect(await page.locator('.dialog').boundingBox()).toEqual(before); await snap(page, 'hint-puzzle');
  const cut = page.locator('.dialog .breaker').first(); await cut.click(); const pressed = await cut.getAttribute('class');
  await page.keyboard.press('KeyH'); await expect(page.locator('.hints')).toContainText('ลองจ่อหูฟัง'); await button(page, 'ขอชัดกว่านี้').click(); await expect(page.locator('.hints')).toContainText('เหลือช่อง 4');
  await page.keyboard.press('Escape'); expect((await state(page)).wait?.id).toBe('bands'); expect(await cut.getAttribute('class')).toBe(pressed);
  expect(errors).toEqual([]);
});

test('the hint button stays away when it is switched off, and a new game starts from zero', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('lost-signal-07.settings', JSON.stringify({ lang: 'th', hints: false }))); await begin(page, { ...BASE, chapter: 2, x: 508, items: ['card', 'card1'], flags: { ...BASE.flags, open1: true } });
  await stuck(page, { doses: 999 }); await page.waitForTimeout(800); await expect(page.locator('.hintbtn')).toHaveCount(0);
  await button(page, 'เมนู').click(); await button(page, 'ตั้งค่า').click(); await page.getByLabel(/ปุ่มคำใบ้/).check(); await button(page, 'กลับ').click(); await button(page, 'กลับไปเล่น').click(); await expect(page.locator('.hintbtn')).toHaveCount(1);
  await expect(page.locator('.fullbtn:visible')).toHaveCount(0); // a computer has F11
  await page.evaluate((p) => (window as any).__ls.begin(p), { ...BASE, chapter: 2, x: 508, items: ['card', 'card1'], flags: { ...BASE.flags, open1: true } }); await page.waitForTimeout(700); await expect(page.locator('.hintbtn')).toHaveCount(0); // eslint-disable-line
});
