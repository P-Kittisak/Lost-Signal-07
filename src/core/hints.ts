/** Seconds without getting anywhere before the first hint, and before the plainer one. */
export const HINT_AT = [180, 360];
/** Seconds spent on each goal or puzzle since the game was opened. */
export type Stuck = Record<string, number>;

/** Time counts for the goal, and also for the open puzzle when that is a different one. */
export function spend(stuck: Stuck, goal: string, puzzle: string | null, seconds: number): Stuck {
  const next = { ...stuck, [goal]: (stuck[goal] ?? 0) + seconds };
  if (puzzle && puzzle !== goal) next[puzzle] = (stuck[puzzle] ?? 0) + seconds;
  return next;
}
/** How many of the `total` hints written for a topic may be read by now. */
export const hintsReady = (stuck: Stuck, topic: string, total: number) => Math.min(total, HINT_AT.filter((s) => (stuck[topic] ?? 0) >= s).length);
