import { Howl, Howler } from 'howler';
import { bus } from '../bus';
import type { RoomId } from '../core/state';
import { useStore } from '../store';

type Channel = 'music' | 'ambient' | 'sfx' | 'voice';
const path = (file: string) => `./assets/audio/${file}`;
const LEVEL: Record<string, number> = { breath: 0.8, dread: 0.7, step1: 0.35, step2: 0.35, step3: 0.35, step4: 0.35, whisper: 0.5, heartbeat: 0.5, item: 0.6, page: 0.6, locker: 0.6 };
const VOICE = new Set(['blip', 'blipSelf']);
const MUSIC: Partial<Record<RoomId, number>> = { life: 0.35, quarters: 0.55, hall: 0.3, room4: 0.4, room5: 0.55, reactor: 0.4, tunnel: 0.55, printer: 0.55, deck: 0.4, command: 0.3, bay: 0.45 };
/** Rooms that share a sound; the others have their own. */
const SOUND: Partial<Record<RoomId, string>> = { hall: 'quarters', room1: 'cabin', room2: 'cabin', room3: 'still', room4: 'cabin', room5: 'cabin', memTham: 'cabin', memIlse: 'cabin', memNoor: 'cabin', memSora: 'cabin', memDom: 'cabin', bay: 'command' };

const shots = new Map<string, Howl>();
const loops = new Map<string, { howl: Howl; channel: Channel; level: number }>();
let started = false;
let hushUntil = 0;
let held = false;

/** Nothing of the game is heard while the trailer plays. */
export function quiet(on: boolean) {
  held = on; Howler.mute(on || document.hidden);
  // comes back over a second instead of all at once
  const rise = (k: number) => { if (held) return; Howler.volume(useStore.getState().settings.master * k); if (k < 1) setTimeout(rise, 90, Math.min(1, k + 0.1)); };
  rise(0);
}

const gain = (c: Channel) => useStore.getState().settings[c];
const shot = (id: string) => { let h = shots.get(id); if (!h) { h = new Howl({ src: [path(`${id}.mp3`)] }); shots.set(id, h); } return h; };

export function play(id: string, volume = 1, pan = 0) {
  if (!started) return;
  const h = shot(id);
  const n = h.play();
  h.volume(volume * (LEVEL[id] ?? 1) * gain(VOICE.has(id) ? 'voice' : 'sfx'), n);
  if (pan) h.stereo(pan, n);
}

/** Fades one loop to a level; a level of 0 lets it go. */
function mix(id: string, channel: Channel, level: number, ms = 1800) {
  let l = loops.get(id);
  if (!l) {
    if (!level) return;
    l = { howl: new Howl({ src: [path(`${id}.wav`)], loop: true, volume: 0 }), channel, level };
    loops.set(id, l); l.howl.play();
  }
  l.level = level;
  const target = level * gain(channel) * (Date.now() < hushUntil && channel !== 'sfx' ? 0.08 : 1);
  l.howl.fade(l.howl.volume(), target, ms);
  if (!level) { loops.delete(id); const h = l.howl; setTimeout(() => h.unload(), ms + 200); }
}

function scenery(ms = 1800) {
  if (!started) return;
  const { screen, game, ended } = useStore.getState();
  const want: Record<string, [Channel, number]> = {};
  if (screen === 'end' && ['acceptance', 'denial', 'awakening'].includes(ended ?? '')) want.mus_memory = ['music', 0.9];
  else if (screen === 'menu' || screen === 'end') want.mus_menu = ['music', 0.8];
  if (screen === 'play') {
    want[`amb_${SOUND[game.room] ?? game.room}`] = ['ambient', 1];
    if (game.room.startsWith('mem')) want.mus_memory = ['music', 0.7];
    const drone = MUSIC[game.room]; if (drone) want.mus_drone = ['music', drone];
  }
  for (const id of [...loops.keys()]) if (!want[id]) mix(id, loops.get(id)!.channel, 0, ms);
  for (const [id, [channel, level]] of Object.entries(want)) mix(id, channel, level, ms);
}

/** Silence is part of the score: the rooms drop away for a few seconds. */
function hush(ms: number) {
  hushUntil = Date.now() + ms; scenery(900);
  setTimeout(() => { if (Date.now() >= hushUntil) scenery(4000); }, ms + 50);
}

// a mind that slips starts to hear things
function murmur() {
  const { screen, panel, game } = useStore.getState();
  if (screen === 'play' && !panel) {
    if (game.stability < 65) play('whisper', 0.35 + (65 - game.stability) / 60, Math.random() < 0.5 ? -0.8 : 0.8);
    if (game.stability < 45) { play('heartbeat'); setTimeout(() => play('heartbeat', 0.8), 950); }
  }
  setTimeout(murmur, 24000 + Math.random() * 26000);
}

/** Browsers allow sound only after the player has touched something. */
export function startAudio() {
  if (started) return;
  started = true;
  const apply = () => Howler.volume(useStore.getState().settings.master);
  apply(); scenery(2500); setTimeout(murmur, 30000);
  ['blip', 'blipSelf', 'click', 'step1', 'step2', 'step3', 'step4', 'knock37', 'breath'].forEach(shot);
  bus.on('sfx', (id) => play(id));
  bus.on('fx', (id) => { if (id === 'hush') hush(5200); if (id === 'reveal') { hush(9000); play('dread'); } if (id === 'black') hush(9000); });
  useStore.subscribe((s, p) => {
    if (s.settings !== p.settings) { apply(); scenery(150); }
    if (s.screen !== p.screen || s.game.room !== p.game.room || s.session !== p.session) scenery();
  });
  document.addEventListener('visibilitychange', () => Howler.mute(held || document.hidden));
}
