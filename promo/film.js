// Draws one frame of the trailer. Everything depends only on the frame number, so frames can be made in any order.
import { CAPTIONS, FLASH, FPS, GLITCH, KNOCKS, LANG, lerpKeys, letters, SHAKE, SHOTS, TITLE, typed } from './timeline.js';

const FLOOR = 207; const INK = '#05060b';
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const ease = (p) => { const q = clamp(p, 0, 1); return q * q * (3 - 2 * q); };
const cache = new Map();
function image(url) { if (!cache.has(url)) { if (cache.size > 40) cache.delete(cache.keys().next().value); cache.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.blob(); }).then(createImageBitmap)); } return cache.get(url); }
const frameUrl = (clip, n) => `/promo/out/clips/${clip}/${String(n).padStart(4, '0')}.png`;
const COUNT = {}; const count = async (clip) => (COUNT[clip] ??= (await (await fetch(`/promo/out/clips/${clip}/x.json`)).json()).frames);

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D img; uniform vec2 size; uniform float t, glitch, ab, fade; uniform vec4 flash;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 q = vec2(uv.x, 1.-uv.y); float step_ = floor(t*18.);
  float band = floor(q.y*(9.+22.*h(vec2(step_,3.)))); float r = h(vec2(band, step_));
  if (r < glitch*.55) q.x += (h(vec2(band, step_+7.))-.5)*glitch*.22;
  float fine = floor(q.y*size.y/6.); if (h(vec2(fine, step_+2.)) < glitch*.12) q.x += (h(vec2(fine, step_+5.))-.5)*.06;
  vec2 c = q-.5; vec2 off = c*dot(c,c)*.012 + vec2((ab + glitch*10.)/size.x, 0.);
  vec3 col = vec3(texture(img, q+off).r, texture(img, q).g, texture(img, q-off).b);
  vec3 glow = textureLod(img, q, 4.5).rgb*.5 + textureLod(img, q, 6.).rgb*.5;
  col += max(glow-.10, 0.)*.42;
  col *= .955 + .045*sin(q.y*size.y*1.5708);
  float v = length(c*vec2(min(1., size.x/size.y*.75), min(1., size.y/size.x*.9))); col *= 1.-.62*smoothstep(.28,.80,v);
  col += (h(q*size+fract(t)*91.)-.5)*(.022+.04*glitch);
  col = col*(1.+flash.a*2.4) + flash.rgb*flash.a*.16; o = vec4(clamp(col,0.,1.)*fade, 1.);
}`;

const WORDS = { th: { self: 'ฉัน', air: 'อากาศ' }, en: { self: 'Me', air: 'Air' } };

export async function createFilm(W, H, small = 0) {
  await Promise.all(['600 40px "Plex Thai"', '700 40px "Plex Thai"', '500 40px "Plex Mono"'].map((f) => document.fonts.load(f, 'กA')));
  const tall = H > W; const canvas = new OffscreenCanvas(W, H); const flat = new OffscreenCanvas(W, H); const g = flat.getContext('2d', { alpha: false });
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
  gl.linkProgram(prog); gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.viewport(0, 0, W, H);
  const u = (n) => gl.getUniformLocation(prog, n);

  // pixel art is enlarged eight times with hard edges first, then brought to size smoothly: sharp, and still while the camera moves
  const big = new OffscreenCanvas(8, 8); const bg = big.getContext('2d', { alpha: false });
  function pixels(img, x, y, z, dx, dy) { // picture point (x, y) goes to the screen point (dx, dy)
    const x0 = Math.max(0, Math.floor(x - dx / z)), x1 = Math.min(img.width, Math.ceil(x + (W - dx) / z)), y0 = Math.max(0, Math.floor(y - dy / z)), y1 = Math.min(img.height, Math.ceil(y + (H - dy) / z));
    if (x1 <= x0 || y1 <= y0) return; const k = 8; const [w, h] = [x1 - x0, y1 - y0];
    if (big.width < w * k || big.height < h * k) { big.width = Math.max(big.width, w * k); big.height = Math.max(big.height, h * k); }
    bg.imageSmoothingEnabled = false; bg.drawImage(img, x0, y0, w, h, 0, 0, w * k, h * k); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, w * k, h * k, dx + (x0 - x) * z, dy + (y0 - y) * z, w * z, h * z);
  }
  const behind = (img) => { const k = Math.max(W / img.width, H / img.height) * 1.15; g.save(); g.filter = 'blur(38px) brightness(.34)'; g.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); g.restore(); };

  async function shot(s, t, sh) {
    const zoomed = (s.h ? lerpKeys(tall ? s.v : s.h, t) : null); const n = s.clip ? Math.min((await count(s.clip)) - 1, s.f0 + Math.floor((t - s.t0) * FPS + 0.001)) : 0;
    if (s.kind === 'room') { const img = await image(frameUrl(s.clip, n)); let [x, z] = zoomed; x = clamp(x, W / 2 / z, 480 - W / 2 / z); pixels(img, x, FLOOR, z, W / 2 + sh[0] * z, (tall ? 1270 : 828) + sh[1] * z); }
    if (s.kind === 'pic') { const img = await image(`/assets/img/${s.img}.png`); let [x, y, z] = zoomed; x = clamp(x, W / 2 / z, img.width - W / 2 / z); const cy = tall ? H * 0.46 : H / 2; if (/_di?a?r?[mk]/.test(s.img)) g.filter = 'brightness(2.6)'; if (img.height * z < H * 1.1) behind(img); else y = clamp(y, cy / z, img.height - (H - cy) / z); pixels(img, x, y, z, W / 2 + sh[0] * z, cy + sh[1] * z); g.filter = 'none'; }
    if (s.kind === 'panel') {
      const img = await image(frameUrl(s.clip, n)); behind(img); const [z] = zoomed; const k = (tall ? Math.min(W / img.width, 1300 / img.height) : H / img.height) * z; const [w, h] = [img.width * k, img.height * k]; const [x, y] = [(W - w) / 2 + sh[0] * 4, (tall ? H * 0.44 : H * 0.5) - h / 2 + sh[1] * 4];
      g.save(); g.shadowColor = '#000'; g.shadowBlur = 60; g.imageSmoothingQuality = 'high'; g.drawImage(img, x, y, w, h); g.restore();
      const p = t - 38.78; if (s.clip === 'valves' && p > 0) for (let i = 0; i < 9; i++) { const r = (0.12 + 0.55 * ease(p * 1.6) * (0.6 + hash(i))) * w * 0.5; const cx = x + w * (0.44 + (hash(i + 9) - 0.5) * 0.7 * ease(p * 2)), c = y + h * (0.62 - p * 0.5 * hash(i + 3)); const f = g.createRadialGradient(cx, c, 0, cx, c, r); f.addColorStop(0, `rgba(214,226,234,${0.2 * Math.min(1, p * 9)})`); f.addColorStop(1, 'rgba(180,200,214,0)'); g.fillStyle = f; g.fillRect(cx - r, c - r, 2 * r, 2 * r); }
    }
    if (s.kind === 'knock') { // the door of cabin 5 shows for a moment with every knock
      const img = await image('/assets/img/hall.png'); const last = KNOCKS.filter((k) => k <= t).at(-1); if (last === undefined) return; const a = Math.exp(-(t - last) * 7);
      const z = tall ? 9 : 6; g.filter = 'brightness(2.1) contrast(1.1)'; pixels(img, 844, 140, z * (1 + 0.05 * KNOCKS.indexOf(last)), W / 2 + sh[0] * z, H * (tall ? 0.44 : 0.5) + sh[1] * z); g.filter = 'none'; g.fillStyle = `rgba(5,6,11,${1 - a})`; g.fillRect(0, 0, W, H);
    }
    if (s.kind === 'title') title(t);
  }

  const font = (w, px, mono) => { g.font = `${w} ${px}px ${mono ? '"Plex Mono", ' : ''}"Plex Thai", sans-serif`; };
  function title(t) {
    const T = TITLE; const p = t - 53.6; const cy = H * (tall ? 0.36 : 0.37); const cx = W / 2;
    // a signal that keeps answering: three beats, then seven
    g.save(); g.lineWidth = tall ? 3 : 3; g.strokeStyle = '#1d6f78'; g.beginPath(); const ly = tall ? H * 0.578 : H * 0.565; const beats = [0.12, 0.16, 0.2, 0.42, 0.45, 0.48, 0.51, 0.54, 0.57, 0.6];
    for (let i = 0; i <= 700; i++) { const x = i / 700; let y = Math.sin(x * 90 + t * 9) * 1.5; for (const b of beats) { const d = (x - (b + 0.13)) * 170; y += Math.exp(-d * d) * Math.sin(d * 3 + t * 5) * 34 * (0.7 + 0.3 * Math.sin(t * 7 + b * 60)); } if (x > ease(p / 1.4)) break; g[i ? 'lineTo' : 'moveTo'](x * W, ly + y); } g.stroke(); g.restore();
    g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.save(); const s = 1 + 0.05 * Math.exp(-p * 3) + p * 0.004; g.translate(cx, cy); g.scale(s, s);
    if (tall) { font(500, 232, true); g.fillStyle = '#e8f0f0'; g.fillText('LOST', 0, -170); font(500, 232, true); g.fillText('SIGNAL', 0, 60); font(500, 300, true); g.fillStyle = '#ee5a50'; g.fillText('07', 0, 335); }
    else { font(500, 176, true); const a = 'LOST SIGNAL: ', b = '07'; const w = g.measureText(a + b).width; g.textAlign = 'left'; g.fillStyle = '#e8f0f0'; g.fillText(a, -w / 2, 40); g.fillStyle = '#ee5a50'; g.fillText(b, -w / 2 + g.measureText(a).width, 40); }
    g.restore(); g.textAlign = 'center';
    const row = (at, text, y, w, px, color, mono) => { const a = ease((t - at) / 0.45); if (!a) return; g.globalAlpha = a; font(w, px, mono); g.fillStyle = color; g.fillText(text, cx, y + (1 - a) * 14); g.globalAlpha = 1; };
    const y = tall ? [1230, 1312, 1345, 1480] : [735, 0, 805, 925];
    row(T.facts, '5 บท  ·  6 ฉากจบ  ·  ไทย / English', y[0], 600, tall ? 50 : 46, '#c6d6df'); row(T.play, 'เล่นฟรีในเบราว์เซอร์ ทั้งคอมและมือถือ', tall ? y[1] : y[2], 600, tall ? 50 : 46, '#c6d6df');
    const a = ease((t - T.url) / 0.45); if (a) { const px = tall ? 42 : 46; font(500, px, true); const url = 'p-kittisak.github.io/Lost-Signal-07'; const w = g.measureText(url).width + 56; g.globalAlpha = a; g.fillStyle = '#12444f'; g.strokeStyle = '#3cc4c9'; g.lineWidth = 3; g.beginPath(); g.rect(cx - w / 2, y[3] - px * 1.22, w, px * 1.9); g.fill(); g.stroke(); g.fillStyle = '#e8f0f0'; g.fillText(url, cx, y[3] + px * 0.06); g.globalAlpha = 1; }
  }

  const words = new Intl.Segmenter('th', { granularity: 'word' });
  function wrap(text, max) { const out = []; for (const para of text.split('\n')) { let line = ''; for (const { segment } of words.segment(para)) { if (line && g.measureText(line + segment).width > max) { out.push(line.trim()); line = segment; } else line += segment; } out.push(line.trim()); } return out; }
  function caption(c, t) {
    const bigOne = !!c.big; const px = bigOne ? (tall ? 86 : 84) : c.still ? 76 : (tall ? 62 : 54); font(bigOne ? 700 : 600, px); const lines = wrap((tall && c.tall) || c.text, tall ? 960 : 1500); const lh = px * 1.42;
    let y = c.centre ? H * (tall ? 0.46 : 0.5) - ((lines.length - 1) * lh) / 2 + px * 0.3 : tall ? 1450 - (bigOne ? 0 : 0) : (bigOne ? 985 : 1000) - (lines.length - 1) * lh; if (!c.centre && tall && !bigOne) y += 0;
    const out = 1 - ease((t - (c.t1 - 0.16)) / 0.16); const into = ease((t - c.t0) / 0.14);
    if (!c.centre) { const top = tall ? 1270 : 830; const f = g.createLinearGradient(0, top - 40, 0, top + 190); f.addColorStop(0, 'rgba(5,6,11,0)'); f.addColorStop(1, 'rgba(5,6,11,.92)'); g.globalAlpha = Math.min(into, out); g.fillStyle = f; g.fillRect(0, top - 40, W, H); }
    g.globalAlpha = bigOne || c.still ? Math.min(into, out) : out; g.textAlign = 'center'; g.shadowColor = '#05060b'; g.shadowBlur = 16;
    if (!bigOne && (c.who === 'eva' || c.who === 'self')) { font(600, px * 0.66); g.fillStyle = c.who === 'eva' ? '#3cc4c9' : '#7d9bb6'; g.fillText(c.who === 'eva' ? 'EVA' : WORDS[LANG].self, W / 2, y - px * 1.2); }
    font(bigOne ? 700 : 600, px); g.fillStyle = '#e8f0f0'; const at = bigOne || c.still ? null : typed(c); let left = at ? at.filter((x) => x <= t).length : Infinity;
    for (const line of lines) { const all = letters(line); const w = g.measureText(line).width; g.textAlign = 'left'; g.fillText(all.slice(0, left).join(''), W / 2 - w / 2, y); left = Math.max(0, left - all.length); y += lh; }
    g.shadowBlur = 0; g.globalAlpha = 1;
  }
  function meter(t) { // the air gauge as the game shows it
    const v = 9.4 - (t - 46.8); const s = tall ? 1.5 : 1.35; const [w, h] = [420 * s, 46 * s]; const [x, y] = [W / 2 - w / 2, tall ? 330 : 96]; g.fillStyle = '#05060be0'; g.strokeStyle = '#ee5a50'; g.lineWidth = 2; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
    g.textAlign = 'left'; font(600, 24 * s); g.fillStyle = '#c6d6df'; g.fillText(WORDS[LANG].air, x + 18 * s, y + 31 * s); g.fillStyle = '#20304b'; g.fillRect(x + 100 * s, y + 16 * s, 240 * s, 14 * s); g.fillStyle = '#ee5a50'; g.fillRect(x + 100 * s, y + 16 * s, 240 * s * (v / 75), 14 * s); font(500, 26 * s, true); g.fillStyle = '#e8f0f0'; g.textAlign = 'right'; g.fillText(String(Math.ceil(v)), x + w - 18 * s, y + 32 * s);
  }

  async function draw(i) {
    const t = i / FPS; g.globalAlpha = 1; g.fillStyle = INK; g.fillRect(0, 0, W, H);
    const sh = [0, 0]; for (const [at, k] of SHAKE) if (t >= at && t < at + 0.8) { const a = k * Math.exp(-(t - at) * 7); sh[0] += (hash(i * 2 + 1) - 0.5) * 2 * a; sh[1] += (hash(i * 2 + 2) - 0.5) * 2 * a; }
    const s = SHOTS.find((x) => t >= x.t0 - 1e-6 && t < x.t1 - 1e-6); if (s) await shot(s, t + 1e-6, sh);
    if (t >= 46.8 && t < 49.4) meter(t);
    for (const c of CAPTIONS) if (t >= c.t0 && t < c.t1) caption(c, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat); gl.generateMipmap(gl.TEXTURE_2D);
    const gk = GLITCH.reduce((m, [at, k, len]) => (t >= at && t < at + len ? Math.max(m, k * (1 - ((t - at) / len) * 0.6)) : m), 0); let f = [0, 0, 0, 0]; for (const [at, r, gg, b, k, d] of FLASH) if (t >= at) { const a = k * Math.exp(-(t - at) * d); if (a > f[3] && a > 0.004) f = [r, gg, b, a]; }
    gl.uniform2f(u('size'), W, H); gl.uniform1f(u('t'), t); gl.uniform1f(u('glitch'), gk); gl.uniform1f(u('ab'), 1.2 + (t > 49.4 && t < 52 ? 5 : 0)); gl.uniform4f(u('flash'), ...f); gl.uniform1f(u('fade'), 1 - ease((t - TITLE.end) / 0.6)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas;
  }
  return { draw, jpeg: async (i) => { let c = await draw(i); if (small) { const s = new OffscreenCanvas(small, (H * small) / W); const q = s.getContext('2d', { alpha: false }); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, s.width, s.height); c = s; } const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality: 0.96 })).arrayBuffer()); let s = ''; for (let k = 0; k < b.length; k += 32768) s += String.fromCharCode(...b.subarray(k, k + 32768)); return btoa(s); } };
}
