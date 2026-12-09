import type { Yardim } from '../data/eylem';

/** Oyuncu tercihleri (şehirden bağımsız, cihazda kalır). */
const KEY = 'minik-sehir:yardim';

export function loadYardim(): Yardim {
  try { return localStorage.getItem(KEY) === 'sim' ? 'sim' : 'arcade'; } catch { return 'arcade'; }
}

export function saveYardim(y: Yardim): void {
  try { localStorage.setItem(KEY, y); } catch { /* depo kapalı: yalnızca bu oturum */ }
}
