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

/** Hava olayları (Not 50): açık, hafif (seyrek yağış, az kararma) ya da kapalı (hep güneşli). Varsayılan açık. */
export type HavaAyar = 'acik' | 'hafif' | 'kapali';
export const HAVA_SECIM: HavaAyar[] = ['acik', 'hafif', 'kapali'];

export function loadHava(): HavaAyar {
  try { const v = localStorage.getItem(HKEY) as HavaAyar | null; return v && HAVA_SECIM.includes(v) ? v : 'acik'; } catch { return 'acik'; }
}

export function saveHava(v: HavaAyar): void {
  try { localStorage.setItem(HKEY, v); } catch { /* depo kapalı: yalnızca bu oturum */ }
}
