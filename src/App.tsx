import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { GAMES, cameFrom, urlOf, type Game, type Lang } from './games';
import { BACK, PRICE, cash, coins, draw as pull, golds, record, settle, streak, toys, wins } from './prizes';
import { createRun } from './runner';
import { H, W, draw, type Scene } from './scenes';
import { beep, best, crank, isMuted, prize, setMuted, start, tick, tilt } from './sound';
import { msToMidnight, publish, tickets } from './today';
import { TOYS, paint, type Toy } from './toys';

const CALM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const firstLang = (): Lang => {
  for (const k of ['bn:lang', 'hx:lang', 'hh:lang', 'es:lang', 'ap:lang']) {
    const v = localStorage.getItem(k);
    if (v === 'fr' || v === 'en') return v;
  }
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
};
const vars = (g: Game) => ({ '--g1': g.colors[0], '--g2': g.colors[1], '--g3': g.colors[2] }) as CSSProperties;

/** L'écran : une petite scène en pixels, en pause quand on ne la voit pas. */
function Screen({ scene }: { scene: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext('2d')!;
    let raf = 0;
    let last = 0;
    let seen = true;
    draw[scene](c, 1.6);
    if (CALM) return;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (!seen || ms - last < 45) return;
      last = ms;
      draw[scene](c, ms / 1000);
    };
    raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [scene]);
  return <canvas ref={ref} width={W} height={H} aria-hidden="true" />;
}

type Say = (fr: string, en: string) => string;
/** « Traversée », la partie cachée derrière le monnayeur : elle se joue sur l'écran de la borne. */
function Arcade({ L, press, onQuit, onEnd }: { L: Say; press: { current: { down: () => void; up: () => void } | null }; onQuit: () => void; onEnd: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState({ score: 0, coins: 0, over: false, top: false });
  const quit = useRef(onQuit);
  quit.current = onQuit;
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    let game = createRun(beep);
    let raf = 0;
    let last = 0;
    let closed = false;
    let top = false;
    const again = () => { game = createRun(beep); closed = false; top = false; setHud({ score: 0, coins: 0, over: false, top: false }); };
    const down = () => (game.run.over ? game.run.at > 0.6 && again() : game.press());
    const up = () => game.release();
    press.current = { down, up };
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.033, last ? (ms - last) / 1000 : 0);
      last = ms;
      if (document.hidden) return;
      game.step(dt);
      game.draw(c);
      if (game.run.over && !closed) {
        closed = true;
        top = cash(game.run.score, game.run.coins);
        if (top) best();
        onEnd();
      }
      setHud((h) => (h.score === game.run.score && h.coins === game.run.coins && h.over === game.run.over && h.top === top ? h : { score: game.run.score, coins: game.run.coins, over: game.run.over, top }));
    };
    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return quit.current();
      if (![' ', 'ArrowUp', 'Enter'].includes(e.key)) return;
      e.preventDefault();
      if (!e.repeat) down();
    };
    const ku = (e: KeyboardEvent) => { if ([' ', 'ArrowUp', 'Enter'].includes(e.key)) { e.preventDefault(); up(); } };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => { cancelAnimationFrame(raf); press.current = null; window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <canvas ref={ref} width={W} height={H} aria-label={L('Traversée, le jeu de la borne', 'Crossing, the cabinet’s own game')} data-testid="arcade" data-over={hud.over} />
      <p className="hud"><span data-testid="arcade-score">{hud.score}</span><span>{hud.over ? L(`Record ${record()}`, `Best ${record()}`) : L(`${hud.coins} jetons`, `${hud.coins} tokens`)}</span></p>
      {hud.over && <p className="over" data-testid="arcade-over">{hud.top ? L('Nouveau record !', 'New record!') : L('Perdu', 'Game over')}<br />{L(`+${hud.coins} jetons`, `+${hud.coins} tokens`)}</p>}
      {hud.over && <p className="press">{L('Rejouer ?', 'Play again?')}</p>}
    </>
  );
}
/** Un jouet, ou son ombre s'il n'est pas encore sorti. */
function Doll({ toy, shadow }: { toy: Toy; shadow?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 12, 12); paint(c, toy, shadow); }, [toy, shadow]);
  return <canvas ref={ref} width={12} height={12} aria-hidden="true" />;
}
const clock = (ms: number) => { const m = Math.ceil(ms / 60_000); return m < 60 ? `${m}\u00a0min` : `${Math.floor(m / 60)}\u00a0h\u00a0${String(m % 60).padStart(2, '0')}`; };

export function App() {
  const [lang, setLang] = useState<Lang>(firstLang);
  const [i, setI] = useState(() => Math.max(0, cameFrom() >= 0 ? cameFrom() : Number(localStorage.getItem('bn:last') ?? 0) % GAMES.length || 0));
  const [lean, setLean] = useState(0);
  const [going, setGoing] = useState(false);
  const [mute, setMute] = useState(isMuted);
  const [play, setPlay] = useState(false);
  const [, redraw] = useState(0);
  const [won, setWon] = useState<{ toy: Toy; fresh: boolean; gold: boolean; id: number } | null>(null);
  const [spin, setSpin] = useState(false);
  const button = useRef<{ down: () => void; up: () => void } | null>(null);
  const room = useRef<HTMLDivElement>(null);
  const g = GAMES[i];
  const L = (fr: string, en: string) => (lang === 'fr' ? fr : en);

  const turn = useCallback((dir: number) => {
    setLean(dir);
    window.setTimeout(() => setLean(0), 170);
    setI((v) => {
      const n = (v + dir + GAMES.length) % GAMES.length;
      tilt(n);
      return n;
    });
  }, []);
  const choose = (n: number) => {
    if (n === i) return;
    tilt(n);
    setI(n);
  };
  const go = useCallback(() => {
    localStorage.setItem('bn:last', String(i));
    setGoing(true);
    start();
    window.setTimeout(() => window.location.assign(urlOf(GAMES[i])), 850);
  }, [i]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = L('La Borne, quatre jeux de devinettes', 'La Borne, four guessing games');
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  // Les défis finis pendant l'absence rapportent leur capsule dorée au retour.
  useEffect(() => {
    const look = () => { publish(); settle(); redraw((n) => n + 1); };
    look();
    const id = window.setInterval(() => redraw((n) => n + 1), 30_000);
    window.addEventListener('pageshow', look);
    window.addEventListener('focus', look);
    return () => { window.clearInterval(id); window.removeEventListener('pageshow', look); window.removeEventListener('focus', look); };
  }, []);
  const insert = () => { start(); setPlay(true); room.current?.scrollIntoView({ block: 'center', behavior: CALM ? 'auto' : 'smooth' }); };
  const crankIt = () => {
    if (spin) return;
    const gold = golds() > 0;
    const r = pull();
    if (!r) return;
    setWon(null);
    setSpin(true);
    crank();
    window.setTimeout(() => { setSpin(false); setWon({ ...r, gold, id: Date.now() }); prize(r.fresh, gold); redraw((n) => n + 1); }, CALM ? 100 : 1100);
  };
  // Le bouton « retour » du navigateur peut rendre la page telle quelle : on la réarme.
  useEffect(() => {
    const back = () => setGoing(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (play || going || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') turn(-1);
      else if (e.key === 'ArrowRight') turn(1);
      else if (e.key === 'Enter' && !(e.target as HTMLElement).closest('a,button')) go();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [play, going, turn, go]);

  const swipe = useRef<number | null>(null);
  const day = tickets();
  const left = day.filter((t) => !t.done).length;
  const mine = toys();
  const have = TOYS.filter((t) => mine[t.id]).length;
  const can = golds() > 0 || coins() >= PRICE;
  const scores = GAMES.map((x) => ({ x, p: x.progress() })).filter((r) => r.p).sort((a, b) => b.p!.score - a.p!.score);
  const num = (n: number) => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB');

  return (
    <>
      <main style={vars(g)}>
        <section className="room">
          <div className="top">
            <button onClick={() => (localStorage.setItem('bn:lang', lang === 'fr' ? 'en' : 'fr'), setLang(lang === 'fr' ? 'en' : 'fr'), tick())} data-testid="lang">{lang === 'fr' ? 'English' : 'Français'}</button>
            <button aria-pressed={!mute} onClick={() => (setMuted(!mute), setMute(!mute), tick())} data-testid="mute">{mute ? L('Son coupé', 'Sound off') : L('Son activé', 'Sound on')}</button>
          </div>

          <div className="pitch">
            <h1>La Borne</h1>
            <p className="lead">{L('Quatre jeux de devinettes, gratuits et sans inscription. Tourne le manche, appuie sur le bouton.', 'Four guessing games, free, with no sign-up. Move the stick, press the button.')}</p>
            <div className="picks" role="group" aria-label={L('Choisir un jeu', 'Pick a game')}>
              {GAMES.map((x, n) => (
                <button key={x.id} aria-pressed={n === i} style={vars(x)} onClick={() => choose(n)} data-testid={`pick-${x.id}`}>
                  <b>{x.topic[lang]}</b>
                  <span>{x.name[lang]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="cabinet" data-testid="cabinet" ref={room}>
            <div className="marquee"><strong key={play ? 'run' : g.id + lang} style={{ '--n': (play ? L('Traversée', 'Crossing') : g.name[lang]).length } as CSSProperties}>{play ? L('Traversée', 'Crossing') : g.name[lang]}</strong></div>
            <div
              className="bezel"
              onPointerDown={(e) => { swipe.current = e.clientX; button.current?.down(); }}
              onPointerUp={(e) => {
                if (button.current) return button.current.up();
                const d = swipe.current === null ? 0 : e.clientX - swipe.current;
                swipe.current = null;
                if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1);
              }}
            >
              <div className={`crt${going ? ' going' : ''}`} aria-live={play ? 'off' : 'polite'}>
                {play ? <Arcade L={L} press={button} onQuit={() => setPlay(false)} onEnd={() => redraw((n) => n + 1)} /> : <><Screen scene={g.id} />
                <p className="hud"><span>{g.topic[lang]}</span><span>{g.count} {L('jeux', 'games')}</span></p>
                <p className="press">{going ? L('C’est parti', 'Here we go') : L('Appuie sur le bouton', 'Press the button')}</p></>}
              </div>
            </div>
            <div className="panel">
              <div className="stick" style={{ '--lean': lean } as CSSProperties}>
                <button onClick={() => (setPlay(false), turn(-1))} aria-label={L('Jeu précédent', 'Previous game')} data-testid="left"><svg viewBox="0 0 20 20"><path d="M14 3 5 10l9 7z" /></svg></button>
                <i aria-hidden="true"><b /></i>
                <button onClick={() => (setPlay(false), turn(1))} aria-label={L('Jeu suivant', 'Next game')} data-testid="right"><svg viewBox="0 0 20 20"><path d="m6 3 9 7-9 7z" /></svg></button>
              </div>
              {play ? <button className="fire" key="saut" onPointerDown={(e) => { e.preventDefault(); button.current?.down(); }} onPointerUp={() => button.current?.up()} onPointerCancel={() => button.current?.up()} onContextMenu={(e) => e.preventDefault()} data-testid="jump"><span>{L('Saut', 'Jump')}</span></button> : <button className="fire" onClick={go} disabled={going} data-testid="play"><span>{L('Jouer', 'Play')}</span></button>}
            </div>
            <div className="belly">
              {play ? <button className="coin quit" onClick={() => setPlay(false)} data-testid="quit">{L('Quitter la partie', 'Leave the game')}</button> : <button className="coin" onClick={insert} data-testid="coin"><i /><span>{L('Glisse une pièce', 'Insert a coin')}</span><i /></button>}
            </div>
            <div className="foot" aria-hidden="true" />
          </div>
        </section>

        <section className="quad" data-testid="quad">
          <div className="quad-head">
            <h2>{L('Le quadruplé du jour', 'Today’s grand slam')}</h2>
            <p>{left ? L(`Un défi par jeu. Encore ${left} pour gagner une capsule dorée. Prochains défis dans ${clock(msToMidnight())}.`, `One challenge per game. ${left} more to win a golden capsule. New ones in ${clock(msToMidnight())}.`) : L(`C’est fait, ta capsule dorée t’attend plus bas. Prochains défis dans ${clock(msToMidnight())}.`, `All done: your golden capsule is waiting below. New ones in ${clock(msToMidnight())}.`)}{streak() > 1 && ` ${L(`${streak()} jours de suite.`, `${streak()} days in a row.`)}`}</p>
          </div>
          <ol>
            {day.map((t, n) => (
              <li key={t.url} style={{ ...vars(GAMES[t.game]), '--d': `${[-1.4, 0.8, -0.6, 1.3][n]}deg` } as CSSProperties}>
                <a href={t.url} className={t.done ? 'done' : ''} data-testid="ticket" onClick={() => localStorage.setItem('bn:last', String(t.game))}>
                  <span>{GAMES[t.game].name[lang]}</span>
                  <b>{t.name[lang]}</b>
                  <em>{t.done ? L('Réussi', 'Done') : L('Relever le défi', 'Take the challenge')}</em>
                </a>
              </li>
            ))}
          </ol>
        </section>

        <section className="prizes" data-testid="prizes">
          <div className="machine">
            <div className="globe" aria-hidden="true">{Array.from({ length: 15 }, (_, n) => <i key={n} style={{ '--c': ['#ff4b33', '#ffd23f', '#0e93a3', '#8a55b0', '#3aa35f'][n % 5], left: `${[6, 26, 46, 66, 16, 36, 56, 76, 8, 28, 48, 70, 20, 42, 62][n]}%`, bottom: `${[2, 0, 3, 1, 18, 17, 19, 17, 34, 35, 33, 34, 50, 51, 49][n]}%`, rotate: `${n * 47}deg` } as CSSProperties} />)}</div>
            <div className="till">
              <button className={`crank${spin ? ' turning' : ''}`} onClick={crankIt} disabled={!can || spin} aria-label={L('Tourner la poignée', 'Turn the handle')} data-testid="crank"><i /></button>
              <div className="chute" aria-live="polite">{won ? <div className={`out${won.gold ? ' gold' : ''}`} key={won.id} data-testid="won"><Doll toy={won.toy} /></div> : null}</div>
            </div>
          </div>
          <div className="shelf">
            <h2>{L('Le distributeur', 'The toy machine')}</h2>
            <p className="say">{won ? <><b>{won.toy.name[lang]}.</b> {won.fresh ? L('Nouveau sur ton étagère.', 'New on your shelf.') : L(`Tu l’avais déjà : ${BACK} jetons rendus.`, `You already had it: ${BACK} tokens back.`)}</> : golds() ? L('Une capsule dorée t’attend : tourne la poignée.', 'A golden capsule is waiting: turn the handle.') : L(`Glisse une pièce dans la borne et ramasse des jetons. Une capsule en coûte ${PRICE}.`, `Insert a coin in the cabinet and pick up tokens. A capsule costs ${PRICE}.`)}</p>
            <p className="purse"><span data-testid="coins"><b>{num(coins())}</b> {L(coins() > 1 ? 'jetons' : 'jeton', coins() === 1 ? 'token' : 'tokens')}</span>{golds() > 0 && <span><b>{golds()}</b> {L(golds() > 1 ? 'capsules dorées' : 'capsule dorée', golds() === 1 ? 'golden capsule' : 'golden capsules')}</span>}<span><b>{have}</b> {L(`${have > 1 ? 'jouets' : 'jouet'} sur ${TOYS.length}`, `of ${TOYS.length} toys`)}</span></p>
            <ul>{TOYS.map((t) => <li key={t.id} className={`${mine[t.id] ? 'own' : ''}${t.gold ? ' gold' : ''}`} title={mine[t.id] ? t.name[lang] : L('Pas encore sorti', 'Not found yet')}><Doll toy={t} shadow={!mine[t.id]} /></li>)}</ul>
          </div>
        </section>

        <section className="flyers">
          <h2>{L('À l’affiche', 'Now showing')}</h2>
          <div className="grid">
            {GAMES.map((x) => (
              <a key={x.id} href={urlOf(x)} style={vars(x)} data-testid={`link-${x.id}`} onClick={() => localStorage.setItem('bn:last', String(GAMES.indexOf(x)))}>
                <div className="shot"><Screen scene={x.id} /></div>
                <h3>{x.name[lang]}</h3>
                <p className="what">{x.topic[lang]}, {x.count} {L('jeux', 'games')}</p>
                <p>{x.text[lang]}</p>
                <p>{x.also[lang]}</p>
                <span className="open">{L(`Ouvrir ${x.name.fr}`, `Open ${x.name.en}`)}</span>
              </a>
            ))}
          </div>
        </section>

        {(scores.length > 0 || record() > 0) && (
          <section className="scores" data-testid="scores">
            <h2>{L('Tes scores', 'Your scores')}</h2>
            {wins().length > 0 && <p className="quads">{L(`${wins().length} ${wins().length > 1 ? 'quadruplés réussis' : 'quadruplé réussi'}.`, `${wins().length} grand ${wins().length === 1 ? 'slam' : 'slams'} completed.`)}</p>}
            <table>
              <thead><tr><th>{L('Jeu', 'Game')}</th><th>{L('Parties', 'Rounds')}</th><th>Points</th></tr></thead>
              <tbody>{record() > 0 && <tr><td>{L('Traversée', 'Crossing')}</td><td>{L('record', 'best')}</td><td>{num(record())}</td></tr>}{scores.map(({ x, p }) => <tr key={x.id}><td>{x.name[lang]}</td><td>{num(p!.played)}</td><td>{num(p!.score)}</td></tr>)}</tbody>
            </table>
            <p>{L('Lus dans ton navigateur, ils ne sont envoyés nulle part.', 'Read from your browser and never sent anywhere.')}</p>
          </section>
        )}
      </main>
      <footer>
        <p>{L('Pas de compte, pas de publicité, pas de mesure d’audience. Ta progression reste dans ton navigateur.', 'No account, no ads, no tracking. Your progress stays in your browser.')}</p>
        <p>{L('Projets de fans, non officiels. Oracle Hextech n’est ni approuvé ni sponsorisé par Riot Games. Hautes Herbes n’est ni approuvé ni sponsorisé par Nintendo, Game Freak ou The Pokémon Company.', 'Unofficial fan projects. Hextech Oracle is not endorsed or sponsored by Riot Games. Tall Grass is not endorsed or sponsored by Nintendo, Game Freak or The Pokémon Company.')}</p>
      </footer>
    </>
  );
}
