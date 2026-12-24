import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { joined, PIECES, type Piece } from '../../core/puzzles2';
import { afterWave } from '../../data/chapter5';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

const IDS = Object.keys(PIECES) as Piece[];
/** Five heights a join can have; 0 is the middle line. */
const LEVEL = [50, 30, 70, 14, 86];
const line = (id: Piece) => {
  const [a, b] = PIECES[id].map((l) => LEVEL[l]); const n = IDS.indexOf(id);
  return Array.from({ length: 55 }, (_, x) => { const p = x / 54; const ease = p * p * (3 - 2 * p); const y = a + (b - a) * ease + Math.sin(p * Math.PI) * Math.sin(p * (17 + n * 5)) * (13 + n * 2); return `${x},${Math.max(3, Math.min(97, y)).toFixed(1)}`; }).join(' ');
};
const Trace = ({ id }: { id: Piece }) => <svg viewBox="0 0 54 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={line(id)} fill="none" stroke="currentColor" strokeWidth="2.2" />{[0, 1].map((e) => <circle key={e} cx={e ? 52 : 2} cy={LEVEL[PIECES[id][e]]} r="3" fill="currentColor" />)}</svg>;

export function WavePuzzle() {
  const { t } = useTranslation(); const k = useZoom(320, 150, 330, 60);
  const [slots, setSlots] = useState<(Piece | null)[]>([null, null, null, null, null]); const [note, setNote] = useState<'' | 'broken' | 'come'>('');
  const put = (p: Piece) => { const i = slots.indexOf(null); if (i < 0) return; play('switch'); setNote(''); setSlots(slots.map((s, j) => (j === i ? p : s))); };
  const take = (i: number) => { if (!slots[i]) return; play('click'); setNote(''); setSlots(slots.map((s, j) => (j === i ? null : s))); };
  const full = !slots.includes(null); const whole = full && joined(slots as Piece[]);
  const run = (back: boolean) => {
    if (!whole) { play('radio'); setNote('broken'); return; }
    if (back) { resolve(afterWave); return; }
    play('yamaBack'); setNote('come');
  };
  return (
    <Dialog title={t('puz.wave.title')} onClose={advance} wide puzzle>
      <Closeup img="close_wave" w={320} h={150} k={k}>
        <div className="midline" style={at(25, 74.5, 270, 1)} />
        {slots.map((p, i) => <button key={i} type="button" className={`slot ${whole ? 'whole' : ''}`} style={at(25 + i * 54, 25, 54, 100)} onClick={() => take(i)} aria-label={`${t('puz.wave.slot', { n: i + 1 })}, ${p ? t('puz.wave.piece', { id: p }) : t('puz.wave.empty')}`}>{p && <Trace id={p} />}</button>)}
      </Closeup>
      <div className="pieces">{IDS.map((p) => <button key={p} type="button" className="btn piece" disabled={slots.includes(p)} aria-label={t('puz.wave.piece', { id: p })} onClick={() => put(p)}><Trace id={p} /></button>)}</div>
      <p className={`status ${note === 'broken' ? 'bad' : ''}`} role="status">{t(note ? `puz.wave.${note}` : 'puz.wave.help')}</p>
      <div className="row"><Button primary disabled={!full} onClick={() => run(false)}>{t('puz.wave.forward')}</Button><Button primary disabled={!full} onClick={() => run(true)}>{t('puz.wave.back')}</Button><Button disabled={slots.every((s) => !s)} onClick={() => { setSlots([null, null, null, null, null]); setNote(''); }}>{t('puz.wave.clear')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
