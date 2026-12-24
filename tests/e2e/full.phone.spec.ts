import { expect, test } from '@playwright/test';
import { begin, button, snap, watch } from './helpers';
import { BASE } from './puzzles';

// Playwright's WebKit can go full screen; a real iPhone cannot, so that is put back here
const asIPhone = (page: import('@playwright/test').Page) => page.addInitScript(() => { for (const k of ['fullscreenEnabled', 'webkitFullscreenEnabled']) Object.defineProperty(Document.prototype, k, { configurable: true, get: () => false }); });

test('an iPhone gets the way through the Home Screen, from the menu and in the game', async ({ page }) => {
  const errors = watch(page); await asIPhone(page); await begin(page, { ...BASE, x: 604 }); await page.evaluate(() => (window as any).__ls.stuck({ wave: 200 })); await expect(page.locator('.hud .hintbtn')).toBeVisible(); await snap(page, 'i-hud'); // eslint-disable-line
  await button(page, 'เต็มจอ').tap(); const d = page.getByRole('dialog'); await expect(d).toContainText('เพิ่มไปยังหน้าจอโฮม'); await snap(page, 'i-help'); expect(await d.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThan(2); await button(page, 'ปิด').tap(); await expect(d).toHaveCount(0);
  await button(page, 'เมนู').tap(); await button(page, 'กลับเมนูหลัก').tap(); await snap(page, 'i-menu'); await button(page, 'เต็มจอ').tap(); await expect(d).toBeVisible(); await button(page, 'ปิด').tap(); expect(errors).toEqual([]);
});

test('an iPhone opened from the Home Screen has no such button', async ({ page }) => {
  await asIPhone(page); await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'standalone', { configurable: true, get: () => true })); await begin(page, { ...BASE, x: 604 }); await expect(page.locator('.hud .goal')).toBeVisible(); await expect(page.locator('.fullbtn')).toHaveCount(0);
});
