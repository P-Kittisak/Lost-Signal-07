import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store';
import { Button, Dialog } from './common';

// older iPads only know the names with "webkit" in front
type Root = HTMLElement & { webkitRequestFullscreen?: () => void };
type Doc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
const doc = document as Doc; const root = document.documentElement as Root;

const isFull = () => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);
/** False on every iPhone: there a page cannot do this by itself. */
export const canFull = () => !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) && !!(root.requestFullscreen || root.webkitRequestFullscreen);
/** Opened from an icon on the home screen, where nothing covers the game anyway. */
const installed = () => !isFull() && ((navigator as { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
export const isIPhone = () => /iPhone|iPod/.test(navigator.userAgent);

async function toggle() {
  if (isFull()) { if (doc.exitFullscreen) await doc.exitFullscreen(); else doc.webkitExitFullscreen?.(); return; }
  if (!canFull()) { useStore.setState({ panel: 'full' }); return; }
  try { if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: 'hide' }); else root.webkitRequestFullscreen!(); } catch { useStore.setState({ panel: 'full' }); return; }
  // turns the picture sideways even when the phone is held upright; not every browser allows it
  try { await (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock('landscape'); } catch { /* the player turns the phone */ }
}

/** Only shown on touch screens (style.css); a computer has F11. */
export function FullButton({ words, disabled }: { words?: boolean; disabled?: boolean }) {
  const { t } = useTranslation();
  const [full, setFull] = useState(isFull);
  useEffect(() => {
    const f = () => setFull(isFull()); const names = ['fullscreenchange', 'webkitfullscreenchange'];
    names.forEach((n) => document.addEventListener(n, f)); return () => names.forEach((n) => document.removeEventListener(n, f));
  }, []);
  if (installed()) return null;
  const name = t(full ? 'ui.fullOff' : 'ui.full');
  return (
    <Button className="fullbtn" aria-label={name} disabled={disabled} onClick={() => void toggle()}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" d={full ? 'M6 1v5H1M10 1v5h5M6 15v-5H1M10 15v-5h5' : 'M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4'} /></svg>
      {words && <span>{name}</span>}
    </Button>
  );
}

/** What to do where the browser will not hide its bars. */
export function FullHelp() {
  const { t } = useTranslation(); const close = () => useStore.setState({ panel: null });
  return (
    <Dialog title={t('ui.full')} onClose={close}>
      {isIPhone() ? <><p>{t('full.why')}</p><ol className="steps">{[1, 2, 3].map((n) => <li key={n}>{t(`full.${n}`)}</li>)}</ol><p className="dim">{t('full.saves')}</p></> : <p>{t('full.other')}</p>}
      <div className="row"><Button primary onClick={close}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
