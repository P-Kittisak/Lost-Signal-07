// Draws the home-screen icons: the same 16 by 16 mark as the tab icon in index.html. Run: node tools/icons.mjs
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const at = (x, y) => (x >= 7 && x < 9 && y >= 7 && y < 9 ? [0xee, 0x5a, 0x50] : x >= 3 && x < 13 && y >= 3 && y < 13 && !(x >= 5 && x < 11 && y >= 5 && y < 11) ? [0x3c, 0xc4, 0xc9] : [0x05, 0x06, 0x0b]);
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]); const n = Buffer.alloc(4); n.writeUInt32BE(data.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(body)); return Buffer.concat([n, body, c]); };
for (const size of [192, 512]) {
  const k = size / 16; const rows = [];
  for (let y = 0; y < size; y++) { rows.push(0); for (let x = 0; x < size; x++) rows.push(...at(Math.floor(x / k), Math.floor(y / k))); }
  const head = Buffer.alloc(13); head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head.set([8, 2, 0, 0, 0], 8);
  writeFileSync(`public/icon-${size}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(Buffer.from(rows), { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
