// Chapter 02: the hall of cabins, the galley and the five crew.
import type { Action, Trigger } from '../core/engine';
import type { GameState } from '../core/state';
import { add, clue, flag, fx, go, has, knocking, mind, nextChapter, owns, pick, say, sfx, side, syncPoint, wait, way, type Hotspot, type Lamp, type Room } from './kit';

const cards = (s: GameState) => ['card1', 'card2', 'card3'].filter((c) => owns(s, c)).length;
const lamp = (x: number, on: boolean): Lamp => ({ x: x - 10, y: 87, w: 20, color: on ? 'cyan' : 'red' });
const DOOR = [168, 298, 428, 558, 846];

/** Questions about the body before this one. EVA answers all of them, and none of it helps. */
const ask106 = (): Action => ({
  t: 'do', id: 'ask106', act: () => [pick('ask106.choice',
    ['ask106.who', [...say('eva', 'ask106.who'), ask106()]],
    ['ask106.how', [...say('eva', 'ask106.how'), ask106()]],
    ['ask106.face', [...say('eva', 'ask106.face'), ask106()]],
    ['ask106.enough', []])],
});

/** Locked from the inside. It opens for the one whose memory is in front. */
const cabin = (n: 1 | 2 | 3): Hotspot => ({
  id: `door${n}`, x: DOOR[n - 1], w: 60,
  act: (s) => [
    // MEMORY: below 40 the wrong name is on the door, until the second look
    ...(s.stability < 40 ? say('self', 'door.swap') : []),
    ...(s.flags[`open${n}`] ? [sfx('door'), go(`room${n}`, 62)] : [sfx('locked'), ...say('self', `door${n}`)]),
  ],
});

const askDoor4 = (): Action => pick('door4.choice',
  ['door4.ask', [flag('open4', 'ask'), add('trust', 1), ...say('eva', 'door4.ask'), sfx('unlock'), go('room4', 62)]],
  ['door4.bypass', [flag('open4', 'bypass'), add('trust', -1), sfx('powerdown'), wait(900), ...say('eva', 'door4.bypass'), go('room4', 62)]],
  ['door4.leave', say('eva', 'door4.leave')]);

const hall: Room = {
  width: 1152, min: 40, max: 1108,
  pic: (s) => (s.chapter === 2 && !owns(s, 'card1') ? 'hall_body' : 'hall'), tint: () => 0xb4c2d6,
  lamps: (s) => [lamp(DOOR[0], !!s.flags.open1), lamp(DOOR[1], !!s.flags.open2), lamp(DOOR[2], !!s.flags.open3), ...(s.flags.open4 ? [lamp(DOOR[3], true)] : []), lamp(DOOR[4], !!s.flags.open5), side(1082, true)],
  zones: [
    {
      id: 'c2-start', x0: 0, x1: 1152, auto: true, once: true, when: (s) => s.chapter === 2,
      act: (s) => [sfx('tape'), ...say('rec', 'c2.rec1', 'c2.rec2'), sfx('tapeStop'), wait(700), ...knocking(s), ...say('self', 'c2.five'), ...say('eva', 'c2.please'), ...say('self', 'c2.why'), ...say('eva', 'c2.nobody'), { t: 'autosave' }],
    },
    {
      // H8, ECHO: body 106 has been carried away. The rail in the ceiling still trembles.
      id: 'h8', x0: 0, x1: 1152, auto: true, once: true, when: (s) => s.chapter === 2 && owns(s, 'card1'),
      act: () => [fx('hush'), sfx('rail'), wait(2600), ...say('self', 'h8.gone', 'h8.floor'), mind(-5), ...say('eva', 'h8.others'), ...say('self', 'h8.which')],
    },
    {
      id: 'message', x0: 0, x1: 1152, auto: true, once: true, when: (s) => s.chapter === 2 && cards(s) === 3,
      act: () => [
        ...say('self', 'message.idea'),
        pick('message.choice',
          ['message.dont', [flag('msg', 'dont'), add('trust', -1), sfx('tape'), ...say('self', 'msg.dont'), sfx('tapeStop'), ...say('eva', 'message.dont.eva')]],
          ['message.trust', [flag('msg', 'trust'), add('trust', 1), sfx('tape'), ...say('self', 'msg.trust'), sfx('tapeStop'), ...say('eva', 'message.trust.eva')]],
          ['message.first', [flag('msg', 'first'), sfx('tape'), ...say('self', 'msg.first'), sfx('tapeStop')]],
          ['message.none', [flag('msg', 'none'), ...say('self', 'message.none.self')]]),
        { t: 'autosave' },
      ],
    },
    {
      id: 'c3-start', x0: 0, x1: 1152, auto: true, once: true, when: (s) => s.chapter === 3,
      act: () => [...say('self', 'c3.killer', 'c3.why'), ...say('eva', 'c3.lab')],
    },
  ],
  hotspots: [
    way('hallBack', 44, 'life', 580, -1, undefined, [], 'hatch'),
    cabin(1), cabin(2), cabin(3),
    { id: 'door4', x: DOOR[3], w: 60, act: (s) => (s.flags.open4 ? [sfx('door'), go('room4', 62)] : !owns(s, 'card1') ? say('self', 'door4') : [...say('self', 'door4.mine'), ...say('eva', 'door4.eva'), askDoor4()]) },
    { id: 'gauge', x: 640, w: 40, act: () => say('none', 'gauge.zero') },
    { id: 'other', x: 800, w: 44, when: (s) => s.chapter === 2 && !owns(s, 'card1'), act: () => [ask106()] },
    {
      id: 'door5', x: DOOR[4], w: 44,
      act: (s) => (s.flags.open5 ? [sfx('door'), go('room5', 62)] : cards(s) < 3 ? say('none', 'door5.bar', 'door5.palm') : [...(has(s, 'tried-palm') ? [] : say('eva', 'door5.last')), { t: 'puzzle', id: 'palm' }]),
    },
    way('galleyDoor', 1082, 'galley', 62, 1),
  ],
};

export const afterPalm: Action[] = [flag('open5', true), sfx('unlock'), wait(1200), ...say('none', 'palm.green'), ...say('self', 'palm.mine'), go('room5', 62)];

const galley: Room = {
  width: 768, min: 40, max: 726,
  pic: () => 'galley', lamps: (s) => [side(48, true), side(712, s.chapter >= 3)],
  zones: [{ id: 'galley-in', x0: 0, x1: 768, auto: true, once: true, act: () => [...say('self', 'galley.cups'), ...say('eva', 'galley.eva'), { t: 'autosave' }] }],
  hotspots: [
    way('galleyBack', 48, 'hall', 1064, -1),
    syncPoint('gnode', 128),
    { id: 'table', x: 330, w: 130, act: (s) => (s.flags.open1 ? say('self', 'table.done') : [...(has(s, 'tried-seats') ? [] : say('self', 'table.help')), { t: 'puzzle', id: 'seats' }]) },
    { id: 'pills', x: 508, w: 60, act: (s) => (s.flags.open2 ? say('self', 'pills.done') : !owns(s, 'card1') ? say('self', 'pills.later') : [...(has(s, 'tried-doses') ? [] : say('self', 'pills.help')), { t: 'puzzle', id: 'doses' }]) },
    { id: 'headset', x: 604, w: 60, act: (s) => (s.flags.open3 ? say('self', 'headset.done') : !owns(s, 'card1') ? say('self', 'headset.later') : [...(has(s, 'tried-bands') ? [] : say('self', 'headset.help')), { t: 'puzzle', id: 'bands' }]) },
    way('labDoor', 712, 'lab', 62, 1, (s) => s.chapter >= 3, say('eva', 'lab.shut')),
  ],
};

/** H7, MEMORY: for a moment every seat is taken. */
export const afterSeats: Action[] = [
  flag('open1', true), clue('dents'), fx('hush'), fx('pic:galley_full'), wait(4200), ...say('self', 'h7.full'), fx('pic'), wait(900), ...say('self', 'h7.empty'), mind(-5),
  ...say('eva', 'h7.captain'), ...say('self', 'h7.what'), ...say('eva', 'h7.door'), sfx('unlock'), { t: 'autosave' },
];
export const afterDoses: Action[] = [
  flag('open2', true), clue('tray'), sfx('pill'), wait(600), ...say('self', 'doses.three', 'doses.two'), ...say('eva', 'doses.noor'), sfx('unlock'), ...say('self', 'doses.open'), { t: 'autosave' },
];
export const afterBands: Action[] = [
  flag('open3', true), clue('man'), wait(700), sfx('ma'), wait(2600), ...say('voice', 'bands.come'), ...say('self', 'bands.man'), ...say('eva', 'bands.sora'), sfx('unlock'), ...say('self', 'bands.open'), { t: 'autosave' },
];

const cabinRoom = (n: 1 | 2 | 3 | 4 | 5, more: Partial<Room>): Room => ({
  width: 480, min: 40, max: 440, pic: () => `room${n}`, lamps: () => [side(48, true)], zones: [], ...more,
  hotspots: [way(`room${n}Back`, 48, 'hall', DOOR[n - 1], 1), ...(more.hotspots ?? [])],
});

const room1 = cabinRoom(1, {
  hotspots: [
    { id: 'ilse', x: 230, w: 90, act: () => [...say('self', 'ilse.look', 'ilse.hands'), flag('truth-ilse', true)] },
    {
      id: 'captainLog', x: 380, w: 60,
      act: (s) => [sfx('page'), ...say('mIlse', 'ilse.log1', 'ilse.log2'), clue('vote'), ...(owns(s, 'card1') ? [] : [...say('self', 'ilse.voted'), ...say('eva', 'ilse.cannot'), { t: 'item', id: 'card1' } as Action, sfx('item'), ...say('none', 'ilse.card'), { t: 'autosave' } as Action])],
    },
  ],
});

const room2 = cabinRoom(2, {
  hotspots: [
    { id: 'noorNote', x: 160, w: 56, act: () => [sfx('page'), ...say('mNoor', 'noor.note'), clue('m07'), ...say('self', 'noor.even')] },
    {
      // H9, MIRROR: she is at work in there, with the lights on. The player is not.
      id: 'mirror', x: 262, w: 60,
      act: (s) => (has(s, 'h9') ? say('self', 'mirror.again') : [fx('hush'), { t: 'doc', id: 'mirror' }, ...say('self', 'mirror.noor', 'mirror.me'), mind(-5), { t: 'reality', n: -10 }, ...say('eva', 'mirror.eva')]),
    },
    {
      id: 'noor', x: 380, w: 90,
      act: (s) => [...say('self', 'noor.look'), flag('truth-noor', true), ...(owns(s, 'card2') ? [] : [{ t: 'item', id: 'card2' } as Action, sfx('item'), ...say('none', 'noor.card'), ...say('eva', 'noor.eva'), { t: 'autosave' } as Action])],
    },
  ],
});

const room3 = cabinRoom(3, {
  air: 75,
  zones: [
    { id: 'air-warn', x0: 0, x1: 480, auto: true, once: true, act: () => [...say('eva', 'air.warn'), ...say('self', 'air.quiet')] },
    {
      // H10, MEMORY: no sound can come in here
      id: 'h10', x0: 210, x1: 480, once: true, when: (s) => s.flags.dom !== 'sorry',
      act: (s) => [...knocking(s), ...say('self', 'h10.hear'), mind(-5)],
    },
  ],
  hotspots: [
    { id: 'days', x: 158, w: 56, act: () => [...say('none', 'days.look'), clue('days'), ...say('self', 'days.years'), ...say('eva', 'days.eva')] },
    {
      id: 'soraFile', x: 268, w: 60,
      act: (s) => (s.flags.file === 'deleted' ? say('self', 'soraFile.gap') : [sfx('tape'), wait(700), sfx('knock2far'), ...say('file', 'soraFile.voice'), ...say('self', 'soraFile.who')]),
    },
    {
      id: 'sora', x: 384, w: 90,
      act: (s) => [...say('self', 'sora.look'), ...say('mSora', 'sora.note'), flag('truth-sora', true), ...(owns(s, 'card3') ? [] : [{ t: 'item', id: 'card3' } as Action, sfx('item'), ...say('none', 'sora.card'), { t: 'autosave' } as Action])],
    },
  ],
});

/** Out of air. The next body wakes with everything but the last minute. */
export const SUFFOCATE: Trigger = {
  id: 'suffocate',
  act: (s) => [
    fx('black'), sfx('breath'), wait(3200), sfx('knock37'), wait(4600), { t: 'cycle' }, add('deaths', 1),
    ...say('eva', 'die.awake', 'die.almost'), ...say('none', 'die.band'), ...say('self', 'die.way'), go('hall', DOOR[2]),
    sfx('tape'), ...say('rec', s.flags.msg && s.flags.msg !== 'none' ? `msg.${s.flags.msg}` : 'die.tape'), sfx('tapeStop'), ...say('self', 'die.mine'), { t: 'autosave' },
  ],
};

const room4 = cabinRoom(4, {
  pic: (s) => (s.flags.open4 === 'bypass' ? 'room4_dark' : 'room4'), who: (s) => (s.flags.open4 === 'bypass' ? 'player_dark' : 'player_normal'),
  zones: [{ id: 'room4-in', x0: 90, x1: 480, once: true, act: (s) => [...say('self', 'room4.bed'), ...(s.flags.open4 === 'ask' ? say('eva', 'room4.eva') : [])] }],
  hotspots: [
    {
      // H11, ECHO: the bodies before this one did it, one after another
      id: 'photo', x: 186, w: 60,
      act: (s) => [{ t: 'doc', id: 'photo' }, ...say('self', 'photo.faces', 'photo.me'), ...(has(s, 'saw-photo') ? [] : [mind(-10), clue('photo')])],
    },
    {
      id: 'writing', x: 306, w: 120,
      act: (s) => [...say('self', 'writing.same', 'writing.mine'), ...(s.flags.open4 === 'bypass' ? say('none', 'writing.glow') : say('eva', 'writing.eva')), flag('writing', true)],
    },
  ],
});

/** Behind the bar. H12, MEMORY: for a moment the player stands on the other side of the door. */
const room5 = cabinRoom(5, {
  zones: [{
    id: 'h12', x0: 0, x1: 480, auto: true, once: true, when: (s) => s.chapter === 2,
    act: () => [
      fx('hush'), wait(1500), ...say('self', 'h12.dents'), clue('fists'), fx('look:dom'), wait(2200), ...say('self', 'h12.him'), flag('truth-dom', true), fx('look:player'), wait(900),
      fx('pic:room5_mem'), fx('as:dom'), sfx('pound'), wait(1700), sfx('pound'), wait(1500), { t: 'doc', id: 'window5' }, sfx('bar'), wait(1500),
      fx('as'), fx('pic'), wait(1200), mind(-15), ...say('self', 'h12.back', 'h12.who'), ...say('eva', 'h12.tham'), wait(1300), ...say('self', 'h12.me'), wait(4000), ...say('eva', 'h12.not'),
      pick('after5.choice',
        ['after5.killed', [flag('after5', 'killed'), ...say('eva', 'after5.killed')]],
        ['after5.forgot', [flag('after5', 'forgot'), ...say('eva', 'after5.forgot')]],
        ['after5.ask', [flag('after5', 'ask'), wait(1800), ...say('eva', 'after5.ask')]]),
      ...say('eva', 'c2.end'), wait(800), ...nextChapter(3, 'hall', 846, 1),
    ],
  }],
  hotspots: [
    { id: 'dents', x: 104, w: 40, act: () => say('self', 'h12.dents') },
    { id: 'dom', x: 356, w: 80, act: (s) => say('self', 'h12.him', ...(s.flags.dom === 'sorry' ? ['dom.quiet'] : [])) },
  ],
});

export const ROOMS2 = { hall, galley, room1, room2, room3, room4, room5 };
export const CLUES2 = ['dents', 'vote', 'tray', 'm07', 'man', 'days', 'photo', 'fists'];
export const USE2: Record<string, string> = { table: 'tried-seats', pills: 'tried-doses', headset: 'tried-bands', door5: 'tried-palm', mirror: 'h9', photo: 'saw-photo' };

export function goal2(s: GameState): string {
  if (!has(s, 'galley-in')) return 'galley';
  if (!s.flags.open1) return 'seats';
  if (!owns(s, 'card1')) return 'ilse';
  if (cards(s) === 3) return 'door5';
  if (s.flags.open2 && !owns(s, 'card2')) return 'noor';
  if (s.flags.open3 && !owns(s, 'card3')) return 'sora';
  return !s.flags.open2 ? 'doses' : 'bands';
}
