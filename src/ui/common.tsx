import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../audio/audio';
import { listSaves, type Slot, type SlotInfo } from '../core/save';
import type { Lang } from '../i18n';
import { changeSettings, hintNow, openHint, useStore } from '../store';

export function Button({ children, onClick, primary, ...rest }: { children: ReactNode; onClick: () => void; primary?: boolean; disabled?: boolean; autoFocus?: boolean; className?: string; 'aria-label'?: string; 'aria-pressed'?: boolean }) {
  return <button type="button" {...rest} className={`btn ${primary ? 'primary' : ''} ${rest.className ?? ''}`} onClick={() => { play('click'); onClick(); }}>{children}</button>;
}

/** Appears once the player has been stuck for a while; see core/hints.ts. */
export function HintButton({ disabled }: { disabled?: boolean }) {
  const { t } = useTranslation(); const s = useStore(); const { topic, ready } = hintNow(s);
  return ready ? <Button className={`hintbtn ${(s.hintsRead[topic] ?? 0) < ready ? 'new' : ''}`} disabled={disabled} onClick={openHint}>{t('ui.hint')}<kbd>H</kbd></Button> : null;
}

/** A window over the game. Escape closes it, and Tab stays inside. */
export function Dialog({ title, children, onClose, wide, puzzle, hint = puzzle }: { title: string; children: ReactNode; onClose?: () => void; wide?: boolean; puzzle?: boolean; hint?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const box = ref.current!; const before = document.activeElement as HTMLElement | null;
    const all = () => [...box.querySelectorAll<HTMLElement>('button:not(:disabled), input, [tabindex="0"]')];
    if (!box.contains(document.activeElement)) (all().find((b) => !b.matches('.hintbtn')) ?? box).focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && close.current) { e.stopPropagation(); e.preventDefault(); close.current(); }
      if (e.key !== 'Tab') return;
      const list = all(); const i = list.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : i === list.length - 1 ? 0 : i + 1;
      e.preventDefault(); list[next]?.focus();
    };
    box.addEventListener('keydown', key);
    return () => { box.removeEventListener('keydown', key); before?.focus?.(); };
  }, []);
  return (
    <div className="veil">
      <div className={`dialog ${wide ? 'wide' : ''} ${puzzle ? 'puzzle' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref} tabIndex={-1}>
        <div className="top"><h2>{title}</h2>{hint && <HintButton />}</div>
        {children}
      </div>
    </div>
  );
}

const VOLUMES = ['master', 'music', 'ambient', 'sfx', 'voice'] as const;
export function SettingsForm() {
  const { t } = useTranslation();
  const s = useStore((x) => x.settings);
  return (
    <div className="settings">
      <fieldset className="langs">
        <legend>{t('set.language')}</legend>
        {(['th', 'en'] as Lang[]).map((l) => <Button key={l} aria-pressed={s.lang === l} onClick={() => changeSettings({ lang: l })}>{l === 'th' ? 'ไทย' : 'English'}</Button>)}
      </fieldset>
      {VOLUMES.map((v) => (
        <label key={v} className="slider"><span>{t(`set.${v}`)}</span>
          <input type="range" min={0} max={100} step={5} value={Math.round(s[v] * 100)} onChange={(e) => changeSettings({ [v]: Number(e.target.value) / 100 })} onPointerUp={() => play(v === 'voice' ? 'blip' : 'click')} />
          <output>{Math.round(s[v] * 100)}</output>
        </label>
      ))}
      {([['calm', 'flash'], ['hints', 'hints'], ['instant', 'text']] as const).map(([k, label]) => (
        <label key={k} className="check"><input type="checkbox" checked={s[k]} onChange={(e) => changeSettings({ [k]: e.target.checked })} /><span>{t(`set.${label}`)}</span></label>
      ))}
    </div>
  );
}

export function useSaves() {
  const [saves, setSaves] = useState<SlotInfo[] | null>(null);
  const reload = () => void listSaves().then(setSaves);
  useEffect(reload, []);
  return { saves, reload };
}

export function SlotList({ saves, pick, canPick }: { saves: SlotInfo[]; pick: (s: Slot) => void; canPick: (s: SlotInfo) => boolean }) {
  const { t, i18n } = useTranslation();
  return (
    <ul className="slots">
      {saves.map((s) => (
        <li key={s.slot}>
          <Button disabled={!canPick(s)} onClick={() => pick(s.slot)}>
            <strong>{s.slot === 'auto' ? t('ui.slotAuto') : t('ui.slot', { n: s.slot })}</strong>
            <span>{s.status === 'ok' ? `${t('ui.bodyNo', { cycle: s.state.cycle })} · ${new Date(s.at).toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' })}` : t(`ui.${s.status}`)}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}
