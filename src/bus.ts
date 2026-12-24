import mitt from './mitt';

/** One-way messages from the story to picture and sound. */
export const bus = mitt<{ sfx: string; fx: string; goto: { room: string; x: number; dir: 1 | -1 }; enter: void }>();
