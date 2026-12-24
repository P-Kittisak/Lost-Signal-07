// Chapter 01: what is in each room and what happens there. The words are in src/locales.
// Every strange event is tagged ECHO, MEMORY or MIRROR (docs/STORY.md 1.6).
import type { Action, Trigger } from '../core/engine';
import type { GameState } from '../core/state';
import { bedside, bedTalk, liftTalk } from './decision';
import { flag, fx, has, mark, nextChapter, say, sfx, side, syncPoint, wait, type Hotspot, type Room } from './kit';

export const isDark = (s: GameState) => s.flags.power !== undefined && !String(s.flags.power).includes('light');

export const INTRO: Trigger = {
  id: 'intro', once: true,
  act: () => [
    fx('black'), sfx('breath'), wait(2600), sfx('knock37'), wait(4600), fx('eyes'), wait(1800),
    ...say('eva', 'intro.awake', 'intro.body'),
    ...say('self', 'intro.who'),
    ...say('eva', 'intro.eva'),
    ...say('self', 'intro.others'),
    ...say('eva', 'intro.accident', 'intro.only'),
    ...say('self', 'intro.engineer'),
    ...say('eva', 'intro.band'),
    { t: 'evidence', id: 'band' },
    ...say('none', 'intro.number'),
    ...say('eva', 'intro.panel'),
    fx('stand'), wait(1300), { t: 'autosave' },
  ],
};

const medbay: Room = {
  width: 768, min: 44, max: 722,
  pic: (s) => (isDark(s) ? 'medbay_dark' : 'medbay_normal'), who: (s) => (isDark(s) ? 'player_dark' : 'player_normal'),
  lamps: (s) => (s.flags.power === undefined ? [] : [side(720, true)]),
  zones: [],
  hotspots: [
    { id: 'bed1', x: 96, w: 70, act: (s) => bedTalk(s) },
    { id: 'bed2', x: 262, w: 70, act: (s) => say('self', s.flags.power === 'scan' ? 'bed2.warm' : 'bed2') },
    {
      id: 'clock', x: 338, w: 44, mark: 63,
      act: () => [...say('self', 'clock'), ...say('eva', 'clock.eva'), ...say('self', 'clock.when'), ...say('eva', 'clock.longer')],
    },
    syncPoint('mnemos', 454, say('eva', 'mnemos.meet', 'mnemos.keep'), bedside),
    {
      id: 'locker', x: 562, w: 50,
      act: (s) => (s.items.includes('card') ? say('self', 'locker.empty') : [sfx('locker'), { t: 'item', id: 'card' }, ...say('self', 'locker.card')]),
    },
    {
      id: 'panel', x: 631, w: 40,
      act: (s) => (s.flags.power !== undefined ? say('self', 'panel.done') : [...(has(s, 'panel-help') ? [] : say('eva', 'panel.help')), { t: 'puzzle', id: 'power' }]),
    },
    {
      id: 'medDoor', x: 712, w: 60,
      act: (s) => (s.flags.power === undefined ? [sfx('locked'), ...say('self', 'door.dead')] : s.chapter === 5 ? liftTalk() : [sfx('door'), { t: 'goto', room: 'corridor', x: 62, dir: 1 }]),
    },
  ],
};

/** After the power puzzle. `on` lists what was left running next to the door. */
export function afterPower(on: string): Action[] {
  const air: Action[] = on.includes('vent') ? [] : [{ t: 'stability', n: -5 }];
  const lines: Record<string, Action[]> = {
    vent: [...say('eva', 'power.vent')],
    light: [...say('eva', 'power.light')],
    // H1, ECHO: the bed is empty, but the last body to lie there left its heat
    scan: [...say('eva', 'power.scan'), fx('look:scanner'), wait(2400), ...say('self', 'h1.see'), ...say('eva', 'h1.eva'), { t: 'stability', n: -5 }, fx('look:player')],
    none: [...say('eva', 'power.none')],
  };
  return [flag('power', on), sfx(on.includes('light') ? 'switch' : 'powerdown'), fx('flicker'), ...air, wait(900), ...lines[on], { t: 'autosave' }];
}

const corridor: Room = {
  width: 1152, min: 40, max: 1108,
  pic: (s) => (s.flags.codeSolved ? 'corridor_window' : 'corridor'), lamps: (s) => (s.flags.codeSolved ? [side(1082, true)] : []),
  zones: [
    {
      // H4, MIRROR: one window too many, and another ship with its lights on
      id: 'h4', x0: 150, x1: 390, once: true, when: (s) => s.flags.codeSolved === true,
      act: () => [fx('hush'), wait(700), ...say('self', 'h4.window', 'h4.ship'), { t: 'stability', n: -5 }, ...say('eva', 'h4.eva')],
    },
  ],
  hotspots: [
    { id: 'corridorBack', x: 48, w: 50, act: () => [sfx('door'), { t: 'add', id: 'backtracks', n: 1 }, { t: 'goto', room: 'medbay', x: 700, dir: -1 }] },
    { id: 'window', x: 268, w: 90, when: (s) => has(s, 'h4'), act: () => say('self', 'h4.again') },
    { id: 'cctv', x: 470, w: 110, act: (s) => say('self', ...(has(s, 'h3') ? ['cctv.after', 'cctv.keys'] : ['cctv.before'])) },
    {
      id: 'recorder', x: 770, w: 44,
      act: () => [sfx('tape'), ...say('tham', 'log.1', 'log.2', 'log.3'), { t: 'evidence', id: 'log' }],
    },
    {
      id: 'codeDoor', x: 1082, w: 70,
      act: (s) => (s.flags.codeSolved ? [sfx('door'), { t: 'goto', room: 'life', x: 60, dir: 1 }] : [{ t: 'puzzle', id: 'code' }]),
    },
  ],
};

/** H3, ECHO: footage of an earlier body on the same walk. The scene decides when they part ways. */
export const H3: Trigger = {
  id: 'h3', once: true,
  act: () => [fx('hush'), wait(1500), ...say('self', 'h3.me', 'h3.stopped'), { t: 'stability', n: -5 }],
};

export const afterCode: Action[] = [flag('codeSolved', true), sfx('unlock'), wait(500), ...say('self', 'code.open'), { t: 'autosave' }];

const life: Room = {
  width: 640, min: 40, max: 604,
  pic: () => 'life', lamps: (s) => (s.flags.valvesSolved ? [{ x: 585, y: 77, w: 25, color: 'cyan' }] : []),
  zones: [
    { id: 'life-hello', x0: 90, x1: 640, once: true, act: () => say('eva', 'life.sooner') },
    {
      id: 'file-ask', x0: 235, x1: 640, once: true,
      act: () => [
        ...say('eva', 'file.ask'), ...say('self', 'file.why'), ...say('eva', 'file.cannot'),
        { t: 'evidence', id: 'file' },
        {
          t: 'choice', key: 'file.choice', options: [
            { key: 'file.delete', act: [flag('file', 'deleted'), { t: 'add', id: 'trust', n: 2 }, sfx('delete'), ...say('eva', 'file.thanks')] },
            { key: 'file.keep', act: [flag('file', 'kept'), { t: 'add', id: 'trust', n: -1 }, ...say('eva', 'file.kept')] },
            { key: 'file.lie', act: [flag('file', 'lied'), { t: 'add', id: 'trust', n: -1 }, ...say('eva', 'file.thanks'), wait(1400), ...say('eva', 'file.told')] },
          ],
        },
        { t: 'autosave' },
      ],
    },
  ],
  hotspots: [
    { id: 'lifeBack', x: 40, w: 46, act: () => [sfx('door'), { t: 'add', id: 'backtracks', n: 1 }, { t: 'goto', room: 'corridor', x: 1070, dir: -1 }] },
    {
      id: 'graph', x: 160, w: 90,
      act: (s) => (has(s, 'saw-graph') ? say('none', 'graph.look') : [...say('none', 'graph.look'), { t: 'evidence', id: 'graph' }, ...say('self', 'graph.what'), ...say('eva', 'graph.dont'), ...say('self', 'graph.why'), ...say('eva', 'graph.count')]),
    },
    { id: 'terminal', x: 290, w: 50, act: (s) => say('self', s.flags.file === 'deleted' ? 'terminal.empty' : 'terminal.file') },
    syncPoint('node', 385),
    {
      id: 'valves', x: 492, w: 90, when: (s) => has(s, 'file-ask'),
      act: (s) => (s.flags.valvesSolved ? say('self', 'valves.done') : [...(has(s, 'valves-help') ? [] : say('eva', 'valves.help')), { t: 'puzzle', id: 'valves' }]),
    },
    {
      id: 'hatch', x: 594, w: 50,
      act: (s) => (s.flags.valvesSolved ? [sfx('hatch'), { t: 'goto', room: s.chapter === 1 ? 'quarters' : 'hall', x: 60, dir: 1 }] : [sfx('locked'), ...say('self', 'hatch.shut')]),
    },
  ],
};

export const afterValves: Action[] = [flag('valvesSolved', true), sfx('hatch'), wait(700), ...say('self', 'valves.open'), ...say('eva', 'valves.eva'), { t: 'autosave' }];
export const afterBurst: Action[] = [{ t: 'stability', n: -10 }, { t: 'add', id: 'bursts', n: 1 }];

const door = (n: number, x: number): Hotspot => ({ id: `door${n}`, x, w: 60, act: () => say('self', `door${n}`) });

/** The lamp comes back on over the body. */
const lit = (s: GameState) => has(s, 'lit') || s.evidence.includes('body');

const quarters: Room = {
  width: 960, min: 40, max: 800,
  pic: (s) => (lit(s) ? 'quarters_lit' : 'quarters_dark'), who: (s) => (lit(s) ? 'player_normal' : 'player_dark'), tint: (s) => (lit(s) ? 0xb4c2d6 : null),
  zones: [
    {
      // H5, MEMORY: Dominic's knocking. Nothing on the ship can measure it.
      id: 'h5', x0: 300, x1: 960, once: true,
      act: () => [sfx('knock37'), wait(4300), ...say('self', 'h5.someone'), { t: 'stability', n: -5 }, ...say('eva', 'h5.eva')],
    },
    {
      id: 'answer', x0: 668, x1: 960, once: true,
      act: () => [
        sfx('knock37'), wait(4300),
        {
          t: 'choice', key: 'knock.choice', options: [
            { key: 'knock.back', act: [flag('knock', 'answer'), fx('knock'), sfx('knock2'), wait(3200), sfx('knock2far'), wait(1800), ...say('self', 'knock.same')] },
            { key: 'knock.pass', act: [flag('knock', 'pass'), ...say('self', 'knock.walk')] },
            { key: 'knock.ask', act: [flag('knock', 'ask'), ...say('eva', 'knock.eva')] },
          ],
        },
      ],
    },
    {
      // H6, ECHO: the body before this one
      id: 'body', x0: 752, x1: 960, once: true,
      act: () => [
        fx('hush'), wait(1200), sfx('lamp'), fx('reveal'), mark('lit'), wait(3600),
        ...say('self', 'body.someone'),
        { t: 'doc', id: 'face' },
        fx('startle'), { t: 'stability', n: -15 }, { t: 'evidence', id: 'body' },
        ...say('self', 'body.me'), ...say('none', 'body.band', 'body.hand'),
        sfx('tape'), ...say('rec', 'rec.1', 'rec.2', 'rec.3', 'rec.4'),
        { t: 'if', test: (s) => Number(s.flags.bursts ?? 0) > 0, then: say('rec', 'rec.valveLate'), else: say('rec', 'rec.valve') },
        wait(1200), ...say('eva', 'body.eva'), ...say('self', 'body.name'), wait(1600), ...say('eva', 'body.sleep'),
        {
          t: 'choice', key: 'last.choice', options: [
            { key: 'last.go', act: [flag('last', 'go'), sfx('tapeStop'), ...say('self', 'last.go.self'), ...say('eva', 'last.go.eva'), wait(900), ...nextChapter(2, 'hall', 792)] },
            { key: 'last.sleep', act: [flag('last', 'sleep'), ...say('eva', 'last.sleep.eva'), fx('black'), sfx('breath'), wait(3200), sfx('knock37'), wait(4600), { t: 'cycle' }, ...say('eva', 'intro.awake'), ...say('none', 'last.sleep.band'), { t: 'end', id: 'loop' }] },
          ],
        },
      ],
    },
  ],
  hotspots: [
    { id: 'quartersBack', x: 44, w: 46, act: () => [sfx('hatch'), { t: 'add', id: 'backtracks', n: 1 }, { t: 'goto', room: 'life', x: 580, dir: -1 }] },
    door(1, 168), door(2, 298), door(3, 428), door(4, 558),
    { id: 'gauge', x: 640, w: 40, when: (s) => has(s, 'h5'), act: () => [...say('none', 'gauge.zero'), { t: 'evidence', id: 'gauge' }, ...say('self', 'gauge.but')] },
  ],
};

export const ROOMS1 = { medbay, corridor, life, quarters };

/** Small marks left after a hotspot is used the first time, so introductions are not repeated. */
export const FIRST_USE: Record<string, string> = { mnemos: 'met-mnemos', panel: 'panel-help', graph: 'saw-graph', valves: 'valves-help', codeDoor: 'tried-code' };

/** Reading the card (H2, MEMORY). `n` counts the looks. */
export function readCard(n: number): Action[] {
  return [{ t: 'doc', id: 'card' }, ...(n === 2 ? [...say('self', 'card.changed'), { t: 'evidence', id: 'card' } as Action] : n === 3 ? say('self', 'card.stays') : [])];
}

export const CLUES1 = ['band', 'card', 'log', 'graph', 'file', 'gauge', 'body'] as const;

export function goal1(s: GameState): 'power' | 'corridor' | 'code' | 'life' | 'valves' | 'quarters' | 'crew' {
  if (s.flags.power === undefined) return 'power';
  if (!s.flags.codeSolved) return has(s, 'tried-code') ? 'code' : 'corridor';
  if (!s.flags.valvesSolved) return has(s, 'file-ask') ? 'valves' : 'life';
  return s.room === 'quarters' ? 'crew' : 'quarters';
}
