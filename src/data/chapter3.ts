// Chapter 03: five chairs, one night seen five times, and the reactor.
import type { Action } from '../core/engine';
import type { GameState, RoomId } from '../core/state';
import { clue, flag, fx, go, has, knocking, mark, mind, nextChapter, pick, say, sfx, side, syncPoint, wait, way, type Hotspot, type Room } from './kit';

import { CHAIRS } from './crew';
const CHAIR_X: Record<string, number> = { ilse: 222, noor: 306, sora: 390, tham: 474, dom: 558 };
const MEM: Record<string, { room: RoomId; x: number; dir: 1 | -1 }> = {
  tham: { room: 'memTham', x: 640, dir: 1 }, ilse: { room: 'memIlse', x: 470, dir: -1 }, noor: { room: 'memNoor', x: 90, dir: 1 },
  sora: { room: 'memSora', x: 120, dir: 1 }, dom: { room: 'memDom', x: 300, dir: -1 },
};
export const heard = (s: GameState) => CHAIRS.filter((c) => s.flags[`mem-${c}`]).length;

/** H13, MEMORY: the name on every chair is Tham's, until it is read again. */
const chair = (id: string): Hotspot => ({
  id: `chair-${id}`, x: CHAIR_X[id], w: 60,
  act: (s) => {
    if (id !== 'tham' && !s.flags['mem-tham']) return say('self', 'chair.dark');
    const m = MEM[id];
    return [
      ...(has(s, 'h13') || id === 'tham' ? [] : [...say('self', 'h13.name', 'h13.again'), mark('h13')]),
      ...say('none', `chair.${id}`),
      pick('chair.choice', ['chair.sit', [sfx('sync'), fx('white'), wait(900), go(m.room, m.x, m.dir)]], ['chair.leave', []]),
    ];
  },
});

const lab: Room = {
  width: 768, min: 40, max: 726,
  pic: () => 'lab', lamps: (s) => [side(48, true), side(720, !!s.flags.orderSolved), ...CHAIRS.map((c) => ({ x: CHAIR_X[c] - 6, y: 116, w: 12, color: (c === 'tham' || s.flags['mem-tham'] ? 'cyan' : 'red') as 'cyan' | 'red' }))],
  zones: [{ id: 'lab-in', x0: 90, x1: 768, once: true, act: () => [...say('self', 'lab.chairs'), ...say('eva', 'lab.eva', 'lab.slow'), { t: 'autosave' }] }],
  hotspots: [
    way('labBack', 48, 'galley', 694, -1),
    syncPoint('lnode', 132),
    ...CHAIRS.map(chair),
    {
      id: 'core', x: 636, w: 50,
      act: (s) => (s.flags.orderSolved ? say('self', 'core.done') : ['tham', 'ilse', 'noor', 'dom'].some((c) => !s.flags[`mem-${c}`]) ? say('eva', 'core.missing') : [...(has(s, 'tried-order') ? [] : say('eva', 'core.help')), { t: 'puzzle', id: 'order' }]),
    },
    way('reactorDoor', 720, 'reactor', 62, 1, (s) => !!s.flags.orderSolved, say('self', 'reactorDoor.shut')),
  ],
};

export const afterOrder: Action[] = [flag('orderSolved', true), clue('order'), wait(700), ...say('self', 'order.lied', 'order.wanted'), ...say('eva', 'order.eva'), sfx('unlock'), { t: 'autosave' }];

/** Back in the chair after someone else's night. */
const wake = (id: string, ...after: Action[]): Action[] => [flag(`mem-${id}`, true), fx('white'), wait(700), go('lab', CHAIR_X[id]), mind(-5), ...after, { t: 'autosave' }];
/** Lamplight, on whoever is being remembered. */
export const WARM = 0xffd6a8;
const memory = (width: number, who: string, pic: string, more: Partial<Room>): Room => ({ width, min: 40, max: width - 40, pic: () => pic, who: () => `crew_${who}`, tint: () => WARM, zones: [], hotspots: [], ...more });

const memTham = memory(1152, 'tham', 'hall_night', {
  max: 900,
  zones: [
    { id: 'mt-2', x0: 690, x1: 1152, when: (s) => !s.flags.mt2, act: () => [flag('mt2', true), ...say('mDom', 'mt.dom1'), ...say('mTham', 'mt.tham1')] },
    { id: 'mt-3', x0: 770, x1: 1152, when: (s) => !s.flags.mt3, act: () => [flag('mt3', true), ...say('mDom', 'mt.dom2', 'mt.dom3')] },
  ],
  hotspots: [{ id: 'barDown', x: 846, w: 70, act: () => [...say('mTham', 'mt.hand'), { t: 'puzzle', id: 'bar' }] }],
});
export const afterBar: Action[] = [
  sfx('bar'), wait(1600), sfx('knock37'), wait(4300), ...say('mTham', 'mt.promise', 'mt.false'), flag('truth-tham', true), flag('mt2', false), flag('mt3', false),
  ...wake('tham', clue('barTham'), ...say('self', 'mt.back'), ...say('eva', 'mt.last')),
];

const vote = (id: string, x: number): Hotspot => ({ id: `vote-${id}`, x, w: 24, act: () => [...say(id === 'tham' ? 'mTham' : id === 'noor' ? 'mNoor' : id === 'sora' ? 'mSora' : 'mDom', `mi.${id}`), flag(`v-${id}`, true), { t: 'do', id: 'count-hands', act: counted }] });
const counted = (s: GameState): Action[] => (['tham', 'noor', 'sora', 'dom'].some((c) => !s.flags[`v-${c}`]) ? [] : [
  ...say('mIlse', 'mi.mine', 'mi.count'), ...say('mDom', 'mi.real'), ...say('mIlse', 'mi.lock', 'mi.heard'), ...['tham', 'noor', 'sora', 'dom'].map((c) => flag(`v-${c}`, false)),
  ...wake('ilse', clue('lots'), ...say('self', 'mi.back')),
]);
const memIlse = memory(768, 'ilse', 'galley_vote', {
  min: 200, max: 560,
  zones: [{ id: 'mi-0', x0: 0, x1: 768, auto: true, when: (s) => !s.flags.mi0, act: () => [flag('mi0', true), ...say('mIlse', 'mi.start', 'mi.two')] }],
  hotspots: [vote('noor', 285), vote('tham', 318), vote('sora', 350), vote('dom', 388)],
});

const cup = (id: string, n: number, x: number, when: (s: GameState) => boolean, act: Action[]): Hotspot => ({ id, x, w: 60, when, act: () => [sfx('pill'), flag('mnCups', n), ...act] });
const cups = (s: GameState) => Number(s.flags.mnCups ?? 0);
const memNoor = memory(1152, 'noor', 'hall_night', {
  zones: [{ id: 'mn-0', x0: 0, x1: 1152, auto: true, when: (s) => !s.flags.mn0, act: () => [flag('mn0', true), ...say('mNoor', 'mn.start')] }],
  hotspots: [
    cup('cup-ilse', 1, 168, (s) => cups(s) === 0, [...say('mIlse', 'mn.ilse'), ...say('mNoor', 'mn.sleep')]),
    cup('cup-sora', 2, 428, (s) => cups(s) === 1, [...say('mSora', 'mn.sora'), ...say('mNoor', 'mn.tham', 'mn.unlocked')]),
    cup('cup-noor', 0, 298, (s) => cups(s) === 2, [...say('mNoor', 'mn.last', 'mn.doctor'), ...wake('noor', clue('cups'), ...say('self', 'mn.back'))]),
  ],
});

const memSora = memory(480, 'sora', 'room3_mem', {
  zones: [{ id: 'ms-0', x0: 0, x1: 480, auto: true, when: (s) => !s.flags.ms0, act: () => [flag('ms0', true), ...say('mSora', 'ms.start')] }],
  hotspots: [{
    id: 'soraListen', x: 268, w: 70,
    act: () => [sfx('ma'), wait(2600), ...say('voice', 'bands.come'), ...say('mSora', 'ms.slow'), sfx('maSlow'), wait(3800), ...say('mSora', 'ms.know', 'ms.never', 'ms.tell'), ...wake('sora', clue('voice'), ...say('self', 'ms.back'), ...say('eva', 'ms.eva'))],
  }],
});

const beats = (s: GameState) => Number(s.flags.mdKnocks ?? 0);
const memDom = memory(480, 'dom', 'room5_mem', {
  zones: [{ id: 'md-0', x0: 0, x1: 480, auto: true, when: (s) => !s.flags.md0, act: () => [flag('md0', true), ...say('mDom', 'md.start')] }],
  hotspots: [{
    id: 'domDoor', x: 84, w: 60,
    act: (s) => (beats(s) === 0 ? [flag('mdKnocks', 1), fx('knock'), sfx('knock3'), wait(2200), ...say('mDom', 'md.three')]
      : beats(s) === 1 ? [flag('mdKnocks', 2), fx('knock'), sfx('knock7'), wait(3000), ...say('mDom', 'md.seven', 'md.code'), wait(1200), fx('pic:room5_dim'), sfx('powerdown'), wait(1800), ...say('mDom', 'md.dim')]
        : [fx('knock'), sfx('knock37'), wait(4300), ...say('mDom', 'md.angry', 'md.answer'), flag('mdKnocks', 0),
          ...wake('dom', clue('callsign'), { t: 'do', id: 'sorry', act: (g) => (g.flags.dom ? [] : [
            ...knocking(g), pick('dom.choice',
              ['dom.sorry', [flag('dom', 'sorry'), ...say('self', 'dom.sorry.self'), wait(3000), ...say('self', 'dom.sorry.quiet'), mind(10)]],
              ['dom.choiceless', [flag('dom', 'choiceless'), ...say('self', 'dom.choiceless.self'), ...knocking(g)]],
              ['dom.silent', [flag('dom', 'silent'), wait(1500), ...knocking(g)]]),
          ]) })]),
  }],
});

const reactor: Room = {
  width: 768, min: 40, max: 726,
  pic: () => 'reactor', lamps: (s) => [side(48, true), side(720, s.chapter >= 4)],
  zones: [
    { id: 'reactor-in', x0: 90, x1: 768, once: true, act: () => [...say('self', 'reactor.see'), ...say('eva', 'reactor.eva'), { t: 'autosave' }] },
    { id: 'c4-start', x0: 0, x1: 768, auto: true, once: true, when: (s) => s.chapter === 4, act: () => [...say('self', 'c4.five'), ...say('eva', 'c4.tunnel', 'c4.arm')] },
  ],
  hotspots: [
    way('reactorBack', 48, 'lab', 700, -1),
    syncPoint('rnode', 134),
    { id: 'glass', x: 350, w: 150, act: (s) => (has(s, 'h14') ? say('self', 'glass.after') : say('self', 'glass.numbers')) },
    { id: 'rods', x: 566, w: 80, act: (s) => (s.flags.rodsSolved ? say('self', 'rods.done') : [...(has(s, 'tried-rods') ? [] : say('self', 'rods.help')), { t: 'puzzle', id: 'rods' }]) },
    way('tunnelDoor', 720, 'tunnel', 62, 1, (s) => s.chapter >= 4, say('self', 'tunnelDoor.shut')),
  ],
};

/** Choice 8, then H14, MIRROR: five people stand behind the player, in the glass only. */
export const afterRods: Action[] = [
  flag('rodsSolved', true), clue('rods'), sfx('rods'), wait(1600), ...say('eva', 'rods.steady', 'rods.spare'),
  pick('air.choice',
    ['air.give', [flag('m07', 'air'), sfx('powerdown'), ...say('eva', 'air.give')]],
    ['air.keep', [flag('m07', 'kept'), ...say('eva', 'air.keep')]]),
  { t: 'autosave' }, wait(700), fx('hush'), fx('look:glass'), fx('pic:reactor_mirror'), wait(3600),
  mark('h14'), ...say('self', 'h14.five', 'h14.turn'), fx('look:player'), fx('pic'), wait(1400), { t: 'reality', n: -15 }, mind(-5),
  ...say('self', 'h14.in'), ...say('eva', 'h14.everyone'), wait(1500), ...nextChapter(4, 'reactor', 620, 1),
];

export const ROOMS3 = { lab, memTham, memIlse, memNoor, memSora, memDom, reactor };
export const CLUES3 = ['barTham', 'lots', 'cups', 'voice', 'callsign', 'order', 'rods'];
export const USE3: Record<string, string> = { core: 'tried-order', rods: 'tried-rods', glass: 'saw-glass' };
export function goal3(s: GameState): string {
  if (!has(s, 'lab-in')) return 'lab';
  if (!s.flags['mem-tham']) return 'thamChair';
  if (['ilse', 'noor', 'dom'].some((c) => !s.flags[`mem-${c}`])) return 'chairs';
  if (!s.flags.orderSolved) return 'order';
  return has(s, 'reactor-in') ? 'rods' : 'reactor';
}
