import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { ROD_MAX, rodsSet } from '../../core/puzzles2';
import { afterRods } from '../../data/chapter3';
import { advance, resolve, useStore } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

export function RodsPuzzle() {
  const { t } = useTranslation(); const k = useZoom(320, 180, 200, 60);
  const seen = useStore((s) => s.game.done.includes('saw-glass'));
  const [rods, setRods] = useState([0, 0, 0, 0, 0]); const [bad, setBad] = useState(false);
  const move = (i: number, d: number) => { play('lever', 0.6); setBad(false); setRods(rods.map((r, j) => (j === i ? Math.max(0, Math.min(ROD_MAX, r + d)) : r))); };
  const start = () => { if (rodsSet(rods)) { resolve(afterRods); return; } play('powerdown', 0.8); setBad(true); setRods([0, 0, 0, 0, 0]); };
  return (
    <Dialog title={t('puz.rods.title')} onClose={advance} wide puzzle>
      <Closeup img="close_rods" w={320} h={180} k={k}>
        {rods.map((v, i) => {
          const x = 28 + i * 56; const label = t('puz.rods.rod', { n: i + 1, v });
          return (
            <div key={i} className="rodset" style={at(x, 17, 40, 146)} role="group" aria-label={label}>
              <i className="rod" style={{ height: `calc(${78 - v * 17} * var(--z))` }} /><b style={{ top: `calc(${99 - v * 17} * var(--z))` }}>{v}</b>
              <button type="button" className="arrow" style={at(0, 0, 40, 28)} disabled={v === ROD_MAX} aria-label={`${label} ▲`} onClick={() => move(i, 1)}>▲</button>
              <button type="button" className="arrow" style={at(0, 118, 40, 28)} disabled={v === 0} aria-label={`${label} ▼`} onClick={() => move(i, -1)}>▼</button>
            </div>
          );
        })}
      </Closeup>
      <p className={`status ${bad ? 'bad' : ''}`} role="status">{bad ? t('puz.rods.bad') : t(seen ? 'puz.rods.help' : 'puz.rods.nochart')}</p>
      <div className="row"><Button primary onClick={start}>{t('puz.rods.set')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
