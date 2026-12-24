import type { Yardim } from '../data/eylem';
import { EKRAN_MOLA, type MolaSure } from '../data/mola';
import { YASLAR, YAS_BASLANGIC, type Yas } from '../data/yas';
import { GRAFIK_SECIM, type Grafik } from '../render/quality';

/** Oyuncu tercihleri (şehirden bağımsız, cihazda kalır). */
const KEY = 'minik-sehir:yardim';
/** SORULAR 200: yardım artık şehirle saklanır; bu, yeni şehre verilecek son seçimdir. KEY yalnızca eski kayıtlar için okunur. */
const YENI_KEY = 'minik-sehir:yardim-yeni';

const YKEY = 'minik-sehir:yas';

/** Yaş kümesi (SORULAR 164); oyuncu henüz seçmediyse null. */
export function loadYas(): Yas | null {
  try { const y = localStorage.getItem(YKEY) as Yas | null; return y && YASLAR.includes(y) ? y : null; } catch { return null; }
}

export function saveYas(y: Yas): void {
  try { localStorage.setItem(YKEY, y); } catch { /* depo kapalı: yalnızca bu oturum */ }
}

function yardimOku(...anahtarlar: string[]): Yardim {
  try {
    for (const k of anahtarlar) { const v = localStorage.getItem(k); if (v === 'sim' || v === 'arcade') return v; }
  } catch { /* depo kapalı */ }
  const yas = loadYas();
  return yas ? YAS_BASLANGIC[yas].yardim : 'arcade';
}

/** Yeni şehrin yardım düzeyi: oyuncunun son seçimi; seçmediyse yaşın başlangıç değeri. */
export function loadYardim(): Yardim { return yardimOku(YENI_KEY, KEY); }

/** Yardım düzeyi yazılmamış eski kayıt: başka şehirde sonradan yapılan seçim onu değiştirmez. */
export function eskiYardim(): Yardim { return yardimOku(KEY); }

export function saveYardim(y: Yardim): void {
  try { localStorage.setItem(YENI_KEY, y); } catch { /* depo kapalı: yalnızca bu oturum */ }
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

const DKEY = 'minik-sehir:gelistirici';

/** Not 60 4. adım: deneme şehri (🧪) ebeveyn sorusunun arkasında; varsayılan gizli. */
export function loadGelistirici(): boolean {
  try { return localStorage.getItem(DKEY) === 'acik'; } catch { return false; }
}

export function saveGelistirici(on: boolean): void {
  try { localStorage.setItem(DKEY, on ? 'acik' : 'kapali'); } catch { /* depo kapalı: yalnızca bu oturum */ }
}

/**
 * Ebeveyn sorusu: 6-10 yaşın zor çözeceği iki basamaklı çarpma, cevap yazılır.
 * Tohum dışarıdan (saat): her açılışta başka soru, Math.random yok.
 */
export function ebeveynSorusu(tohum: number): { a: number; b: number; cevap: number } {
  let s = (tohum >>> 0) || 1;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const a = 12 + Math.floor(r() * 8), b = 3 + Math.floor(r() * 6); // 12-19 × 3-8
  return { a, b, cevap: a * b };
}

const MKEY = 'minik-sehir:mola';

/** Not 97: ekran molası süresi (dakika; 0 kapalı). Ebeveyn sorusuyla değişir. */
export function loadMola(): MolaSure {
  try {
    const v = localStorage.getItem(MKEY);
    const n = v === null ? EKRAN_MOLA.varsayilan : Number(v);
    return (EKRAN_MOLA.secim as readonly number[]).includes(n) ? n as MolaSure : EKRAN_MOLA.varsayilan as MolaSure;
  } catch { return EKRAN_MOLA.varsayilan as MolaSure; }
}

export function saveMola(v: MolaSure): void {
  try { localStorage.setItem(MKEY, String(v)); } catch { /* depo kapalı: yalnızca bu oturum */ }
}
