/** Bruits de salle d'arcade : ondes carrées, volume court. */
let ctx: AudioContext | null = null;
let muted = localStorage.getItem('bn:muted') === '1';
export const isMuted = () => muted;
export const setMuted = (v: boolean) => {
  muted = v;
  localStorage.setItem('bn:muted', v ? '1' : '0');
};
function note(freq: number, at: number, len: number, vol = 0.05, type: OscillatorType = 'square', slide = 0) {
  if (muted) return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.setValueAtTime(vol, t + len * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}
/** Le manche claque dans son logement, puis la machine répond. */
export const tilt = (i: number) => {
  note(140, 0, 0.03, 0.09, 'triangle', 60);
  note([262, 330, 392, 440][i], 0.04, 0.06, 0.035);
  note([523, 659, 784, 880][i], 0.1, 0.08, 0.03);
};
/** Une pièce, puis trois notes de départ. */
export const start = () => {
  note(988, 0, 0.07, 0.05);
  note(1319, 0.07, 0.26, 0.05);
  [523, 659, 1047].forEach((f, i) => note(f, 0.36 + i * 0.08, i === 2 ? 0.24 : 0.07, 0.04));
};
export const tick = () => note(660, 0, 0.05, 0.04);
/* Le jeu de l'écran : chaque monde a sa petite fanfare, les jetons montent la gamme. */
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
export const beep = (b: 'jump' | 'coin' | 'world' | 'crash', n = 0) => {
  if (b === 'jump') note(n ? 420 : 300, 0, 0.11, 0.035, 'square', n ? 840 : 620);
  else if (b === 'coin') { const f = SCALE[Math.min(SCALE.length - 1, n - 1)]; note(f, 0, 0.05, 0.035); note(f * 1.5, 0.05, 0.1, 0.03); }
  else if (b === 'world') [[523, 659, 784], [587, 740, 880], [659, 831, 988], [440, 659, 1319]][n].forEach((f, i) => note(f, i * 0.08, 0.1, 0.035));
  else { note(320, 0, 0.4, 0.07, 'sawtooth', 50); note(110, 0.05, 0.3, 0.06, 'triangle', 40); }
};
/** La poignée craque trois fois, la capsule roule, puis le jouet. */
export const crank = () => {
  [0, 0.16, 0.32].forEach((at) => note(120, at, 0.05, 0.09, 'triangle', 70));
  [0.55, 0.68, 0.77, 0.83].forEach((at) => note(220, at, 0.03, 0.06, 'triangle', 140));
};
export const prize = (fresh: boolean, gold: boolean) => (!fresh ? [392, 330] : gold ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047]).forEach((f, i) => note(f, i * 0.09, 0.14, 0.045));
export const best = () => [784, 988, 1175, 1568].forEach((f, i) => note(f, 0.35 + i * 0.09, 0.16, 0.045));
