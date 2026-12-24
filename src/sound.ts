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
