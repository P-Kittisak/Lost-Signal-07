import { devices, expect, test, type Page } from '@playwright/test';
import { button, snap, watch } from './helpers';

const film = (page: Page) => page.evaluate(() => { const v = document.querySelector<HTMLVideoElement>('.film video')!; return { on: !document.querySelector('.film')!.classList.contains('off'), t: v.currentTime, paused: v.paused, src: v.currentSrc.split('/').at(-1), long: v.duration, muted: v.muted, volume: v.volume }; });
const enter = async (page: Page) => { await page.goto('/'); const s = page.locator('button.splash'); await expect(s).toBeEnabled({ timeout: 30_000 }); await s.click(); };
const runs = (page: Page) => expect.poll(async () => (await film(page)).t, { timeout: 15_000 }).toBeGreaterThan(0.5);

test('plays with sound the first time, ends in the menu, and not again after that', async ({ page }) => {
  const errors = watch(page); await enter(page); await runs(page); const f = await film(page); expect(f).toMatchObject({ on: true, paused: false, src: 'th.mp4', muted: false }); expect(f.volume).toBeGreaterThan(0.5); expect(f.long).toBeGreaterThan(57); expect(f.long).toBeLessThan(58);
  await expect(page.locator('.menu')).toHaveCount(0); await page.waitForTimeout(500); await snap(page, 'film-play');
  await page.evaluate(() => { const v = document.querySelector<HTMLVideoElement>('.film video')!; v.currentTime = v.duration - 0.6; });
  await expect(button(page, 'เริ่มเกมใหม่')).toBeVisible({ timeout: 8000 }); expect((await film(page)).on).toBe(false); await snap(page, 'film-menu');
  await enter(page); await expect(button(page, 'เริ่มเกมใหม่')).toBeVisible(); expect((await film(page)).on).toBe(false);
  await button(page, 'ดูตัวอย่างเกม').click(); await runs(page); await page.keyboard.press('Escape'); await expect(button(page, 'ดูตัวอย่างเกม')).toBeVisible(); expect((await film(page)).paused).toBe(true);
  await button(page, 'ดูตัวอย่างเกม').click(); await runs(page); expect((await film(page)).t).toBeLessThan(5); await button(page, /ข้าม/).click(); await expect(page.locator('.menu')).toBeVisible(); // from the start, not from where it was left
  expect(errors).toEqual([]);
});

test('follows the language, also after it is changed', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('lost-signal-07.settings')) localStorage.setItem('lost-signal-07.settings', JSON.stringify({ lang: 'en' })); }); await enter(page); await runs(page); expect((await film(page)).src).toBe('en.mp4');
  await button(page, /Skip/).click(); await button(page, 'Settings').click(); await button(page, 'ไทย').click(); await button(page, 'กลับ').click(); await button(page, 'ดูตัวอย่างเกม').click(); await runs(page); expect((await film(page)).src).toBe('th.mp4');
});

test('waits to be asked where less flicker is wanted, and never blocks the way in when it is missing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await enter(page); await expect(button(page, 'เริ่มเกมใหม่')).toBeVisible(); expect((await film(page)).on).toBe(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.evaluate(() => localStorage.clear()); await page.route('**/video/*.mp4', (r) => r.abort()); await enter(page); await expect(button(page, 'เริ่มเกมใหม่')).toBeVisible({ timeout: 8000 });
});

test.describe('on a phone', () => {
  const { defaultBrowserType: _, ...phone } = devices['Pixel 7 landscape']; test.use(phone);
  test('fills the screen, can be skipped with a thumb, and the menu still fits', async ({ page }) => {
    await page.goto('/'); const s = page.locator('button.splash'); await expect(s).toBeEnabled({ timeout: 30_000 }); await s.tap(); await runs(page); const b = (await button(page, 'ข้าม').boundingBox())!; expect(b.height).toBeGreaterThanOrEqual(40); await page.waitForTimeout(400); await snap(page, 'film-phone'); await button(page, 'ข้าม').tap();
    await expect(page.locator('.menu')).toBeVisible(); await page.evaluate(() => new Promise<void>((ok) => { const r = indexedDB.databases ? indexedDB.databases() : null; void Promise.resolve(r).then(() => ok()); })); await snap(page, 'film-phone-menu');
    const fit = await page.locator('.menu .btn').evaluateAll((all) => all.every((x) => { const r = x.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })); expect(fit).toBe(true);
  });
});
