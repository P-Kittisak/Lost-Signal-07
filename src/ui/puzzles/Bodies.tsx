import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { bodies, KEY_BODY } from '../../core/puzzles2';
import { afterBodies } from '../../data/chapter4';
import { advance, resolve, useStore } from '../../store';
import { Button, Dialog } from '../common';

/** Eight drawers and four true sentences. */
export function BodiesPuzzle() {
  const { t } = useTranslation();
  const last = useStore((s) => s.game.born) - 1;
  const [empty, setEmpty] = useState<number[]>([]); const [note, setNote] = useState('');
  const open = (n: number) => {
    if (n === KEY_BODY) { resolve(afterBodies); return; }
    play('locker'); setEmpty([...empty, n]); setNote(t('puz.bodies.wrong', { n }));
  };
  return (
    <Dialog title={t('puz.bodies.title')} onClose={advance} wide hint>
      <div className="words">{[1, 2, 3, 4].map((n) => <q key={n}>{t(`puz.bodies.e${n}`)}</q>)}</div>
      <div className="drawers">
        {bodies(last).map((b) => (
          <button key={b.n} type="button" className={`btn drawer ${empty.includes(b.n) ? 'empty' : ''}`} aria-label={`${t('puz.bodies.pick', { n: b.n })}. ${t('puz.bodies.hand')} ${t(b.burned ? 'puz.bodies.burned' : 'puz.bodies.fine')}, ${t('puz.bodies.boots')} ${t(b.frost ? 'puz.bodies.frost' : 'puz.bodies.dry')}, ${t('puz.bodies.days')} ${t('puz.bodies.d', { n: b.days })}`} onClick={() => open(b.n)}>
            <strong>{t('puz.bodies.body', { n: b.n })}</strong>
            <span>{t('puz.bodies.hand')}<b className={b.burned ? 'burned' : ''}>{t(b.burned ? 'puz.bodies.burned' : 'puz.bodies.fine')}</b></span>
            <span>{t('puz.bodies.boots')}<b className={b.frost ? 'frost' : ''}>{t(b.frost ? 'puz.bodies.frost' : 'puz.bodies.dry')}</b></span>
            <span>{t('puz.bodies.days')}<b>{t('puz.bodies.d', { n: b.days })}</b></span>
          </button>
        ))}
      </div>
      <div className="foot"><p className={`status ${note ? 'bad' : ''}`} role="status">{note || t('puz.bodies.help')}</p><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
