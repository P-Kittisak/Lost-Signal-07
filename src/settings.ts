import type { Lang } from './i18n';

export interface Settings { lang: Lang; master: number; music: number; ambient: number; sfx: number; voice: number; calm: boolean; hints: boolean; instant: boolean }
const KEY = 'lost-signal-07.settings';

const defaults = (): Settings => ({
  lang: navigator.language?.toLowerCase().startsWith('th') || !navigator.language ? 'th' : 'en',
  master: 0.8, music: 0.7, ambient: 0.8, sfx: 0.9, voice: 0.6,
  calm: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false, hints: true, instant: false,
});

export function loadSettings(): Settings {
  const base = defaults();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    for (const k of Object.keys(base) as (keyof Settings)[]) if (typeof saved[k] === typeof base[k]) Object.assign(base, { [k]: saved[k] });
    if (base.lang !== 'th' && base.lang !== 'en') base.lang = 'th';
  } catch { /* unreadable or blocked: defaults are fine */ }
  return base;
}
export function storeSettings(s: Settings) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* not allowed to store */ } }
