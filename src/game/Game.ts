import Phaser from 'phaser';
import { listen } from './input';
import { RoomScene } from './RoomScene';

export function createGame(parent: HTMLElement) {
  listen();
  return new Phaser.Game({
    type: Phaser.AUTO, parent, width: 480, height: 270, backgroundColor: '#05060b', pixelArt: true, roundPixels: true, banner: false,
    scale: { mode: Phaser.Scale.NONE }, audio: { noAudio: true }, input: { keyboard: false }, scene: [RoomScene],
  });
}

/**
 * Whole device pixels per game pixel, so every pixel stays square and sharp. Where that would waste
 * too much of the window it fills the window instead; on dense phone screens the unevenness cannot be seen.
 */
export function fitScale(w: number, h: number) {
  const d = devicePixelRatio || 1;
  const full = Math.min((innerWidth * d) / w, (innerHeight * d) / h);
  const whole = Math.max(1, Math.floor(full));
  return (whole / full < (d >= 2 ? 0.93 : 0.8) ? full : whole) / d;
}
