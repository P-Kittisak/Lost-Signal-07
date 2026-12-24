import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { BOTTLE, CREW, dosed, DOSES, tray, type Crew } from '../../core/puzzles2';
import { afterDoses } from '../../data/chapter2';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';
import { crewKey, Cup } from './Seats';

export function DosesPuzzle() {
  const { t } = useTranslation();
  const k = useZoom(320, 180, 350, 60);
  const [on, setOn] = useState<Crew[]>([]); const [note, setNote] = useState<'' | 'count' | 'wrong'>('');
  const flip = (c: Crew) => { play('pill', 0.7); setNote(''); setOn(on.includes(c) ? on.filter((x) => x !== c) : [...on, c]); };
  const serve = () => { const r = tray(on); if (r === 'right') resolve(afterDoses); else { play('keybad', 0.6); setNote(r === 'count' ? 'count' : 'wrong'); } };
  return (
    <Dialog title={t('puz.doses.title')} onClose={advance} wide puzzle>
      <Closeup img="close_doses" w={320} h={180} k={k}>
        {CREW.map((c, i) => {
          const up = on.includes(c);
          return <button key={c} type="button" className="dose" style={{ ...at(100 + i * 38, up ? 39 : 110, 36, 38), transition: 'top .18s' }} aria-pressed={up} aria-label={t('puz.doses.cup', { name: t(crewKey(c)), n: DOSES[c] })} onClick={() => flip(c)}><Cup who={c} /><em>{DOSES[c]}</em></button>;
        })}
      </Closeup>
      <div className="labels" style={{ width: 320 * k, padding: `0 ${28 * k}px 0 ${99 * k}px`, ['--pic' as string]: `${180 * k}px` }}>{CREW.map((c) => <span key={c}>{t(crewKey(c))}</span>)}</div>
      <p>{t('puz.doses.bottle', BOTTLE)}<br />{t('puz.doses.memory')}</p>
      <p className={`status ${note ? 'bad' : ''}`} role="status">{note ? t(`puz.doses.${note}`) : t('puz.doses.sum', { cups: on.length, n: dosed(on) })}</p>
      <div className="row"><Button primary disabled={!on.length} onClick={serve}>{t('puz.doses.serve')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
