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

const SKEY = 'minik-sehir:golge';

/** Gölgeler grafik düzeyinden ayrı bir tercih; varsayılan kapalı (isteğe bağlı açılır). */
export function loadGolge(): boolean {
  try { return localStorage.getItem(SKEY) === 'acik'; } catch { return false; }
}

export function saveGolge(on: boolean): void {
  try { localStorage.setItem(SKEY, on ? 'acik' : 'kapali'); } catch { /* depo kapalı: yalnızca bu oturum */ }
}

const HKEY = 'minik-sehir:hava';

/** Hava olayları (Not 50): varsayılan açık. Kapalıyken hep açık hava. */
export function loadHava(): boolean {
  try { return localStorage.getItem(HKEY) !== 'kapali'; } catch { return true; }
}

export function saveHava(on: boolean): void {
  try { localStorage.setItem(HKEY, on ? 'acik' : 'kapali'); } catch { /* depo kapalı: yalnızca bu oturum */ }
}
