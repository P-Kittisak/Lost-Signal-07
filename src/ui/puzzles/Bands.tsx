import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { alone, BANDS } from '../../core/puzzles2';
import { afterBands } from '../../data/chapter2';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

const HOLD = ['hull', 'lamp', 'fan', 'eva'] as const;
type Held = (typeof HOLD)[number] | null;

export function BandsPuzzle() {
  const { t } = useTranslation();
  const k = useZoom(320, 180, 310, 60);
  const [cut, setCut] = useState<boolean[]>(BANDS.map(() => false));
  const [held, setHeld] = useState<Held>(null); const [note, setNote] = useState<'' | 'wrong' | 'lost'>('');
  const flip = (i: number) => { play('switch'); setNote(''); setCut(cut.map((c, j) => (j === i ? !c : c))); };
  const hold = (h: Held) => { setHeld(h); setNote(''); if (h && !cut[BANDS.indexOf(h)]) play(`band_${h}`); };
  const listen = () => {
    if (alone(cut)) { resolve(afterBands); return; }
    if (cut[BANDS.indexOf('signal')]) { play('click'); setNote('lost'); return; }
    HOLD.forEach((h) => { if (!cut[BANDS.indexOf(h)]) play(`band_${h}`, 0.7); }); setNote('wrong');
  };
  return (
    <Dialog title={t('puz.bands.title')} onClose={advance} wide puzzle>
      <Closeup img="close_bands" w={320} h={180} k={k}>
        <Traces cut={cut} held={held} />
        {BANDS.map((b, i) => (
          <button key={b} type="button" className={`breaker small ${cut[i] ? '' : 'on'}`} style={at(22 + i * 48, 128, 36, 46)} aria-pressed={!cut[i]} aria-label={`${t('puz.bands.band', { n: i + 1 })}, ${t(cut[i] ? 'puz.bands.off' : 'puz.bands.on')}`} onClick={() => flip(i)}><b /><em>{i + 1}</em></button>
        ))}
      </Closeup>
      <div className="row tight" role="group" aria-label={t('puz.bands.hold')}>
        <span className="dim">{t('puz.bands.hold')}</span>
        {HOLD.map((h) => <Button key={h} aria-pressed={held === h} onClick={() => hold(held === h ? null : h)}>{t(`puz.bands.${h}`)}</Button>)}
        <Button aria-pressed={held === null} onClick={() => hold(null)}>{t('puz.bands.none')}</Button>
      </div>
      <p className={`status ${note ? 'bad' : ''}`} role="status">{note ? t(`puz.bands.${note}`) : t('puz.bands.help')}</p>
      <div className="row"><Button primary onClick={listen}>{t('puz.bands.listen')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}

/** Six traces running down. The one that belongs to what the headset is held to grows wide. */
function Traces({ cut, held }: { cut: boolean[]; held: Held }) {
  const ref = useRef<HTMLCanvasElement>(null); const now = useRef({ cut, held }); now.current = { cut, held };
  useEffect(() => {
    const c = ref.current!; const g = c.getContext('2d')!; let raf = 0; const big = BANDS.map(() => 0); let last = performance.now();
    const draw = (ms: number) => {
      raf = requestAnimationFrame(draw); const t = ms / 1000; const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
      g.clearRect(0, 0, 288, 92);
      BANDS.forEach((b, i) => {
        const off = now.current.cut[i]; const near = now.current.held === b && !off;
        big[i] += ((near ? 1 : 0) - big[i]) * Math.min(1, dt * 7);
        g.fillStyle = off ? '#20304b' : near ? '#8df0ea' : b === 'signal' ? '#22909a' : '#18656f';
        for (let y = 0; y < 90; y++) {
          const p = y / 9 - t * (2 + i * 0.7);
          const wave = b === 'hull' ? Math.sin(p) : b === 'lamp' ? Math.sign(Math.sin(p * 3)) * 0.8 : b === 'fan' ? Math.sin(p * 5) * Math.sin(p * 1.3) : b === 'eva' ? Math.sin(p * 2) * Math.cos(p * 0.7)
            : b === 'signal' ? Math.sin(p * 4) * Math.max(0, Math.sin(p * 0.55)) ** 3 * 1.5 : 0;
          const x = off || b === 'empty' ? 0 : wave * (3.4 + big[i] * 10);
          g.fillRect(Math.round(24 + i * 48 + x), y + 1, near ? 2 : 1, 1);
        }
      });
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} width={288} height={92} className="traces" style={at(16, 24, 288, 92)} aria-hidden="true" />;
}
