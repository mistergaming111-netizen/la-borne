import { LAND } from './land';

export type Scene = 'crystal' | 'grass' | 'globe' | 'rocket';
export const W = 160;
export const H = 120;

type C = CanvasRenderingContext2D;
const box = (c: C, col: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const noise = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const poly = (c: C, col: string, pts: [number, number][]) => {
  c.fillStyle = col;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(Math.round(x), Math.round(y)) : c.moveTo(Math.round(x), Math.round(y))));
  c.fill();
};

/** Un point d'interrogation dessiné en gros pixels. */
const MARK = ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'];
const mark = (c: C, col: string, x: number, y: number, s: number) => MARK.forEach((r, j) => [...r].forEach((p, i) => p === '#' && box(c, col, x + i * s, y + j * s, s, s)));

function crystal(c: C, t: number) {
  box(c, '#071626', 0, 0, W, H);
  for (let i = 0; i < 8; i++) box(c, i % 2 ? '#0b2038' : '#0a1b30', 0, i * 11, W, 11);
  // colonnes d'atelier
  for (const x of [6, 24, 124, 142]) {
    box(c, '#11304e', x, 18, 12, 84);
    box(c, '#1b4468', x, 18, 3, 84);
    box(c, '#8a6424', x - 2, 14, 16, 4);
    box(c, '#8a6424', x - 2, 98, 16, 4);
  }
  box(c, '#0d2238', 0, 102, W, 18);
  box(c, '#d9a441', 0, 102, W, 1);
  // halo en losanges
  const pulse = Math.sin(t * 2) * 3;
  poly(c, '#0d3650', [[80, 6 - pulse], [130 + pulse, 56], [80, 106 + pulse], [30 - pulse, 56]]);
  poly(c, '#10506a', [[80, 16], [118, 56], [80, 96], [42, 56]]);
  // cristal à six faces qui tourne
  const y = Math.sin(t * 1.4) * 3;
  const p = Array.from({ length: 6 }, (_, i) => {
    const a = t * 0.8 + (i * Math.PI) / 3;
    return { x: 80 + Math.cos(a) * 21, z: Math.sin(a), a };
  });
  const tones = ['#0a6f86', '#0e93a3', '#16b8bd', '#5fe3d8', '#c4fff2'];
  p.map((q, i) => ({ q, n: p[(i + 1) % 6] }))
    .filter(({ q, n }) => q.z + n.z > 0)
    .forEach(({ q, n }) => {
      const k = Math.min(4, Math.max(0, Math.round(2 - ((q.x + n.x) / 2 - 80) / 9)));
      poly(c, tones[k], [[q.x, 44 + y], [n.x, 44 + y], [80, 16 + y]]);
      poly(c, tones[Math.max(0, k - 1)], [[q.x, 44 + y], [n.x, 44 + y], [n.x, 70 + y], [q.x, 70 + y]]);
      poly(c, tones[Math.max(0, k - 2)], [[q.x, 70 + y], [n.x, 70 + y], [80, 98 + y]]);
    });
  mark(c, '#04303c', 73, 47 + y, 3);
  // anneau de cubes dorés
  for (let i = 0; i < 10; i++) {
    const a = -t * 1.1 + (i * Math.PI) / 5;
    const front = Math.sin(a) > 0;
    if (!front && Math.abs(Math.cos(a)) < 0.42) continue;
    const s = front ? 4 : 2;
    box(c, front ? '#ffd87a' : '#8a6424', 80 + Math.cos(a) * 50, 58 + Math.sin(a) * 13 + y, s, s);
  }
  for (let i = 0; i < 16; i++) box(c, '#5fe3d8', noise(i) * W, 100 - ((t * (6 + noise(i + 9) * 12) + noise(i + 3) * 100) % 100), 1, 2);
}

function grass(c: C, t: number) {
  ['#7cc8ee', '#93d4f0', '#abdff1', '#c5eaf0'].forEach((col, i) => box(c, col, 0, i * 16, W, i === 3 ? 34 : 17));
  c.fillStyle = '#ffe27a';
  for (let y = -11; y <= 11; y++) {
    const w = Math.round(Math.sqrt(121 - y * y));
    c.fillRect(126 - w, 22 + y, w * 2, 1);
  }
  for (const [x0, y, v] of [[10, 14, 3], [90, 30, 2]] as const) {
    const x = ((x0 + t * v) % (W + 40)) - 30;
    box(c, '#ffffff', x, y, 28, 5);
    box(c, '#ffffff', x + 6, y - 4, 14, 4);
  }
  for (let x = 0; x < W; x += 2) {
    const h = 14 + Math.round((Math.sin(x / 19) * 7 + Math.sin(x / 8 + 2) * 2) / 2) * 2;
    box(c, '#4fae74', x, 74 - h, 2, h + 10);
    const h2 = 6 + Math.round((Math.sin(x / 13 + 4) * 6) / 2) * 2;
    box(c, '#37945e', x, 78 - h2, 2, h2 + 10);
  }
  box(c, '#2c8552', 0, 76, W, 44);
  // quelqu'un se cache : il change de place toutes les cinq secondes
  const turn = Math.floor(t / 5);
  const q = (t % 5) / 5;
  const hx = Math.round(26 + noise(turn + 1) * 100);
  const up = Math.round(Math.min(1, Math.max(0, Math.min(q * 6, (1 - q) * 6))) * 17);
  const rustle = q > 0.02 && q < 0.95;
  const blade = (x: number, base: number, h: number, col: string, k: number) => {
    const near = rustle && Math.abs(x - hx) < 16 ? Math.sin(t * 18 + x) * 2 : 0;
    const lean = Math.sin(t * 1.8 + x / 14) * 2.5 + near;
    for (let j = 0; j < h; j += 2) box(c, col, x + lean * (j / h) ** 2 * k, base - j - 2, j > h * 0.7 ? 1 : 3, 2);
  };
  for (let x = -2; x < W; x += 5) blade(x, 96, 16 + noise(x + 40) * 9, noise(x) > 0.5 ? '#23754a' : '#1f6b43', 1);
  if (up > 0) {
    box(c, '#143b2b', hx - 10, 92 - up, 20, 24);
    box(c, '#143b2b', hx - 8, 89 - up, 16, 4);
    box(c, '#143b2b', hx - 10, 84 - up, 4, 8);
    box(c, '#143b2b', hx + 6, 84 - up, 4, 8);
    const shut = Math.sin(t * 2.3) > 0.94;
    box(c, '#ffffff', hx - 6, 95 - up + (shut ? 2 : 0), 4, shut ? 1 : 5);
    box(c, '#ffffff', hx + 2, 95 - up + (shut ? 2 : 0), 4, shut ? 1 : 5);
    if (up > 12) mark(c, '#ff4b33', hx - 5, 48 + Math.round(Math.sin(t * 5)), 2);
  }
  for (let x = 0; x < W; x += 5) blade(x, 110, 18 + noise(x + 7) * 10, noise(x + 2) > 0.5 ? '#36a363' : '#2f9559', 1.2);
  for (let x = -3; x < W; x += 6) blade(x, 122, 16 + noise(x + 70) * 9, noise(x + 5) > 0.5 ? '#6fcf7c' : '#58bf70', 1.4);
}

/** Petit avion vu de profil. */
const PLANE = ['kk..............', 'krk.............', 'krrk.kkkk.......', 'kwwkkkwwwkkkkk..', 'kwwwwwwwwwwbbwk.', '.kwwwwwwwwwwwwwk', '..kkkwyyywkkkkk.', '....kyyyk.......', '...kyyyk........', '...kkkk.........'];
const INKS: Record<string, string> = { k: '#10243a', r: '#ff5a3c', w: '#ffffff', b: '#5aa4d8', y: '#ffc93c' };
function globe(c: C, t: number) {
  box(c, '#0f4c7a', 0, 0, W, H);
  for (let x = 0; x < W; x += 16) box(c, '#1b5f92', x, 0, 1, H);
  for (let y = 4; y < H; y += 16) box(c, '#1b5f92', 0, y, W, 1);
  const [cx, cy, r] = [80, 58, 44];
  const spin = t * 0.35;
  const tilt = 0.35;
  const tints = ['#ffc93c', '#f28fa2', '#6cc070', '#b79ad8', '#f2914a'];
  for (let y = -r - 1; y <= r; y++)
    for (let x = -r - 1; x <= r; x++) {
      const [px, py] = [(x + 0.5) / r, (y + 0.5) / r];
      const d = px * px + py * py;
      if (d > 1.05) continue;
      let col = '#10243a';
      if (d <= 0.94) {
        const z = Math.sqrt(1 - d);
        const y2 = -py * Math.cos(tilt) + z * Math.sin(tilt);
        const z2 = py * Math.sin(tilt) + z * Math.cos(tilt);
        const lat = Math.asin(Math.max(-1, Math.min(1, y2)));
        const lon = Math.atan2(px, z2) - spin;
        const u = (((lon / (2 * Math.PI) + 0.5) % 1) + 1) % 1;
        const v = 0.5 - lat / Math.PI;
        const land = LAND[Math.min(47, Math.floor(v * 48))][Math.floor(u * 96) % 96] === '#';
        const shade = px * 0.7 + py * 0.7 > 0.62;
        if (land) col = v > 0.88 || v < 0.1 ? '#ffffff' : tints[(Math.floor(u * 9 + (v > 0.5 ? 2 : 0)) * 2 + Math.floor(v * 5)) % 5];
        else col = shade ? '#3f87bd' : '#5aa4d8';
      }
      c.fillStyle = col;
      c.fillRect(cx + x, cy + y, 1, 1);
    }
  // avion sur son orbite, avec sa traînée
  const at = (a: number): [number, number, boolean] => [cx + Math.cos(a) * 60, cy + Math.sin(a) * 17 - Math.cos(a) * 14, Math.sin(a) > -0.1 || Math.abs(Math.cos(a)) > 0.7];
  for (let i = 3; i < 16; i++) {
    const [x, y, ok] = at(t * 0.9 - i * 0.1);
    if (ok && i % 2) box(c, '#ffffff', x, y, 2, 1);
  }
  const [x, y, ok] = at(t * 0.9);
  if (ok) {
    const flip = Math.sin(t * 0.9) > 0;
    PLANE.forEach((r, j) => [...r].forEach((p, i) => p !== '.' && box(c, INKS[p], x - 8 + (flip ? 15 - i : i), y - 5 + j, 1, 1)));
  }
}

/** Fusée d'affiche rétro, vue de face. */
const ROCKET = ['......rr......', '.....rrRR.....', '....rrrRRR....', '....rrrRRR....', '...wwwwwggg...', '...wwwwwggg...', '..wwwkkkkggg..', '..wwkbbbbkgg..', '..wwkbbbbkgg..', '..wwwkkkkggg..', '..wwwwwwwggg..', '..yyyyyyyooo..', '..wwwwwwwggg..', '..wwwwwwwggg..', '.rwwwwwwwgggR.', 'rrwwwwwwwgggRR', 'rrwwwwwwwgggRR', 'rr.wwwwwggg.RR', 'r..kkkkkkkk..R'];
const PAINT: Record<string, string> = { r: '#e8542c', R: '#a82f14', w: '#fff4dc', g: '#d3bfa6', k: '#2b1237', b: '#7fd0d8', y: '#f5b731', o: '#c88a1c' };
const disc = (c: C, col: string, x: number, y: number, r: number) => {
  c.fillStyle = col;
  for (let j = -r; j <= r; j++) {
    const w = Math.round(Math.sqrt(r * r - j * j));
    c.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1);
  }
};
function rocket(c: C, t: number) {
  box(c, '#2b1237', 0, 0, W, H);
  // cercles d'affiche autour du soleil
  disc(c, '#4a1c48', 80, 122, 112);
  disc(c, '#7c2447', 80, 122, 88);
  disc(c, '#c23a1a', 80, 122, 64);
  disc(c, '#ee8a2b', 80, 122, 42);
  // étoiles qui défilent
  for (let i = 0; i < 34; i++) {
    const s = 5 + noise(i + 5) * 22;
    const y = (noise(i + 60) * H + t * s) % H;
    if (y < 88) box(c, i % 5 ? '#fff4dc' : '#f5b731', noise(i) * W, y, 1, s > 20 ? 3 : 1);
  }
  // planète à anneau : l'avant de l'anneau passe devant
  const [px, py] = [30, 32 + Math.sin(t * 0.6) * 2];
  const ring = (front: boolean) => {
    for (let a = 0; a < 120; a++) {
      const k = (a / 120) * Math.PI * 2;
      if (Math.sin(k) > 0 !== front) continue;
      const [x, y] = [Math.cos(k) * 21, Math.sin(k) * 5 - Math.cos(k) * 5];
      box(c, a % 30 === Math.floor(t * 8) % 30 ? '#fff4dc' : '#f5b731', px + x, py + y, 2, 2);
    }
  };
  ring(false);
  disc(c, '#1f8f8a', px, py, 12);
  box(c, '#2fb0a4', px - 11, py - 4, 20, 2);
  box(c, '#166b6b', px - 11, py + 3, 21, 3);
  ring(true);
  // trou noir et son disque
  const [bx, by] = [130, 30];
  disc(c, '#f5b731', bx, by, 11);
  disc(c, '#fff4dc', bx, by, 9);
  disc(c, '#12061a', bx, by, 8);
  for (let x = -20; x <= 20; x += 2) box(c, (x + Math.floor(t * 10) * 2) % 8 ? '#ee8a2b' : '#ffe39a', bx + x, by + x * -0.18, 2, Math.abs(x) > 14 ? 1 : 3);
  // la fusée, sa flamme et sa fumée
  const x = 80 + Math.sin(t * 1.1) * 4;
  const y = 28 + Math.sin(t * 2.2) * 2;
  for (let i = 0; i < 16; i++) {
    const k = (t * 0.7 + i / 16) % 1;
    const r = 2 + Math.round(k * 8);
    disc(c, k < 0.35 ? '#fff4dc' : '#f3d3a4', x + (noise(i + 3) - 0.5) * k * 46, y + 66 + k * 40, r);
  }
  const f = Math.floor(t * 14) % 3;
  poly(c, '#f5b731', [[x - 10, y + 56], [x + 10, y + 56], [x, y + 78 + f * 4]]);
  poly(c, '#fff4dc', [[x - 5, y + 56], [x + 5, y + 56], [x, y + 68 + f * 3]]);
  ROCKET.forEach((r, j) => [...r].forEach((p, i) => p !== '.' && box(c, PAINT[p], Math.round(x) - 21 + i * 3, Math.round(y) + j * 3, 3, 3)));
}

export const draw: Record<Scene, (c: C, t: number) => void> = { crystal, grass, globe, rocket };
