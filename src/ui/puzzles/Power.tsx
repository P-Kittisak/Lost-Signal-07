import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { POWER_COST, POWER_LOCKED, POWER_START, POWER_TOTAL, powerResult, powerTotal, type Power } from '../../core/puzzles';
import { afterPower } from '../../data/chapter1';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

const ORDER = ['m07', 'light', 'scan', 'vent', 'door'] as const;

export function PowerPuzzle() {
  const { t } = useTranslation();
  const k = useZoom(320, 180, 210, 92);
  const [on, setOn] = useState<Power>(POWER_START);
  const [note, setNote] = useState('');
  const total = POWER_TOTAL - POWER_LOCKED; const left = total - powerTotal(on); const result = powerResult(on);
  const send = () => {
    if (result !== 'open') { play('keybad'); setNote(t('puz.power.need')); return; }
    resolve(afterPower(on.light ? 'light' : on.scan ? 'scan' : on.vent ? 'vent' : 'none'));
  };
  return (
    <Dialog title={t('puz.power.title')} onClose={advance} wide puzzle>
      <Closeup img="close_power" w={320} h={180} k={k}>
        <div className={`units ${result === 'over' ? 'over' : ''}`} style={at(36, 26, 248, 18)}>
          {Array.from({ length: Math.max(POWER_TOTAL, POWER_LOCKED + powerTotal(on)) }, (_, i) => <i key={i} className={i < POWER_LOCKED ? 'fixed' : i < POWER_LOCKED + powerTotal(on) ? (i >= POWER_TOTAL ? 'bad' : 'on') : ''} />)}
        </div>
        {ORDER.map((id, i) => {
          const fixed = id === 'm07'; const active = fixed || on[id]; const cost = fixed ? POWER_LOCKED : POWER_COST[id];
          return (
            <button key={id} type="button" className={`breaker ${active ? 'on' : ''} ${fixed ? 'fixed' : ''}`} style={at(27 + i * 56, 60, 42, 94)} aria-pressed={active} disabled={fixed}
              aria-label={`${t(`puz.power.${id}`)}, ${t('puz.power.unit', { n: cost })}, ${t(fixed ? 'puz.power.locked' : active ? 'puz.power.on' : 'puz.power.off')}`}
              onClick={() => { play('switch'); setNote(''); setOn({ ...on, [id]: !active }); }}>
              <b /><em>{cost}</em>
            </button>
          );
        })}
      </Closeup>
      <div className="labels" style={{ width: 320 * k, padding: `0 ${20 * k}px`, ['--pic' as string]: `${180 * k}px` }}>{ORDER.map((id) => <span key={id}>{t(`puz.power.${id}`)}</span>)}</div>
      <p className={`status ${result === 'over' ? 'bad' : ''}`} role="status">{note || (result === 'over' ? t('puz.power.over') : t('puz.power.free', { left, total }))}</p>
      <div className="row"><Button primary disabled={result === 'over'} onClick={send}>{t('puz.power.apply')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
