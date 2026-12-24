import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { CREW, seated, type Crew } from '../../core/puzzles2';
import { afterSeats } from '../../data/chapter2';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

/** Where a cup stands for each seat, in picture pixels, and how far the button reaches to its stool. */
const SPOT = [[62, 73, 36, 36, 0, 0], [97, 46, 36, 44, 0, 10], [197, 46, 36, 44, 0, 10], [97, 88, 36, 44, 0, 0], [197, 87, 36, 44, 0, 0]];
export const crewKey = (c: Crew) => `who.m${c[0].toUpperCase()}${c.slice(1)}`;
export function Cup({ who }: { who: Crew }) { return <i className="cup" style={{ backgroundPositionX: `calc(${-34 * CREW.indexOf(who)} * var(--z))` }} />; }

export function SeatsPuzzle() {
  const { t } = useTranslation();
  const k = useZoom(320, 180, 390, 60);
  const [seats, setSeats] = useState<(Crew | null)[]>([null, null, null, null, null]);
  const [hand, setHand] = useState<Crew | null>(null);
  const [looks, setLooks] = useState<Partial<Record<Crew, number>>>({});
  const [wrong, setWrong] = useState(false);
  const lift = (c: Crew) => {
    play('item', 0.6); setWrong(false); setHand(c); setLooks({ ...looks, [c]: (looks[c] ?? 0) + 1 }); setSeats(seats.map((s) => (s === c ? null : s)));
  };
  const seat = (i: number) => {
    if (!hand) { const c = seats[i]; if (c) lift(c); return; }
    play('click'); setSeats(seats.map((s, j) => (j === i ? hand : s))); setHand(null); setWrong(false);
  };
  const sit = () => { if (seated(seats)) resolve(afterSeats); else { play('keybad', 0.6); setWrong(true); } };
  const name = (c: Crew) => t(crewKey(c)); const free = CREW.filter((c) => !seats.includes(c) && c !== hand);
  // one sentence never changes; the other is different when the cup is picked up again
  const said = hand && [t(`puz.seats.${hand}.true`), t(`puz.seats.${hand}.${(looks[hand] ?? 1) % 2 ? 1 : 2}`)];
  return (
    <Dialog title={t('puz.seats.title')} onClose={advance} wide puzzle>
      <Closeup img="close_seats" w={320} h={180} k={k}>
        {SPOT.map(([x, y, w, h, dx, dy], i) => (
          <button key={i} type="button" className={`seat ${hand ? 'open' : ''}`} style={at(x, y, w, h)} onClick={() => seat(i)} aria-label={`${t('puz.seats.seat', { n: i + 1 })}, ${seats[i] ? name(seats[i]!) : t('puz.seats.empty')}`}>
            {seats[i] ? <span style={{ position: 'absolute', left: `calc(${dx + 1} * var(--z))`, top: `calc(${dy} * var(--z))` }}><Cup who={seats[i]!} /></span> : <b>{i + 1}</b>}
          </button>
        ))}
      </Closeup>
      <div className="tray" style={{ ['--z' as string]: `${Math.min(k, 1.7)}px` }}>
        {free.map((c) => <button key={c} type="button" className="btn cupbtn" onClick={() => lift(c)} aria-label={t('puz.seats.cup', { name: name(c) })}><Cup who={c} /><span>{name(c)}</span></button>)}
        {!free.length && !hand && <span className="dim">{t('puz.seats.dent')}</span>}
      </div>
      <div className={`status said ${wrong ? 'bad' : ''}`} role="status">
        {hand && said ? <><strong>{t('puz.seats.cup', { name: name(hand) })}</strong>{((looks[hand] ?? 1) % 2 ? said : [...said].reverse()).map((s) => <q key={s}>{s}</q>)}</> : <p>{t(wrong ? 'puz.seats.wrong' : free.length === 5 ? 'puz.seats.help' : 'puz.seats.dent')}</p>}
      </div>
      <div className="row"><Button primary disabled={seats.includes(null)} onClick={sit}>{t('puz.seats.try')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
