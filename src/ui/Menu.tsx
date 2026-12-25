import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ENDINGS, type EndId } from '../core/engine';
import { readChapter } from '../core/save';
import type { Chapter, GameState } from '../core/state';
import { ALL_CLUES } from '../data';
import { bodyVars } from '../i18n';
import { load, loadChapter, startNew, toMenu, useStore } from '../store';
import { startFilm } from './Film';
import { FullButton } from './fullscreen';
import { Button, Dialog, SettingsForm, SlotList, useSaves } from './common';

export function Menu() {
  const { t } = useTranslation();
  const meta = useStore((s) => s.meta);
  const { saves } = useSaves();
  const [page, setPage] = useState<null | 'load' | 'settings' | 'endings' | 'credits' | 'new' | 'chapters'>(null);
  const auto = saves?.find((s) => s.slot === 'auto');
  const back = () => setPage(null);
  return (
    <main className="menu">
      <header>
        <h1>{t('ui.title')}</h1>
        <p>{t('ui.tagline')}</p>
      </header>
      <nav key={saves ? 'ready' : 'wait'}>
        {auto?.status === 'ok' && <Button primary autoFocus onClick={() => void load('auto')}>{t('ui.continue')}</Button>}
        <Button primary={auto?.status !== 'ok'} autoFocus={auto?.status !== 'ok'} onClick={() => (auto?.status === 'ok' ? setPage('new') : startNew())}>{t('ui.new')}</Button>
        <Button onClick={() => setPage('load')} disabled={!saves?.some((s) => s.status !== 'empty')}>{t('ui.load')}</Button>
        <Button onClick={() => setPage('chapters')}>{t('ui.chapters')}</Button>
        <Button onClick={() => setPage('endings')}>{t('ui.endings')}</Button>
        <Button onClick={() => setPage('settings')}>{t('ui.settings')}</Button>
        <Button onClick={startFilm}>{t('ui.film')}</Button>
        <Button onClick={() => setPage('credits')}>{t('ui.credits')}</Button>
        <FullButton words />
      </nav>
      <footer>{t('ui.bodyNo', { cycle: meta.nextCycle })} · {t('ui.found', { n: meta.endings.length })}</footer>
      {page === 'new' && <Dialog title={t('ui.new')} onClose={back}><p>{t('ui.newWarn')}</p><div className="row"><Button primary onClick={startNew}>{t('ui.newYes')}</Button><Button onClick={back}>{t('ui.back')}</Button></div></Dialog>}
      {page === 'load' && saves && <Dialog title={t('ui.load')} onClose={back}><SlotList saves={saves} canPick={(s) => s.status === 'ok'} pick={(s) => void load(s)} /><div className="row"><Button onClick={back}>{t('ui.back')}</Button></div></Dialog>}
      {page === 'settings' && <Dialog title={t('ui.settings')} onClose={back}><SettingsForm /><div className="row"><Button onClick={back}>{t('ui.back')}</Button></div></Dialog>}
      {page === 'endings' && (
        <Dialog title={t('ui.endings')} onClose={back} wide>
          <p className="dim">{t('ui.found', { n: meta.endings.length })}</p>
          <ul className="endings">
            {ENDINGS.map((e) => {
              const found = meta.endings.includes(e);
              return <li key={e} className={found ? 'found' : ''}>{found ? <img src={`./assets/img/end_${e}.png`} alt="" /> : <i aria-hidden="true">07</i>}<strong>{found ? t(`end.${e}.name`) : '???'}</strong><span>{found ? t(`end.${e}.text`) : t('end.locked')}</span></li>;
            })}
          </ul>
          <div className="row"><Button onClick={back}>{t('ui.back')}</Button></div>
        </Dialog>
      )}
      {page === 'chapters' && <Chapters back={back} />}
      {page === 'credits' && <Dialog title={t('ui.credits')} onClose={back}>{['made', 'art', 'sound', 'font'].map((k) => <p key={k}>{t(`credit.${k}`)}</p>)}<div className="row"><Button onClick={back}>{t('ui.back')}</Button></div></Dialog>}
    </main>
  );
}

/** Chapters start as the player first reached them, with everything they had chosen until then. */
function Chapters({ back }: { back: () => void }) {
  const { t } = useTranslation();
  const [starts, setStarts] = useState<(GameState | null)[] | null>(null);
  useEffect(() => { void Promise.all([2, 3, 4, 5].map(readChapter)).then(setStarts); }, []);
  return (
    <Dialog title={t('ui.chapters')} onClose={back}>
      <p className="dim">{t('ui.chapterStart')}</p>
      <ul className="slots">
        {([1, 2, 3, 4, 5] as Chapter[]).map((n) => {
          const open = n === 1 || !!starts?.[n - 2];
          return <li key={n}><Button disabled={!open} onClick={() => (n === 1 ? startNew() : void loadChapter(n))}><strong>{t('ui.chapterN', { n })}</strong><span>{open ? t(`title.${n}`) : t('ui.notYet')}</span></Button></li>;
        })}
      </ul>
      <div className="row"><Button onClick={back}>{t('ui.back')}</Button></div>
    </Dialog>
  );
}

export function End() {
  const { t } = useTranslation();
  const { ended, game } = useStore();
  if (!ended) return null;
  const id: EndId = ended;
  return (
    <main className={`end ${id}`}>
      <img src={`./assets/img/end_${id}.png`} alt="" />
      <div>
        <h1>{t(`end.${id}.name`)}</h1>
        <p className="big">{t(`end.${id}.text`)}</p>
        {id === 'loop' && <p>{t('end.loop.next', bodyVars(game))}</p>}
        <p className="facts">{t('end.clues', { n: game.evidence.length, total: ALL_CLUES.length })} · {t('end.time', { m: Math.max(1, Math.round(game.playTime / 60)) })}</p>
        <div className="row"><Button primary autoFocus onClick={() => void load('auto')}>{t('ui.again')}</Button><Button onClick={toMenu}>{t('ui.toMenu')}</Button></div>
      </div>
    </main>
  );
}
