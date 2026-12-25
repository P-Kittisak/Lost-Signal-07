import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { startAudio, play } from '../audio/audio';
import { createGame, fitScale } from '../game/Game';
import { useStore } from '../store';
import { Film, firstTime, startFilm } from './Film';
import { canFull, FullButton, FullHelp } from './fullscreen';
import { End, Menu } from './Menu';
import { Play } from './Play';

export function App() {
  const { t } = useTranslation();
  const holder = useRef<HTMLDivElement>(null);
  const screen = useStore((s) => s.screen);
  const film = useStore((s) => s.film);
  const help = useStore((s) => s.panel === 'full');
  const [ready, setReady] = useState<'no' | 'yes' | 'failed'>('no');

  useEffect(() => {
    const yes = () => setReady((r) => (r === 'failed' ? r : 'yes'));
    const failed = () => setReady('failed');
    addEventListener('ls-ready', yes); addEventListener('ls-loaderror', failed);
    const game = createGame(holder.current!);
    const fit = () => { const k = fitScale(480, 270); const s = holder.current!.style; s.width = `${480 * k}px`; s.height = `${270 * k}px`; document.documentElement.style.setProperty('--u', `${k}px`); requestAnimationFrame(() => game.scale.refresh()); };
    fit(); addEventListener('resize', fit);
    return () => { removeEventListener('ls-ready', yes); removeEventListener('ls-loaderror', failed); removeEventListener('resize', fit); game.destroy(true); };
  }, []);

  const start = () => { startAudio(); if (firstTime()) startFilm(); else play('sync', 0.6); useStore.setState({ screen: 'menu' }); };
  return (
    <>
      <div className={`stage at-${screen}`} ref={holder} aria-hidden="true" />
      {screen === 'splash' && (
        <button className="splash" onClick={start} disabled={ready !== 'yes'} autoFocus>
          <span className="mark">07</span>
          <strong>{ready === 'yes' ? t('ui.start') : ready === 'failed' ? t('ui.loadFail') : t('ui.loading')}</strong>
          <small>{t('ui.headphones')}</small>
        </button>
      )}
      {screen === 'splash' && <div className="corner"><FullButton words /></div>}
      {screen === 'menu' && !film && <Menu />}
      {screen === 'play' && <Play />}
      {screen === 'end' && <End />}
      {help && <FullHelp />}
      <Film preload={ready === 'yes'} />
      <div className="rotate" role="status"><p>{t('ui.rotate')}</p>{canFull() && <FullButton words />}</div>
    </>
  );
}
