import { create } from 'zustand';
import { bus } from './bus';
import { begin, run, type Action, type Emit, type EndId, type Trigger, type Wait } from './core/engine';
import { hintsReady, spend, type Stuck } from './core/hints';
import { chapterSlot, loadMeta, readChapter, readSave, saveMeta, writeSave, type Meta, type Slot } from './core/save';
import { newGame, type GameState } from './core/state';
import { objective, ROOMS, USED } from './data';
import { INTRO, readCard } from './data/chapter1';
import { SUFFOCATE } from './data/chapter2';
import i18n from './i18n';
import { loadSettings, storeSettings, type Settings } from './settings';

export type Screen = 'splash' | 'menu' | 'play' | 'end';
export type Panel = null | 'pause' | 'bag' | 'settings' | 'hint' | 'full';

interface Store {
  screen: Screen; panel: Panel; game: GameState;
  wait: Wait | null; rest: Action[];
  /** Hotspot the player stands at. */
  near: string | null;
  /** Seconds of air left, in the one room where that matters. */
  air: number | null;
  toast: { key: string; n: number } | null;
  /** Time spent without getting on, and how many hints have been opened, by goal or puzzle. */
  stuck: Stuck; hintsRead: Record<string, number>;
  /** The trailer is on the screen, over the menu. */
  film: boolean;
  ended: EndId | null; meta: Meta; settings: Settings; canSave: boolean;
  /** Changes whenever the scene has to be rebuilt from `game`. */
  session: number;
}

export const useStore = create<Store>(() => ({
  screen: 'splash', panel: null, game: newGame(), wait: null, rest: [], near: null, air: null, toast: null, stuck: {}, hintsRead: {}, film: false, ended: null,
  meta: { endings: [], nextCycle: 107 }, settings: loadSettings(), canSave: true, session: 0,
}));
const { getState: get, setState: set } = useStore;

let timer = 0;
let ticket = 0;
let notes = 0;

/** A new body is a new number, for every game after this one too. */
async function count() {
  const m = get().meta; const nextCycle = Math.max(m.nextCycle, get().game.cycle);
  if (nextCycle !== m.nextCycle) { set({ meta: { ...m, nextCycle } }); await saveMeta(get().meta); }
}

export const isBusy = () => { const s = get(); return s.screen !== 'play' || s.wait !== null || s.panel !== null; };
export const toast = (key: string) => set({ toast: { key, n: ++notes } });

async function autosave() {
  const ok = await writeSave('auto', get().game);
  if (!ok && get().canSave) { set({ canSave: false }); toast('ui.saveFail'); }
}

const emit = (e: Emit) => { if (e.t === 'autosave') void autosave(); else if (e.t === 'snapshot') void writeSave(chapterSlot(get().game.chapter), get().game); else bus.emit(e.t, e.id); };

/** Runs story actions until the player or the clock is needed. */
export function process(actions: Action[]) {
  clearTimeout(timer);
  const before = get().game;
  const step = run(before, actions);
  set({ game: step.state, wait: step.wait, rest: step.rest });
  if (step.state.evidence.length > before.evidence.length) { bus.emit('sfx', 'clue'); toast(`clue.${step.state.evidence.at(-1)}.name`); }
  for (const e of step.emit) emit(e);
  if (step.state.cycle !== before.cycle) void count();
  const w = step.wait;
  if (w?.t === 'wait') timer = window.setTimeout(advance, w.ms * speed);
  else if (w?.t === 'goto') bus.emit('goto', w);
  else if (w?.t === 'end') void finish(w.id);
}

/** Test builds shorten the pauses; see tests/e2e. */
let speed = 1;
export const setSpeed = (k: number) => { speed = k; };

/** Goes past whatever the story is waiting for. */
export const advance = () => { if (get().wait) process(get().rest); };
export const choose = (i: number) => { const w = get().wait; if (w?.t === 'choice' && w.options[i]) process([...w.options[i].act, ...get().rest]); };
/** Replaces the open puzzle with what follows from it. */
export const resolve = (actions: Action[]) => { if (get().wait?.t === 'puzzle') process([...actions, ...get().rest]); };
/** Applies instant actions while something stays open. */
export function apply(actions: Action[]) {
  const step = run(get().game, actions);
  set({ game: step.state });
  step.emit.forEach(emit);
}

export function fire(tr: Trigger): boolean {
  if (isBusy()) return false;
  const b = begin(get().game, tr);
  if (!b) return false;
  const mark = USED[tr.id];
  set({ game: mark && !b.state.done.includes(mark) ? { ...b.state, done: [...b.state.done, mark] } : b.state });
  process(b.actions);
  return true;
}

/** The scene calls this when the next room is on screen. */
export function arrive() {
  const w = get().wait;
  if (w?.t !== 'goto') return;
  set({ game: { ...get().game, room: w.room, x: w.x, dir: w.dir } });
  set({ air: ROOMS[w.room].air ?? null });
  bus.emit('enter', undefined);
  process(get().rest);
  void autosave();
}

export function openCard() {
  const s = get();
  if (!s.game.items.includes('card')) return;
  const n = Number(s.game.flags.cardReads ?? 0) + 1;
  const back: Action[] = s.wait ? [s.wait, ...s.rest] : [];
  set({ panel: null, game: { ...s.game, flags: { ...s.game.flags, cardReads: n } } });
  bus.emit('sfx', 'page');
  process([...readCard(n), ...back]);
}

/** Called just before something begins, so that a save made there is exact. */
export const place = (x: number, dir: 1 | -1) => set({ game: { ...get().game, x, dir } });

// ---- time, position and hints
/** The hints for what the player is looking at: the open puzzle, or else the goal. */
export function hintNow(s: Store): { topic: string; ready: number; total: number } {
  const topic = s.wait?.t === 'puzzle' ? s.wait.id : objective(s.game);
  const total = [1, 2].filter((n) => i18n.exists(`hint.${topic}.${n}`)).length;
  return { topic, total, ready: s.settings.hints ? hintsReady(s.stuck, topic, total) : 0 };
}
export function openHint() {
  const s = get(); const { topic, ready } = hintNow(s);
  if (!ready || s.panel || (s.wait && s.wait.t !== 'puzzle')) return;
  set({ panel: 'hint', toast: null, hintsRead: { ...s.hintsRead, [topic]: Math.max(1, s.hintsRead[topic] ?? 0) } });
}
export const readHint = (topic: string, n: number) => set({ hintsRead: { ...get().hintsRead, [topic]: n } });

/** The air in a sealed room runs out only while the player is free to leave. */
function breathe(seconds: number) {
  const { air, wait } = get();
  if (air === null || wait) return;
  const left = Math.max(0, air - seconds); set({ air: left });
  if (left === 0) { set({ air: null }); fire(SUFFOCATE); }
}

export function tick(seconds: number, x: number, dir: 1 | -1) {
  const s = get(); const g = s.game; const before = hintNow(s).ready;
  set({ game: { ...g, x, dir, playTime: g.playTime + seconds }, stuck: spend(s.stuck, objective(g), s.wait?.t === 'puzzle' ? s.wait.id : null, seconds) });
  if (!before && hintNow(get()).ready) toast('ui.hintReady');
  breathe(seconds);
}

// ---- screens
export const open = (game: GameState) => { clearTimeout(timer); ticket++; set({ screen: 'play', stuck: {}, hintsRead: {}, panel: null, game, wait: null, rest: [], near: null, ended: null, toast: null, air: ROOMS[game.room].air ?? null, session: get().session + 1 }); };
export async function boot() { set({ meta: await loadMeta() }); }
export function startNew() {
  const first = begin(newGame(get().meta.nextCycle), INTRO)!;
  open(first.state);
  process(first.actions);
}
export async function load(slot: Slot) { const g = await readSave(slot); if (g) open(g); return !!g; }
export async function loadChapter(n: number) { const g = await readChapter(n); if (g) open(g); return !!g; }
export async function save(slot: Slot) { const ok = await writeSave(slot, get().game); set({ canSave: ok }); return ok; }
export function toMenu() { clearTimeout(timer); ticket++; set({ screen: 'menu', panel: null, wait: null, rest: [], ended: null, near: null, toast: null }); }

async function finish(id: EndId) {
  const mine = ticket;
  await count();
  const m = get().meta;
  const meta: Meta = { ...m, endings: m.endings.includes(id) ? m.endings : [...m.endings, id] };
  await saveMeta(meta);
  if (mine === ticket) set({ screen: 'end', ended: id, meta, wait: null, rest: [] });
}

export function changeSettings(patch: Partial<Settings>) {
  const settings = { ...get().settings, ...patch };
  set({ settings }); storeSettings(settings);
  if (patch.lang) { void i18n.changeLanguage(patch.lang); document.documentElement.lang = patch.lang; }
}
void i18n.changeLanguage(get().settings.lang);
