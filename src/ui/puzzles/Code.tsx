import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { checkCode } from '../../core/puzzles';
import { afterCode } from '../../data/chapter1';
import { advance, openCard, resolve, useStore } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '✓'];

export function CodePuzzle() {
  const { t } = useTranslation();
  const k = useZoom(176, 232, 190);
  const hasCard = useStore((s) => s.game.items.includes('card'));
  const [code, setCode] = useState(''); const [bad, setBad] = useState(false);
  const press = (key: string) => {
    setBad(false);
    if (key === 'C') { play('click'); setCode(''); return; }
    if (key === '✓') {
      if (checkCode(code)) { resolve(afterCode); return; }
      play('keybad'); setBad(true); setCode(''); return;
    }
    if (code.length < 4) { play('key', 0.8 + Number(key) / 45); setCode(code + key); }
  };
  const latest = useRef(press); latest.current = press;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) latest.current(e.key);
      else if (e.key === 'Backspace') latest.current('C');
      else if (e.key === 'Enter' && !(document.activeElement as HTMLElement)?.closest('.row')) { e.preventDefault(); latest.current('✓'); }
    };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  return (
    <Dialog title={t('puz.code.title')} onClose={advance} puzzle>
      <Closeup img="close_keypad" w={176} h={232} k={k}>
        <output className={`readout ${bad ? 'bad' : ''}`} style={at(32, 27, 112, 22)} aria-live="polite">{bad ? '✕✕✕✕' : code.padEnd(4, '-')}</output>
        {KEYS.map((key, i) => <button key={key} type="button" className="key" style={at(29 + (i % 3) * 42, 69 + Math.floor(i / 3) * 36, 34, 28)} aria-label={key === 'C' ? t('puz.code.clear') : key === '✓' ? 'OK' : key} onClick={() => press(key)}>{key}</button>)}
      </Closeup>
      <p className={`status ${bad ? 'bad' : ''}`} role="status">{bad ? t('puz.code.bad') : t(hasCard ? 'puz.code.worn' : 'puz.code.noCard')}</p>
      <div className="row">{hasCard && <Button onClick={openCard}>{t('puz.code.card')}</Button>}<Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}
