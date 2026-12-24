import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { play } from '../audio/audio';
import { cardReading } from '../core/puzzles';
import type { PuzzleId } from '../core/engine';
import type { Chapter } from '../core/state';
import { CLUES, cluesFound, objective, ROOMS } from '../data';
import { input, release } from '../game/input';
import { bodyVars } from '../i18n';
import { advance, choose, hintNow, openCard, openHint, readHint, save, toMenu, useStore } from '../store';
import { FullButton } from './fullscreen';
import { Button, Dialog, HintButton, SettingsForm, SlotList, useSaves } from './common';
import { BandsPuzzle } from './puzzles/Bands';
import { BodiesPuzzle } from './puzzles/Bodies';
import { CodePuzzle } from './puzzles/Code';
import { DosesPuzzle } from './puzzles/Doses';
import { BarPuzzle, PalmPuzzle } from './puzzles/Hold';
import { LampsPuzzle } from './puzzles/Lamps';
import { OrderPuzzle } from './puzzles/Order';
import { PowerPuzzle } from './puzzles/Power';
import { RodsPuzzle } from './puzzles/Rods';
import { SeatsPuzzle } from './puzzles/Seats';
import { ValvePuzzle } from './puzzles/Valves';
import { WavePuzzle } from './puzzles/Wave';

const PUZZLES: Record<PuzzleId, () => React.JSX.Element> = {
  power: PowerPuzzle, code: CodePuzzle, valves: ValvePuzzle, seats: SeatsPuzzle, doses: DosesPuzzle, bands: BandsPuzzle, palm: PalmPuzzle,
  order: OrderPuzzle, bar: BarPuzzle, rods: RodsPuzzle, bodies: BodiesPuzzle, lamps: LampsPuzzle, wave: WavePuzzle,
};

export function Play() {
  const { t } = useTranslation();
  const { wait, panel, game, near, toast, air } = useStore();
  const free = !wait && !panel;
  const covered = panel !== null || wait?.t === 'puzzle' || wait?.t === 'doc' || wait?.t === 'save' || wait?.t === 'title';
  const Puzzle = wait?.t === 'puzzle' ? PUZZLES[wait.id] : null;
  const awake = game.evidence.length > 0 && !game.flags.over; // nothing to read before the eyes are open

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const s = useStore.getState();
      if (e.repeat) return;
      if (e.code === 'KeyH') { release(); openHint(); }
      if (s.wait) return;
      if (e.key === 'Escape' && !s.panel) { release(); useStore.setState({ panel: 'pause' }); }
      if (e.key === 'Tab' && !s.panel) { e.preventDefault(); release(); useStore.setState({ panel: 'bag' }); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);

  return (
    <>
      <div className={`hud ${awake ? '' : 'off'}`}>
        <div className="goal">{t(`goal.${objective(game)}`)}</div>
        <div className="minds">
          <Meter label={t('ui.stability')} value={game.stability} low={50} />
          {game.reality < 100 && <Meter label={t('ui.reality')} value={game.reality} low={0} kind="real" />}
        </div>
        <div className="tools">
          <HintButton disabled={!free} />
          <Button aria-label={t('ui.bag')} disabled={!free} onClick={() => useStore.setState({ panel: 'bag' })}>{t('ui.clues', { n: cluesFound(game).length, total: CLUES[game.chapter].length })}</Button>
          <Button disabled={!free} onClick={() => useStore.setState({ panel: 'pause' })}>{t('ui.menu')}</Button>
          <FullButton disabled={!free} />
        </div>
      </div>
      {air !== null && wait?.t !== 'title' && <div className={`air ${air < 25 ? 'thin' : ''}`} role="meter" aria-label={t('ui.air')} aria-valuenow={Math.ceil(air)} aria-valuemin={0} aria-valuemax={ROOMS[game.room].air}><span>{t('ui.air')}</span><i><b style={{ width: `${(100 * air) / (ROOMS[game.room].air ?? 1)}%` }} /></i><output>{Math.ceil(air)}</output></div>}
      {toast && <Toast key={toast.n} id={toast.key} covered={covered} />}
      {free && <Controls near={near} />}
      {wait?.t === 'say' && <Speech key={`${wait.key}:${useStore.getState().rest.length}`} who={wait.who} id={wait.key} />}
      {wait?.t === 'choice' && <Choice id={wait.key} options={wait.options.map((o) => o.key)} />}
      {Puzzle && <Puzzle />}
      {wait?.t === 'title' && <TitleCard key={game.chapter} n={game.chapter} />}
      {wait?.t === 'doc' && wait.id === 'card' && <Card />}
      {wait?.t === 'doc' && wait.id !== 'card' && <Picture key={wait.id} id={wait.id} />}
      {wait?.t === 'save' && <SaveBox />}
      {panel === 'hint' && <HintBox />}
      {panel === 'bag' && <Bag />}
      {panel === 'pause' && <Pause />}
      {panel === 'settings' && <Dialog title={t('ui.settings')} onClose={() => useStore.setState({ panel: 'pause' })}><SettingsForm /><div className="row"><Button onClick={() => useStore.setState({ panel: 'pause' })}>{t('ui.back')}</Button></div></Dialog>}
    </>
  );
}

function Meter({ label, value, low, kind = '' }: { label: string; value: number; low: number; kind?: string }) {
  return (
    <div className={`mind ${kind}`} role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <span>{label}</span>
      <i>{Array.from({ length: 10 }, (_, k) => <b key={k} className={value > k * 10 ? (value < low ? 'low' : 'on') : ''} />)}</i>
    </div>
  );
}

/** The name of the chapter, on black, while the next room is made ready. */
function TitleCard({ n }: { n: Chapter }) {
  const { t } = useTranslation();
  useEffect(() => {
    const go = setTimeout(advance, 4200); let armed = false; const arm = setTimeout(() => { armed = true; }, 900);
    const key = (e: KeyboardEvent) => { if (armed && !e.repeat && ['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); advance(); } };
    addEventListener('keydown', key); return () => { clearTimeout(go); clearTimeout(arm); removeEventListener('keydown', key); };
  }, []);
  return <div className="titlecard" role="status" onClick={advance}><p>{t('ui.chapterN', { n })}</p><h1>{t(`title.${n}`)}</h1></div>;
}

/** The hints that may be read by now. The plainer one stays closed until it is asked for. */
function HintBox() {
  const { t } = useTranslation(); const s = useStore(); const { topic, ready, total } = hintNow(s);
  const shown = Math.min(ready, s.hintsRead[topic] ?? 1); const close = () => useStore.setState({ panel: null });
  return (
    <Dialog title={t('ui.hint')} onClose={close}>
      <div className="hints" aria-live="polite">{[1, 2].slice(0, shown).map((n) => <p key={n}>{t(`hint.${topic}.${n}`)}</p>)}</div>
      {shown === ready && ready < total && <p className="dim">{t('ui.hintLater')}</p>}
      <div className="row">{shown < ready && <Button onClick={() => readHint(topic, shown + 1)}>{t('ui.hintMore')}</Button>}<Button primary autoFocus onClick={close}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}

/** News of a clue waits behind an open window; news of a hint is wanted exactly there. */
function Toast({ id, covered }: { id: string; covered: boolean }) {
  const { t } = useTranslation(); const game = useStore((s) => s.game);
  const [on, setOn] = useState(true);
  useEffect(() => { const n = setTimeout(() => setOn(false), id === 'ui.hintReady' ? 7000 : 4200); return () => clearTimeout(n); }, [id]);
  return on ? <div className={`toast ${covered && id !== 'ui.hintReady' ? 'off' : ''}`} role="status">{t(id, bodyVars(game))}</div> : null;
}

function Controls({ near }: { near: string | null }) {
  const { t } = useTranslation();
  const moved = useStore((s) => s.game.room !== 'medbay' || s.game.items.length > 0 || s.game.flags.power !== undefined);
  const hold = (k: 'left' | 'right') => ({
    onPointerDown: (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); input[k] = true; },
    onPointerUp: () => { input[k] = false; }, onPointerCancel: () => { input[k] = false; }, onLostPointerCapture: () => { input[k] = false; },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  useEffect(() => release, []);
  return (
    <>
      {near && <button type="button" className="prompt" onClick={() => { input.use = true; }}><kbd>E</kbd>{t(`spot.${near}`)}</button>}
      {!near && !moved && <p className="keys"><span className="with-keys">{t('ui.keys')}</span><span className="with-touch">{t('ui.keysTouch')}</span></p>}
      <div className="touch">
        <div>
          <button type="button" aria-label={t('ui.left')} {...hold('left')}>◀</button>
          <button type="button" aria-label={t('ui.right')} {...hold('right')}>▶</button>
        </div>
        <button type="button" aria-label={t('ui.interact')} className="use" disabled={!near} onClick={() => { input.use = true; }}>●</button>
      </div>
    </>
  );
}

const split = (s: string, lang: string) => [...new Intl.Segmenter(lang, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);

function Speech({ who, id }: { who: string; id: string }) {
  const { t, i18n } = useTranslation();
  const { game, settings } = useStore();
  const text = t(`line.${id}`, bodyVars(game));
  const letters = useMemo(() => split(text, i18n.language), [text, i18n.language]);
  const [n, setN] = useState(0);
  const full = settings.instant || n >= letters.length;
  const all = useRef(false); all.current = full;

  useEffect(() => {
    if (full) return;
    const timer = setTimeout(() => {
      setN(n + 1);
      if (n % 3 === 0 && letters[n].trim()) play(who === 'eva' ? 'blip' : 'blipSelf', 0.7);
    }, /[.,?!…]/.test(letters[n - 1] ?? '') ? 170 : who === 'eva' ? 34 : 28);
    return () => clearTimeout(timer);
  }, [n, full, letters, who]);

  const next = () => { if (all.current) advance(); else setN(Infinity); };
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (!e.repeat && ['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); next(); } };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  return (
    <div className={`speech ${who}`} onPointerDown={next}>
      <div className="box">
        {who !== 'none' && <span className="who">{t(`who.${who}`)}</span>}
        <p aria-hidden="true">{full ? text : letters.slice(0, n).join('')}</p>
        <p className="sr" aria-live="polite">{text}</p>
        <button type="button" className={`more ${full ? 'on' : ''}`} aria-label={t('ui.next')} onPointerDown={(e) => { e.stopPropagation(); next(); }}>▼</button>
      </div>
    </div>
  );
}

function Choice({ id, options }: { id: string; options: string[] }) {
  const { t } = useTranslation();
  const list = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  // a key still down from the last line must not pick an answer
  useEffect(() => { const n = setTimeout(() => setArmed(true), 350); return () => clearTimeout(n); }, []);
  useEffect(() => { if (armed) list.current?.querySelector('button')?.focus(); }, [armed]);
  const key = (e: React.KeyboardEvent) => {
    const all = [...list.current!.querySelectorAll('button')]; const i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'ArrowDown') all[(i + 1) % all.length].focus();
    if (e.key === 'ArrowUp') all[(i - 1 + all.length) % all.length].focus();
  };
  return (
    <div className="speech choice"><div className="box" role="group" aria-label={t(`choice.${id}`)} ref={list} onKeyDown={key}>
      <p>{t(`choice.${id}`)}</p>
      {options.map((o, i) => <Button key={o} disabled={!armed} onClick={() => choose(i)}>{t(`choice.${o}`)}</Button>)}
    </div></div>
  );
}

function Card() {
  const { t } = useTranslation();
  const reads = useStore((s) => Number(s.game.flags.cardReads ?? 1));
  return (
    <Dialog title={t('doc.card.title')} onClose={advance}>
      <div className="card" style={{ backgroundImage: "url(./assets/img/close_card.png)" }}><span className="head">{t('doc.card.body')}</span><span className="digits">{cardReading(reads)}</span><span className="sign">{t('doc.card.sign')}</span></div>
      <div className="row"><Button primary onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}

/** A picture that fills the screen. It rises out of the dark; nothing jumps. */
function Picture({ id }: { id: string }) {
  const { t } = useTranslation();
  const [ok, setOk] = useState(false);
  useEffect(() => { const n = setTimeout(() => setOk(true), 2600); return () => clearTimeout(n); }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (ok && !e.repeat && ['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); advance(); } };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [ok]);
  return (
    <div className="face" onClick={() => ok && advance()}>
      <img src={`./assets/img/${id}.png`} alt={t(`doc.${id}`)} />
      <button type="button" className={`more ${ok ? 'on' : ''}`} aria-label={t('ui.next')} disabled={!ok}>▼</button>
    </div>
  );
}

function SaveBox() {
  const { t } = useTranslation();
  const { saves } = useSaves();
  const [ask, setAsk] = useState<'1' | '2' | '3' | null>(null);
  const [note, setNote] = useState('');
  const store = async (slot: '1' | '2' | '3') => { const ok = await save(slot); setNote(t(ok ? 'ui.saved' : 'ui.saveFail')); if (ok) { play('sync', 0.5); setTimeout(() => { if (useStore.getState().wait?.t === 'save') advance(); }, 900); } };
  return (
    <Dialog title={t('ui.saveTitle')} onClose={advance}>
      {note ? <p role="status">{note}</p> : ask ? <><p>{t('ui.overwrite')}</p><div className="row"><Button primary onClick={() => void store(ask)}>{t('ui.yes')}</Button><Button onClick={() => setAsk(null)}>{t('ui.no')}</Button></div></>
        : saves && <SlotList saves={saves.filter((s) => s.slot !== 'auto')} canPick={() => true} pick={(s) => { const slot = s as '1' | '2' | '3'; if (saves.find((x) => x.slot === s)?.status === 'empty') void store(slot); else setAsk(slot); }} />}
      <div className="row"><Button onClick={advance}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}

function Bag() {
  const { t } = useTranslation();
  const game = useStore((s) => s.game);
  const close = () => useStore.setState({ panel: null });
  // the chapter being played comes first
  const chapters = ([5, 4, 3, 2, 1] as Chapter[]).filter((n) => n <= game.chapter);
  return (
    <Dialog title={t('ui.bag')} onClose={close} wide>
      {game.items.length > 0 && <section><h3>{t('ui.items')}</h3>{game.items.map((i) => <div className="item" key={i}><span>{t(`item.${i}`)}</span>{i === 'card' && <Button onClick={openCard}>{t('ui.read')}</Button>}</div>)}</section>}
      {chapters.map((n) => {
        const found = cluesFound(game, n);
        return (
          <section key={n}>
            <h3>{t('ui.chapterN', { n })} · {t('ui.clues', { n: found.length, total: CLUES[n].length })}</h3>
            {found.length === 0 ? <p className="dim">{t('ui.bagEmpty')}</p> : <ul className="clues">{found.map((e) => <li key={e}><strong>{t(`clue.${e}.name`, bodyVars(game))}</strong><span>{t(`clue.${e}.text`, bodyVars(game))}</span></li>)}</ul>}
          </section>
        );
      })}
      <div className="row"><Button onClick={close}>{t('ui.close')}</Button></div>
    </Dialog>
  );
}

function Pause() {
  const { t } = useTranslation();
  const close = () => useStore.setState({ panel: null });
  return (
    <Dialog title={t('ui.paused')} onClose={close}>
      <div className="stack"><Button primary onClick={close}>{t('ui.resume')}</Button><Button onClick={() => useStore.setState({ panel: 'settings' })}>{t('ui.settings')}</Button><Button onClick={toMenu}>{t('ui.toMenu')}</Button></div>
    </Dialog>
  );
}
