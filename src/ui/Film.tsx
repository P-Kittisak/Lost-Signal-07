import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { quiet } from '../audio/audio';
import { useStore } from '../store';
import { Button } from './common';

const KEY = 'lost-signal-07.film';
const seen = () => { try { return localStorage.getItem(KEY) !== null; } catch { return false; } };
const mark = () => { try { localStorage.setItem(KEY, '1'); } catch { /* not allowed to store: it plays again next time */ } };
/** The film flickers, so it never starts by itself for those who asked for less of that. */
export const firstTime = () => !seen() && !useStore.getState().settings.calm;

let video: HTMLVideoElement | null = null;
const source = () => `./assets/video/${useStore.getState().settings.lang}.mp4`;
function ready() { if (video && video.getAttribute('src') !== source()) video.src = source(); }

/** Call this straight from a tap or a click: browsers only let a film with sound begin there. */
export function startFilm() {
  if (!video) return;
  ready(); video.currentTime = 0; video.volume = useStore.getState().settings.master; quiet(true); useStore.setState({ film: true });
  video.play().catch((e: Error) => { if (e.name !== 'AbortError') stopFilm(); }); // no film is no reason to keep anyone from the game
}
function stopFilm() {
  if (!useStore.getState().film) return;
  mark(); video?.pause(); quiet(false); useStore.setState({ film: false });
}

/** The trailer. Its place on the page is always there, because it has to be ready when it is asked for. */
export function Film({ preload }: { preload: boolean }) {
  const { t } = useTranslation(); const on = useStore((s) => s.film);
  const ref = useRef<HTMLVideoElement>(null); const box = useRef<HTMLDivElement>(null); const [waiting, setWaiting] = useState(true);
  useEffect(() => { video = ref.current; return () => { video = null; }; }, []);
  useEffect(() => { if (preload && firstTime() && video) { video.preload = 'auto'; ready(); } }, [preload]);
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => { if (e.repeat) return; if (e.key === 'Escape') { e.preventDefault(); stopFilm(); } };
    const away = () => { if (document.hidden) video?.pause(); else void video?.play().catch(() => {}); };
    // not at once: the key that opened the film may still be down
    const focus = setTimeout(() => box.current?.querySelector('button')?.focus(), 700);
    addEventListener('keydown', key); document.addEventListener('visibilitychange', away);
    return () => { clearTimeout(focus); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', away); };
  }, [on]);
  return (
    <div ref={box} className={`film ${on ? '' : 'off'}`} role="region" aria-label={t('ui.film')}>
      <video ref={ref} playsInline preload="none" disablePictureInPicture onEnded={stopFilm} onError={stopFilm} onPlaying={() => setWaiting(false)} onWaiting={() => setWaiting(true)} />
      {on && waiting && <p role="status">{t('ui.loading')}</p>}
      {on && <Button onClick={stopFilm}>{t('ui.skip')}<kbd>Esc</kbd></Button>}
    </div>
  );
}
