import { GAMES, urlOf, type Lang } from './games';

/** Un défi par jeu, le même pour tout le monde : clé d'enregistrement, adresse, nom. */
type Pick = [key: string, route: string, fr: string, en: string];
const POOL: [prefix: string, Pick[]][] = [
  ['hx:daily:', [
    ['classic', 'classique', 'Classique', 'Classic'], ['quote', 'citation', 'Citation', 'Quote'], ['splash', 'splash', 'Splash Art', 'Splash Art'], ['ability', 'competence', 'Compétence', 'Ability'],
    ['emoji', 'emoji', 'Émoji', 'Emoji'], ['silhouette', 'silhouette', 'Silhouette', 'Silhouette'], ['pixel', 'pixel', 'Pixel', 'Pixel'], ['liar', 'mensonge', 'Qui ment ?', 'Spot the Lie'],
    ['odd', 'intrus', 'L’intrus', 'Odd One Out'], ['skin', 'skin', 'Skin', 'Skin'], ['price', 'prix', 'Juste prix', 'Price Check'],
  ]],
  ['hh:daily:', [
    ['classic', 'classique', 'Classique', 'Classic'], ['silhouette', 'silhouette', 'Silhouette', 'Silhouette'], ['cry', 'cri', 'Cri', 'Cry'], ['zoom', 'zoom', 'Gros plan', 'Close-up'],
    ['pixel', 'pixel', 'Pixel', 'Pixel'], ['entry', 'description', 'Description', 'Description'], ['fusion', 'fusion', 'Fusion', 'Fusion'], ['quiz', 'quiz', 'Quiz', 'Quiz'],
    ['shiny', 'chromatique', 'Chromatique', 'Shiny'], ['liar', 'mensonge', 'Qui ment ?', 'Spot the lie'], ['types', 'types', 'Duel de types', 'Type duel'],
  ]],
  ['es:day:', [
    ['outline', 'contours', 'Contours', 'Outlines'], ['compass', 'chaud-froid', 'Chaud ou froid', 'Hot or cold'], ['pieces', 'drapeau-cache', 'Drapeau caché', 'Hidden flag'], ['finger', 'doigt-sur-la-carte', 'Le doigt sur la carte', 'Finger on the map'],
    ['pin', 'epingle', 'L’épingle', 'The pin'], ['flags', 'drapeaux', 'Drapeaux', 'Flags'], ['capitals', 'capitales', 'Capitales', 'Capitals'], ['odd', 'intrus', 'L’intrus', 'Odd one out'],
    ['taste', 'a-table', 'À table', 'At the table'], ['beast', 'menagerie', 'La ménagerie', 'The menagerie'], ['feast', 'jours-de-fete', 'Jours de fête', 'Festival days'],
  ]],
  ['ap:day:', [
    ['mystere', 'mystere', 'Astre mystère', 'Mystery object'], ['grosplan', 'gros-plan', 'Gros plan', 'Close-up'], ['hublot', 'hublot', 'Fenêtre d’observation', 'Observation window'], ['indices', 'indices', 'Cinq indices', 'Five clues'],
    ['vraifou', 'vrai-ou-fou', 'Vrai ou faux', 'True or false'], ['quisuisje', 'qui-suis-je', 'Qui suis-je ?', 'Who am I?'], ['ombres', 'ombres', 'Silhouettes', 'Silhouettes'], ['rangement', 'rangement', 'Classement', 'Ranking'],
    ['balance', 'balance', 'Gravité de surface', 'Surface gravity'], ['mot', 'mot-secret', 'Mot secret', 'Secret word'], ['trajets', 'trajets', 'Temps de trajet', 'Travel time'],
  ]],
];

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shift = (n: number) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
};
/** Chaque jeu parcourt sa liste à son rythme : aucun défi ne revient avant onze jours. */
const dayNo = (key: string) => Math.round(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8)) / 86_400_000);
const STEP = [3, 5, 7, 4];

export interface Ticket {
  game: number;
  url: string;
  name: Record<Lang, string>;
  done: boolean;
}
export function tickets(day = dayKey()): Ticket[] {
  return POOL.map(([prefix, list], i) => {
    const [key, route, fr, en] = list[(dayNo(day) * STEP[i] + i * 2) % list.length];
    let done = false;
    try {
      done = !!JSON.parse(localStorage.getItem(`${prefix}${key}:${day}`) ?? 'null')?.done;
    } catch {
      /* enregistrement illisible : le défi reste à faire */
    }
    return { game: i, url: `${urlOf(GAMES[i])}#/${route}`, name: { fr, en }, done };
  });
}

/** Les jeux lisent cette fiche pour proposer la suite du quadruplé après une partie. */
export function publish() {
  const names = GAMES.map((g) => g.name);
  localStorage.setItem('bn:today', JSON.stringify({ day: dayKey(), list: tickets().map((t, i) => ({ url: t.url, name: t.name, game: names[i], key: keyOf(i) })) }));
}
const keyOf = (i: number) => {
  const [prefix, list] = POOL[i];
  return `${prefix}${list[(dayNo(dayKey()) * STEP[i] + i * 2) % list.length][0]}:${dayKey()}`;
};
export const msToMidnight = () => shift(1).getTime() - Date.now();
