// Signal tools: mono Float32Arrays at RATE. Carried over from The Last Train (Project_9).
export const RATE = 44100;
const { PI, abs, exp, floor, max, min, sin } = Math;
export function resample(x, from, to) {
  if (from === to) return Float32Array.from(x);
  const y = new Float32Array(floor((x.length * to) / from));
  for (let i = 0; i < y.length; i++) { const p = (i * from) / to; const k = floor(p); y[i] = x[k] + ((x[k + 1] ?? 0) - x[k]) * (p - k); }
  return y;
}
/** Slower and deeper for k < 1. */
export const pitch = (x, k) => resample(x, k * RATE, RATE);
export const make = (seconds, f) => Float32Array.from({ length: floor(seconds * RATE) }, (_, i) => f(i / RATE, i));
export const cut = (x, a, b = x.length / RATE) => x.slice(floor(a * RATE), floor(b * RATE));
export const gain = (x, k) => x.map((v) => v * k);
export const add = (...parts) => {
  const y = new Float32Array(max(...parts.map(([x, at = 0]) => floor(at * RATE) + x.length)));
  for (const [x, at = 0, k = 1] of parts) { const o = floor(at * RATE); for (let i = 0; i < x.length; i++) y[o + i] += x[i] * k; }
  return y;
};
export const shape = (x, a, r) => x.map((v, i) => v * min(1, i / (a * RATE + 1)) * min(1, (x.length - i) / (r * RATE + 1)));
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
export const noise = (s) => make(s, rnd);
/** State-variable filter; `f` may be a function of time. */
export function filter(x, type, f, q = 0.8) {
  let [low, band] = [0, 0];
  return x.map((v, i) => {
    const hz = typeof f === 'function' ? f(i / RATE) : f;
    const k = min(1.2, 2 * sin((PI * min(hz, RATE / 7)) / RATE));
    let high = 0;
    for (let n = 0; n < 2; n++) { low += (k / 1.4) * band; high = v - low - band / q; band += (k / 1.4) * high; }
    return type === 'low' ? low : type === 'high' ? high : band;
  });
}
/** Small room or long carriage reverb: feedback combs into allpasses. */
export function reverb(x, { seconds = 1.2, wet = 0.35, damp = 0.4 } = {}) {
  const input = add([x], [new Float32Array(1), x.length / RATE + seconds]);
  const sum = new Float32Array(input.length);
  for (const d of [0.0297, 0.0371, 0.0411, 0.0437, 0.0533, 0.0617]) {
    const n = floor(d * RATE); const buffer = new Float32Array(n); const g = 10 ** ((-3 * d) / seconds); let last = 0;
    for (let i = 0; i < input.length; i++) { const v = buffer[i % n]; last = v * (1 - damp) + last * damp; buffer[i % n] = input[i] + last * g; sum[i] += v / 6; }
  }
  for (const d of [0.005, 0.0017]) {
    const n = floor(d * RATE); const buffer = new Float32Array(n);
    for (let i = 0; i < sum.length; i++) { const b = buffer[i % n]; const v = -sum[i] * 0.7 + b; buffer[i % n] = sum[i] + v * 0.7; sum[i] = v; }
  }
  return input.map((v, i) => v * (1 - wet * 0.4) + sum[i] * wet * 2.2);
}
export const partials = (hz, list, seconds, decay) => make(seconds, (t) => list.reduce((s, [r, a, d = 1]) => s + a * sin(2 * PI * hz * r * t) * exp((-t * d) / decay), 0) * min(1, t * 400));
export function trim(x, floorDb = -52) {
  const level = 10 ** (floorDb / 20) * max(...chunkPeaks(x));
  let [a, b] = [0, x.length - 1];
  while (a < b && abs(x[a]) < level) a++;
  while (b > a && abs(x[b]) < level) b--;
  return x.slice(max(0, a - 60), min(x.length, b + 600));
}
export const chunkPeaks = (x) => { const p = []; for (let i = 0; i < x.length; i += 4096) p.push(x.subarray(i, i + 4096).reduce((m, v) => max(m, abs(v)), 0)); return p; };
export const normal = (x, peak = 0.85) => { const m = max(...chunkPeaks(x)) || 1; return x.map((v) => (v / m) * peak); };
export const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
/** Crossfades the end into the beginning so the loop has no seam. */
export function loop(x, fade = 1.5) {
  const n = floor(fade * RATE); const y = x.slice(0, x.length - n);
  for (let i = 0; i < n; i++) { const t = i / n; y[i] = x[i] * Math.sqrt(t) + x[x.length - n + i] * Math.sqrt(1 - t); }
  return y;
}
export const soft = (x, k) => x.map((v) => Math.tanh(v * k));
/** Louder without a higher peak. */
export const dense = (x) => soft(normal(x), 2.4);
export const reverse = (x) => Float32Array.from(x).reverse();
/** A throat: harmonics of a wandering pitch, strongest where the mouth resonates. */
export function throat(seconds, pitchAt, formants, harmonics = 16) {
  let phase = 0;
  return make(seconds, (t) => {
    const f = pitchAt(t); phase += f / RATE;
    let s = 0;
    for (let h = 1; h <= harmonics && f * h < 15000; h++) {
      let weight = 0.04;
      for (const [hz, wide, k] of formants) weight += k * exp(-(((f * h - hz) / wide) ** 2));
      s += weight * sin(2 * PI * phase * h + h * h);
    }
    return s;
  });
}
/** Fast beating between 30 and 150 times a second is what makes a scream sound like danger. */
export const rough = (x, hz, depth) => x.map((v, i) => v * (1 - depth + depth * sin((2 * PI * hz * i) / RATE)));
/** Full strength from the first instant, then a tail. */
export const burst = (x, hold, fall) => x.map((v, i) => v * min(1, i / 60) * exp(-max(0, i / RATE - hold) * fall));
