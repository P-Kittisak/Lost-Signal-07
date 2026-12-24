// Serves the finished game (dist/) on this computer only and opens it. Needs nothing but Node.
import { exec } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
if (!existsSync(join(root, 'index.html'))) { console.error('dist/ is missing. Run: npm run build'); process.exit(1); }

const server = createServer((req, res) => {
  let path;
  try { path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname))); } catch { res.writeHead(400).end(); return; }
  if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
  if (!existsSync(path)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream', 'Content-Length': statSync(path).size, 'Cache-Control': 'no-cache' });
  createReadStream(path).pipe(res);
});
// saves belong to the address, so the port stays the same every time
const port = Number(process.env.PORT ?? 4107);
const url = `http://localhost:${port}/`;
const show = () => { if (!process.argv.includes('--no-open')) exec(`start "" "${url}"`); };
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') { console.log(`${url} is already running.`); show(); } else { console.error(e.message); process.exitCode = 1; }
});
server.listen(port, '127.0.0.1', () => { console.log(`LOST SIGNAL: 07  ->  ${url}\nClose this window to stop.`); show(); });
