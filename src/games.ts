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
    count: 23,
    text: { fr: 'Devine le champion à sa réplique, à ses runes ou à un bout d’illustration.', en: 'Guess the champion from a quote, a set of runes or a corner of artwork.' },
    also: { fr: 'Avec une fonderie, des coffres et 72 succès.', en: 'With a foundry, chests and 72 achievements.' },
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
    count: 20,
    text: { fr: 'Reconnais les 1 025 Pokémon à leur cri, leur silhouette ou leur fiche.', en: 'Name all 1,025 Pokémon from a cry, a silhouette or a Pokédex entry.' },
    also: { fr: 'Avec un jardin, un album et 82 succès.', en: 'With a garden, an album and 82 achievements.' },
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
    count: 18,
    text: { fr: 'Retrouve les pays par leur contour, leur drapeau ou leurs frontières.', en: 'Find countries by their outline, their flag or their borders.' },
    also: { fr: 'Avec un monde à conquérir, pays par pays.', en: 'With a world to conquer, country by country.' },
    colors: ['#1b6ca8', '#ff5a3c', '#ffffff'],
    progress: () => total(json('es:score'), json('es:modes')),
  },
];

/** Les jeux sont voisins du portail sur le même hébergement, ou sur leur port en local. */
export const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
export const urlOf = (g: Game) => (LOCAL ? `http://${window.location.hostname}:${g.port}/` : new URL(`../${g.repo}/`, window.location.href.split(/[?#]/)[0]).href);

/** Le jeu d'où l'on vient, si on le reconnaît. */
export const cameFrom = () => GAMES.findIndex((g) => document.referrer.includes(LOCAL ? `:${g.port}/` : `/${g.repo}/`));
