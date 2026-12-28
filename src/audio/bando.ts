import { MARS } from '../data/bando';

const HZ = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
const EZGI = MARS.ezgi.length;
/** Bir turun adımı (sekizlik): ezgi, sonra yalnızca davullar. */
export const MARS_TUR = EZGI + MARS.davulOlcu * 4;

/** O adımda başlayan notanın uzunluğu (adım); nota başlamıyorsa 0. */
export function notaBoyu(k: number): number {
  if (!(MARS.ezgi[k] > 0)) return 0;
  let n = 1;
  while (MARS.ezgi[k + n] === 0) n++;
  return n;
}
/** İkinci boru: ezginin altındaki en yakın akor sesi (en az üçlü aralık). */
export function altSes(k: number): number {
  const [kok, minor] = MARS.akor[Math.floor(k / 4)], ses = [0, minor ? 3 : 4, 7].map((a) => (kok + a) % 12);
  let n = MARS.ezgi[k] - 3;
  while (!ses.includes(n % 12)) n--;
  return n;
}

function boru(c: BaseAudioContext, out: AudioNode, midi: number, at: number, sure: number, guc: number, parlak: number): void {
  const g = c.createGain(), lp = c.createBiquadFilter(), f = HZ(midi), son = at + sure;
  // Pirinç nefes: süzgeç vuruşta açılır, sonra kapanır
  lp.type = 'lowpass'; lp.Q.value = 0.8;
  lp.frequency.setValueAtTime(f * 1.2, at);
  lp.frequency.linearRampToValueAtTime(f * parlak, at + 0.05);
  lp.frequency.linearRampToValueAtTime(f * parlak * 0.6, son);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(guc, at + 0.03);
  g.gain.linearRampToValueAtTime(guc * 0.7, Math.max(at + 0.04, son - 0.05));
  g.gain.linearRampToValueAtTime(0, son);
  lp.connect(g).connect(out);
  for (const kat of [0.998, 1.003]) {
    const o = c.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = f * kat;
    o.connect(lp); o.start(at); o.stop(son + 0.02);
  }
}
function vur(c: BaseAudioContext, out: AudioNode, gurultu: AudioBuffer, at: number, sure: number, frek: number, guc: number, tur: BiquadFilterType): void {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = gurultu; f.type = tur; f.frequency.value = frek; f.Q.value = 0.7;
  g.gain.setValueAtTime(guc, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + sure);
  s.connect(f).connect(g).connect(out);
  s.start(at, (at * 0.37) % 1.4); s.stop(at + sure + 0.02);
}
function davul(c: BaseAudioContext, out: AudioNode, at: number, guc: number): void {
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(115, at); o.frequency.exponentialRampToValueAtTime(52, at + 0.14);
  g.gain.setValueAtTime(guc, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
  o.connect(g).connect(out); o.start(at); o.stop(at + 0.3);
}

/** Marşın bir adımını (sekizlik) çalar. n: baştan beri adım; at: başlama anı. Aynı işlev kayda da yazabilir (OfflineAudioContext). */
export function marsAdimi(c: BaseAudioContext, out: AudioNode, gurultu: AudioBuffer, n: number, at: number): void {
  const k = n % MARS_TUR, d = MARS.adim, vurus = k % 4;
  if (k < EZGI) {
    const boy = notaBoyu(k);
    if (boy) {
      boru(c, out, MARS.ezgi[k], at, boy * d * 0.9, 0.085, 5);
      boru(c, out, altSes(k), at, boy * d * 0.9, 0.05, 4);
    }
    // Kalın boru: ölçü başında kök, ikinci vuruşta beşli
    if (vurus % 2 === 0) { const kok = MARS.akor[Math.floor(k / 4)][0]; boru(c, out, vurus ? kok + 7 : kok, at, d * 1.3, 0.075, 4.5); }
  }
  if (vurus % 2 === 0) davul(c, out, at, vurus ? 0.2 : 0.34);
  // Trampet: vuruş aralarında, ölçü sonunda ve davul arasında ikişer
  const guc = vurus === 0 ? 0.1 : vurus === 2 ? 0.13 : 0.065;
  vur(c, out, gurultu, at, 0.11, 1900, guc, 'highpass');
  if (vurus === 3 || k >= EZGI) vur(c, out, gurultu, at + d / 2, 0.09, 1900, guc * 0.7, 'highpass');
  if (k % 8 === 0 || (k < EZGI && k % 8 === 4 && k >= 32)) vur(c, out, gurultu, at, 0.7, 5200, 0.07, 'highpass');
}
