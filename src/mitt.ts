/** A very small typed event emitter. */
export default function mitt<Events extends Record<string, unknown>>() {
  const all = new Map<keyof Events, Set<(v: never) => void>>();
  return {
    on<K extends keyof Events>(type: K, fn: (v: Events[K]) => void) {
      if (!all.has(type)) all.set(type, new Set());
      all.get(type)!.add(fn as (v: never) => void);
      return () => { all.get(type)!.delete(fn as (v: never) => void); };
    },
    emit<K extends keyof Events>(type: K, v: Events[K]) { all.get(type)?.forEach((fn) => (fn as (x: Events[K]) => void)(v)); },
  };
}
