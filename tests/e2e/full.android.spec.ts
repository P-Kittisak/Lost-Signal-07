import { expect, test } from '@playwright/test';
import { begin, button, seenFilm, snap, watch } from './helpers';
import { BASE } from './puzzles';

const full = (page: import('@playwright/test').Page) => page.evaluate(() => !!document.fullscreenElement);

test('goes full screen from the first page, the menu and the game', async ({ page }) => {
  const errors = watch(page); await seenFilm(page); await page.goto('/'); await expect(page.locator('button.splash')).toBeEnabled({ timeout: 30_000 }); await snap(page, 'a-splash');
  await button(page, 'เต็มจอ').tap(); await expect.poll(() => full(page)).toBe(true); await expect(page.locator('button.splash')).toBeVisible(); await button(page, 'ออกจากเต็มจอ').tap(); await expect.poll(() => full(page)).toBe(false);
  await page.locator('button.splash').tap(); await snap(page, 'a-menu'); await button(page, 'เต็มจอ').tap(); await expect.poll(() => full(page)).toBe(true);
  await page.evaluate((p) => (window as any).__ls.begin(p), { ...BASE, x: 604 }); await page.waitForTimeout(500); await page.evaluate(() => (window as any).__ls.stuck({ wave: 200 })); await expect(page.locator('.hud .hintbtn')).toBeVisible(); await snap(page, 'a-hud'); // eslint-disable-line
  const tools = await page.locator('.hud > *').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right])); expect(tools[0][1]).toBeLessThanOrEqual(tools[1][0]); expect(tools[1][1]).toBeLessThanOrEqual(tools[2][0]); expect(tools[2][1]).toBeLessThanOrEqual(page.viewportSize()!.width);
  await button(page, 'ออกจากเต็มจอ').tap(); await expect.poll(() => full(page)).toBe(false); expect(errors).toEqual([]);
});

test('held upright, the page offers full screen, which turns the game', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 839 }); await seenFilm(page); await page.goto('/'); const b = page.locator('.rotate .fullbtn'); await expect(b).toBeVisible(); await snap(page, 'a-upright'); await b.tap(); await expect.poll(() => full(page)).toBe(true);
});

test('says so where the browser refuses', async ({ page }) => {
  await page.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(new TypeError('no')); }); await begin(page, { ...BASE, x: 604 });
  await button(page, 'เต็มจอ').tap(); await expect(page.getByRole('dialog')).toContainText('Chrome'); await button(page, 'ปิด').tap(); await expect(page.getByRole('dialog')).toHaveCount(0);
});
