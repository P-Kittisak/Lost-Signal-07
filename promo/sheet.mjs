// A contact sheet of frames. node promo/sheet.mjs out.png width file...
import { chromium } from '@playwright/test'; import { readFileSync } from 'node:fs';
const [out, w, ...files] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 900 } });
await p.setContent('<body style="margin:0;background:#444;display:flex;flex-wrap:wrap;gap:4px;color:#fff;font:12px sans-serif">' + files.map((f) => `<div><img style="width:${w}px;display:block" src="data:image/${f.endsWith('jpg') ? 'jpeg' : 'png'};base64,${readFileSync(f).toString('base64')}">${f.split('/').slice(-2).join('/')}</div>`).join('')); await p.waitForTimeout(300); await p.screenshot({ path: out, fullPage: true }); await b.close();
