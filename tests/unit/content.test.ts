import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { begin, ENDINGS, run, type Action, type Trigger, type Wait } from '../../src/core/engine';
import { newGame, ROOM_IDS, type Chapter, type GameState } from '../../src/core/state';
import { CLUES, objective, ROOMS } from '../../src/data';
import { afterBurst, afterCode, afterPower, afterValves, H3, INTRO, readCard } from '../../src/data/chapter1';
import { afterBands, afterDoses, afterPalm, afterSeats, SUFFOCATE } from '../../src/data/chapter2';
import { afterBar, afterOrder, afterRods } from '../../src/data/chapter3';
import { afterBodies, afterLamps, CARRIED } from '../../src/data/chapter4';
import { afterWave } from '../../src/data/chapter5';
import { CREW, NIGHT, SHAPES } from '../../src/core/puzzles2';
import { USED } from '../../src/data';
import { PICTURES, SHEETS } from '../../src/data/pictures';
import { TEXT } from '../../src/i18n';

const vars = (s: string) => [...s.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();

const AFTER: Record<string, Action[]> = { code: afterCode, valves: afterValves, seats: afterSeats, doses: afterDoses, bands: afterBands, palm: afterPalm, bar: afterBar, order: afterOrder, rods: afterRods, bodies: afterBodies, lamps: afterLamps, wave: afterWave };

type Answers = Record<string, string>;
const DEFAULT: Answers = {
  'file.choice': 'file.keep', 'knock.choice': 'knock.pass', 'last.choice': 'last.go', 'ask106.choice': 'ask106.enough', 'door4.choice': 'door4.ask', 'message.choice': 'message.first', 'after5.choice': 'after5.forgot',
  'chair.choice': 'chair.sit', 'dom.choice': 'dom.sorry', 'air.choice': 'air.keep', 'tank.choice': 'tank.leave', 'who.choice': 'who.new', 'send.choice': 'send.cancel', 'den.choice': 'den.yes', 'loop.choice': 'loop.lie', 'lift.choice': 'lift.up', 'res.choice': 'res.open', 'obs.choice': 'obs.turn',
};

/** Plays the game without a screen: walks to things, solves puzzles, answers questions. */
class Player {
  s: GameState = newGame(); end = ''; heard: string[] = []; saves: Record<string, GameState> = {}; answers: Answers;
  constructor(answers: Answers = {}, private power = 'scan') { this.answers = { ...DEFAULT, ...answers }; this.fire(INTRO); }
  go(list: Action[]) {
    let rest = list;
    for (let n = 0; ; n++) {
      if (n > 500) throw new Error('the story never stops');
      const r = run(this.s, rest); this.s = r.state; rest = r.rest;
      for (const e of r.emit) { if (e.t === 'snapshot') this.saves[`c${this.s.chapter}`] = this.s; if (e.t === 'autosave') this.saves.auto = this.s; }
      const w: Wait | null = r.wait;
      if (!w) break;
      if (w.t === 'say') this.heard.push(w.key);
      if (w.t === 'goto') { this.s = { ...this.s, room: w.room, x: w.x }; this.saves.auto = this.s; expect(w.x, w.room).toBeGreaterThanOrEqual(ROOMS[w.room].min); expect(w.x, w.room).toBeLessThanOrEqual(ROOMS[w.room].max); }
      if (w.t === 'end') { this.end = w.id; return; }
      if (w.t === 'choice') { const o = w.options.find((x) => x.key === this.answers[w.key]); if (!o) throw new Error(`no answer to ${w.key}`); rest = [...o.act, ...rest]; }
      if (w.t === 'puzzle') rest = [...(w.id === 'power' ? afterPower(this.power) : AFTER[w.id]), ...rest];
    }
    this.auto();
  }
  auto() { if (this.end) return; const z = ROOMS[this.s.room].zones.find((x) => x.auto && begin(this.s, x)); if (z) this.fire(z); }
  fire(t: Trigger) { const b = begin(this.s, t); if (!b) return; const mark = USED[t.id]; this.s = mark && !b.state.done.includes(mark) ? { ...b.state, done: [...b.state.done, mark] } : b.state; this.go(b.actions); }
  walk(x: number) { const room = this.s.room; const [a, b] = [Math.min(this.s.x, x), Math.max(this.s.x, x)]; for (const z of ROOMS[room].zones.filter((q) => q.x1 >= a && q.x0 <= b).sort((p, q) => p.x0 - q.x0)) if (!this.end && this.s.room === room) this.fire(z); if (this.s.room === room) this.s = { ...this.s, x }; }
  use(...ids: string[]) { for (const id of ids) { const h = ROOMS[this.s.room].hotspots.find((x) => x.id === id); expect(h, `${id} in ${this.s.room}`).toBeTruthy(); this.walk(h!.x); expect(begin(this.s, h!), `${id} cannot be used`).toBeTruthy(); this.fire(h!); expect(TEXT.en[`goal.${objective(this.s)}`], objective(this.s)).toBeTruthy(); } return this; }
  one(side = true) {
    this.use('medDoor'); expect(this.s.room).toBe('medbay');
    this.use('mnemos', 'mnemos', 'locker', 'panel', 'medDoor');
    this.fire(H3); if (side) { this.use('recorder'); this.go(readCard(1)); this.go(readCard(2)); }
    this.use('codeDoor'); if (side) { this.walk(300); this.use('window'); } this.use('codeDoor');
    if (side) this.use('graph', 'node');
    this.use('valves', 'hatch'); this.walk(310); if (side) this.use('gauge'); this.walk(800); return this;
  }
  two(side = true) {
    expect([this.s.chapter, this.s.room]).toEqual([2, 'hall']);
    this.use('door1'); expect(this.s.room).toBe('hall'); if (side) this.use('other', 'door5', 'door4');
    this.use('galleyDoor'); if (side) this.use('gnode'); this.use('pills', 'labDoor'); expect(this.s.room).toBe('galley');
    this.use('table', 'galleyBack', 'door1', 'ilse', 'captainLog', 'room1Back', 'galleyDoor', 'pills', 'headset', 'galleyBack', 'door2');
    if (side) this.use('noorNote', 'mirror', 'mirror'); this.use('noor', 'room2Back', 'door3'); if (side) this.use('days', 'soraFile'); this.use('sora', 'room3Back');
    if (side) { this.use('door4'); if (this.s.room === 'room4') this.use('photo', 'writing', 'room4Back'); }
    return this.use('door5');
  }
  three(side = true) {
    expect([this.s.chapter, this.s.room]).toEqual([3, 'hall']);
    this.use('galleyDoor', 'labDoor'); if (side) this.use('lnode'); this.use('chair-ilse', 'core'); expect(this.s.room).toBe('lab');
    this.use('chair-tham', 'barDown', 'chair-ilse', 'vote-noor', 'vote-sora', 'vote-tham', 'vote-dom', 'chair-noor', 'cup-ilse', 'cup-sora', 'cup-noor');
    if (side) this.use('chair-sora', 'soraListen');
    this.use('chair-dom', 'domDoor', 'domDoor', 'domDoor', 'core', 'reactorDoor'); expect(this.s.room).toBe('reactor'); if (side) this.use('rnode', 'glass'); return this.use('rods');
  }
  four(side = true) {
    expect([this.s.chapter, this.s.room]).toEqual([4, 'reactor']);
    this.use('tunnelDoor'); this.fire(CARRIED); expect(this.s.room).toBe('tunnel'); if (side) this.use('marks'); this.use('printerDoor', 'drawers', 'deckDoor'); expect(this.s.room).toBe('printer');
    this.use('tank', 'realTham'); if (side) this.use('coreLog'); this.use('drawers', 'deckDoor'); if (side) this.use('dnode', 'wave', 'wave'); return this.use('lampDesk');
  }
  five() { expect([this.s.chapter, this.s.room]).toEqual([5, 'command']); return this.use('count', 'lookout', 'radio', 'console'); }
}

describe('languages', () => {
  it('have the same keys, no empty text and the same variables', () => {
    expect(Object.keys(TEXT.th).sort()).toEqual(Object.keys(TEXT.en).sort());
    for (const k of Object.keys(TEXT.en)) {
      if (k !== 'who.none') { expect(TEXT.th[k]?.trim(), k).toBeTruthy(); expect(TEXT.en[k]?.trim(), k).toBeTruthy(); }
      expect(vars(TEXT.th[k]), k).toEqual(vars(TEXT.en[k]));
    }
  });
  it('have every line, choice and label the game uses', () => {
    const need = new Set<string>(); let deep = 0;
    const walk = (list: Action[], s: GameState): void => list.forEach((a) => {
      if (a.t === 'say') { need.add(`line.${a.key}`); need.add(`who.${a.who}`); }
      if (a.t === 'choice') { need.add(`choice.${a.key}`); a.options.forEach((o) => { need.add(`choice.${o.key}`); walk(o.act, s); }); }
      if (a.t === 'if') { walk(a.then, s); walk(a.else ?? [], s); }
      if (a.t === 'do' && deep < 2) { deep++; walk(a.act(s), s); deep--; }
      if (a.t === 'item') need.add(`item.${a.id}`);
      if (a.t === 'evidence') { need.add(`clue.${a.id}.name`); need.add(`clue.${a.id}.text`); }
      if (a.t === 'puzzle') need.add(`puz.${a.id}.title`);
      if (a.t === 'doc') need.add(a.id === 'card' ? 'doc.card.title' : `doc.${a.id}`);
      if (a.t === 'chapter') need.add(`title.${a.n}`);
    });
    const all = { power: 'scan', codeSolved: true, valvesSolved: true, open1: true, open2: true, open3: true, orderSolved: true, rodsSolved: true, lampsSolved: true, waveSolved: true, coreLog: true, 'mem-tham': true, 'mem-ilse': true, 'mem-noor': true, 'mem-sora': true, 'mem-dom': true, 'v-tham': true, 'v-noor': true, 'v-sora': true, 'v-dom': true };
    const late = (flags: Record<string, string | number | boolean>, items: string[] = ['card', 'card1', 'card2', 'card3', 'key']): GameState => ({ ...newGame(), chapter: 5, stability: 30, items, flags: { ...all, ...flags }, done: ['h3', 'h4', 'h9', 'h14', 'h16', 'h17', 'file-ask', 'saw-graph', 'saw-tham'] });
    const states = [newGame(), { ...newGame(), chapter: 2 as Chapter, items: ['card1'] }, { ...newGame(), chapter: 3 as Chapter },
      late({ file: 'deleted', msg: 'dont', after5: 'killed', dom: 'sorry', who: 'tham', open4: 'bypass', tank: 'stop', m07: 'air', trust: 3 }), late({ file: 'kept', msg: 'trust', after5: 'forgot', dom: 'choiceless', who: 'new', open4: 'ask', tank: 'leave', carried: 1, mdKnocks: 1 }),
      late({ msg: 'first', after5: 'ask', dom: 'silent', tank: 'word', mdKnocks: 2 }), late({ msg: 'none', knock: 'answer', mdKnocks: 2 }),  { ...late({ orderSolved: false }), done: [] }, { ...late({}), flags: { waveSolved: true } }, { ...late({}), items: [], flags: {} }, { ...late({ 'mem-tham': true, m07: 'air' }), flags: { m07: 'air', 'mem-tham': true } }];
    const triggers: Trigger[] = [INTRO, H3, SUFFOCATE, CARRIED, ...ROOM_IDS.flatMap((r) => [...ROOMS[r].hotspots, ...ROOMS[r].zones])];
    for (const s of states) { triggers.forEach((t) => walk(t.act(s), s)); Object.values(AFTER).forEach((a) => walk(a, s)); }
    ['vent', 'light', 'scan', 'none'].forEach((p) => walk(afterPower(p), newGame()));
    [afterBurst, readCard(1), readCard(2), readCard(3)].forEach((a) => walk(a, newGame()));
    ROOM_IDS.forEach((r) => ROOMS[r].hotspots.forEach((h) => need.add(`spot.${h.id}`)));
    Object.values(CLUES).flat().forEach((e) => need.add(`clue.${e}.name`));
    ENDINGS.forEach((e) => { need.add(`end.${e}.name`); need.add(`end.${e}.text`); });
    CREW.forEach((c) => { need.add(`puz.seats.${c}.true`); need.add(`puz.seats.${c}.1`); need.add(`puz.seats.${c}.2`); if (c !== 'sora') need.add(`puz.order.s.${c}`); });
    NIGHT.forEach((n) => need.add(`puz.order.${n}`)); SHAPES.forEach((n) => need.add(`puz.lamps.${n}`));
    expect([...need].filter((k) => !(k in TEXT.en))).toEqual([]);
    // and nothing was written that is never said
    expect(Object.keys(TEXT.en).filter((k) => /^(line|choice|spot|item|clue|doc)\./.test(k) && !need.has(k) && !/^doc\.card|^clue\..*\.text/.test(k))).toEqual([]);
  });
  it('keeps EVA from ever claiming the player is a crew member', () => {
    for (const lang of ['th', 'en'] as const) for (const [k, v] of Object.entries(TEXT[lang])) {
      if (k.startsWith('line.')) expect(v, k).not.toMatch(/คุณคือธาม|คุณชื่อธาม|You are Tham|Your name is Tham/i);
    }
  });
});

describe('files', () => {
  const read = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? read(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) ? [readFileSync(`${dir}/${e.name}`, 'utf8')] : []));
  const code = read('src').join('\n');
  it('has every sound that is played', () => {
    const ids = new Set([...code.matchAll(/\b(?:sfx|play)\('(\w+)'/g)].map((m) => m[1]));
    expect(ids.size).toBeGreaterThan(20);
    expect([...ids].filter((id) => !existsSync(`public/assets/audio/${id}.mp3`))).toEqual([]);
  });
  it('has every picture that is named', () => {
    const names = new Set([...[...code.matchAll(/assets\/img\/(\w+)\.png/g)].map((m) => m[1]), ...[...code.matchAll(/fx\('pic:(\w+)'/g)].map((m) => m[1]), ...PICTURES, ...SHEETS]);
    const g = newGame(); for (const r of ROOM_IDS) { names.add(ROOMS[r].pic(g)); names.add(ROOMS[r].who?.(g) ?? 'player_normal'); }
    expect([...names].filter((n) => !existsSync(`public/assets/img/${n}.png`))).toEqual([]);
    for (const r of ROOM_IDS) expect(PICTURES).toContain(ROOMS[r].pic(g));
    for (const m of code.matchAll(/fx\('pic:(\w+)'/g)) expect(PICTURES).toContain(m[1]);
  });
});

describe('chapter 1', () => {
  it('leads into chapter 2 with every clue', () => {
    const r = new Player({ 'file.choice': 'file.lie', 'knock.choice': 'knock.back' }).one();
    expect(r.s).toMatchObject({ chapter: 2, room: 'hall' }); expect(CLUES[1].every((c) => r.s.evidence.includes(c))).toBe(true);
    expect(r.s.flags).toMatchObject({ file: 'lied', knock: 'answer', last: 'go', power: 'scan' }); expect(r.s.stability).toBeGreaterThanOrEqual(30);
  });
  it('can end by going back to bed, as the next body', () => { const r = new Player({ 'last.choice': 'last.sleep' }, 'vent').one(); expect(r.end).toBe('loop'); expect(r.s.cycle).toBe(108); });
  it('can be finished without any side trip, in all four power layouts', () => { for (const p of ['vent', 'light', 'scan', 'none']) expect(new Player({}, p).one(false).s.chapter).toBe(2); });
  it('gives the first sync a bonus only once', () => {
    const p = new Player(); p.s = { ...p.s, stability: 50 }; p.use('mnemos'); expect(p.s.stability).toBe(60); p.use('mnemos'); expect(p.s.stability).toBe(60);
  });
});

describe('the whole game', () => {
  const full = (a: Answers = {}) => new Player(a).one().two().three().four().five();
  const bare = (a: Answers = {}) => new Player(a, 'none').one(false).two(false).three(false).four(false).five();
  const from = (p: Player, a: Answers) => { const q = new Player(); q.s = p.saves.auto; q.answers = { ...DEFAULT, ...a }; return q; };

  it('collects every clue on the full path, and keeps a start for each chapter', () => {
    const p = full();
    for (const c of [1, 2, 3, 4, 5] as const) expect(CLUES[c].filter((x) => !p.s.evidence.includes(x)), `chapter ${c}`).toEqual([]);
    for (const c of [2, 3, 4, 5]) expect(p.saves[`c${c}`]).toMatchObject({ chapter: c }); expect(p.s.flags.dom).toBe('sorry');
  });
  it('reaches ACCEPTANCE, AWAKENING, FALSE RESCUE, THE LOOP and OBSERVER from one save', () => {
    const p = full({ 'after5.choice': 'after5.ask' });
    expect(from(p, { 'send.choice': 'send.warn' }).use('console').end).toBe('acceptance');
    expect(from(p, { 'send.choice': 'send.self' }).use('console').end).toBe('awakening');
    expect(from(p, {}).use('bayDoor', 'airlock').end).toBe('rescue');
    const l = from(p, {}).use('lift', 'bed1'); expect(l.end).toBe('loop'); expect(l.s.cycle).toBe(108);
    expect(from(p, {}).use('lookout').end).toBe('observer');
    expect(from(p, { 'who.choice': 'who.tham' }).use('askEva', 'lift', 'mnemos').end).toBe('denial');
  });
  it('can still reach every ending after a run that skipped everything', () => {
    const p = bare({ 'dom.choice': 'dom.silent' });
    expect(from(p, { 'send.choice': 'send.warn' }).use('console').end).toBe(''); expect(from(p, { 'send.choice': 'send.self' }).use('console').end).toBe(''); expect(from(p, {}).use('lookout').end).toBe('');
    const back = from(p, {}).use('commandBack', 'deckBack', 'coreLog', 'printerBack', 'tunnelBack', 'reactorBack', 'chair-sora', 'soraListen', 'reactorDoor', 'tunnelDoor', 'printerDoor', 'deckDoor', 'commandDoor');
    expect(from(back, { 'send.choice': 'send.warn' }).use('console').end).toBe('acceptance'); expect(from(back, { 'send.choice': 'send.self' }).use('console').end).toBe('awakening');
    const w = from(p, {}).use('lift'); w.answers['lift.choice'] = 'lift.walk'; w.use('medDoor'); w.walk(300); w.use('codeDoor', 'hatch', 'door2', 'mirror', 'room2Back');
    w.use('galleyDoor', 'labDoor', 'reactorDoor', 'tunnelDoor', 'printerDoor', 'deckDoor', 'commandDoor', 'lookout'); expect(w.end).toBe('observer');
  });
  it('survives dying twice in the sealed room without losing anything', () => {
    const p = new Player().one(); p.use('galleyDoor', 'table', 'galleyBack', 'door1', 'captainLog', 'room1Back', 'galleyDoor', 'headset', 'galleyBack', 'door3');
    const before = p.s; p.fire(SUFFOCATE); p.use('door3'); p.fire(SUFFOCATE);
    expect(p.s).toMatchObject({ room: 'hall', cycle: 109, born: 107, items: before.items }); expect(p.s.evidence).toEqual(before.evidence); p.use('door3', 'sora'); expect(p.s.items).toContain('card3');
  });
  it('gives EVA a reason to hold the arm still', () => {
    const p = new Player({ 'file.choice': 'file.delete' }); p.one(); expect(p.s.flags.trust).toBe(2);
  });
  it('lets old rooms be visited again without starting anything over', () => {
    const p = new Player().one().two(); p.use('hallBack', 'lifeBack', 'corridorBack', 'medDoor', 'codeDoor', 'hatch'); expect(p.s.room).toBe('hall'); expect(p.s.chapter).toBe(3);
  });
});
