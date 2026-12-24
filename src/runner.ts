import { H, W } from './scenes';

/** « Traversée » : un bouton, quatre mondes, une petite borne qui court. Tout est dessiné en 160 × 120. */
type C = CanvasRenderingContext2D;
const box = (c: C, col: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const noise = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const mod = (a: number, b: number) => ((a % b) + b) % b;
const INK: Record<string, string> = {
  k: '#35133f', r: '#ff4b33', y: '#ffd23f', w: '#ffffff', c: '#6ff0d0', C: '#0e93a3', d: '#0a5668', g: '#58bf70', G: '#1f6b43', n: '#8a5a34', N: '#5f3b20', b: '#5aa4d8', o: '#ee8a2b', q: '#a14b2c', Q: '#6e2a20', s: '#cbbfd0',
};
const stamp = (c: C, art: string[], x: number, y: number) => {
  const [px, py] = [Math.round(x), Math.round(y)];
  art.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (row[i] !== '.') { c.fillStyle = INK[row[i]]; c.fillRect(px + i, py + j, 1, 1); }
  });
};

/* Le héros : une borne sur pattes, avec un manche pour antenne */
const BODY = ['.....rr....', '....rrrr...', '.....rr....', '.....kk....', '.kkkkkkkkk.', '.kyyyyyyyk.', '.kykkkkkyk.', '.kykwkwkyk.', '.kykwkwkyk.', '.kykkkkkyk.', '.kyyyyyryk.', '.kkkkkkkkk.'];
const LEGS = [['..kk...kk..', '..kk...kk..'], ['.kk...kk...', '........kk.'], ['...kk.kk...', '...kk......']];
export const GROUND = 100;

/* Obstacles : un petit et un grand par monde, et un volant */
const LOW = [
  ['....c....', '...cC....', '...cCd...', '.c.cCd...', 'cC.cCd.c.', 'cCdcCdcCd', 'cCdcCdcCd', 'cCdcCdcCd', 'dddddddddd'.slice(0, 9)],
  ['...gggg....', '.gggggggg..', 'gggGggggGgg', 'gGggggGgggg', 'ggggGgggggG', '.gGggggGgg.', '...nnNn....', '...nnNn....'],
  ['...kkkk...', '...k..k...', 'kkkkkkkkkk', 'krrrrrrrrk', 'krwrrrrrrk', 'kyyyyyyyyk', 'krrrrrrrrk', 'krrrrrrrrk', 'kkkkkkkkkk'],
  ['...qqqq...', '.qqoqqqqq.', '.qoqqqQqq.', 'qqqqqqQQqq', 'qqqQqqqqqQ', 'qqqqqqqqQQ', '.QqqQqqQQ.'],
];
const TALL = [
  ['....c....', '....c....', '...cCd...', '...cCd...', '...cCd...', '..ccCdd..', '..ccCdd..', '..ccCdd..', '..ccCdd..', '.cccCddd.', '.cccCddd.', '.cccCddd.', '.cccCddd.', 'ccccCdddd', 'ccccCdddd', 'ccccCdddd', 'ccccCdddd', 'ddddddddd'],
  ['.nnnnnnn.', 'nNNNNNNNn', 'nNnnnnnNn', 'nNnNNnnNn', '.nnnnnnn.', '.nNnnnNn.', '.nnnNnnn.', '.nNnnnnn.', '.nnnnNnn.', '.nNnnnnn.', '.nnnnnNn.', '.nnNnnnn.', '.nnnnnnn.', '.nNnnNnn.', 'nnnnnnnnn', 'nNnNnnNnn'],
  ['..kkkkkk..', '..kyyyyk..', '..kyywyk..', '..kyyyyk..', '..kkkkkk..', '.kkkkkkkk.', '.kbbbbbbk.', '.kbwbbbbk.', '.kbbbbbbk.', '.kkkkkkkk.', 'kkkkkkkkkk', 'krrrrrrrrk', 'krwrrrrrrk', 'krrrrrrrrk', 'krrrrrrrrk', 'kkkkkkkkkk'],
  ['....r....', '....s....', '....s....', 's..sss..s', 'ss.sss.ss', '.sssssss.', '..sssss..', '....s....', '....s....', '...sss...', '...s.s...', '..ss.ss..', '..s...s..', '.ss...ss.', '.s.....s.', 'sss...sss'],
];
const FLY = [
  [['..ccccc..', '.cCCCCCc.', 'cCCwwCCCc', '.cCCCCCc.', '..ccccc..'], ['..yyyyy..', '.yCCCCCy.', 'yCCwwCCCy', '.yCCCCCy.', '..yyyyy..']],
  [['...ww....', '...www...', '.yykyyk..', 'kyykyykyy', '.yykyyk..'], ['.........', '.........', '.yykyyk..', 'kyykyykyy', '.ywwyyk..']],
  [['wwww.....', '.wwwwwww.', '..sswwwww', '....sss..', '.........'], ['.........', 'wwwwwwww.', '.sswwwwww', '...ssss..', '.........']],
  [['.ooo.....', 'orrooo...', 'rwwroyyww', 'orrooo...', '.ooo.....'], ['..oo.....', 'oorooyy..', 'rwwrooyyw', 'oorooyy..', '..oo.....']],
];

/* Décors : fond et sol, dessinés pour une distance donnée */
const SKY = ['#071626', '#abdff1', '#0f4c7a', '#2b1237'];
function world(c: C, k: number, d: number, t: number) {
  box(c, SKY[k], 0, 0, W, H);
  if (k === 0) {
    for (let i = -1; i < 5; i++) { const x = i * 40 - mod(d * 0.12, 40); box(c, '#0b2038', x, 0, 20, H); box(c, '#0d2946', x + 8, 0, 3, H); }
    for (let i = -1; i < 4; i++) {
      const x = i * 56 - mod(d * 0.35, 56);
      box(c, '#11304e', x, 22, 11, 78); box(c, '#1b4468', x, 22, 3, 78); box(c, '#8a6424', x - 2, 18, 15, 4); box(c, '#8a6424', x - 2, 94, 15, 6);
      box(c, Math.sin(t * 3 + i) > 0 ? '#5fe3d8' : '#16b8bd', x + 32, 40, 3, 7); box(c, '#8a6424', x + 33, 22, 1, 18);
    }
    box(c, '#0d2238', 0, GROUND, W, 20); box(c, '#d9a441', 0, GROUND, W, 1);
    for (let i = -1; i < 9; i++) box(c, '#16365a', i * 20 - mod(d, 20), GROUND + 5, 12, 2);
  } else if (k === 1) {
    box(c, '#c5eaf0', 0, 44, W, 40); box(c, '#ffe27a', 118, 14, 16, 16); box(c, '#ffe27a', 116, 17, 20, 10);
    for (let i = -1; i < 3; i++) { const x = i * 90 - mod(d * 0.08, 90); box(c, '#ffffff', x + 10, 22, 28, 5); box(c, '#ffffff', x + 16, 18, 14, 4); }
    for (let x = 0; x < W; x += 2) {
      const a = 18 + Math.round((Math.sin((x + d * 0.18) / 19) * 7) / 2) * 2; box(c, '#7cc99a', x, 84 - a, 2, a + 16);
      const b = 10 + Math.round((Math.sin((x + d * 0.4) / 13) * 6) / 2) * 2; box(c, '#4fae74', x, 92 - b, 2, b + 8);
    }
    box(c, '#2c8552', 0, GROUND, W, 20); box(c, '#58bf70', 0, GROUND, W, 2);
    for (let i = 0; i < 34; i++) { const x = i * 5 - mod(d, 5); const n = Math.floor(d / 5) + i; box(c, noise(n) > 0.5 ? '#58bf70' : '#37945e', x, GROUND - 1 - noise(n + 4) * 3, 2, 5); }
    for (let i = -1; i < 9; i++) box(c, '#23754a', i * 20 - mod(d, 20), GROUND + 9, 9, 2);
  } else if (k === 2) {
    for (let i = 0; i < 11; i++) box(c, '#1b5f92', i * 16 - mod(d * 0.1, 16), 0, 1, H);
    for (let y = 4; y < 100; y += 16) box(c, '#1b5f92', 0, y, W, 1);
    for (let i = -1; i < 4; i++) {
      const s = Math.floor((d * 0.3) / 60) + i; const x = i * 60 - mod(d * 0.3, 60); const h = 16 + noise(s) * 20; const col = ['#6cc070', '#ffc93c', '#f28fa2', '#f2914a'][mod(s, 4)];
      box(c, '#10243a', x + 3, 91 - h, 34, h); box(c, col, x + 5, 93 - h, 30, h); box(c, '#10243a', x + 15, 85 - h, 20, 9); box(c, col, x + 17, 87 - h, 16, 9);
    }
    for (let i = -1; i < 24; i++) box(c, '#5aa4d8', i * 8 - mod(d * 0.5 + (i % 2) * 2, 8), 91 + Math.round(Math.sin(t * 3 + i)), 5, 1);
    box(c, '#8a5a34', 0, GROUND, W, 20); box(c, '#c98f5a', 0, GROUND, W, 3);
    for (let i = -1; i < 9; i++) box(c, '#5f3b20', i * 22 - mod(d, 22), GROUND + 3, 2, 17);
  } else {
    for (let i = 0; i < 30; i++) box(c, i % 5 ? '#fff4dc' : '#f5b731', mod(noise(i) * W - d * (0.02 + noise(i + 5) * 0.05), W), noise(i + 60) * 84, 1, 1);
    box(c, '#1f8f8a', 114, 20, 22, 14); box(c, '#1f8f8a', 118, 16, 14, 22); box(c, '#2fb0a4', 116, 22, 16, 2);
    for (let x = -18; x <= 18; x += 2) box(c, '#f5b731', 125 + x, 27 - x * 0.3, 2, 2);
    for (let x = 0; x < W; x += 2) {
      const a = 14 + Math.round(((Math.sin((x + d * 0.2) / 17) + Math.sin((x + d * 0.2) / 7) * 0.3) * 7) / 2) * 2; box(c, '#7c2447', x, 92 - a, 2, a + 8);
    }
    box(c, '#c23a1a', 0, GROUND, W, 20); box(c, '#ee8a2b', 0, GROUND, W, 2);
    for (let i = -1; i < 7; i++) { const x = i * 28 - mod(d, 28); box(c, '#8f2610', x, GROUND + 8, 12, 3); box(c, '#8f2610', x + 2, GROUND + 7, 8, 1); }
  }
}

interface Thing { x: number; y: number; w: number; h: number; kind: 'low' | 'tall' | 'fly' | 'coin'; k: number; hit?: boolean }
interface Dust { x: number; y: number; vx: number; vy: number; life: number; col: string }
/** Longueur d'un monde, en pixels parcourus. */
const LEN = 1050;
export type Beep = 'jump' | 'coin' | 'world' | 'crash';

export function createRun(beep: (b: Beep, n?: number) => void, seed = Math.random) {
  let [dist, y, vy, jumps, time, next, shake, chain, chainAt] = [0, 0, 0, 0, 0, 150, 0, 0, 0];
  let things: Thing[] = [];
  let dust: Dust[] = [];
  let held = false;
  let zone = 0;
  const run = { over: false, coins: 0, score: 0, at: 0 };
  const puff = (n: number, x: number, yy: number, col: string, f = 40) => { for (let i = 0; i < n; i++) dust.push({ x, y: yy, vx: (seed() - 0.6) * f, vy: -seed() * f, life: 0.3 + seed() * 0.35, col }); };
  const speed = () => Math.min(148, 72 + dist / 95);
  const arc = (x: number, n: number, top: number) => { for (let i = 0; i < n; i++) things.push({ x: x + i * 9, y: top + Math.abs(i - (n - 1) / 2) ** 2 * 3, w: 6, h: 6, kind: 'coin', k: 0 }); };
  const spawn = () => {
    const k = Math.floor((dist + W) / LEN) % 4;
    const r = seed();
    const at = W + 8;
    const put = (kind: 'low' | 'tall' | 'fly', x: number) => {
      const art = kind === 'low' ? LOW[k] : kind === 'tall' ? TALL[k] : FLY[k][0];
      things.push({ x, y: kind === 'fly' ? 66 - seed() * 6 : GROUND - art.length + 1, w: art[0].length, h: art.length, kind, k });
    };
    if (dist > 500 && r < 0.18) { put('fly', at); arc(at - 6, 3, GROUND - 9); }
    else if (dist > 260 && r < 0.46) { put('tall', at); if (seed() < 0.6) arc(at - 13, 5, 50); }
    else if (dist > 900 && r < 0.64) { put('low', at); put('low', at + 11); arc(at - 6, 4, 54); }
    else { put('low', at); if (seed() < 0.5) arc(at - 9, 3, 62); else arc(at + 34, 3, GROUND - 10); }
    next = dist + speed() * (0.92 + seed() * 0.75) + 14;
  };
  const press = () => {
    held = true;
    if (run.over || jumps > 1) return;
    vy = jumps ? -178 : -212;
    puff(4, 30, GROUND + y, '#ffffff');
    beep('jump', jumps);
    jumps++;
  };
  const release = () => { held = false; if (vy < -90) vy = -90; };
  const step = (dt: number) => {
    time += dt;
    shake = Math.max(0, shake - dt);
    dust.forEach((p) => { p.x += p.vx * dt - (run.over ? 0 : speed() * dt * 0.6); p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt; });
    dust = dust.filter((p) => p.life > 0);
    if (run.over) { run.at += dt; return; }
    const v = speed();
    dist += v * dt;
    vy += (held && vy < 0 ? 520 : 760) * dt;
    const air = y < 0;
    y = Math.min(0, y + vy * dt);
    if (y === 0) { if (air) puff(3, 30, GROUND, '#ffffff', 26); vy = 0; jumps = 0; }
    if (dist > next) spawn();
    const now = Math.floor((dist + 30) / LEN);
    if (now !== zone) { zone = now; beep('world', now % 4); }
    if (time - chainAt > 1.4) chain = 0;
    for (const o of things) {
      o.x -= v * dt * (o.kind === 'fly' ? 1.22 : 1);
      if (o.hit) continue;
      // Boîte de collision plus petite que le dessin : on pardonne d'un ou deux pixels.
      const m = o.kind === 'coin' ? -2 : 2;
      if (o.x + m < 34 && o.x + o.w - m > 26 && o.y + m < GROUND + y && o.y + o.h - m > GROUND + y - 13) {
        o.hit = true;
        if (o.kind === 'coin') { run.coins++; chain++; chainAt = time; beep('coin', chain); puff(4, o.x + 3, o.y + 3, '#ffd23f', 50); }
        else { run.over = true; shake = 0.35; puff(26, 30, GROUND + y - 7, '#ff4b33', 130); puff(16, 30, GROUND + y - 7, '#ffd23f', 110); beep('crash'); }
      }
    }
    things = things.filter((o) => o.x > -20 && !(o.kind === 'coin' && o.hit));
    run.score = Math.floor(dist / 10) + run.coins * 5;
  };
  const draw = (c: C) => {
    c.save();
    if (shake) c.translate(Math.round((seed() - 0.5) * 6), Math.round((seed() - 0.5) * 6));
    // Deux mondes se partagent l'écran autour d'un portique jaune.
    const a = Math.floor(dist / LEN);
    const cut = (a + 1) * LEN - dist;
    world(c, a % 4, dist, time);
    if (cut < W) {
      c.save(); c.beginPath(); c.rect(Math.round(cut), 0, W, H); c.clip(); world(c, (a + 1) % 4, dist, time); c.restore();
      box(c, '#35133f', cut - 4, 0, 8, GROUND); for (let i = 0; i < 13; i++) box(c, i % 2 ? '#ffd23f' : '#ff4b33', cut - 2, i * 8, 4, 8);
    }
    for (const o of things) {
      if (o.kind === 'coin') { const w = [6, 4, 2, 4][Math.floor(time * 8 + o.x / 30) % 4]; box(c, '#35133f', o.x + 3 - w / 2 - 1, o.y - 1, w + 2, 8); box(c, '#ffd23f', o.x + 3 - w / 2, o.y, w, 6); if (w > 3) box(c, '#fff4c0', o.x + 4 - w / 2, o.y + 1, 1, 4); }
      else stamp(c, o.kind === 'low' ? LOW[o.k] : o.kind === 'tall' ? TALL[o.k] : FLY[o.k][Math.floor(time * 10) % 2], o.x, o.y);
    }
    if (!run.over) {
      const top = GROUND + y - 14;
      box(c, 'rgba(20,4,26,.35)', 25 - y * 0.03, GROUND, 10 + y * 0.06, 2);
      stamp(c, BODY, 25, top + (y === 0 && Math.floor(time * 11) % 2 ? 1 : 0));
      stamp(c, LEGS[y < 0 ? 1 : 1 + (Math.floor(time * 11) % 2)], 25, top + 12);
    }
    dust.forEach((p) => box(c, p.col, p.x, p.y, 2, 2));
    c.restore();
  };
  return { run, press, release, step, draw };
}
export type Runner = ReturnType<typeof createRun>;
