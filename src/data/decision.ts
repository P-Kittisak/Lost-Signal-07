// Where the game can end. Nothing here is saved, so the last automatic save is always the moment before.
import type { Action } from '../core/engine';
import type { GameState } from '../core/state';
import { flag, fx, go, mirrors, pick, say, sfx, syncs, wait } from './kit';
import { CHAIRS } from './crew';

export const solved = (s: GameState) => s.chapter === 5 && !!s.flags.waveSolved;
export const allHeard = (s: GameState) => CHAIRS.every((c) => s.flags[`mem-${c}`]);
export const canAccept = (s: GameState) => solved(s) && allHeard(s) && s.flags.who !== 'tham';
export const canAwake = (s: GameState) => solved(s) && (syncs(s) >= 5 || !!s.flags.coreLog);
export const canObserve = (s: GameState) => solved(s) && (mirrors(s) >= 4 || (mirrors(s) >= 3 && s.flags.after5 === 'ask'));
/** The player's own words, as the rescuers give them back. */
export const echoes = (s: GameState) => [`msg.${s.flags.msg && s.flags.msg !== 'none' ? s.flags.msg : 'quiet'}`, `echo.after.${s.flags.after5 ?? 'forgot'}`, `echo.dom.${s.flags.dom ?? 'silent'}`];

const over = flag('over', true);

const ACCEPTANCE: Action[] = [
  over, ...say('self', 'acc.names', 'acc.not'), ...say('eva', 'acc.next'), ...say('self', 'acc.know'), ...say('eva', 'acc.nobody'), ...say('self', 'acc.enough'), wait(1500),
  sfx('powerdown'), fx('hush'), fx('pic:command_dark'), wait(2600), ...say('voice', 'wave.dont'), sfx('yama'), wait(3200), ...say('eva', 'acc.sent'), wait(2200), ...say('eva', 'acc.name'), ...say('self', 'acc.later'), { t: 'end', id: 'acceptance' },
];
const AWAKENING: Action[] = [
  over, ...say('eva', 'awk.wall'), ...say('self', 'awk.open'), sfx('sync'), fx('hush'), fx('white'), wait(1500), fx('pic:command_dark'), ...say('mIlse', 'awk.ilse'), ...say('mNoor', 'awk.noor'), ...say('mSora', 'awk.sora'), ...say('mTham', 'awk.tham'), ...say('mDom', 'awk.dom'),
  ...say('self', 'awk.we'), ...say('eva', 'awk.eva'), sfx('yama'), fx('white'), wait(3200), ...say('none', 'awk.clock'), { t: 'end', id: 'awakening' },
];
export const sendTalk = (): Action[] => [pick('send.choice',
  ['send.warn', [{ t: 'do', id: 'warn', act: (s) => (s.flags.who === 'tham' ? say('self', 'send.tham') : !allHeard(s) ? say('self', 'send.chairs') : ACCEPTANCE) }]],
  ['send.self', [{ t: 'do', id: 'self', act: (s) => (canAwake(s) ? AWAKENING : say('self', 'send.core')) }]],
  ['send.cancel', []])];

export const whoTalk = (): Action => pick('who.choice',
  ['who.tham', [flag('who', 'tham'), ...say('eva', 'who.tham.eva')]],
  ['who.new', [flag('who', 'new'), ...say('eva', 'who.new.eva')]],
  ['who.unknown', [flag('who', 'unknown'), ...say('eva', 'who.unknown.eva')]]);

/** The MNEMOS by the bed: only someone who insists on being Tham is offered this. */
export const bedside = (s: GameState): Action[] => (!solved(s) || s.flags.who !== 'tham' ? [] : [
  ...say('eva', 'den.offer'), pick('den.choice',
    ['den.yes', [over, ...say('self', 'den.all'), ...say('eva', 'den.asked'), sfx('sync'), fx('black'), wait(2600), fx('pic:denial'), fx('eyes'), wait(2200), ...say('mIlse', 'den.coffee'), sfx('knock2'), wait(1300), ...say('mDom', 'den.again'), ...say('self', 'den.dream', 'den.never'), ...say('mNoor', 'den.sleep'), wait(900), ...say('none', 'den.clock'), { t: 'end', id: 'denial' }]],
    ['den.no', []]),
]);

export const bedTalk = (s: GameState): Action[] => (!solved(s) ? say('self', 'bed1') : [
  ...say('self', 'loop.bed'), pick('loop.choice',
    ['loop.lie', [over, flag('last', 'sleep'), ...say('eva', 'loop.sure'), ...say('self', 'loop.tape'), fx('black'), sfx('breath'), wait(3200), sfx('knock37'), wait(4600), { t: 'cycle' }, ...say('eva', 'intro.awake', 'intro.body'), ...say('self', 'intro.who'), sfx('tape'), wait(900), ...say('rec', s.flags.msg && s.flags.msg !== 'none' ? `msg.${s.flags.msg}` : 'loop.word'), ...say('none', 'die.band'), { t: 'end', id: 'loop' }]],
    ['loop.up', []]),
]);

/** In the last chapter the lift goes straight back up to the command centre. */
export const liftTalk = (): Action[] => [pick('lift.choice', ['lift.up', [sfx('hatch'), go('command', 148)]], ['lift.walk', [sfx('door'), go('corridor', 62)]], ['lift.stay', []])];

export const lockTalk = (s: GameState): Action[] => [
  ...say('radio', 'res.outside'), ...say('eva', 'res.nobody'), pick('res.choice',
    ['res.open', [over, sfx('airlock'), wait(2600), fx('hush'), fx('white'), fx('pic:bay_open'), wait(1800), ...say('radio', ...echoes(s)), ...say('self', 'res.faces', 'res.mine'), ...say('radio', 'res.come'), wait(1500), { t: 'end', id: 'rescue' }]],
    ['res.shut', []]),
];

export const windowTalk = (s: GameState): Action[] => (!canObserve(s) ? say('self', solved(s) ? 'obs.almost' : 'obs.window') : [
  ...say('self', 'obs.window', 'obs.side'), pick('obs.choice',
    ['obs.turn', [over, fx('hush'), wait(1200), fx('turn'), wait(1800), ...say('self', 'obs.there', 'obs.left'), ...say('eva', 'obs.whom'), wait(1500), ...say('self', 'obs.you'), wait(1500), fx('away'), wait(5200), ...say('self', 'obs.walk'), wait(1200), { t: 'end', id: 'observer' }]],
    ['obs.no', []]),
]);
