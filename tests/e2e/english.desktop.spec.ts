import { expect, test } from '@playwright/test';
import { begin, button, snap, state, watch } from './helpers';
import { BASE, PUZZLES } from './puzzles';

for (const [id, room, x, spot] of PUZZLES) {
  test(`${id} fits the screen in English`, async ({ page }) => {
    const errors = watch(page); await page.addInitScript(() => localStorage.setItem('lost-signal-07.settings', JSON.stringify({ lang: 'en' })));
    await begin(page, { ...BASE, room, x }); await expect.poll(async () => (await state(page)).near).toBe(spot); await page.keyboard.press('KeyE');
    await expect.poll(async () => (await state(page)).wait?.id, { timeout: 8000 }).toBe(id); await page.waitForTimeout(300); await snap(page, `en-${id}`);
    const over = await page.locator('.dialog').evaluate((d) => [d.scrollHeight - d.clientHeight, d.scrollWidth - d.clientWidth]); expect(Math.max(...over)).toBeLessThan(4);
    expect(await page.locator('.dialog').innerText()).not.toMatch(/[฀-๿]/);
    await button(page, 'Close').click(); expect(errors).toEqual([]);
  });
}
