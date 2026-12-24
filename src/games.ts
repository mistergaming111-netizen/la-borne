import type { Scene } from './scenes';

export type Lang = 'fr' | 'en';
type T = Record<Lang, string>;

export interface Game {
  id: Scene;
  /** Nom du dépôt, donc du dossier sur GitHub Pages. */
  repo: string;
  /** Port de développement. */
  port: number;
  name: T;
  topic: T;
  count: number;
  text: T;
  also: T;
  /** Fond, trait et encre de l'enseigne. */
  colors: [string, string, string];
  progress: () => { score: number; played: number } | null;
}

const json = (k: string) => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null');
  } catch {
    return null;
  }
};
type Modes = Record<string, { played?: number }>;
const total = (score: unknown, modes: Modes | undefined) => {
  const played = Object.values(modes ?? {}).reduce((n, m) => n + (Number(m?.played) || 0), 0);
  return played || Number(score) ? { score: Number(score) || 0, played } : null;
};

export const GAMES: Game[] = [
  {
    id: 'crystal',
    repo: 'oracle-hextech',
    port: 5181,
    name: { fr: 'Oracle Hextech', en: 'Hextech Oracle' },
    topic: { fr: 'League of Legends', en: 'League of Legends' },
    count: 25,
    text: { fr: 'Devine le champion à sa réplique, à ses runes ou à un bout d’illustration.', en: 'Guess the champion from a quote, a set of runes or a corner of artwork.' },
    also: { fr: 'Avec une conquête, une ligue, des cartes et 92 succès.', en: 'With a conquest, a league, cards and 92 achievements.' },
    colors: ['#0b2540', '#d9a441', '#ffe9b0'],
    progress: () => {
      const s = json('hx:stats:v1');
      return total(s?.score, s?.modes);
    },
  },
  {
    id: 'grass',
    repo: 'hautes-herbes',
    port: 5182,
    name: { fr: 'Hautes Herbes', en: 'Tall Grass' },
    topic: { fr: 'Pokémon', en: 'Pokémon' },
    count: 21,
    text: { fr: 'Reconnais les 1 025 Pokémon à leur cri, leur silhouette ou leur fiche.', en: 'Name all 1,025 Pokémon from a cry, a silhouette or a Pokédex entry.' },
    also: { fr: 'Avec des captures, des combats, neuf îles et 105 succès.', en: 'With catching, battles, nine isles and 105 achievements.' },
    colors: ['#1d8a4e', '#ffd23f', '#ffffff'],
    progress: () => {
      const s = json('hh:stats:v1');
      return total(s?.score, s?.modes);
    },
  },
  {
    id: 'globe',
    repo: 'escales',
    port: 5183,
    name: { fr: 'Escales', en: 'Stopovers' },
    topic: { fr: 'Géographie', en: 'Geography' },
    count: 26,
    text: { fr: 'Retrouve les pays par leur contour, leur drapeau ou leurs frontières.', en: 'Find countries by their outline, their flag or their borders.' },
    also: { fr: 'Avec un monde à conquérir, une compagnie aérienne et les départements français.', en: 'With a world to conquer, an airline to run and the French departments.' },
    colors: ['#1b6ca8', '#ff5a3c', '#ffffff'],
    progress: () => total(json('es:score'), json('es:modes')),
  },
  {
    id: 'rocket',
    repo: 'apogee',
    port: 5185,
    name: { fr: 'Apogée', en: 'Apogee' },
    topic: { fr: 'Espace', en: 'Space' },
    count: 40,
    text: { fr: 'Reconnais 128 astres, des lunes de Jupiter jusqu’au trou noir TON 618.', en: 'Recognise 128 objects, from Jupiter’s moons to the black hole TON 618.' },
    also: { fr: 'Avec une fusée à construire, une base sur Mars et les 88 constellations.', en: 'With a rocket to build, a base on Mars and all 88 constellations.' },
    colors: ['#c23a1a', '#f5b731', '#fff4dc'],
    progress: () => total(json('ap:score'), json('ap:modes')),
  },
];

/** Les jeux sont voisins du portail sur le même hébergement, ou sur leur port en local. */
export const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
export const urlOf = (g: Game) => (LOCAL ? `http://${window.location.hostname}:${g.port}/` : new URL(`../${g.repo}/`, window.location.href.split(/[?#]/)[0]).href);

/** Le jeu d'où l'on vient, si on le reconnaît. */
export const cameFrom = () => GAMES.findIndex((g) => document.referrer.includes(LOCAL ? `:${g.port}/` : `/${g.repo}/`));
