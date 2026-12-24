import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../../audio/audio';
import { newValves, OTHER_TURNS, PRESSURE, pullLever, turnValve, VALVES, type ValveId } from '../../core/puzzles';
import { afterBurst, afterValves } from '../../data/chapter1';
import { advance, apply, resolve } from '../../store';
import { Button, Dialog } from '../common';
import { at, Closeup, useZoom } from './Closeup';

const IDS: ValveId[] = ['A', 'B', 'C', 'D'];
const angle = (p: number) => -120 + (240 * Math.min(p, PRESSURE.top)) / PRESSURE.top;
const spot = (deg: number, r: number) => { const a = ((deg - 90) * Math.PI) / 180; return `${32 + r * Math.cos(a)} ${32 + r * Math.sin(a)}`; };
const arc = (from: number, to: number, r: number) => `M ${spot(angle(from), r)} A ${r} ${r} 0 ${angle(to) - angle(from) > 180 ? 1 : 0} 1 ${spot(angle(to), r)}`;

export function ValvePuzzle() {
  const { t } = useTranslation();
  const k = useZoom(320, 180, 190);
  const [v, setV] = useState(newValves); const [note, setNote] = useState<'' | 'low' | 'burst'>('');
  const [turning, setTurning] = useState<{ id: ValveId; f: number } | null>(null);
  const lock = v.burst || turning !== null;

  useEffect(() => {
    if (!turning) return;
    const n = setTimeout(() => setTurning(turning.f >= 7 ? null : { ...turning, f: turning.f + 1 }), 55);
    return () => clearTimeout(n);
  }, [turning]);
  useEffect(() => { if (!v.burst) return; const n = setTimeout(() => setV(newValves()), 1500); return () => clearTimeout(n); }, [v]);

  const turn = (id: ValveId) => {
    if (lock || v.used.includes(id)) return;
    const next = turnValve(v, id);
    play('valve'); setTurning({ id, f: 0 }); setV(next); setNote('');
    if (next.burst) { setTimeout(() => play('steam'), 260); setNote('burst'); apply(afterBurst); }
  };
  const lever = () => {
    if (lock) return;
    if (pullLever(v)) resolve(afterValves); else { play('lever'); setNote('low'); }
  };
  return (
    <Dialog title={t('puz.valves.title')} onClose={advance} wide puzzle>
      <Closeup img="close_valves" w={320} h={180} k={k}>
        <Footage k={k} />
        <svg className="dial" viewBox="0 0 64 64" style={at(223, 16, 64, 64)} role="img" aria-label={t('puz.valves.gauge', { n: v.pressure })}>
          <path d={arc(PRESSURE.limit, PRESSURE.top, 22)} stroke="#bf3138" strokeWidth="4" fill="none" />
          <path d={arc(PRESSURE.min, PRESSURE.max, 22)} stroke="#22909a" strokeWidth="6" fill="none" />
          <g style={{ transform: `rotate(${angle(v.pressure)}deg)`, transformOrigin: '32px 32px', transition: 'transform .6s cubic-bezier(.3,1.4,.6,1)' }}><path d="M31 34h2l-.4-23h-1.2z" fill="#1a080d" /></g>
          <circle cx="32" cy="32" r="3" fill="#1a080d" />
          <text x="32" y="51" textAnchor="middle" fontSize="9" fill="#1a080d" fontWeight="600">{v.pressure}</text>
        </svg>
        {IDS.map((id, i) => {
          const used = v.used.includes(id); const f = turning?.id === id ? turning.f : 0; const n = VALVES[id];
          return (
            <button key={id} type="button" className={`wheel ${used ? 'used' : ''}`} style={at(34 + i * 52, 98, 48, 48)} disabled={used} onClick={() => turn(id)} aria-label={t('puz.valves.turn', { id, n: n > 0 ? `+${n}` : n })}>
              <i style={{ backgroundImage: 'url(./assets/img/wheel.png)', backgroundPositionX: `calc(${-48 * f} * var(--z))` }} /><b>{id}</b><em>{n > 0 ? `+${n}` : `−${-n}`}</em>
            </button>
          );
        })}
        <button type="button" className="lever" style={at(268, 90, 26, 70)} onClick={lever} aria-label={t('puz.valves.lever')}><i /></button>
        {v.burst && <div className="steam" />}
      </Closeup>
      <p className={`status ${note ? 'bad' : ''}`} role="status">{note ? t(`puz.valves.${note}`) : t('puz.valves.screen')}</p>
      <div className="row"><Button primary disabled={lock} onClick={lever}>{t('puz.valves.lever')}</Button><Button disabled={lock || !v.used.length} onClick={() => { setV(newValves()); setNote(''); }}>{t('puz.valves.reset')}</Button><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}

const VIEW = { x: 384, y: 106, w: 250, h: 103 }; // the part of the room the camera sees
const WHEEL_X: Record<ValveId, number> = { A: 456, B: 480, C: 504, D: 528 };

/** Footage of an earlier body at this wall: A, C, B, and then one turn too many. */
function Footage({ k }: { k: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!; const g = c.getContext('2d')!; const d = devicePixelRatio || 1;
    c.width = Math.round(150 * k * d); c.height = Math.round(62 * k * d);
    const s = c.width / VIEW.w;
    const img = (n: string) => { const i = new Image(); i.src = `./assets/img/${n}.png`; return i; };
    const room = img('life'), body = img('player_normal');
    let raf = 0; const t0 = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!room.complete || !body.complete || !room.naturalWidth || !body.naturalWidth) return;
      const t = ((now - t0) / 1000) % 11.5; const step = Math.min(3, Math.floor(t / 2)); const p = t < 8 ? t % 2 : 2; const id = OTHER_TURNS[step];
      const prev = step ? WHEEL_X[OTHER_TURNS[step - 1]] - 22 : 420; const goal = WHEEL_X[id] - 22;
      const walk = Math.min(1, p / 0.8); const x = t < 8 ? prev + (goal - prev) * walk : goal - Math.min(16, (t - 8) * 40);
      const turning = t < 8 && walk === 1; const hurt = t >= 7.7;
      const f = hurt ? 19 : turning ? 16 : Math.abs(goal - prev) > 1 ? Math.floor(p * 10) % 12 : 12;
      const left = goal < prev && walk < 1;
      g.imageSmoothingEnabled = false; g.setTransform(s, 0, 0, s, 0, 0);
      g.drawImage(room, VIEW.x, VIEW.y, VIEW.w, VIEW.h, 0, 0, VIEW.w, VIEW.h);
      g.save(); g.translate(x - VIEW.x, 207 - VIEW.y); if (left) g.scale(-1, 1); g.drawImage(body, f * 64, 0, 64, 104, -32, -97, 64, 104); g.restore();
      if (turning && !hurt) { g.strokeStyle = '#8df0ea'; g.lineWidth = 2; g.beginPath(); g.arc(WHEEL_X[id] - VIEW.x, 136 - VIEW.y, 12, 0, 7); g.stroke(); }
      if (hurt) for (let i = 0; i < 14; i++) { const a = (t * 1.7 + i * 0.37) % 1; g.fillStyle = `rgba(198,214,223,${0.55 * (1 - a)})`; g.beginPath(); g.arc(528 - VIEW.x - a * 46 + Math.sin(i * 5) * 9, 136 - VIEW.y + Math.cos(i * 3) * 12 - a * 14, 5 + a * 13, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(18,68,79,.42)'; g.fillRect(0, 0, VIEW.w, VIEW.h);
      g.fillStyle = 'rgba(5,6,11,.3)'; for (let y = 0; y < VIEW.h; y += 3) g.fillRect(0, y, VIEW.w, 1);
      g.font = '600 22px "IBM Plex Mono", monospace'; g.fillStyle = '#e8f0f0';
      OTHER_TURNS.slice(0, t < 8 ? step + (turning ? 1 : 0) : 4).forEach((v, i) => { g.fillStyle = hurt && i === 3 ? '#ee5a50' : '#e8f0f0'; g.fillText(v, 8 + i * 21, 24); });
      if (t > 10.9) { g.fillStyle = `rgba(5,6,11,${(t - 10.9) / 0.6})`; g.fillRect(0, 0, VIEW.w, VIEW.h); }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [k]);
  const { t } = useTranslation();
  return <canvas ref={ref} className="footage" style={at(40, 17, 150, 62)} role="img" aria-label={`${t('puz.valves.screen')} ${OTHER_TURNS.join(', ')}`} />;
}
