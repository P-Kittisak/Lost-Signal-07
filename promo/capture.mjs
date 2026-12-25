// Plays short scenes of the real game on a clock that waits for every picture, and stores them as frames (30 a second).
// Needs the dev server on 5310. Run: node promo/capture.mjs [clip ...]
import { chromium } from '@playwright/test';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const URL = 'http://127.0.0.1:5310/'; const OUT = 'promo/out/clips';
const ALL = { power: 'scan', codeSolved: true, valvesSolved: true, open1: true, open2: true, open3: true, 'mem-tham': true, 'mem-ilse': true, 'mem-noor': true, 'mem-dom': true, orderSolved: true };
const ITEMS = ['card', 'card1', 'card2', 'card3'];

/** Rooms: `run` gets step(frames), which records, and skip(ms), which does not. */
const ROOMS = {
  wake: { game: { room: 'medbay', x: 118 }, async run({ step, skip, fx, busy }) { await busy(); await fx('black'); await skip(400); await step(12); await fx('eyes'); await step(168); await fx('stand'); await step(70); } },
  cctv: { game: { room: 'corridor', x: 352, flags: { power: 'scan' } }, keep: ['h3'], async run({ step, walk, busy }) { await step(6); await walk('right', (x) => x >= 466); await step(34); await busy(); await step(100); } },
  body: { game: { room: 'quarters', x: 590, flags: ALL }, async run({ step, walk, fx, busy, mark, skip }) { await skip(200); await walk('right', (x) => x >= 668); await busy(); await step(24); await fx('reveal'); await mark('lit'); await step(150); } },
  galley: { game: { chapter: 2, room: 'galley', x: 560, flags: ALL, items: ITEMS }, async run({ step, walk, fx, busy }) { await walk('left', (x) => x <= 468); await busy(); await step(30); await fx('pic:galley_full'); await step(75); await fx('pic'); await step(45); } },
  window: { game: { chapter: 1, room: 'corridor', x: 440, dir: -1, stability: 34, flags: ALL }, async run({ step, walk }) { await walk('left', (x) => x <= 292); await step(50); } },
  hall: { game: { chapter: 3, room: 'hall', x: 330, stability: 34, flags: ALL, items: ITEMS }, async run({ walk }) { await walk('right', (x) => x >= 560); } },
  air: { game: { chapter: 2, room: 'room3', x: 300, flags: ALL, items: ITEMS }, async run({ page, walk, step }) { await page.evaluate(() => window.__ls.air(20)); await walk('left', (x) => x <= 215); await step(45); } },
  mirror: { game: { chapter: 3, room: 'reactor', x: 470, dir: -1, flags: ALL, items: ITEMS }, async run({ step, fx, busy, skip }) { await busy(); await fx('look:glass'); await skip(2500); await step(20); await fx('pic:reactor_mirror'); await step(90); } },
  deck: { game: { chapter: 4, room: 'deck', x: 356, flags: ALL, items: [...ITEMS, 'key'] }, async run({ walk, step }) { await walk('right', (x) => x >= 420); await step(60); } },
  tunnel: { game: { chapter: 4, room: 'tunnel', x: 432, dir: -1, flags: ALL, items: ITEMS }, async run({ walk, step, skip }) { await skip(9900); await walk('left', (x) => x <= 330); await step(75); } },
};
/** Puzzles: only the panel itself is photographed. None of them is solved here. */
const base = { chapter: 5, items: ITEMS, flags: ALL };
const PUZZLES = {
  code: { game: { ...base, chapter: 1, room: 'corridor', x: 1082, flags: { power: 'scan' } }, async run({ shot, page }) { await shot(4); for (const k of ['4', '1', '9', '6', 'OK']) { await page.getByRole('button', { name: k, exact: true }).click(); await shot(k === 'OK' ? 20 : 6); } } },
  valves: { game: { ...base, chapter: 1, room: 'life', x: 492, flags: { power: 'scan', codeSolved: true } }, async run({ shot, page, skip }) { await shot(4); for (const i of [0, 1, 3]) { await page.locator('.wheel').nth(i).click(); await shot(i === 3 ? 34 : 10); await skip(900); } } },
  bands: { game: { ...base, chapter: 2, room: 'galley', x: 604, flags: { power: 'scan', codeSolved: true, valvesSolved: true, open1: true }, items: ['card', 'card1'] }, async run({ shot, page }) { await shot(10); await page.locator('.row.tight .btn').nth(1).click(); await shot(20); await page.locator('.breaker').nth(1).click(); await shot(14); } },
  palm: { game: { ...base, chapter: 2, room: 'hall', x: 846 }, async run({ shot, page }) { await shot(4); await page.locator('.holdbtn').focus(); await page.keyboard.down('KeyE'); await shot(75); } },
  rods: { game: { ...base, chapter: 3, room: 'reactor', x: 566 }, async run({ shot, page }) { await shot(3); for (const i of [0, 6, 2, 8, 2, 4]) { await page.locator('.arrow').nth(i).click(); await shot(6); } } },
  wave: { game: { ...base, room: 'command', x: 530 }, async run({ shot, page }) { await shot(3); for (let i = 4; i >= 0; i--) { await page.locator('.piece').nth([0, 3, 1, 4, 2][i]).click(); await shot(7); } } },
};

const want = process.argv.slice(2); const jobs = [...Object.entries(ROOMS), ...Object.entries(PUZZLES)].filter(([n]) => !want.length || want.includes(n));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function record([name, clip]) {
  const puzzle = name in PUZZLES; const dir = `${OUT}/${name}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: puzzle ? { width: 1920, height: 1240 } : { width: 960, height: 540 }, locale: 'th-TH' });
  page.on('pageerror', (e) => console.error(name, String(e)));
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return g.call(this, k, k.startsWith('webgl') ? { ...o, preserveDrawingBuffer: true } : o); }; });
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') }); await page.goto(URL);
  await page.locator('button.splash:enabled').waitFor({ timeout: 60000 }); await page.locator('button.splash').click();
  await page.evaluate(async ({ game, keep }) => {
    const [i, b, s, d] = await Promise.all([import('/src/game/input.ts'), import('/src/bus.ts'), import('/src/store.ts'), import('/src/data/index.ts')]);
    Object.assign(window, { P: { input: i.input, bus: b.bus, store: s.useStore } });
    const done = [...Object.values(d.ROOMS).flatMap((r) => r.zones.map((z) => z.id)), ...Object.values(d.USED), 'intro'].filter((x) => !(keep ?? []).includes(x));
    window.__ls.begin({ stability: 80, evidence: ['band'], ...game, done });
  }, { game: clip.game, keep: clip.keep });
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 300));
  let n = 0; const xs = []; let ms = 0; const save = (b) => writeFileSync(`${dir}/${String(n++).padStart(4, '0')}.png`, b);
  const tickOn = async () => { const next = Math.round(((n + 1) * 1000) / 30); await page.clock.runFor(next - ms); ms = next; };
  const step = async (k) => { for (let i = 0; i < k; i++) { await tickOn(); const [u, x] = await page.evaluate(() => [document.querySelector('.stage canvas').toDataURL('image/png'), window.__ls.x()]); xs.push(+x.toFixed(2)); save(Buffer.from(u.split(',')[1], 'base64')); } };
  const shot = async (k) => { for (let i = 0; i < k; i++) { await tickOn(); save(await page.locator('.closeup').screenshot()); } };
  const press = (k, v) => page.evaluate(([a, b]) => { window.P.input[a] = b; }, [k, v]);
  const walk = async (k, until) => { await press(k, true); for (let i = 0; i < 400; i++) { await step(1); if (until(xs.at(-1))) break; } await press(k, false); };
  const skip = async (t) => { await page.clock.runFor(t); };
  const fx = (id) => page.evaluate((x) => window.P.bus.emit('fx', x), id);
  // keeps the story from starting anything, and the marks over things out of the picture
  const busy = () => page.evaluate(() => window.P.store.setState({ wait: { t: 'wait', ms: 1e9 }, rest: [] }));
  const mark = (id) => page.evaluate((x) => { const g = window.P.store.getState().game; window.P.store.setState({ game: { ...g, done: [...g.done, x] } }); }, id);
  if (puzzle) {
    await skip(500); await page.evaluate(() => { window.P.input.use = true; }); await skip(300);
    for (let i = 0; i < 30 && !(await page.locator('.closeup').count()); i++) { await page.evaluate(() => { const s = window.P.store.getState(); if (s.wait?.t === 'say') document.querySelector('.more')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await skip(200); }
    await page.locator('.closeup').waitFor({ timeout: 5000 });
  }
  await clip.run({ page, step, walk, skip, fx, busy, mark, shot });
  writeFileSync(`${dir}/x.json`, JSON.stringify({ frames: n, x: xs })); console.log(name, n, xs.length ? `x ${xs[0]} to ${xs.at(-1)}` : ''); await page.close();
}
const queue = [...jobs]; await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) { const j = queue.shift(); try { await record(j); } catch (e) { console.error('FAILED', j[0], String(e).slice(0, 400)); } } }));
await browser.close();
