import type { Lang } from './games';

/** Les jouets du distributeur : 12 pixels sur 12. « m » : seule la moitié gauche est écrite, l'autre est son reflet. */
export interface Toy {
  id: string;
  name: Record<Lang, string>;
  gold?: boolean;
  art: string[];
}
const INK: Record<string, string> = {
  k: '#35133f', r: '#ff4b33', y: '#ffd23f', o: '#ee8a2b', w: '#ffffff', m: '#4fd8b8', M: '#1f8f8a', b: '#2f6fae', B: '#9cd6ec',
  p: '#f58fb0', P: '#8a55b0', g: '#3aa35f', G: '#8fdc7a', n: '#8a5a34', s: '#cbbfd0', d: '#6b5a78',
};
const t = (id: string, fr: string, en: string, rows: string, gold = false): Toy => {
  const art = rows.trim().split(/\s+/);
  return { id, name: { fr, en }, gold, art: art.map((r) => (r.length === 6 ? r + [...r].reverse().join('') : r)) };
};

export const TOYS: Toy[] = [
  t('cristal', 'Cristal d’atelier', 'Workshop crystal', '.....k ....km ...kmw ..kmmw .kmmww .kMmmw .kMMmm ..kMMm ..kMMm ...kMM ....kM .....k'),
  t('potion', 'Potion de soin', 'Healing potion', '...kkk ...knn ...kkk ....kw ....kw ...kBw ..krrr .krrrr .krwrr .krrrr ..krrr ...kkk'),
  t('chapeau', 'Chapeau de sorcier', 'Wizard hat', '.......kkk.. .....kkPPk.. ....kPPPk... ....kPPk.... ...kPPPPk... ...kPPPPk... ..kPPPPPPk.. ..kyyyyyyk.. .kkPPPPPPkk. kPPPPPPPPPPk .kkkkkkkkkk. ............'),
  t('epee', 'Épée d’entraînement', 'Training sword', '.....k ....kw ....kw ....kw ....kw ....kw ....kw .kkkkw .kyyyy ..kkkn ....kn ....kk'),
  t('couronne', 'Couronne du champion', 'Champion’s crown', '...... k....k yk..ky yyk.ky yykkyy yyyyyy yryyyb yyyyyy kkkkkk oooooo kkkkkk ......', true),
  t('champignon', 'Champignon', 'Mushroom', '...kkk .kkrrr .krrww krrrww krwrrr krrrrr .kkkkk ...kww ...kwk ...kww ...kww ...kkk'),
  t('pousse', 'Pousse en pot', 'Potted sprout', '.kk... kGGk.. kGggk. .kgggk ..kkgg ....kg ....kg .kkkkk .koooo ..kooo ..kooo ..kkkk'),
  t('baie', 'Baie bleue', 'Blue berry', '.....n ...kgn ..kggg ...kkk ..kbbb .kbBbb .kbBbb .kbbbb .kbbbb ..kbbb ...kkk ......'),
  t('oeuf', 'Œuf tacheté', 'Speckled egg', '....kk ...kww ..kwww ..kwGw .kwwww .kGwww .kwwwG .kwwww .kwGww ..kwww ...kkk ......'),
  t('papillon', 'Papillon d’or', 'Golden butterfly', '...... kkk..k kyyk.k kyoykn kyooyn .kyyyn .kyyyn kyooyn kyoykn kyyk.n kkk... ......', true),
  t('avion', 'Avion de ligne', 'Airliner', '.....k ....kw ....kB ....kw ...kkw .kkrrw krrrrw kkkkkw ....kw ...krw ..krrw ..kkkk'),
  t('valise', 'Valise rouge', 'Red suitcase', '...... ...kkk ...k.. .kkkkk krrrrr krwrrr krrrrr kyyyyy krrrrr krrrrr .kkkkk ......'),
  t('boussole', 'Boussole', 'Compass', '...kkkkkk... ..kyyyyyyk.. .kywwwwwwyk. kywwwwwrwwyk kywwwwrrwwyk kywwwkrwwwyk kywwwbkwwwyk kywwbbwwwwyk kywwbwwwwwyk .kywwwwwwyk. ..kyyyyyyk.. ...kkkkkk...'),
  t('globe', 'Globe de bureau', 'Desk globe', '...kkkkk.... ..kBBggBk... .kBggggBBk.. .kBgggBBBk.. .kBBggBBgk.. .kBBBgBggk.. .kBBBBBggk.. ..kBBBBBk... ...kkkkk.... .....kk..... ...kkkkkk... ...knnnnk...'),
  t('ballon', 'Montgolfière d’or', 'Golden balloon', '...kkk ..kyyo .kyyoo .kyyoo .kyyoo ..kyyo ...kyo ....kk ....k. ....kk ....kn ....kk', true),
  t('fusee', 'Fusée de poche', 'Pocket rocket', '.....k ....kr ...krr ...kww ...kwk ...kwB ...kwk ..kkww .krkww krrkww kkkkkk ....oy'),
  t('planete', 'Planète à anneau', 'Ringed planet', '............ ...kkkkk..kk ..kmmmmmkkyk .kmmmmmmkyk. .kmMmmmkyyk. .kmmmkkyykk. .kkkyyykmmk. kyyykkmmmk.. kyyk.kkkkk.. kkk......... ............ ............'),
  t('satellite', 'Satellite', 'Satellite', 'kkkk.. kbbk.. kBbkkk kbbkww kBbkwr kbbkww kBbkkk kbbk.k kkkk.k ....ky ....kk ......'),
  t('visiteur', 'Petit visiteur', 'Little visitor', '.k.... .kG... ..k... ..kkkk .kGGGG kGGGGG kGkkGG kGkkGG kGGGGG .kGGkk ..kGGG ...kkk'),
  t('etoile', 'Étoile d’or', 'Golden star', '.....k ....ky ....ky ...kyy kkkkyy kyyyyy .kyyyy ..kyyy ..kyyy .kyyyk .kyyk. .kkk..', true),
];

export function paint(c: CanvasRenderingContext2D, toy: Toy, shadow = false) {
  c.clearRect(0, 0, 12, 12);
  toy.art.forEach((row, y) => [...row].forEach((p, x) => {
    if (p === '.') return;
    c.fillStyle = shadow ? '#35133f' : INK[p];
    c.fillRect(x, y, 1, 1);
  }));
}
