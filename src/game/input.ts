import { isBusy } from '../store';

/** What the player is holding, from keys and on-screen buttons alike. */
export const input = { left: false, right: false, use: false };
export const release = () => { input.left = input.right = input.use = false; };

const KEYS: Record<string, 'left' | 'right'> = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };

export function listen() {
  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    const k = KEYS[e.code];
    if (k && !isBusy()) input[k] = true;
    // the key that closes the last line of a talk must not also use what stands in front of the player
    if ((e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') && !e.repeat && !isBusy()) input.use = true;
  });
  addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) input[k] = false; });
  // a key let go in another window never reports back
  addEventListener('blur', release);
  addEventListener('resize', release);
  document.addEventListener('visibilitychange', release);
}
