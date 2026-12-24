import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { GAMES, cameFrom, urlOf, type Game, type Lang } from './games';
import { H, W, draw, type Scene } from './scenes';
import { isMuted, setMuted, start, tick, tilt } from './sound';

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

export function App() {
  const [lang, setLang] = useState<Lang>(firstLang);
  const [i, setI] = useState(() => Math.max(0, cameFrom() >= 0 ? cameFrom() : Number(localStorage.getItem('bn:last') ?? 0) % GAMES.length || 0));
  const [lean, setLean] = useState(0);
  const [going, setGoing] = useState(false);
  const [mute, setMute] = useState(isMuted);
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
  // Le bouton « retour » du navigateur peut rendre la page telle quelle : on la réarme.
  useEffect(() => {
    const back = () => setGoing(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (going || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') turn(-1);
      else if (e.key === 'ArrowRight') turn(1);
      else if (e.key === 'Enter' && !(e.target as HTMLElement).closest('a,button')) go();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [going, turn, go]);

  const swipe = useRef<number | null>(null);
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

          <div className="cabinet" data-testid="cabinet">
            <div className="marquee"><strong key={g.id + lang} style={{ '--n': g.name[lang].length } as CSSProperties}>{g.name[lang]}</strong></div>
            <div
              className="bezel"
              onPointerDown={(e) => (swipe.current = e.clientX)}
              onPointerUp={(e) => {
                const d = swipe.current === null ? 0 : e.clientX - swipe.current;
                swipe.current = null;
                if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1);
              }}
            >
              <div className={`crt${going ? ' going' : ''}`} aria-live="polite">
                <Screen scene={g.id} />
                <p className="hud"><span>{g.topic[lang]}</span><span>{g.count} {L('jeux', 'games')}</span></p>
                <p className="press">{going ? L('C’est parti', 'Here we go') : L('Appuie sur le bouton', 'Press the button')}</p>
              </div>
            </div>
            <div className="panel">
              <div className="stick" style={{ '--lean': lean } as CSSProperties}>
                <button onClick={() => turn(-1)} aria-label={L('Jeu précédent', 'Previous game')} data-testid="left"><svg viewBox="0 0 20 20"><path d="M14 3 5 10l9 7z" /></svg></button>
                <i aria-hidden="true"><b /></i>
                <button onClick={() => turn(1)} aria-label={L('Jeu suivant', 'Next game')} data-testid="right"><svg viewBox="0 0 20 20"><path d="m6 3 9 7-9 7z" /></svg></button>
              </div>
              <button className="fire" onClick={go} disabled={going} data-testid="play"><span>{L('Jouer', 'Play')}</span></button>
            </div>
            <div className="belly" aria-hidden="true">
              <div className="coin"><i /><i /></div>
            </div>
            <div className="foot" aria-hidden="true" />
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

        {scores.length > 0 && (
          <section className="scores" data-testid="scores">
            <h2>{L('Tes scores', 'Your scores')}</h2>
            <table>
              <thead><tr><th>{L('Jeu', 'Game')}</th><th>{L('Parties', 'Rounds')}</th><th>Points</th></tr></thead>
              <tbody>{scores.map(({ x, p }) => <tr key={x.id}><td>{x.name[lang]}</td><td>{num(p!.played)}</td><td>{num(p!.score)}</td></tr>)}</tbody>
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
