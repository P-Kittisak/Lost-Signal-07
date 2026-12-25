// The whole trailer as data, in seconds. Picture (film.js) and sound (sound.js) both read it, so they cannot drift apart.
export const FPS = 30; export let LENGTH = 60, LANG = 'th';
/** The game shows a shorter cut without the card that invites people to the game; captions follow its language. */
export function setup({ lang = 'th', game = false } = {}) {
  LANG = lang; if (lang === 'en') for (const c of CAPTIONS) { c.text = c.en; delete c.tall; }
  if (game) { LENGTH = 57.4; Object.assign(TITLE, { facts: Infinity, play: Infinity, url: Infinity, knocks: 55.8, end: 56.8 }); }
}

/**
 * room:  a recorded scene. The floor stays at one height; h (16:9) and v (9:16) are [second, x in the 480-wide frame, zoom].
 * pic:   one of the game's pictures. [second, x, y, zoom]
 * panel: a recorded puzzle; zoom 1 fills the height (16:9) or the width (9:16).
 */
const room = (t0, t1, clip, f0, h, v) => ({ kind: 'room', t0, t1, clip, f0, h, v });
const pic = (t0, t1, img, h, v) => ({ kind: 'pic', t0, t1, img, h, v });
const panel = (t0, t1, clip, f0, z = [0.94, 1], zv = [1.02, 1.12]) => ({ kind: 'panel', t0, t1, clip, f0, h: [[t0, z[0]], [t1, z[1]]], v: [[t0, zv[0]], [t1, zv[1]]] });
export const KNOCKS = [0.35, 0.77, 1.19];
export const SHOTS = [
  { kind: 'knock', t0: 0, t1: 2 },
  room(2, 9.8, 'wake', 12, [[2, 240, 4], [4.6, 200, 4.05], [9.8, 165, 5.2]], [[2, 118, 7], [9.8, 118, 8]]),
  room(9.8, 15.6, 'cctv', 20, [[9.8, 240, 4], [11.4, 240, 4.2], [15.6, 250, 5]], [[9.8, 200, 7.2], [11.6, 224, 7.4], [12.8, 240, 7.4], [15.6, 226, 8]]),
  room(15.6, 22, 'body', 30, [[15.6, 240, 4], [18.6, 250, 4], [22, 330, 5.6]], [[15.6, 228, 7.4], [18.2, 224, 7.4], [19, 352, 7.4], [22, 361, 9]]),
  { kind: 'black', t0: 22, t1: 24.8 },
  room(24.8, 29.4, 'galley', 60, [[24.8, 230, 4], [29.4, 215, 4.5]], [[24.8, 110, 5.6], [29.4, 116, 6.4]]),
  pic(29.4, 32, 'mirror', [[29.4, 244, 135, 4.2], [32, 262, 138, 5]], [[29.4, 276, 138, 7.3], [32, 278, 140, 8.4]]),
  pic(32, 34.4, 'photo', [[32, 240, 135, 4.1], [34.4, 300, 112, 6.2]], [[32, 210, 135, 7.2], [33, 230, 130, 7.2], [34.4, 314, 112, 9.5]]),
  room(34.4, 37, 'window', 34, [[34.4, 240, 4], [37, 226, 4.5]], [[34.4, 212, 6.6], [37, 222, 7.4]]),
  panel(37, 38.4, 'code', 4, [0.96, 1.04], [0.94, 1]), panel(38.4, 39.4, 'valves', 4), panel(39.4, 40.2, 'bands', 14), panel(40.2, 41, 'rods', 8), panel(41, 41.8, 'palm', 24, [1.1, 1.2], [1.1, 1.2]), panel(41.8, 42.6, 'wave', 12),
  room(42.6, 46.8, 'tunnel', 8, [[42.6, 262, 4], [45, 240, 4.4], [46.8, 240, 4.8]], [[42.6, 262, 5.8], [44.6, 254, 6.6], [46.8, 240, 7.6]]),
  room(46.8, 49.4, 'air', 15, [[46.8, 250, 4.2], [49.4, 226, 5.4]], [[46.8, 236, 7.2], [49.4, 214, 8.6]]),
  room(49.4, 49.85, 'hall', 60, [[49.4, 240, 4.4], [49.85, 240, 4.6]], [[49.4, 226, 7.4], [49.85, 226, 7.6]]),
  room(49.85, 50.3, 'mirror', 42, [[49.85, 212, 4.6], [50.3, 212, 5]], [[49.85, 212, 7.2], [50.3, 212, 7.8]]),
  room(50.3, 50.65, 'deck', 40, [[50.3, 240, 4], [50.65, 240, 4.2]], [[50.3, 240, 6.6], [50.65, 240, 6.9]]),
  pic(50.65, 50.9, 'room4_dark', [[50.65, 300, 120, 5.6], [50.9, 300, 118, 6]], [[50.65, 312, 118, 8], [50.9, 312, 116, 8.6]]),
  pic(50.9, 51.1, 'room5_dim', [[50.9, 240, 135, 4.4], [51.1, 240, 135, 4.6]], [[50.9, 240, 135, 7.4], [51.1, 240, 135, 7.6]]),
  panel(51.1, 51.25, 'code', 36), room(51.25, 51.4, 'tunnel', 92, [[51.25, 240, 5.4], [51.4, 240, 5.5]], [[51.25, 240, 7.6], [51.4, 240, 7.7]]),
  pic(51.4, 52, 'window5', [[51.4, 160, 96, 6.6], [52, 160, 92, 8]], [[51.4, 150, 92, 11], [52, 150, 90, 13]]),
  { kind: 'black', t0: 52, t1: 53.6 },
  { kind: 'title', t0: 53.6, t1: 60 },
];

/** Lines spoken in the game appear letter by letter; `big` ones are cards of the trailer. */
export const CAPTIONS = [
  { t0: 3.3, t1: 4.9, who: 'eva', text: 'คุณตื่นแล้ว', en: "You're awake." },
  { t0: 5.1, t1: 7.7, who: 'eva', text: 'คุณคือคนเดียวที่ยังมีชีวิตอยู่บนยานลำนี้', en: "You are the only one alive on this ship.", tall: 'คุณคือคนเดียวที่ยังมีชีวิต\nอยู่บนยานลำนี้' },
  { t0: 8.5, t1: 9.8, big: true, text: 'แล้วใครเคาะ', en: "Then who is knocking?" },
  { t0: 10.1, t1: 12.3, who: 'self', text: 'คนในจอคือฉัน เดินทางเดียวกัน ก้าวเดียวกัน', en: "That's me on the screen. Same corridor. Same steps.", tall: 'คนในจอคือฉัน\nเดินทางเดียวกัน ก้าวเดียวกัน' },
  { t0: 12.9, t1: 15.5, who: 'self', text: '...แต่ตอนนี้เราไม่ได้ทำเหมือนกันแล้ว', en: "...Except we're not doing the same thing anymore.", tall: '...แต่ตอนนี้\nเราไม่ได้ทำเหมือนกันแล้ว' },
  { t0: 16, t1: 18.4, who: 'self', text: 'มีคนนั่งอยู่หน้าประตูห้อง 5', en: "Someone is sitting against the door of Room 5." },
  { t0: 20.1, t1: 21.9, who: 'self', text: 'นั่น... หน้าฉัน', en: "That's... my face." },
  { t0: 22.4, t1: 24.7, big: true, centre: true, text: 'ความคิดของคุณ\nคือที่สุดท้ายที่ควรเชื่อ', en: "Your mind is the last place\nyou can trust." },
  { t0: 26.2, t1: 27.9, who: 'self', text: '...ทุกคนอยู่ที่นี่', en: "...Everyone's here." },
  { t0: 28.4, t1: 29.4, who: 'self', text: 'ไม่มีใคร', en: "No one." },
  { t0: 29.8, t1: 31.9, who: 'self', text: 'แต่ในกระจกไม่มีฉัน', en: "But I'm not in the mirror." },
  { t0: 32.3, t1: 34.3, who: 'none', text: 'ลูกเรือห้าคน สี่หน้าถูกขีดจนทะลุ', en: "Five crew. Four faces scratched through.", tall: 'ลูกเรือห้าคน\nสี่หน้าถูกขีดจนทะลุ' },
  { t0: 34.7, t1: 36.9, who: 'self', text: 'ตอนเดินมา ตรงนี้ไม่มีหน้าต่าง', en: "There was no window here on the way in.", tall: 'ตอนเดินมา\nตรงนี้ไม่มีหน้าต่าง' },
  { t0: 37.2, t1: 39.6, big: true, text: 'ปริศนา 11 ข้อ', en: "11 puzzles" },
  { t0: 39.9, t1: 42.5, big: true, text: 'บางคำตอบมาจากคนที่จำผิด', en: "Some answers come from people who remember it wrong", tall: 'บางคำตอบ\nมาจากคนที่จำผิด' },
  { t0: 43, t1: 45, big: true, text: 'หลบให้ทัน', en: "Hide in time" },
  { t0: 47.1, t1: 49.3, who: 'eva', text: 'ห้องนี้ไม่มีช่องลม', en: "There is no vent in this room." },
  { t0: 52.75, t1: 53.6, who: 'none', centre: true, text: '...มา', en: "...come.", still: true },
];
/** [second, strength, length] */
export const GLITCH = [[9.7, 0.7, 0.2], [12.45, 0.5, 0.3], [15.5, 0.6, 0.2], [21.85, 1, 0.55], [24.65, 0.8, 0.25], [25.6, 0.9, 0.35], [28.15, 1, 0.25], [31.9, 0.5, 0.2], [34.3, 0.6, 0.2], [36.9, 0.8, 0.2], [38.05, 0.5, 0.2], [42.5, 0.8, 0.2], [46.7, 0.6, 0.2], [49.35, 0.8, 0.15], [49.8, 0.6, 0.12], [50.25, 0.6, 0.12], [50.6, 0.7, 0.1], [50.86, 0.7, 0.1], [51.06, 0.8, 0.1], [51.36, 0.9, 0.12], [51.8, 1, 0.2], [53.6, 1, 0.5], [55.1, 0.4, 0.15], [57.4, 0.35, 0.12]];
/** [second, strength in picture pixels] */
export const SHAKE = [...KNOCKS.map((t) => [t, 3]), [19.75, 3], [22.3, 2], [38.78, 3], [45.6, 2], [49.4, 2], [51.4, 3], [53.6, 5]];
/** [second, red, green, blue, strength, how fast it goes] */
export const FLASH = [[19.75, 0.8, 0.9, 1, 0.35, 5], [25.7, 1, 0.8, 0.55, 0.4, 5], [38.78, 0.9, 0.95, 1, 0.3, 4], [53.6, 0.55, 0.9, 0.95, 0.5, 7]];
export const TITLE = { knocks: 58.2, facts: 55.5, play: 56.1, url: 56.7, end: 59.3 };
/** As in the game: a letter every 34 ms, longer after a stop. */
export const letters = (s) => [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
export function typed(c) { let t = c.t0; const all = letters(c.text); const k = LANG === 'en' ? Math.min(1, (0.5 * (c.t1 - c.t0)) / (all.length * 0.04)) : 1; return all.map((ch) => { const at = t; t += (/[.,?!…]/.test(ch) ? 0.11 : 0.034) * k; return at; }); }
export const lerpKeys = (keys, t) => {
  if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys.at(-1)[0]) return keys.at(-1).slice(1);
  const i = keys.findIndex((k) => k[0] > t); const [a, b] = [keys[i - 1], keys[i]]; const p = (t - a[0]) / (b[0] - a[0]); const e = p * p * (3 - 2 * p);
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * e);
};
