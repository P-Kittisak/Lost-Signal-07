import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { afterPalm } from '../../data/chapter2';
import { afterBar } from '../../data/chapter3';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

/** Something the player has to keep doing. `back` is how fast it is lost again, in shares of a second's work. */
function useHold(seconds: number, back: number, done: () => void, beat: string, every: number) {
  const [p, setP] = useState(0); const [on, setOn] = useState(false);
  const live = useRef({ on, done, p: 0, next: 0 }); live.current.on = on; live.current.done = done;
  useEffect(() => {
    let raf = 0; let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; const l = live.current;
      l.p = Math.max(0, Math.min(1, l.p + (l.on ? dt / seconds : (-back * dt) / seconds)));
      if (l.on) { l.next -= dt; if (l.next <= 0) { l.next = every; play(beat, 0.5 + 0.5 * l.p); } } else l.next = 0;
      setP(l.p);
      if (l.p >= 1) { l.done(); return; }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const stop = () => setOn(false); addEventListener('blur', stop); document.addEventListener('visibilitychange', stop);
    return () => { cancelAnimationFrame(raf); removeEventListener('blur', stop); document.removeEventListener('visibilitychange', stop); };
  }, []); // eslint-disable-line
  const isKey = (e: React.KeyboardEvent) => ['Enter', 'Space', 'KeyE'].includes(e.code);
  const props = {
    onPointerDown: (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); setOn(true); },
    onPointerUp: () => setOn(false), onPointerCancel: () => setOn(false), onLostPointerCapture: () => setOn(false), onBlur: () => setOn(false),
    onKeyDown: (e: React.KeyboardEvent) => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) setOn(true); } }, onKeyUp: (e: React.KeyboardEvent) => { if (isKey(e)) { e.preventDefault(); setOn(false); } },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
  return { p, on, props };
}
type HoldProps = ReturnType<typeof useHold>['props'];
const HoldButton = ({ p, props, children }: { p: number; props: HoldProps; children: ReactNode }) => <button type="button" className="btn primary holdbtn" autoFocus style={{ ['--p' as string]: p } as CSSProperties} {...props}><span>{children}</span></button>;

export function PalmPuzzle() {
  const { t } = useTranslation(); const k = useZoom(220, 180, 230, 60);
  const { p, on, props } = useHold(4.2, 2.4, () => resolve(afterPalm), 'heartbeat', 1.05);
  return (
    <Dialog title={t('puz.palm.title')} onClose={advance} wide puzzle>
      <Closeup img="close_palm" w={220} h={180} k={k}>
        <button type="button" tabIndex={-1} aria-hidden="true" className={`palm ${on ? 'on' : ''}`} style={at(61, 34, 98, 118)} {...props}><i style={{ top: `${p * 100}%`, opacity: on ? 1 : 0 }} /><b style={{ height: `${p * 100}%` }} /></button>
      </Closeup>
      <p className="status" role="status">{on ? t('puz.palm.go') : t('puz.palm.help')}</p>
      <div className="row"><HoldButton p={p} props={props}>{t('puz.palm.hold')}</HoldButton><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}

/** Tham's hand on the bar. It wants to go back up. */
export function BarPuzzle() {
  const { t } = useTranslation(); const k = useZoom(320, 180, 230, 60);
  const { p, on, props } = useHold(3, 3.2, () => resolve(afterBar), 'lever', 0.8);
  return (
    <Dialog title={t('puz.bar.title')} onClose={advance} wide puzzle>
      <Closeup img="close_bar" w={320} h={180} k={k}>
        <button type="button" tabIndex={-1} aria-hidden="true" className="beam" style={at(30, 12 + 105 * p ** 1.3 + (on ? Math.sin(p * 60) * 0.5 : 0), 260, 30)} {...props} />
      </Closeup>
      <p className="status" role="status">{on ? t('puz.bar.go') : t('puz.bar.help')}</p>
      <div className="row"><HoldButton p={p} props={props}>{t('puz.bar.hold')}</HoldButton><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
