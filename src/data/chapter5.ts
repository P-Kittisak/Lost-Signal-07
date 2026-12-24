// Chapter 05: the command centre, the escape bay, and every way out.
import type { Action } from '../core/engine';
import type { GameState } from '../core/state';
import { echoes, lockTalk, sendTalk, whoTalk, windowTalk } from './decision';
import { clue, flag, fx, has, mark, mind, say, sfx, side, syncPoint, wait, way, go, type Room } from './kit';

const command: Room = {
  width: 960, min: 40, max: 918,
  pic: () => 'command', lamps: () => [side(48, true), side(136, true), side(912, true)],
  zones: [{
    // H17, MIRROR: the rescuers have only the player's own words
    id: 'c5-start', x0: 0, x1: 960, auto: true, once: true,
    act: (s) => [sfx('radio'), ...say('radio', 'c4.radio', ...echoes(s)), ...say('self', 'h17.mine'), mark('h17'), { t: 'reality', n: -10 }, mind(-5), ...say('eva', 'h17.eva'), ...say('self', 'h17.friend'), { t: 'autosave' }],
  }],
  hotspots: [
    way('commandBack', 48, 'deck', 694, -1),
    { id: 'lift', x: 136, w: 60, act: () => [sfx('hatch'), go('medbay', 690, -1)] },
    {
      id: 'count', x: 256, w: 80,
      act: (s) => [...say('none', 'count.look'), clue('count'), ...(has(s, 'saw-count') ? [] : [...say('self', 'count.sixth'), ...say('eva', 'count.you')])],
    },
    syncPoint('cnode', 366),
    { id: 'askEva', x: 440, w: 50, when: (s) => !!s.flags.waveSolved, act: () => [...say('eva', 'who.ask'), whoTalk(), { t: 'autosave' }] },
    { id: 'console', x: 530, w: 80, act: (s) => (s.flags.waveSolved ? sendTalk() : [...(has(s, 'tried-wave') ? [] : say('self', 'console.help')), { t: 'puzzle', id: 'wave' }]) },
    { id: 'radio', x: 640, w: 60, act: (s) => [sfx('radio'), ...say('radio', 'c4.radio', ...echoes(s))] },
    { id: 'lookout', x: 770, w: 100, act: windowTalk },
    way('bayDoor', 912, 'bay', 62, 1),
  ],
};
export const afterWave: Action[] = [
  flag('waveSolved', true), clue('dontcome'), fx('hush'), wait(700), sfx('yama'), wait(3000), ...say('voice', 'wave.dont'), ...say('self', 'wave.me', 'wave.sent'), ...say('eva', 'wave.eva'), wait(1400), ...say('eva', 'who.ask'), whoTalk(), ...say('eva', 'wave.where'), { t: 'autosave' },
];

const bay: Room = {
  width: 480, min: 40, max: 440,
  pic: () => 'bay', lamps: () => [side(48, true)],
  zones: [{ id: 'bay-in', x0: 90, x1: 480, once: true, act: () => [...say('self', 'bay.pod'), ...say('eva', 'bay.eva')] }],
  hotspots: [
    way('bayBack', 48, 'command', 890, -1),
    { id: 'pod', x: 190, w: 70, act: () => say('self', 'pod.empty') },
    { id: 'airlock', x: 366, w: 90, act: lockTalk },
  ],
};
export const ROOMS5 = { command, bay };
export const CLUES5 = ['count', 'dontcome'];
export const USE5: Record<string, string> = { console: 'tried-wave', count: 'saw-count' };
export const goal5 = (s: GameState) => (s.flags.waveSolved ? 'decide' : 'wave');
