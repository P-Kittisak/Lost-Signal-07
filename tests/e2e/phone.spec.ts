import { expect, test } from '@playwright/test';
import { inRoom, seenFilm, snap, state, watch } from './helpers';

test('can be played by touch', async ({ page }) => {
  const errors = watch(page);
  await seenFilm(page); await page.goto('/'); await page.evaluate(() => (window as any).__ls.fast(6)); // eslint-disable-line
  const start = page.locator('button.splash'); await expect(start).toBeEnabled({ timeout: 30_000 }); await snap(page, 'p0-splash'); await start.tap(); await snap(page, 'p1-menu');
  await page.getByRole('button', { name: 'เริ่มเกมใหม่' }).tap();
  const read = async () => { for (let i = 0; i < 300; i++) { const s = await state(page); if (!s.wait || !['say', 'wait', 'goto'].includes(s.wait.t)) return; if (s.wait.t === 'say') await page.locator('.speech .box').tap({ timeout: 1500 }).catch(() => {}); else await page.waitForTimeout(40); } };
  await read(); await snap(page, 'p2-play');
  // point and click: tap the thing itself
  // waits until the camera has come to rest: a finger goes where the thing is seen
  const tapAt = async (x: number, y: number) => {
    const cam = () => page.evaluate(() => [(window as any).__ls.x(), (window as any).__ls.cam()].join()); // eslint-disable-line
    for (let last = '', same = 0; same < 3;) { const now = await cam(); same = now === last ? same + 1 : 0; last = now; await page.waitForTimeout(150); }
    const p = await page.evaluate(([wx, wy]) => { const c = document.querySelector('.stage canvas')!.getBoundingClientRect(); return [c.left + ((wx - (window as any).__ls.cam()) / 480) * c.width, c.top + (wy / 270) * c.height]; }, [x, y]); await page.touchscreen.tap(p[0], p[1]); // eslint-disable-line
  };
  await page.waitForTimeout(900); await tapAt(306, 190); await expect.poll(async () => (await state(page)).x, { timeout: 8000 }).toBeGreaterThan(301);
  await page.waitForTimeout(700); await tapAt(505, 190); await expect.poll(async () => (await state(page)).x, { timeout: 8000 }).toBeGreaterThan(500);
  await page.waitForTimeout(900); await tapAt(631, 130); await expect.poll(async () => (await state(page)).wait?.t, { timeout: 8000 }).toBeTruthy(); await read();
  expect((await state(page)).wait).toMatchObject({ t: 'puzzle', id: 'power' });
  await page.getByRole('button', { name: /^ไฟห้อง,/ }).tap(); await page.getByRole('button', { name: /^เครื่องสแกน,/ }).tap(); await page.getByRole('button', { name: /^ประตู,/ }).tap(); await snap(page, 'p3-power');
  await page.getByRole('button', { name: 'จ่ายไฟ' }).tap(); await page.waitForTimeout(250); await read();
  await page.waitForTimeout(700); await tapAt(712, 150); await inRoom(page, 'corridor'); await page.waitForTimeout(700); await snap(page, 'p4-corridor');
  expect(errors).toEqual([]);
});
