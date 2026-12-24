import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { CREW, inOrder, objections, type Night } from '../../core/puzzles2';
import { afterOrder } from '../../data/chapter3';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { crewKey } from './Seats';

const START: Night[] = ['mnemos', 'vote', 'quiet', 'reactor', 'lock', 'dose'];

export function OrderPuzzle() {
  const { t } = useTranslation();
  const [order, setOrder] = useState(START); const [note, setNote] = useState('');
  const move = (i: number, d: 1 | -1) => { play('click'); setNote(''); const o = [...order]; [o[i], o[i + d]] = [o[i + d], o[i]]; setOrder(o); };
  const ask = () => {
    if (inOrder(order)) { resolve(afterOrder); return; }
    play('keybad', 0.6); setNote(t('puz.order.no', { names: objections(order).map((c) => t(crewKey(c))).join(', ') }));
  };
  return (
    <Dialog title={t('puz.order.title')} onClose={advance} wide hint>
      <div className="order">
        <ol>
          {order.map((n, i) => {
            const name = t(`puz.order.${n}`);
            return <li key={n}><b>{i + 1}</b><span>{name}</span><Button disabled={i === 0} aria-label={t('puz.order.up', { name })} onClick={() => move(i, -1)}>▲</Button><Button disabled={i === 5} aria-label={t('puz.order.down', { name })} onClick={() => move(i, 1)}>▼</Button></li>;
          })}
        </ol>
        <section><h3>{t('puz.order.said')}</h3>{CREW.filter((c) => c !== 'sora').map((c) => <p key={c}><strong>{t(crewKey(c))}</strong><q>{t(`puz.order.s.${c}`)}</q></p>)}
      <p className={`status ${note ? 'bad' : ''}`} role="status">{note || t('puz.order.help')}</p>
      <div className="row"><Button primary onClick={ask}>{t('puz.order.ask')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div></section>
      </div>
    </Dialog>
  );
}
