// Pictures of the trailer. node promo/render.mjs wide|tall|game_th|game_en [frame,frame,...]   (all frames without a list)
import { chromium } from '@playwright/test'; import { mkdirSync, writeFileSync } from 'node:fs';
const [form = 'wide', list] = process.argv.slice(2); const [W, H] = form === 'tall' ? [1080, 1920] : [1920, 1080]; const dir = `promo/out/${list ? 'test' : 'film'}_${form}`; mkdirSync(dir, { recursive: true });
const frames = list ? list.split(',').map(Number) : Array.from({ length: form.startsWith('game') ? 1722 : 1800 }, (_, i) => i); const pages = Number(process.env.PAGES ?? 3);
const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-gpu'] }); const start = Date.now(); let done = 0;
await Promise.all(Array.from({ length: pages }, async (_, p) => {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.error(String(e))); await page.route('**/@vite/client*', (x) => x.fulfill({ contentType: 'text/javascript', body: 'export const injectQuery = (u) => u; export const createHotContext = () => ({ accept() {}, dispose() {}, prune() {} }); export const updateStyle = () => {}; export const removeStyle = () => {};' })); await page.goto('http://127.0.0.1:5310/promo/index.html');
  if (!p) console.log(await page.evaluate(() => { const g = new OffscreenCanvas(1, 1).getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; }));
  await page.evaluate(async ([w, h, form]) => { const [m, t] = await Promise.all([import('/promo/film.js'), import('/promo/timeline.js')]); const game = form.startsWith('game'); t.setup({ game, lang: form.endsWith('_en') ? 'en' : 'th' }); window.film = await m.createFilm(w, h, game ? 1280 : 0); }, [W, H, form]);
  // a run of neighbours each, so that pictures of a scene are fetched once
  for (let k = Math.floor((p * frames.length) / pages); k < Math.floor(((p + 1) * frames.length) / pages); k++) { const i = frames[k]; writeFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(await page.evaluate((n) => window.film.jpeg(n), i), 'base64')); done++; }
}));
console.log(form, done, 'frames', ((Date.now() - start) / 1000).toFixed(1), 's'); await browser.close();
