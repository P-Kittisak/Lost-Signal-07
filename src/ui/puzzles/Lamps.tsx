import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { answerOf, CALL, matched, SHAPES, type Shape } from '../../core/puzzles2';
import { afterLamps } from '../../data/chapter4';
import { advance, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

const PATH: Record<Shape, string> = { tri: 'M12 3 22 21H2z', square: 'M3 3h18v18H3z', diamond: 'M12 1 23 12 12 23 1 12z', circle: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20z' };
export const Glyph = ({ of }: { of: Shape }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={PATH[of]} fill="currentColor" /></svg>;

export function LampsPuzzle() {
  const { t } = useTranslation(); const k = useZoom(320, 180, 290, 60);
  const [sent, setSent] = useState<Shape[]>([]);
  /** How many of the answering flashes have come back; null before sending. */
  const [back, setBack] = useState<number | null>(null);
  const busy = back !== null && back < CALL.length;
  useEffect(() => {
    if (back === null) return;
    if (back < CALL.length) { const n = setTimeout(() => { play('key', 0.5); setBack(back + 1); }, back ? 420 : 800); return () => clearTimeout(n); }
    if (matched(sent)) { const n = setTimeout(() => resolve(afterLamps), 1300); return () => clearTimeout(n); }
    play('keybad', 0.5);
  }, [back]); // eslint-disable-line
  const press = (s: Shape) => {
    if (busy) return;
    const list = back !== null ? [] : sent; if (list.length >= CALL.length) return;
    play('switch'); setBack(null); setSent([...list, s]);
  };
  const wrong = back === CALL.length && !matched(sent);
  const rows: [string, (Shape | undefined)[]][] = [['call', CALL], ['sent', sent], ['back', back === null ? [] : answerOf(sent).slice(0, back)]];
  return (
    <Dialog title={t('puz.lamps.title')} onClose={advance} wide puzzle>
      <Closeup img="close_lamps" w={320} h={180} k={k}>
        {rows.map(([id, list], r) => (
          <div key={id} className={`lampline ${id}`} style={at(27, 19 + r * 50, 272, 42)} role="img" aria-label={`${t(`puz.lamps.${id}`)}: ${list.map((s) => s && t(`puz.lamps.${s}`)).join(', ')}`}>
            <span>{t(`puz.lamps.${id}`)}</span>
            {CALL.map((_, i) => <i key={i} style={at(90 + i * 37, 7, 26, 28)} className={list[i] ? 'lit' : ''}>{list[i] && <Glyph of={list[i]!} />}</i>)}
          </div>
        ))}
      </Closeup>
      <div className="row tight">{SHAPES.map((s) => <Button key={s} className="glyph" disabled={busy || (back === null && sent.length >= 5)} aria-label={t(`puz.lamps.${s}`)} onClick={() => press(s)}><Glyph of={s} /></Button>)}</div>
      <p className={`status ${wrong ? 'bad' : ''}`} role="status">{t(wrong ? 'puz.lamps.wrong' : 'puz.lamps.help')}</p>
      <div className="row"><Button primary disabled={sent.length < 5 || back !== null} onClick={() => setBack(0)}>{t('puz.lamps.send')}</Button><Button disabled={!sent.length || busy} onClick={() => { setSent([]); setBack(null); }}>{t('puz.lamps.clear')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
