// Synthesises the game's own sounds into public/assets/audio. Usage: node tools/build-sounds.mjs [names ...]
import { writeFileSync } from 'node:fs';
import { Mp3Encoder } from '@breezystack/lamejs';
import { RATE, add, burst, cut, filter, gain, loop, make, noise, normal, partials, resample, reverb, reverse, rms, shape, trim } from './dsp.mjs';

const { PI, exp, max, min, sin } = Math;
const only = process.argv.slice(2);
const out = new URL('../public/assets/audio/', import.meta.url);
const int16 = (x) => Int16Array.from(x, (v) => max(-1, min(1, v)) * 32767);
const tone = (hz, s, f = () => 1) => { let p = 0; return make(s, (t) => { p += (typeof hz === 'function' ? hz(t) : hz) / RATE; return sin(2 * PI * p) * f(t); }); };

function shot(name, build, peak = 0.8) {
  if (only.length && !only.includes(name)) return;
  const y = shape(normal(trim(build()), peak), 0.001, 0.04);
  const enc = new Mp3Encoder(1, RATE, 96); const pcm = int16(y); const parts = [];
  for (let i = 0; i < pcm.length; i += 1152) parts.push(enc.encodeBuffer(pcm.subarray(i, i + 1152)));
  parts.push(enc.flush());
  const data = Buffer.concat(parts.map((c) => Buffer.from(c)));
  writeFileSync(new URL(`${name}.mp3`, out), data);
  console.log(name.padEnd(14), `${(y.length / RATE).toFixed(2)}s`, `rms ${rms(y).toFixed(3)}`, `${data.length >> 10} KB`);
}
/** Loops are stored as WAV: MP3 pads both ends, which would click on every turn. */
function cycle(name, build, level) {
  if (only.length && !only.includes(name)) return;
  const x = resample(loop(build(), 2), RATE, 22050); const k = level / rms(x);
  const pcm = int16(x.map((v) => Math.tanh(v * k)));
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.byteLength, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(22050, 24); h.writeUInt32LE(44100, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.byteLength, 40);
  writeFileSync(new URL(`${name}.wav`, out), Buffer.concat([h, Buffer.from(pcm.buffer)]));
  console.log(name.padEnd(14), `${(pcm.length / 22050).toFixed(1)}s loop`, `seam ${Math.abs(pcm[0] - pcm[pcm.length - 1])}`, `${pcm.byteLength >> 10} KB`);
}

// ---- hits on metal
const metal = (hz, s, decay) => partials(hz, [[1, 1], [1.51, 0.6, 1.4], [2.37, 0.45, 1.9], [3.63, 0.3, 2.6], [5.2, 0.16, 4]], s, decay);
const thump = (hz, s) => tone((t) => hz * (1 + 1.4 * exp(-t * 45)), s, (t) => exp(-t * 16));
const click = (s, f, q = 1) => burst(filter(noise(s), 'band', f, q), 0.001, 90);
const knock = (hard = 1) => add([thump(88, 0.3), 0, hard], [metal(214, 0.35, 0.06), 0, 0.28 * hard], [click(0.05, 900), 0, 0.35]);
const knocks = (n, gap) => add(...Array.from({ length: n }, (_, i) => [knock(0.85 + 0.15 * ((i * 7) % 3) / 2), i * gap]));
const far = (x, hz) => reverb(filter(x, 'low', hz), { seconds: 2.4, wet: 0.5 });
const hiss = (s, f) => filter(noise(s), 'band', f, 0.7);

shot('knock37', () => far(add([knocks(3, 0.42), 0.05], [knocks(7, 0.29), 2.1]), 620), 0.75);
shot('knock2', () => reverb(add([knock(), 0], [knock(0.9), 0.5]), { seconds: 1.4, wet: 0.3 }));
shot('knock2far', () => far(add([knock(), 0], [knock(0.9), 0.5]), 520), 0.6);
[[96, 610], [90, 560], [101, 655], [93, 590]].forEach(([t, m], i) => shot(`step${i + 1}`, () => add([thump(t, 0.16), 0, 0.7], [metal(m, 0.22, 0.03), 0.004, 0.13], [click(0.05, 1500 + i * 130), 0, 0.35], [click(0.04, 2600), 0.055, 0.16]), 0.5));
shot('door', () => reverb(add([burst(hiss(0.5, 2600), 0.08, 9), 0, 0.8], [shape(filter(noise(0.9), 'low', (t) => 260 + 240 * t), 0.1, 0.2), 0.12, 1.2], [thump(62, 0.5), 0.95, 1.1], [metal(140, 0.5, 0.09), 0.95, 0.3]), { seconds: 1.1, wet: 0.25 }));
shot('hatch', () => reverb(add([metal(98, 1.2, 0.22), 0, 0.5], [shape(tone((t) => 58 + 14 * t, 1.6, (t) => 0.6 + 0.4 * sin(t * 40)), 0.2, 0.3), 0.15, 0.6], [burst(hiss(1.1, 1900), 0.25, 5), 0.3, 0.7], [thump(48, 0.7), 1.75, 1.4], [metal(121, 0.9, 0.16), 1.75, 0.4]), { seconds: 1.8, wet: 0.35 }));
shot('steam', () => add([burst(filter(noise(1.9), 'high', (t) => 3400 - 900 * t), 0.35, 3.2), 0, 1], [burst(hiss(1.6, 1200), 0.2, 4), 0, 0.6], [metal(170, 0.6, 0.1), 0, 0.5]), 0.7);
shot('valve', () => { const y = make(0.55, () => 0); return add([y, 0], ...[0, 0.13, 0.24, 0.37].map((t, i) => [shape(filter(noise(0.1), 'band', 880 + i * 130, 6), 0.02, 0.04), t, 0.7]), [tone((t) => 610 + 90 * sin(t * 21), 0.5, (t) => 0.16 * sin((PI * t) / 0.5)), 0, 1]); }, 0.5);
shot('lever', () => reverb(add([click(0.05, 700), 0, 0.8], [metal(180, 0.4, 0.06), 0.16, 0.8], [thump(70, 0.3), 0.16, 1]), { seconds: 0.7, wet: 0.2 }));
shot('powerdown', () => add([tone((t) => 118 * exp(-t * 1.5) + 22, 2.2, (t) => exp(-t * 1.2) * (0.7 + 0.3 * sin(t * 90 * exp(-t)))), 0, 1], [tone((t) => 236 * exp(-t * 1.5) + 40, 2, (t) => 0.4 * exp(-t * 1.8)), 0, 1], [thump(80, 0.4), 0, 1.2], [click(0.05, 1400), 0, 0.5]));
shot('lamp', () => add(...[0, 0.9, 1.05, 1.9].map((t, i) => [add([click(0.03, 2400), 0, 0.8], [tone(100, i === 3 ? 1.6 : 0.16, (u) => (i === 3 ? exp(-u * 1.4) : 1) * 0.35 * Math.sign(sin(u * 628))), 0.01, 0.5], [metal(1250, 0.2, 0.02), 0, 0.12]), t])), 0.45);

// ---- machines that speak
shot('blip', () => add([tone((t) => 520 - 60 * t, 0.055, (t) => sin((PI * t) / 0.055)), 0, 1], [tone(1040, 0.05, (t) => 0.25 * sin((PI * t) / 0.05)), 0, 1]), 0.35);
shot('blipSelf', () => filter(tone(188, 0.05, (t) => sin((PI * t) / 0.05)), 'low', 900), 0.3);
shot('sync', () => reverb(add(...[262, 393, 524, 786].map((f, i) => [partials(f, [[1, 1], [2, 0.3], [3.01, 0.1]], 1.8, 0.7), i * 0.16, 0.6]), [shape(tone((t) => 65 + 4 * sin(t * 3), 2.4), 0.4, 1), 0, 0.5]), { seconds: 2.2, wet: 0.4 }), 0.6);
shot('click', () => add([click(0.03, 1900, 2), 0, 1], [thump(150, 0.06), 0, 0.4]), 0.4);
shot('key', () => add([tone(740, 0.07, (t) => sin((PI * t) / 0.07)), 0.006, 0.6], [click(0.03, 1200), 0, 0.7]), 0.4);
shot('keybad', () => add([tone(156, 0.16, () => 1).map((v) => Math.sign(v) * 0.3), 0], [tone(148, 0.26).map((v) => Math.sign(v) * 0.3), 0.2]), 0.4);
shot('clue', () => reverb(add([partials(587, [[1, 1], [2.76, 0.2]], 1.2, 0.4), 0], [partials(554, [[1, 1], [2.76, 0.2]], 1.6, 0.6), 0.22]), { seconds: 2, wet: 0.45 }), 0.4);
shot('tape', () => add([click(0.05, 800), 0, 1], [thump(120, 0.12), 0, 0.6], [shape(hiss(0.9, 4200), 0.05, 0.5), 0.1, 0.22]), 0.45);
shot('tapeStop', () => add([shape(hiss(0.3, 4200), 0.02, 0.2), 0, 0.2], [click(0.05, 700), 0.3, 1], [thump(110, 0.12), 0.3, 0.6]), 0.45);
shot('delete', () => add([tone((t) => 900 * exp(-t * 4), 0.5, (t) => exp(-t * 6)), 0, 0.7], [shape(filter(noise(0.4), 'band', (t) => 3000 - 6000 * t, 2), 0.01, 0.2), 0, 0.4]), 0.4);
// not a stab: it arrives slowly, like a room noticing you
shot('dread', () => reverb(add([shape(tone((t) => 49 - 1.6 * t, 6, (t) => sin((PI * t) / 6)), 0.5, 1), 0, 1], [shape(tone((t) => 73.4 - 3.1 * t, 6, (t) => sin((PI * t) / 6) ** 2), 0.5, 1), 0, 0.7], [reverse(partials(311, [[1, 1], [1.06, 0.9], [2.1, 0.3]], 3.6, 1.1)), 0.4, 0.3]), { seconds: 3, wet: 0.45 }), 0.75);
// words that are almost words; for a mind that has started to slip
shot('whisper', () => { const mouth = (s, a, b) => add([filter(noise(s), 'band', (t) => a + 500 * sin(t * 9), 3), 0, 1], [filter(noise(s), 'band', (t) => b + 700 * sin(t * 6 + 1), 4), 0, 0.7]).map((v, i) => v * max(0, sin((i / RATE) * 17 + 2 * sin((i / RATE) * 5))) ** 1.4); return reverb(shape(mouth(2.3, 1500, 2900), 0.3, 0.6), { seconds: 1.8, wet: 0.5 }); }, 0.35);
shot('heartbeat', () => add([thump(52, 0.3), 0, 1], [thump(46, 0.3), 0.26, 0.75]), 0.6);

// ---- rooms
const slow = (x, hz, depth, ph = 0) => x.map((v, i) => v * (1 - depth + depth * sin((2 * PI * hz * i) / RATE + ph)));
const hum = (s, f, list) => make(s, (t) => list.reduce((a, [r, k]) => a + k * sin(2 * PI * f * r * t + r), 0));
const airy = (s, f) => filter(noise(s), 'low', f, 0.6);
cycle('amb_medbay', () => { const s = 16; return add([gain(airy(s, 300), 1), 0], [slow(hum(s, 55, [[1, 0.05], [2, 0.03], [3, 0.012]]), 0.125, 0.3), 0], ...[1, 3, 5, 7, 9, 11, 13].map((t) => [tone(880, 0.09, (u) => sin((PI * u) / 0.09)), t + 0.5, 0.02])); }, 0.06);
cycle('amb_corridor', () => { const s = 18; return add([slow(airy(s, 170), 1 / 9, 0.4), 0], [slow(hum(s, 41, [[1, 0.06], [1.5, 0.02]]), 1 / 6, 0.5), 0], [far(metal(92, 1.4, 0.3), 380), 6.2, 0.05], [far(metal(77, 1.4, 0.3), 300), 12.8, 0.04]); }, 0.045);
cycle('amb_life', () => { const s = 16; return add([slow(airy(s, 520), 0.25, 0.55), 0], [slow(hum(s, 62, [[1, 0.06], [2, 0.03], [4, 0.008]]), 0.25, 0.4, 1), 0], ...Array.from({ length: 26 }, (_, i) => [tone((t) => 320 + (i % 5) * 60 + 900 * t, 0.07, (u) => sin((PI * u) / 0.07)), (i * 0.571) % 14 + 0.6, 0.018])); }, 0.065);
cycle('amb_quarters', () => { const s = 20; return add([slow(airy(s, 110), 0.1, 0.5), 0], [slow(hum(s, 34, [[1, 0.09], [1.02, 0.07]]), 0.05, 0.4), 0], [slow(filter(noise(s), 'band', 1900, 9), 0.1, 0.9, 2), 0, 0.02]); }, 0.05);

// ---- music: a drone that never resolves, and one with a melody of four notes
const pad = (f, s, a, r) => shape(add(...[0.997, 1, 1.004].map((d, i) => [make(s, (t) => sin(2 * PI * f * d * t + i) + 0.35 * sin(4 * PI * f * d * t) + 0.12 * sin(6 * PI * f * d * t)), 0, 0.3])), a, r);
const bell = (f, s = 5) => partials(f, [[1, 1], [2.0, 0.35, 1.5], [3.01, 0.12, 2.5]], s, 1.6);
cycle('mus_menu', () => { const s = 34; const m = []; [[0, 73.4], [8, 69.3], [16, 65.4], [24, 69.3]].forEach(([t, f]) => m.push([pad(f, 10, 3, 3.5), t, 0.5], [pad(f * 1.5, 10, 4, 4), t, 0.2])); [[2, 440], [5, 415.3], [10, 349.2], [13.5, 329.6], [18, 440], [21, 415.3], [26, 293.7]].forEach(([t, f]) => m.push([bell(f), t, 0.16])); return cut(reverb(add(...m), { seconds: 4, wet: 0.5 }), 0, s); }, 0.09);
cycle('mus_drone', () => { const s = 32; return add([slow(pad(36.7, s, 0.01, 0.01), 1 / 16, 0.4), 0, 0.6], [slow(pad(55, s, 0.01, 0.01), 1 / 8, 0.7), 0, 0.25], [slow(pad(58.3, s, 0.01, 0.01), 1 / 16, 0.9, 2), 0, 0.2], [filter(reverb(bell(233, 6), { seconds: 4, wet: 0.7 }), 'low', 700), 9, 0.1], [filter(reverb(bell(220, 6), { seconds: 4, wet: 0.7 }), 'low', 700), 21, 0.1]); }, 0.07);

// ==== chapters 2 to 5
// ---- one man's voice, saying one word, from very far away
const lerp = (a, b, t) => a + (b - a) * max(0, min(1, t));
/** A mouth that moves: `at(t)` gives pitch, loudness and formants [Hz, width, strength]. */
function mouth(seconds, at) {
  let phase = 0;
  return make(seconds, (t) => {
    const { f, a, form } = at(t); phase += (f * (1 + 0.008 * sin(t * 31) + 0.004 * sin(t * 77))) / RATE;
    let s = 0;
    for (let h = 1; h <= 30; h++) { let w = 0.015; for (const [hz, wide, k] of form) w += k * exp(-(((f * h - hz) / wide) ** 2)); s += (w / h ** 0.35) * sin(2 * PI * phase * h + h * h); }
    return s * a;
  });
}
const MM = [[240, 90, 1], [1050, 140, 0.08], [2200, 200, 0.03]], AA = [[760, 150, 1], [1240, 170, 0.75], [2550, 260, 0.22]], II = [[300, 100, 1], [2150, 220, 0.35], [2900, 260, 0.15]];
const between = (p, q, t) => p.map((v, i) => v.map((n, j) => lerp(n, q[i][j], t)));
const env = (t, a, b, up, down) => max(0, min(1, (t - a) / up)) * max(0, min(1, (b - t) / down));
/** "ma": lips closed for a moment, then open. */
const ma = (s = 1.25) => mouth(s, (t) => ({ f: lerp(118, 104, t / s), a: env(t, 0, s, 0.05, 0.55) * lerp(0.45, 1, (t - 0.13) / 0.06), form: between(MM, AA, (t - 0.13) / 0.07) }));
/** "ya ma": the first word low, the second level. */
const yama = () => mouth(2.1, (t) => (t < 0.8
  ? { f: lerp(104, 88, t / 0.6), a: env(t, 0, 0.8, 0.05, 0.16), form: between(II, AA, (t - 0.06) / 0.13) }
  : { f: lerp(116, 106, t - 0.8), a: env(t, 0.76, 2.1, 0.05, 0.7) * lerp(0.45, 1, (t - 0.95) / 0.06), form: between(MM, AA, (t - 0.95) / 0.07) }));
const breathy = (x) => add([x, 0, 1], [filter(noise(x.length / RATE), 'band', 1500, 1).map((v, i) => v * Math.abs(x[i]) * 0.5), 0, 1]);
const across = (x, s = 3.2) => reverb(filter(filter(breathy(x), 'low', 2600), 'high', 180), { seconds: s, wet: 0.42 });
shot('ma', () => across(ma()), 0.62);
shot('maSlow', () => across(resample(ma(), RATE * 0.55, RATE), 4), 0.62);
shot('yama', () => across(yama()), 0.72);
shot('yamaBack', () => reverse(across(yama())), 0.6);

// ---- hands, doors and machines
shot('knock3', () => reverb(knocks(3, 0.42), { seconds: 0.6, wet: 0.16 }));
shot('knock7', () => reverb(knocks(7, 0.29), { seconds: 0.6, wet: 0.16 }));
shot('knock372', () => far(add([knocks(3, 0.42), 0.05], [knocks(7, 0.29), 2.1], [knocks(2, 0.46), 4.75]), 620), 0.75);
const pane = (h) => add([partials(1240 * h, [[1, 1], [1.7, 0.5, 1.5], [2.9, 0.25, 2.4]], 0.4, 0.05), 0, 0.5], [thump(190, 0.12), 0, 0.8], [click(0.03, 2300), 0, 0.3]);
shot('glass37', () => reverb(filter(add(...[0, 0.42, 0.84, 2.05, 2.34, 2.63, 2.92, 3.21, 3.5, 3.79].map((t, i) => [pane(1 + 0.02 * (i % 3)), t])), 'low', 2100), { seconds: 1.6, wet: 0.35 }), 0.55);
shot('pound', () => reverb(add(...[0, 0.31, 0.58, 0.97].map((t, i) => [add([thump(64, 0.4), 0, 1.3], [metal(150, 0.5, 0.09), 0, 0.4]), t, 0.8 + 0.2 * (i % 2)])), { seconds: 0.8, wet: 0.2 }));
shot('bar', () => reverb(add([shape(filter(noise(0.5), 'band', (t) => 500 + 700 * t, 4), 0.05, 0.1), 0, 0.5], [thump(44, 0.8), 0.5, 1.6], [metal(104, 1.8, 0.34), 0.5, 0.8], [metal(131, 0.7, 0.1), 0.71, 0.35]), { seconds: 2.2, wet: 0.35 }), 0.85);
shot('rail', () => far(add([shape(filter(noise(2.3), 'band', (t) => 700 + 180 * sin(t * 26), 7), 0.7, 1.1), 0, 0.5], [shape(tone((t) => 96 + 10 * sin(t * 3), 2.3, (t) => 0.7 + 0.3 * sin(t * 52)), 0.5, 1), 0, 0.5], [metal(260, 1.2, 0.2), 1.9, 0.2]), 1400), 0.42);
shot('arm', () => reverb(add([shape(tone((t) => 150 + 60 * sin(min(1, t) * PI / 2), 1.3, (t) => 0.6 + 0.4 * sin(t * 310)), 0.12, 0.3), 0, 0.35], [shape(filter(noise(1.3), 'band', 1700, 5), 0.2, 0.4), 0, 0.3], [shape(filter(noise(0.6), 'low', 420), 0.15, 0.3), 0.95, 0.9], [thump(66, 0.3), 1.0, 0.6]), { seconds: 0.9, wet: 0.22 }), 0.5);
shot('pill', () => reverb(add(...Array.from({ length: 11 }, (_, i) => [add([click(0.02, 3300 + (i * 371) % 1300, 4), 0, 0.8], [partials(2300 + (i * 233) % 700, [[1, 1], [1.6, 0.4]], 0.08, 0.012), 0, 0.3]), i * 0.045 + 0.02 * ((i * 7) % 3), 1 - i * 0.05])), { seconds: 0.4, wet: 0.14 }), 0.38);
shot('rods', () => reverb(add([shape(filter(noise(1.5), 'band', (t) => 260 + 160 * t, 5), 0.1, 0.3), 0, 0.8], ...[0, 0.3, 0.6, 0.9, 1.2].map((t, i) => [metal(150 + i * 14, 0.5, 0.08), t, 0.35]), [thump(50, 0.6), 1.45, 1.3], [shape(tone((t) => 40 + 24 * t, 2.2, () => 1), 1.1, 0.9), 1.3, 0.55]), { seconds: 1.8, wet: 0.3 }), 0.8);
shot('radio', () => filter(add([tone(1180, 0.09, (t) => sin((PI * t) / 0.09)), 0, 0.35], [shape(filter(noise(1.5), 'band', (t) => 1900 + 700 * sin(t * 13), 1.2).map((v, i) => v * (0.55 + 0.45 * Math.sign(sin(i / 1900) + sin(i / 730)))), 0.02, 0.5), 0.1, 0.5], [click(0.04, 1500), 1.55, 0.6]), 'high', 420), 0.4);
shot('airlock', () => reverb(add([metal(82, 1.4, 0.3), 0, 0.8], [thump(46, 0.7), 0, 1.4], [burst(filter(noise(2.4), 'high', (t) => 2600 - 700 * t), 0.7, 2), 0.35, 0.5], [shape(filter(noise(2.6), 'low', (t) => 120 + 200 * t), 0.5, 1), 0.5, 1.4], [metal(68, 1.6, 0.36), 1.9, 0.6]), { seconds: 2.6, wet: 0.36 }), 0.8);
// what the headset hears when it is held to one thing
shot('band_hull', () => shape(filter(hum(1.5, 41, [[1, 1], [2, 0.7], [3, 0.4], [5, 0.2]]), 'low', 300), 0.1, 0.4), 0.5);
shot('band_lamp', () => shape(tone(100, 1.5, () => 1).map((v) => Math.sign(v) * 0.4 + v), 0.05, 0.4), 0.22);
shot('band_fan', () => shape(airy(1.6, 900).map((v, i) => v * (0.6 + 0.4 * sin((i / RATE) * 2 * PI * 11))), 0.1, 0.4), 0.45);
shot('band_eva', () => shape(add([tone(786, 1.4, (t) => 0.5 + 0.5 * sin(t * 9)), 0, 0.3], [tone(393, 1.4, (t) => 0.5 + 0.5 * sin(t * 6)), 0, 0.5]), 0.1, 0.4), 0.28);

// ---- the other rooms
const drops = (n, s, f, k) => Array.from({ length: n }, (_, i) => [tone((t) => f + ((i * 131) % 260) + 1300 * t, 0.06, (u) => sin((PI * u) / 0.06)), 0.4 + ((i * 2.399) % (s - 2.6)), k]);
cycle('amb_galley', () => { const s = 16; return add([airy(s, 210), 0], [slow(hum(s, 50, [[1, 0.07], [2, 0.05], [3, 0.012]]), 1 / 8, 0.5), 0], [far(click(0.05, 1800), 2200), 4.3, 0.05], [far(pane(1.4), 1500), 10.7, 0.02]); }, 0.05);
cycle('amb_cabin', () => { const s = 15; return add([slow(airy(s, 140), 1 / 7.5, 0.4), 0], [slow(hum(s, 46, [[1, 0.06], [1.01, 0.04]]), 1 / 15, 0.4), 0]); }, 0.032);
// no air moves and nothing hums: what is left is your own blood
cycle('amb_still', () => { const s = 14; return add([airy(s, 70), 0, 0.5], ...Array.from({ length: 14 }, (_, i) => [add([thump(38, 0.3), 0], [thump(34, 0.3), 0.24, 0.6]), i, 0.03]), [filter(noise(s), 'band', 5200, 8), 0, 0.004]); }, 0.018);
cycle('amb_lab', () => { const s = 16; return add([airy(s, 260), 0, 0.7], [slow(hum(s, 65.5, [[1, 0.05], [1.5, 0.03], [2, 0.02], [4.01, 0.006]]), 1 / 8, 0.6), 0], [slow(filter(noise(s), 'band', 2900, 14), 1 / 4, 0.95), 0, 0.02]); }, 0.05);
cycle('amb_reactor', () => { const s = 16; return add([slow(airy(s, 120), 0.5, 0.5), 0], [slow(hum(s, 30, [[1, 0.14], [2, 0.08], [3, 0.03]]), 0.5, 0.45), 0], [slow(hum(s, 121, [[1, 0.02], [1.008, 0.02]]), 1 / 8, 0.5), 0]); }, 0.075);
cycle('amb_tunnel', () => { const s = 18; return add([slow(airy(s, 190), 1 / 9, 0.6), 0], [slow(filter(noise(s), 'band', 520, 6), 1 / 6, 0.8, 1), 0, 0.12], [far(metal(64, 1.8, 0.4), 420), 4.2, 0.06], [far(metal(88, 1.4, 0.3), 380), 11.6, 0.05]); }, 0.05);
cycle('amb_printer', () => { const s = 17; return add([airy(s, 200), 0, 0.8], [slow(hum(s, 48, [[1, 0.08], [2, 0.02]]), 0.3, 0.6), 0], ...drops(34, s, 170, 0.035)); }, 0.055);
cycle('amb_deck', () => { const s = 18; return add([slow(airy(s, 85), 1 / 9, 0.6), 0], [slow(pad(880, s, 0.01, 0.01), 1 / 9, 0.95), 0, 0.012], [slow(pad(932, s, 0.01, 0.01), 1 / 6, 0.95, 2), 0, 0.01], [hum(s, 38, [[1, 0.05]]), 0]); }, 0.035);
cycle('amb_command', () => { const s = 17; return add([airy(s, 240), 0, 0.8], [slow(hum(s, 58, [[1, 0.06], [2, 0.03]]), 1 / 8.5, 0.4), 0], [filter(noise(s), 'band', 2300, 3).map((v, i) => v * max(0, sin(i / 21000) * sin(i / 3100) - 0.72)), 0, 0.12], [tone(1180, 0.07, (u) => sin((PI * u) / 0.07)), 7.3, 0.02]); }, 0.048);
cycle('mus_memory', () => { const s = 30; const m = []; [[0, 98], [7.5, 110], [15, 82.4], [22.5, 87.3]].forEach(([t, f]) => m.push([pad(f, 9.5, 2.6, 3), t, 0.45], [pad(f * 1.5, 9.5, 3, 3.4), t, 0.2])); [[1, 392], [4, 493.9], [8.6, 440], [12, 329.6], [16, 392], [19, 329.6], [23.5, 349.2], [26, 293.7]].forEach(([t, f]) => m.push([bell(f * (1 + 0.004 * sin(t))), t, 0.12])); return cut(filter(reverb(add(...m), { seconds: 3.4, wet: 0.5 }), 'low', 1500), 0, s); }, 0.07);
