// Moves the index of an MP4 to its front, so that it can play while it is still arriving. node promo/faststart.mjs in.mp4 out.mp4
import { readFileSync, writeFileSync } from 'node:fs';
const [from, to] = process.argv.slice(2); const d = readFileSync(from); const boxes = [];
for (let o = 0; o < d.length;) { let n = d.readUInt32BE(o); if (n === 1) n = Number(d.readBigUInt64BE(o + 8)); if (!n) n = d.length - o; boxes.push({ type: d.toString('latin1', o + 4, o + 8), data: d.subarray(o, o + n) }); o += n; }
const moov = boxes.find((b) => b.type === 'moov'); const early = boxes.indexOf(moov) < boxes.findIndex((b) => b.type === 'mdat');
if (!early) { // every chunk now starts further on, by the size of the index
  const inside = (a, z) => { for (let o = a; o < z;) { const n = moov.data.readUInt32BE(o); const type = moov.data.toString('latin1', o + 4, o + 8); if (['trak', 'mdia', 'minf', 'stbl'].includes(type)) inside(o + 8, o + n); if (type === 'stco') for (let i = 0; i < moov.data.readUInt32BE(o + 12); i++) moov.data.writeUInt32BE(moov.data.readUInt32BE(o + 16 + i * 4) + moov.data.length, o + 16 + i * 4); if (type === 'co64') for (let i = 0; i < moov.data.readUInt32BE(o + 12); i++) moov.data.writeBigUInt64BE(moov.data.readBigUInt64BE(o + 16 + i * 8) + BigInt(moov.data.length), o + 16 + i * 8); o += n; } };
  inside(8, moov.data.length);
}
const order = early ? boxes : [boxes[0], moov, ...boxes.slice(1).filter((b) => b !== moov)]; writeFileSync(to, Buffer.concat(order.map((b) => b.data))); console.log(to, order.map((b) => b.type).join(' '));
