import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import th from './locales/th.json';
import ch2 from './locales/ch2.json';
import ch3 from './locales/ch3.json';
import ch4 from './locales/ch4.json';
import ch5 from './locales/ch5.json';
import more from './locales/more.json';
import type { GameState } from './core/state';

export type Lang = 'th' | 'en';

/** Keys such as "bed2" and "bed2.warm" live side by side, so every file is flattened first. */
export function flatten(o: object, prefix = ''): Record<string, string> {
  return Object.entries(o).reduce<Record<string, string>>((all, [k, v]) => (typeof v === 'string' ? { ...all, [prefix + k]: v } : { ...all, ...flatten(v, `${prefix}${k}.`) }), {});
}

/** From chapter 2 on, both languages stand side by side: group -> key -> [Thai, English]. */
type Pairs = Record<string, Record<string, string[]>>;
const side = (n: 0 | 1) => Object.fromEntries(([ch2, ch3, ch4, ch5, more] as Pairs[]).flatMap((file) => Object.entries(file).flatMap(([group, keys]) => Object.entries(keys).map(([k, v]) => [`${group}.${k}`, v[n]]))));
export const TEXT: Record<Lang, Record<string, string>> = { th: { ...flatten(th), ...side(0) }, en: { ...flatten(en), ...side(1) } };

void i18next.use(initReactI18next).init({
  resources: { th: { translation: TEXT.th }, en: { translation: TEXT.en } },
  lng: 'th', fallbackLng: 'en', keySeparator: false, nsSeparator: false, interpolation: { escapeValue: false }, initAsync: false,
});

/** Numbers the story mentions; they move on with every new body. */
export const bodyVars = (s: Pick<GameState, 'cycle' | 'born'>) => ({ cycle: s.cycle, prev: s.born - 1, prev2: s.born - 2, next: s.cycle + 1, days: (s.cycle * 10 + 1).toLocaleString('en-US') });
export default i18next;
