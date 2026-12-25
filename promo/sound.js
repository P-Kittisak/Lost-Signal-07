// The sound of the trailer: the game's own sounds, and new ones made here, set on the times in timeline.js.
import * as D from '/tools/dsp.mjs';
import { CAPTIONS, setup, FPS, GLITCH, KNOCKS, LENGTH, letters, SHOTS, TITLE, typed } from './timeline.js';

const { RATE, make, noise, filter, add, shape, rnd } = D; const { sin, exp, PI, min, max, abs, tanh, floor } = Math; const SR = 48000;
const saw = (hz, s, det = 0) => { let p = abs(rnd()); return make(s, (t) => { p += ((typeof hz === 'function' ? hz(t) : hz) * (1 + det)) / RATE; return 2 * (p % 1) - 1; }); };
const sine = (hz, s, a = () => 1) => { let p = 0; return make(s, (t) => { p += (typeof hz === 'function' ? hz(t) : hz) / RATE; return sin(2 * PI * p) * a(t); }); };
const mul = (x, f) => x.map((v, i) => v * f(i / RATE)); const back = (x) => Float32Array.from(x).reverse();

const MADE = {
  boom: () => add([sine((t) => 27 + 70 * exp(-t * 7), 3, (t) => exp(-t * 1.5)), 0, 1], [mul(filter(noise(0.5), 'low', (t) => 900 * exp(-t * 9) + 90), (t) => exp(-t * 11)), 0, 0.9], [mul(filter(noise(1.6), 'band', (t) => 210 + 260 * exp(-t * 4), 1.1), (t) => min(1, t * 200) * exp(-t * 3.4)), 0, 0.8]).map((v) => tanh(v * 1.7)),
  thud: () => add([sine((t) => 42 + 60 * exp(-t * 16), 0.7, (t) => exp(-t * 6)), 0, 1], [mul(filter(noise(0.12), 'band', 1700, 0.8), (t) => exp(-t * 45)), 0, 0.5], [mul(filter(noise(0.3), 'band', 320, 1.2), (t) => exp(-t * 15)), 0, 1]).map((v) => tanh(v * 1.5)),
  // a fist on a steel door: the part of a knock that small loudspeakers can still give
  rap: () => add([mul(filter(noise(0.2), 'band', 640, 1.6), (t) => min(1, t * 900) * exp(-t * 34)), 0, 1.6], [D.partials(312, [[1, 1], [1.52, 0.7, 1.3], [2.31, 0.5, 1.7], [3.6, 0.25, 2.4]], 0.7, 0.11), 0, 0.55], [mul(filter(noise(0.03), 'band', 2300, 0.9), (t) => exp(-t * 160)), 0, 0.6]).map((v) => tanh(v * 1.4)),
  // low brass that never was brass
  braam: () => { const s = 3.6; const x = add(...[36.7, 55, 73.4, 77.8, 110].flatMap((f, i) => [-0.006, 0, 0.007].map((d) => [saw(f, s, d), 0, 0.16 / (1 + i * 0.3)]))); return mul(filter(x.map((v) => tanh(v * 1.8)), 'low', (t) => 180 + 1500 * exp(-((t - 0.25) ** 2) * 5) + 160 * exp(-t), 0.9), (t) => min(1, t * 14) * exp(-max(0, t - 0.5) * 1.1)).map((v) => tanh(v * 3.2) * 0.6); },
  riser: () => { const s = 4.6; const e = (t) => (t / s) ** 2.4; return add([mul(filter(noise(s), 'band', (t) => 250 * 24 ** (t / s), 1.1), e), 0, 1], ...[0, 0.012, -0.011, 0.498].map((d) => [mul(filter(saw((t) => 82 * 5 ** (t / s), s, d), 'low', (t) => 300 + 3500 * e(t)), (t) => e(t) * (0.65 + 0.35 * sin(2 * PI * t * (3 + 9 * (t / s) ** 2)))), 0, 0.2])); },
  whoosh: () => mul(filter(noise(0.7), 'band', (t) => 400 + 3800 * exp(-((t - 0.33) ** 2) * 22), 0.9), (t) => exp(-((t - 0.33) ** 2) * 30)),
  zap: () => { let hold = 0, on = 1, hz = 900; return make(0.32, (t, i) => { if (i % 900 === 0) { on = rnd() > -0.35 ? 1 : 0; hz = 120 + 2600 * abs(rnd()); } if (i % 7 === 0) hold = (Math.sign(sin(2 * PI * hz * t)) * 0.5 + rnd() * 0.6) * on; return hold * exp(-t * 6); }); },
  ring: () => add([sine(5180, 4, (t) => min(1, t * 1.5) * exp(-t * 0.7)), 0, 0.5], [sine(5197, 4, (t) => min(1, t * 1.5) * exp(-t * 0.7)), 0, 0.5]),
  // a handful of strings leaning on the same few notes
  strings: () => { const s = 5; return mul(filter(add(...[466, 494, 523, 932, 988, 1047].map((f, i) => [saw((t) => f * (1 + 0.004 * sin(2 * PI * (4.6 + i * 0.37) * t + i) - 0.012 * (t / s)), s), 0, 0.15 / (1 + (i > 2 ? 1 : 0))])), 'band', 1350, 0.6), (t) => min(1, t / 0.9) * min(1, (s - t) / 1.2) * (0.75 + 0.25 * sin(2 * PI * 9 * t))); },
  scratch: () => add(...[0, 0.13, 0.24, 0.4, 0.5].map((at, i) => [mul(filter(noise(0.13), 'band', (t) => 1900 + 700 * i * 0.4 + 9000 * t, 3), (t) => sin((PI * t) / 0.13) * (0.7 + 0.3 * rnd())), at, 0.9])),
  static: () => { let k = 1; return mul(filter(noise(1.4), 'band', 2300, 0.7).map((v, i) => { if (i % 1300 === 0) k = abs(rnd()) ** 2; return v * k; }), (t) => min(1, t * 20) * min(1, (1.4 - t) * 4)); },
  beep: () => sine(1318, 0.11, (t) => sin((PI * t) / 0.11)), low: () => sine(36.7, 12, (t) => 0.7 + 0.3 * sin(t * 2.1)),
  beat: () => add([sine((t) => 44 + 30 * exp(-t * 22), 0.34, (t) => exp(-t * 11)), 0, 1], [sine((t) => 40 + 24 * exp(-t * 22), 0.34, (t) => exp(-t * 12)), 0.2, 0.7], ...[0, 0.2].map((at) => [mul(filter(noise(0.16), 'band', 260, 1.4), (t) => min(1, t * 300) * exp(-t * 26)), at, 1.3 - at * 2])).map((v) => tanh(v * 1.4)),
  servo: () => mul(filter(saw((t) => 170 + 90 * sin(min(1, t / 1.6) * PI), 1.7), 'band', (t) => 900 + 300 * sin(t * 8), 2), (t) => sin((PI * t) / 1.7) * (0.6 + 0.4 * sin(t * 260))),
};

export async function mix(options) {
  setup(options);
  const ctx = new OfflineAudioContext(2, LENGTH * SR, SR); const cache = new Map(); const log = [];
  const buffer = (x) => { const b = ctx.createBuffer(1, x.length, RATE); b.copyToChannel(Float32Array.from(x), 0); return b; };
  const get = (id) => { if (!cache.has(id)) cache.set(id, id.startsWith('back:') ? get(id.slice(5)).then(rev) : id in MADE ? Promise.resolve(buffer(MADE[id]())) : fetch(`/assets/audio/${id}.${/^(amb|mus)_/.test(id) ? 'wav' : 'mp3'}`).then((r) => { if (!r.ok) throw new Error(id); return r.arrayBuffer(); }).then((a) => ctx.decodeAudioData(a))); return cache.get(id); };
  const rev = (b) => { const o = ctx.createBuffer(b.numberOfChannels, b.length, b.sampleRate); for (let c = 0; c < b.numberOfChannels; c++) o.copyToChannel(back(b.getChannelData(c)), c); return o; };

  const out = ctx.createGain(); const glue = ctx.createDynamicsCompressor(); glue.threshold.value = -16; glue.ratio.value = 2.6; glue.attack.value = 0.012; glue.release.value = 0.22; const low = ctx.createBiquadFilter(); low.type = 'lowshelf'; low.frequency.value = 105; low.gain.value = -5; const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 850; body.Q.value = 0.55; body.gain.value = 3.5; out.connect(low).connect(body).connect(glue).connect(ctx.destination);
  const hall = ctx.createConvolver(); { const n = 3.4 * SR; const b = ctx.createBuffer(2, n, SR); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const t = i / SR; low += (rnd() - low) * (0.5 * exp(-t * 1.1) + 0.05); d[i] = low * exp(-t * 2) * min(1, t * 90); } } hall.buffer = b; } const wet = ctx.createGain(); wet.gain.value = 0.85; hall.connect(wet).connect(out);

  /** One sound. With `ends` it stops at `t` instead of starting there. */
  async function cue(id, t, { g = 1, pan = 0, rate = 1, send = 0, lp = 0, from = 0, dur = 0, fade = 0.02, pans = null, ends = false } = {}) {
    const b = await get(id); const len = min(dur || 1e9, (b.duration - from) / rate); if (ends) t -= len; const at = max(0, t); const n = ctx.createBufferSource(); n.buffer = b; n.playbackRate.value = rate; const v = ctx.createGain();
    v.gain.setValueAtTime(g, at); if (dur) { v.gain.setValueAtTime(g, max(at, at + len - fade)); v.gain.linearRampToValueAtTime(0, at + len); }
    let node = n; if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; } node.connect(v); const p = ctx.createStereoPanner(); p.pan.value = pan; if (pans) { p.pan.setValueAtTime(pans[0], at); p.pan.linearRampToValueAtTime(pans[1], at + len); } v.connect(p); p.connect(out); if (send) { const w = ctx.createGain(); w.gain.value = send; p.connect(w).connect(hall); }
    n.start(at, from + (at - t) * rate, dur ? len * rate + 0.05 : undefined); log.push([+t.toFixed(2), id]);
  }
  /** A loop under a stretch of time. `dips`: [second, level] it goes to on the way. */
  async function bed(id, t0, t1, g, { up = 0.5, down = 0.4, dips = [], rate = 1, lp = 0 } = {}) {
    const n = ctx.createBufferSource(); n.buffer = await get(id); n.loop = true; n.playbackRate.value = rate; const v = ctx.createGain(); v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(g, t0 + up); let level = g; for (const [t, k, s = 0.5] of dips) { v.gain.setValueAtTime(level, t); level = g * k; v.gain.linearRampToValueAtTime(level, t + s); } v.gain.setValueAtTime(level, max(t0 + up, t1 - down)); v.gain.linearRampToValueAtTime(0, t1);
    let node = n; if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n.connect(f); node = f; } node.connect(v).connect(out); n.start(t0); n.stop(t1 + 0.05);
  }
  const j = []; const c = (...a) => j.push(cue(...a)); const l = (...a) => j.push(bed(...a));

  // footsteps, where the recorded feet really land (every 30 picture pixels)
  for (const s of SHOTS.filter((x) => x.kind === 'room' && ['cctv', 'body', 'galley', 'window', 'tunnel', 'air', 'hall'].includes(x.clip))) {
    const { x } = await (await fetch(`/promo/out/clips/${s.clip}/x.json`)).json(); let d = 0, beat = 0;
    for (let i = 1; i < x.length; i++) { d += abs(x[i] - x[i - 1]); const b = floor(d / 30 + 0.5); if (b === beat) continue; beat = b; const t = s.t0 + (i - s.f0) / FPS; if (t >= s.t0 && t < s.t1) c(`step${1 + ((b * 3) % 4)}`, t, { g: s.clip === 'tunnel' ? 0.75 : 0.6, send: 0.28, pan: b % 2 ? 0.08 : -0.08 }); }
  }
  // the voices of the text
  for (const k of CAPTIONS) if (k.who === 'eva' || k.who === 'self') typed(k).forEach((t, i) => { if (i % 3 === 0 && letters(k.text)[i].trim()) c(k.who === 'eva' ? 'blip' : 'blipSelf', t, { g: k.who === 'eva' ? 0.8 : 1, send: k.who === 'eva' ? 0.12 : 0 }); });
  for (const [t, k] of GLITCH) if (t < 53) c('zap', t, { g: 0.2 * k, send: 0.15, pan: rnd() * 0.5, rate: 0.8 + abs(rnd()) * 0.6 });

  // 1. somebody knocks
  l('low', 0, 2.6, 0.12, { up: 0.1, down: 1 }); c('knock3', KNOCKS[0] - 0.02, { g: 1.25, send: 0.55 }); KNOCKS.forEach((t, i) => c('rap', t, { g: 0.62 + i * 0.08, send: 0.4 })); KNOCKS.forEach((t, i) => c('thud', t, { g: 0.42 + i * 0.08, send: 0.35 }));
  // 2. waking up
  l('amb_medbay', 1.6, 9.8, 1.5, { up: 2.4, down: 0.1, dips: [[7.3, 0.25, 0.4]] }); c('breath', 1.9, { g: 0.26, send: 0.2 }); c('inhale', 4.4, { g: 0.5, send: 0.2 }); c('whoosh', 3.35, { g: 0.12, send: 0.3, lp: 1500 }); [2.5, 3.4, 5, 5.95, 6.9].forEach((t) => c('heartbeat', t, { g: 0.55 }));
  for (let i = 0; i < 7; i++) c('rap', 7.57 + i * 0.29, { g: 0.24 + i * 0.03, send: 0.75, pan: 0.45, lp: 1500 }); c('knock7', 7.55, { g: 0.62, send: 0.9, pan: 0.45, lp: 1100 }); c('boom', 8.5, { g: 0.32, send: 0.3 });
  // 3. the one on the screen walks on
  l('amb_corridor', 9.75, 15.6, 1.7, { up: 0.1, down: 0.08, dips: [[11.6, 0.35, 0.9], [13.6, 0.15, 1]] }); c('static', 9.8, { g: 0.12 }); c('static', 12.35, { g: 0.16, pan: 0.25, rate: 0.85 }); c('back:dread', 13.0, { ends: true, g: 0.32, dur: 0, send: 0.2 }); c('ring', 12.6, { g: 0.035 }); c('whisper', 13.5, { g: 0.9, send: 0.5, pan: 0.6 });
  // 4. in front of cabin 5
  l('amb_quarters', 15.55, 22, 1.8, { up: 0.1, down: 0.1, dips: [[18.4, 0.3, 0.6]] }); l('mus_drone', 15.6, 22, 0.8, { up: 2, down: 0.1 }); c('lamp', 16.95, { g: 1.1, send: 0.35, pan: 0.3 }); c('dread', 17.1, { g: 0.5, send: 0.25, dur: 4.9, fade: 0.3 }); c('back:boom', 19.75, { ends: true, g: 0.3, send: 0.2 }); c('braam', 19.75, { g: 0.62, send: 0.55 }); c('boom', 19.75, { g: 0.7, send: 0.35 }); c('strings', 18.0, { g: 0.22, send: 0.5, dur: 4, fade: 0.2 }); [20.4, 21.15].forEach((t) => c('heartbeat', t, { g: 0.8 })); c('inhale', 20.0, { g: 0.65, send: 0.2 });
  // 5. the card
  c('boom', 22.3, { g: 0.75, send: 0.6 }); l('low', 22.2, 25.4, 0.16, { up: 0.3, down: 0.6 }); c('whisper', 22.7, { g: 1.2, send: 0.5, pan: -0.85 }); c('whisper', 23.4, { g: 1.1, send: 0.5, pan: 0.85, rate: 0.9 }); c('back:glass37', 24.75, { ends: true, g: 0.2, from: 3.4, send: 0.3 });
  // 6. what is seen
  l('amb_galley', 24.75, 29.4, 1.5, { up: 0.1, down: 0.1, dips: [[25.6, 0.2, 0.2], [28.2, 1, 0.05]] }); l('mus_memory', 25.65, 28.22, 1.6, { up: 0.12, down: 0.03 }); c('sync', 25.62, { g: 0.55, send: 0.4 }); c('back:whoosh', 25.7, { ends: true, g: 0.4, send: 0.3 }); c('tapeStop', 27.9, { g: 0.55, send: 0.2 }); c('powerdown', 28.18, { g: 0.32, send: 0.3 });
  l('mus_drone', 28.6, 37.1, 1.1, { up: 1, down: 0.2 }); c('strings', 29.4, { g: 0.34, send: 0.6, pan: -0.2 }); c('glass37', 29.5, { g: 0.5, send: 0.6, dur: 2.4, fade: 0.2 }); c('page', 31.98, { g: 1.1, send: 0.2 }); c('thud', 32, { g: 0.35, send: 0.4 }); c('scratch', 32.35, { g: 0.36, send: 0.25, pan: -0.45 }); c('scratch', 33.1, { g: 0.4, send: 0.25, pan: 0.45, rate: 0.85 }); c('rap', 33.77, { g: 0.2, send: 0.7, lp: 1600 }); c('rap', 34.27, { g: 0.2, send: 0.7, lp: 1600 }); c('knock2far', 33.75, { g: 0.5, send: 0.4 });
  l('amb_corridor', 34.35, 37, 1.3, { up: 0.1, down: 0.1 }); c('radio', 34.5, { g: 0.5, send: 0.4, pan: -0.5 }); c('back:dread', 37, { ends: true, g: 0.4, send: 0.2 }); c('strings', 34.6, { g: 0.24, send: 0.5, rate: 0.94, dur: 2.4, fade: 0.15 });
  // 7. puzzles, on a heartbeat that gets faster
  { let t = 37, gap = 0.92; while (t < 51.9) { c('beat', t, { g: t < 42.6 ? 0.5 : t < 46.8 ? 0.34 : t < 49.4 ? 0.42 : 0.7, send: 0.06 }); t += gap; gap = max(0.4, gap * 0.965); } }
  l('low', 37, 52, 0.15, { up: 0.3, down: 0.02 }); for (const t of [37, 38.4, 39.4, 40.2, 41, 41.8]) { c('thud', t, { g: 0.55, send: 0.3 }); c('whoosh', t - 0.33, { g: 0.22, send: 0.2, pan: rnd() * 0.4 }); }
  [0, 6, 12, 18].forEach((f, i) => c('key', 37 + f / 30, { g: 1, rate: 1 + [4, 1, 9, 6][i] / 45 })); c('keybad', 37 + 24 / 30, { g: 0.5, send: 0.15 }); c('valve', 38.42, { g: 0.9, send: 0.2 }); c('valve', 38.74, { g: 0.9, send: 0.2 }); c('steam', 38.8, { g: 0.5, send: 0.3 }); c('band_fan', 39.4, { g: 0.8, dur: 0.78, fade: 0.05 }); c('switch', 39.95, { g: 1.1 }); c('rods', 40.2, { g: 0.65, dur: 0.85, fade: 0.1, send: 0.2 }); c('band_eva', 41, { g: 0.9, dur: 0.8, fade: 0.05, send: 0.3 }); [41.8, 42.03, 42.26].forEach((t) => c('switch', t, { g: 1 })); c('radio', 41.85, { g: 0.6, send: 0.2, dur: 0.75, fade: 0.05 });
  // 8. the arm on its rail
  l('amb_tunnel', 42.55, 46.8, 1.2, { up: 0.1, down: 0.08 }); c('boom', 42.6, { g: 0.6, send: 0.4 }); c('rail', 42.6, { g: 0.8, send: 0.4, pans: [0.85, 0.2] }); c('rail', 44.9, { g: 1.15, send: 0.35, pans: [0.2, -0.8], dur: 2, fade: 0.3 }); c('servo', 43.3, { g: 0.3, send: 0.2, pans: [0.7, 0.4] }); c('servo', 44.8, { g: 0.4, send: 0.2, pans: [0.35, -0.5] }); c('arm', 45.35, { g: 0.7, send: 0.3 }); c('inhale', 44.35, { g: 0.9, send: 0.1 }); c('strings', 42.7, { g: 0.3, send: 0.4, rate: 1.12, dur: 4, fade: 0.1 });
  // 9. no air
  l('amb_still', 46.75, 49.4, 3, { up: 0.05, down: 0.05 }); c('inhale', 46.95, { g: 1.1, send: 0.05 }); c('breath', 47.7, { g: 0.7, dur: 1.6, fade: 0.2 }); c('inhale', 49.0, { g: 1.2 }); [47.2, 48.2, 49.1].forEach((t) => c('beep', t, { g: 0.2, send: 0.2 }));
  // 10. everything at once, then nothing
  c('riser', 52, { ends: true, g: 0.62, send: 0.12 }); for (const t of [49.4, 49.85, 50.3, 50.65, 50.9, 51.1, 51.25, 51.4]) c('thud', t, { g: 0.75, send: 0.25, rate: 0.9 + abs(rnd()) * 0.3 }); c('pound', 49.4, { g: 0.7, send: 0.3 }); c('pound', 50.65, { g: 0.8, send: 0.3, dur: 1.3 }); c('bar', 49.85, { g: 0.4, dur: 1.2, fade: 0.2 }); c('keybad', 51.1, { g: 0.35, dur: 0.15 }); c('maSlow', 51.4, { g: 0.4, dur: 0.6, fade: 0.02 });
  c('ma', 52.6, { g: 0.6, send: 0.2, dur: 1.1, fade: 0.35 });
  // 11. the name
  c('back:boom', 53.6, { ends: true, g: 0.22, dur: 0.6 }); c('boom', 53.6, { g: 1.25, send: 0.7 }); c('braam', 53.6, { g: 0.95, send: 0.6 }); c('hatch', 53.6, { g: 0.6, send: 0.4 }); c('rap', 53.6, { g: 0.6, send: 0.7, rate: 0.6 }); c('sync', 54.1, { g: 0.3, send: 0.6, rate: 0.5 }); c('strings', 54.6, { g: 0.1, send: 0.6, rate: 0.5 }); l('mus_menu', 53.9, LENGTH, 0.95, { up: 1.4, down: 0.9 }); const card = isFinite(TITLE.url); if (card) for (const t of [TITLE.facts, TITLE.play]) c('click', t, { g: 0.7, send: 0.3 }); if (card) c('clue', TITLE.url, { g: 0.42, send: 0.4 }); const K = TITLE.knocks; c('knock3', K, { g: 0.8, send: 0.8 }); [K + 0.02, K + 0.44, K + 0.86].forEach((t) => c('rap', t, { g: 0.5, send: 0.6 })); [K + 0.02, K + 0.44, K + 0.86].forEach((t) => c('thud', t, { g: 0.32, send: 0.3 }));
  await Promise.all(j); const b = await ctx.startRendering(); return { ...finish([b.getChannelData(0), b.getChannelData(1)]), cues: log.length };
}

/** Loudness as streaming sites measure it (ITU-R BS.1770, with both gates). */
export function loudness(ch, phone = false) {
  const bq = (x, [b0, b1, b2, a1, a2]) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x.map((v) => { const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; }); };
  // a phone's loudspeaker gives next to nothing below about 250 Hz: two gentle high-pass filters stand in for it
  const hp = (x, hz) => { const a = exp((-2 * PI * hz) / SR); let p = 0, y = 0; return x.map((v) => { y = a * (y + v - p); p = v; return y; }); }; if (phone) ch = ch.map((x) => hp(hp(hp(x, 250), 250), 250));
  const k = ch.map((x) => bq(bq(x, [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585]), [1, -2, 1, -1.99004745483398, 0.99007225036621]));
  const n = 0.4 * SR, hop = 0.1 * SR; const p = []; for (let i = 0; i + n <= k[0].length; i += hop) { let s = 0; for (const x of k) for (let q = i; q < i + n; q++) s += x[q] * x[q]; p.push(s / n); }
  const db = (v) => -0.691 + 10 * Math.log10(v); const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length; const a = p.filter((v) => db(v) > -70); const gate = db(mean(a)) - 10; return { lufs: db(mean(a.filter((v) => db(v) > gate))), blocks: p.map((v) => +db(v + 1e-12).toFixed(1)) };
}
/** Brings the mix to -14 LUFS without letting any peak past the ceiling. */
function finish(ch) {
  const ceil = 10 ** (-1.6 / 20); let x = ch; let gain = 1;
  for (let round = 0; round < 4; round++) {
    gain *= 10 ** ((-14 - loudness(x).lufs) / 20); const look = floor(0.004 * SR); const N = ch[0].length; const need = new Float32Array(N); for (let i = 0; i < N; i++) need[i] = min(1, ceil / (max(abs(ch[0][i]), abs(ch[1][i])) * gain + 1e-9));
    const g = new Float32Array(N); const q = []; for (let i = 0; i < N + look; i++) { if (i < N) { while (q.length && need[q.at(-1)] >= need[i]) q.pop(); q.push(i); } const o = i - look; if (o >= 0) { while (q[0] < o - look) q.shift(); g[o] = need[q[0]]; } }
    let e = 1; const rel = 1 - exp(-1 / (0.12 * SR)); for (let i = 0; i < N; i++) { e = g[i] < e ? g[i] : e + (g[i] - e) * rel; g[i] = e; } let s = 0; const w = look; const y = new Float32Array(N); for (let i = 0; i < N; i++) { s += g[i]; if (i >= w) s -= g[i - w]; y[i] = min(g[i], i >= w ? s / w : g[i]); }
    x = ch.map((v) => v.map((u, i) => max(-ceil, min(ceil, u * gain * y[i]))));
  }
  const edge = floor(0.02 * SR); x.forEach((v) => { for (let i = 0; i < edge; i++) v[v.length - 1 - i] *= i / edge; });
  const m = loudness(x); let peak = 0; for (const v of x) for (const u of v) peak = max(peak, abs(u)); return { ch: x, lufs: m.lufs, blocks: m.blocks, peak: 20 * Math.log10(peak), gain };
}
export function wav([a, b]) { const n = a.length; const v = new DataView(new ArrayBuffer(44 + n * 4)); const s = (o, t) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 4, true); for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, a[i] * 32767, true); v.setInt16(46 + i * 4, b[i] * 32767, true); } return new Uint8Array(v.buffer); }
