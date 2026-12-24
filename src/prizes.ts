import { dayKey, shift, tickets } from './today';
import { TOYS, type Toy } from './toys';

/** Jetons gagnés à l'écran, capsules et jouets. */
export const PRICE = 60;
const get = <T,>(k: string, d: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(`bn:${k}`) ?? 'null') as T) ?? d;
  } catch {
    return d;
  }
};
const put = (k: string, v: unknown) => localStorage.setItem(`bn:${k}`, JSON.stringify(v));

export const coins = () => get('coins', 0);
export const golds = () => get('gold', 0);
export const toys = () => get<Record<string, number>>('toys', {});
export const record = () => get('record', 0);
export const wins = () => get<string[]>('quads', []);

/** Jours de quadruplé à la suite, en comptant aujourd'hui s'il est déjà fait. */
export function streak() {
  const w = new Set(wins());
  let n = 0;
  for (let i = w.has(dayKey()) ? 0 : 1; w.has(dayKey(shift(-i))); i++) n++;
  return n;
}
/** Une capsule dorée par quadruplé, même si on ne revient que le lendemain. */
export function settle() {
  const w = wins();
  let fresh = 0;
  for (let i = 0; i < 7; i++) {
    const d = dayKey(shift(-i));
    if (!w.includes(d) && tickets(d).every((t) => t.done)) {
      w.push(d);
      fresh++;
    }
  }
  if (fresh) {
    put('quads', w);
    put('gold', golds() + fresh);
  }
  return fresh;
}

export const BACK = 25;
/** Tourne la poignée : un jouet qu'on n'a pas encore, plus souvent que le hasard ne le voudrait. */
export function draw(): { toy: Toy; fresh: boolean } | null {
  const gold = golds() > 0;
  if (gold) put('gold', golds() - 1);
  else if (coins() >= PRICE) put('coins', coins() - PRICE);
  else return null;
  const own = toys();
  const shiny = TOYS.filter((t) => t.gold && !own[t.id]);
  const pool = gold && shiny.length ? shiny : TOYS.filter((t) => !t.gold);
  const missing = pool.filter((t) => !own[t.id]);
  const from = missing.length && Math.random() < 0.7 ? missing : pool;
  const toy = from[Math.floor(Math.random() * from.length)];
  const fresh = !own[toy.id];
  put('toys', { ...own, [toy.id]: (own[toy.id] ?? 0) + 1 });
  if (!fresh) put('coins', coins() + BACK);
  return { toy, fresh };
}
/** Fin d'une partie d'arcade : les jetons ramassés, et le record s'il tombe. */
export function cash(score: number, got: number) {
  if (got) put('coins', coins() + got);
  const best = score > record();
  if (best) put('record', score);
  return best;
}
