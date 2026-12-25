import { expect, type Page } from '@playwright/test';

export const shots = process.env.SHOTS;
export const snap = async (page: Page, name: string) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png` }); };
type Any = Record<string, any>; // eslint-disable-line
export const state = (page: Page): Promise<Any> => page.evaluate(() => { const s = (window as Any).__ls.state(); return { ...s.game, x: s.screen === 'play' ? (window as Any).__ls.x() : s.game.x, wait: s.wait && { t: s.wait.t, id: s.wait.id, key: s.wait.key }, near: s.near, screen: s.screen, panel: s.panel }; });

export function watch(page: Page) {
  const errors: string[] = [];
  // a text key on screen means a missing or empty text
  void page.addInitScript(() => new MutationObserver(() => {
    const m = document.body?.innerText.match(/\b(ui|who|goal|spot|line|choice|clue|puz|doc|end|hint|credit|item)\.[a-zA-Z0-9]\S*/);
    if (m) console.error(`text key on screen: ${m[0]}`);
  }).observe(document, { subtree: true, childList: true, characterData: true }));
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', (r) => { if (!/ERR_ABORTED|cancelled/i.test(r.failure()?.errorText ?? '')) errors.push(`${r.url()} ${r.failure()?.errorText}`); });
  return errors;
}

export const seenFilm = (page: Page) => page.addInitScript(() => localStorage.setItem('lost-signal-07.film', '1'));
export async function open(page: Page, fast = 6) {
  await seenFilm(page);
  await page.goto('/');
  await page.evaluate((k) => (window as Any).__ls.fast(k), fast);
  const start = page.locator('.splash.splash:is(button)');
  await expect(start).toBeEnabled({ timeout: 20_000 });
  await start.click();
}

/** Reads on until the story wants something other than reading. */
export async function read(page: Page, stopAt?: string) {
  for (let i = 0; i < 700; i++) {
    const s = await state(page);
    if (s.screen !== 'play' || !s.wait) return s;
    if (stopAt && (s.wait.key === stopAt || s.wait.id === stopAt || s.wait.t === stopAt)) return s;
    if (s.wait.t === 'say') await page.keyboard.press('KeyE');
    else if (s.wait.t === 'doc' && s.wait.id !== 'card') { await page.locator('.face .more.on').waitFor(); await snap(page, `doc-${s.wait.id}`); await page.keyboard.press('KeyE'); }
    else if (['choice', 'puzzle', 'doc', 'save'].includes(s.wait.t)) return s;
    await page.waitForTimeout(25);
  }
  throw new Error('the story never stopped');
}

/** Holds a key until the player is near a thing, reading whatever the story says on the way. */
export async function walk(page: Page, dir: 'KeyD' | 'KeyA', until: string | ((s: Any) => boolean)) {
  const done = typeof until === 'string' ? (s: Any) => s.near === until : until;
  await page.keyboard.down(dir);
  try {
    for (let i = 0; i < 900; i++) { 
      const s = await state(page); if (done(s)) return s;
      if (s.wait) { await page.keyboard.up(dir); const after = await read(page); if (after.wait) return after; await page.keyboard.down(dir); }
      await page.waitForTimeout(16);
    }
  } finally { await page.keyboard.up(dir); }
  throw new Error(`never reached ${until}, at ${JSON.stringify(await state(page))}`);
}
export const use = async (page: Page, id: string) => { await expect.poll(async () => (await state(page)).near).toBe(id); await page.keyboard.press('KeyE'); await expect.poll(async () => { const s = await state(page); return s.wait !== null || s.near === null; }).toBe(true); };
export const inRoom = (page: Page, room: string) => expect.poll(async () => { const s = await state(page); return s.room === room && !(s.wait?.t === 'goto'); }).toBe(true);

export const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });
/** Walks to a thing, wherever it is, and uses it. */
export async function go(page: Page, id: string, x: number) {
  for (let i = 0; i < 6; i++) {
    const s = await state(page); if (s.near === id && Math.abs(s.x - x) < 14) break;
    const right = s.x < x; const r = await walk(page, right ? 'KeyD' : 'KeyA', (n) => (right ? n.x >= x - 6 : n.x <= x + 6));
    if (r.wait) return r;
    await page.waitForTimeout(60);
  }
  await use(page, id); return state(page);
}
export const answer = async (page: Page, name: string) => { const b = page.getByRole("button", { name, exact: true }); await expect(b).toBeEnabled(); await b.click(); return read(page); };
/** Starts a test in the middle of the game. */
export async function begin(page: Page, patch: object, fast = 6) {
  await page.setViewportSize(page.viewportSize()!); await open(page, fast);
  await page.evaluate((p) => (window as Any).__ls.begin(p), patch); await page.waitForTimeout(250);
}
