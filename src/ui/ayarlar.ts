import type { Yardim } from '../data/eylem';
import { GRAFIK_SECIM, type Grafik } from '../render/quality';

/** Oyuncu tercihleri (şehirden bağımsız, cihazda kalır). */
const KEY = 'minik-sehir:yardim';

export function loadYardim(): Yardim {
  try { return localStorage.getItem(KEY) === 'sim' ? 'sim' : 'arcade'; } catch { return 'arcade'; }
}

export function saveYardim(y: Yardim): void {
  try { localStorage.setItem(KEY, y); } catch { /* depo kapalı: yalnızca bu oturum */ }
}

const GKEY = 'minik-sehir:grafik';

export function loadGrafik(): Grafik {
  try { const g = localStorage.getItem(GKEY) as Grafik | null; return g && GRAFIK_SECIM.includes(g) ? g : 'oto'; } catch { return 'oto'; }
}

export function saveGrafik(g: Grafik): void {
  try { localStorage.setItem(GKEY, g); } catch { /* depo kapalı: yalnızca bu oturum */ }
}
