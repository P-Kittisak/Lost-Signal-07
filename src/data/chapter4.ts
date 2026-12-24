// Chapter 04: the maintenance tunnel, the bodies before this one, and the other ship.
import type { Action } from '../core/engine';
import type { GameState } from '../core/state';
import { add, clue, flag, fx, go, has, mind, nextChapter, owns, pick, say, sfx, side, syncPoint, wait, way, type Room } from './kit';

/** EVA holds the arm still for someone it trusts, or for someone it has had to carry three times. */
export const armStill = (s: GameState) => Number(s.flags.trust ?? 0) >= 2 || Number(s.flags.carried ?? 0) >= 3;

const tunnel: Room = {
  width: 1344, min: 40, max: 1304,
  pic: () => 'tunnel', who: () => 'player_dark', lamps: () => [side(48, true), side(1292, true)],
  zones: [
    {
      id: 'tunnel-in', x0: 0, x1: 1344, auto: true, once: true,
      act: (s) => [...say('self', 'tunnel.rail'), ...(armStill(s) ? say('eva', 'tunnel.still') : say('eva', 'tunnel.wait')), { t: 'autosave' }],
    },
    { id: 'tunnel-stop', x0: 0, x1: 1344, auto: true, once: true, when: (s) => has(s, 'tunnel-in') && Number(s.flags.carried ?? 0) >= 3 && Number(s.flags.trust ?? 0) < 2, act: () => say('eva', 'tunnel.enough') },
  ],
  hotspots: [
    way('tunnelBack', 48, 'reactor', 700, -1),
    { id: 'marks', x: 620, w: 40, act: () => say('self', 'marks.count') },
    way('printerDoor', 1292, 'printer', 62, 1),
  ],
};

/** The arm has found the player. It means no harm, and it is very careful. */
export const CARRIED = {
  id: 'carried',
  act: (s: GameState): Action[] => [add('carried', 1), sfx('arm'), fx('black'), wait(1700), go('tunnel', 70), ...(Number(s.flags.carried ?? 0) === 0 ? [...say('self', 'carried.soft'), ...say('eva', 'carried.eva')] : [])],
};

const printer: Room = {
  width: 960, min: 40, max: 918,
  pic: (s) => (s.flags.tank === 'stop' ? 'printer_off' : 'printer'), lamps: (s) => [side(48, true), side(912, owns(s, 'key'))],
  zones: [
    { id: 'printer-in', x0: 130, x1: 960, once: true, act: () => [...say('self', 'printer.drawers', 'printer.long'), ...say('eva', 'printer.others'), mind(-5), { t: 'autosave' }] },
    {
      // H15, ECHO: the next body, half finished, has the rhythm already
      id: 'h15', x0: 490, x1: 960, once: true,
      act: () => [fx('hush'), sfx('glass37'), wait(4300), ...say('self', 'h15.tank'), mind(-5), ...say('eva', 'h15.eva')],
    },
  ],
  hotspots: [
    way('printerBack', 48, 'tunnel', 1270, -1),
    {
      id: 'drawers', x: 290, w: 190,
      act: (s) => (owns(s, 'key') ? say('self', 'drawers.done') : !has(s, 'saw-tham') ? say('self', 'drawers.look') : [...(has(s, 'tried-bodies') ? [] : [...say('self', 'drawers.key'), ...say('eva', 'drawers.eva')]), { t: 'puzzle', id: 'bodies' }]),
    },
    {
      id: 'tank', x: 516, w: 60,
      act: (s) => (s.flags.tank ? say('self', `tank.${s.flags.tank}`) : [...say('self', 'tank.half', s.flags.m07 === 'air' ? 'tank.slow' : 'tank.face'), ...say('eva', 'tank.eva'),
        pick('tank.choice',
          ['tank.stop', [flag('tank', 'stop'), sfx('powerdown'), fx('pic'), ...say('eva', 'tank.stop.eva')]],
          ['tank.leave', [flag('tank', 'leave'), ...say('eva', 'tank.leave.eva')]],
          ['tank.word', [flag('tank', 'word'), sfx('tape'), ...say('self', 'tank.word.self'), sfx('tapeStop'), ...say('eva', 'tank.word.eva')]]),
        { t: 'autosave' }]),
    },
    {
      id: 'realTham', x: 650, w: 60,
      act: (s) => (has(s, 'saw-tham') ? say('self', 'tham.again') : [
        fx('hush'), wait(900), ...say('self', 'tham.suit', 'tham.hand'), fx('startle'), clue('tham'), mind(-15), ...say('self', 'tham.dead'), ...say('eva', 'tham.when'), wait(1600),
        ...say('self', 'tham.who'), ...say('eva', 'tham.never'), wait(2200), ...say('self', 'tham.all'), ...say('eva', 'tham.keep'), { t: 'autosave' },
      ]),
    },
    { id: 'coreLog', x: 790, w: 56, act: () => [...say('none', 'coreLog.1', 'coreLog.2'), flag('coreLog', true), clue('coreLog'), ...say('self', 'coreLog.self')] },
    way('deckDoor', 912, 'deck', 62, 1, (s) => owns(s, 'key'), say('self', 'deckDoor.shut')),
  ],
};
export const afterBodies: Action[] = [{ t: 'item', id: 'key' }, sfx('locker'), clue('b31'), wait(600), ...say('self', 'bodies.31', 'bodies.wall'), ...say('eva', 'bodies.eva'), sfx('unlock'), { t: 'autosave' }];

const deck: Room = {
  width: 768, min: 40, max: 726,
  pic: (s) => (s.flags.lampsSolved ? 'deck_dark' : 'deck'), lamps: (s) => [side(48, true), side(720, s.chapter >= 5)],
  zones: [{ id: 'deck-in', x0: 100, x1: 768, once: true, act: () => [fx('hush'), wait(1300), ...say('self', 'deck.ship', 'deck.lit'), ...say('eva', 'deck.eva'), { t: 'autosave' }] }],
  hotspots: [
    way('deckBack', 48, 'printer', 890, -1),
    syncPoint('dnode', 132),
    {
      // H16, MIRROR: they wave before the player does
      id: 'wave', x: 262, w: 90, when: (s) => !s.flags.lampsSolved,
      act: (s) => (has(s, 'h16') ? say('self', 'wave.again') : [fx('hush'), ...say('self', 'wave.people'), { t: 'doc', id: 'ship' }, ...say('self', 'wave.before', 'wave.then'), fx('wave'), wait(1200), { t: 'reality', n: -10 }]),
    },
    { id: 'lampDesk', x: 440, w: 80, act: (s) => (s.flags.lampsSolved ? say('self', 'lampDesk.done') : [...(has(s, 'tried-lamps') ? [] : say('self', 'lampDesk.help')), { t: 'puzzle', id: 'lamps' }]) },
    way('commandDoor', 720, 'command', 62, 1, (s) => s.chapter >= 5, say('eva', 'commandDoor.shut')),
  ],
};
export const afterLamps: Action[] = [
  clue('mirrorship'), wait(900), fx('hush'), fx('pic:deck_dark'), flag('lampsSolved', true), sfx('powerdown'), wait(2600), ...say('self', 'lamps.out', 'lamps.why'), ...say('eva', 'lamps.eva'), wait(1200),
  { t: 'reality', n: -15 }, sfx('radio'), wait(1600), ...say('radio', 'c4.radio'), ...say('self', 'c4.answer'), wait(500), ...nextChapter(5, 'command', 62, 1),
];

export const ROOMS4 = { tunnel, printer, deck };
export const CLUES4 = ['tham', 'b31', 'coreLog', 'mirrorship'];
export const USE4: Record<string, string> = { drawers: 'tried-bodies', realTham: 'saw-tham', lampDesk: 'tried-lamps', wave: 'h16' };
export function goal4(s: GameState): string {
  if (!has(s, 'tunnel-in')) return 'tunnel';
  if (!has(s, 'printer-in')) return 'arm';
  if (!has(s, 'saw-tham')) return 'printer';
  if (!owns(s, 'key')) return 'bodies';
  return has(s, 'deck-in') ? 'lamps' : 'deck';
}
