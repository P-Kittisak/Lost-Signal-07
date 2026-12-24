import { expect, test } from '@playwright/test';
import { begin, button, snap, state, watch } from './helpers';
import { BASE, FIRST, PUZZLES } from './puzzles';

for (const lang of ['th', 'en']) for (const [id, room, x, spot, patch] of [...FIRST, ...PUZZLES]) {
  test(`${id} fits a phone and answers to touch (${lang})`, async ({ page }) => {
    const errors = watch(page); if (lang === 'en') await page.addInitScript(() => localStorage.setItem('lost-signal-07.settings', JSON.stringify({ lang: 'en' }))); await begin(page, { ...BASE, ...patch, room, x });
    await expect.poll(async () => (await state(page)).near).toBe(spot); await page.locator('.prompt').tap();
    await expect.poll(async () => (await state(page)).wait?.id, { timeout: 8000 }).toBe(id);
    // with the hint button out, which takes the most room
    await page.evaluate((k) => (window as any).__ls.stuck({ [k]: 400 }), id); const hint = page.locator('.dialog .hintbtn'); await expect(hint).toHaveCount(id === 'palm' ? 0 : 1); await page.waitForTimeout(300); await snap(page, `m-${id}${lang === 'en' ? '-en' : ''}`);
    // everything that can be pressed is on the screen, inside the window, and big enough for a thumb
    const size = page.viewportSize()!; const box = (await page.locator('.dialog').boundingBox())!; expect(box.y).toBeGreaterThanOrEqual(0); expect(box.y + box.height).toBeLessThanOrEqual(size.height + 1);
    if (process.env.MEASURE) console.log(id, await page.locator('.dialog').evaluate((d) => JSON.stringify([[d.scrollHeight, d.clientHeight], getComputedStyle(d).gridTemplateRows, ...[...d.children].map((c) => [c.className, Math.round(c.getBoundingClientRect().top), Math.round(c.getBoundingClientRect().height)])])));
    const scroll = await page.locator('.dialog').evaluate((d) => d.scrollHeight - d.clientHeight);
    const parts = await page.locator('.dialog').evaluate((d) => [...d.children].filter((c) => !c.matches('.closeup, .labels')).map((c) => c.getBoundingClientRect()).map((r) => [r.top, r.bottom])); for (let i = 1; i < parts.length; i++) expect(parts[i][0]).toBeGreaterThanOrEqual(parts[i - 1][1] - 1);
    const small = await page.locator('.dialog button').evaluateAll((all) => all.map((b) => { const r = b.getBoundingClientRect(); return { n: b.getAttribute('aria-label') ?? b.textContent, w: Math.round(r.width), h: Math.round(r.height) }; }).filter((b) => b.w < 32 || b.h < 26));
    expect({ scroll: scroll < 4, small }).toEqual({ scroll: true, small: [] });
    const close = lang === 'en' ? 'Close' : 'ปิด';
    if (id !== 'palm') {
      await hint.tap(); await expect(page.locator('.hints p')).toHaveCount(1); await page.getByRole('button', { name: lang === 'en' ? 'Make it plainer' : 'ขอชัดกว่านี้' }).tap(); await expect(page.locator('.hints p')).toHaveCount(2); await snap(page, `h-${id}${lang === 'en' ? '-en' : ''}`);
      await page.locator('.dialog', { has: page.locator('.hints') }).getByRole('button', { name: close }).tap(); await expect(page.locator('.hints')).toHaveCount(0); expect((await state(page)).wait?.id).toBe(id);
    }
    await page.getByRole('button', { name: close, exact: true }).tap(); await expect.poll(async () => (await state(page)).wait).toBeNull(); expect(errors).toEqual([]);
  });
}

test('the menu, the clue book and an ending fit a phone', async ({ page }) => {
  const errors = watch(page); await begin(page, { ...BASE, room: 'bay', x: 366, done: [...BASE.done, 'bay-in'], flags: { ...BASE.flags, waveSolved: true } });
  await button(page, 'สมุดเบาะแส').tap(); await page.waitForTimeout(200); await snap(page, 'm-bag'); await button(page, 'ปิด').tap();
  await page.locator('.prompt').tap();
  for (let i = 0; i < 200; i++) { const s = await state(page); if (s.screen === 'end') break; if (s.wait?.t === 'choice') await button(page, 'เปิดประตู').tap({ timeout: 2000 }).catch(() => {}); else if (s.wait?.t === 'say') await page.locator('.speech .box').tap({ timeout: 1500 }).catch(() => {}); else await page.waitForTimeout(60); }
  await expect(page.getByRole('heading', { name: 'FALSE RESCUE' })).toBeVisible(); await page.waitForTimeout(3300); await snap(page, 'm-end'); await button(page, 'กลับเมนูหลัก').tap(); await page.waitForTimeout(300); await snap(page, 'm-menu');
  await button(page, 'ฉากจบ').tap(); await page.waitForTimeout(300); await snap(page, 'm-endings'); expect(errors).toEqual([]);
});
