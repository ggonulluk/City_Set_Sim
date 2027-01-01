import type { SaveData } from './save';
import { b64ToBytes } from './save';
import { HIZMETLER } from '../data/hizmetler';
import { EKONOMI } from '../data/ekonomi';
import { GOREVLER } from '../data/gorevler';

/**
 * Kaydın denetimi (SORULAR 322). Onarılabilen alan onarılır (oyuncu tek bozuk sayı yüzünden şehrini kaybetmesin),
 * temel katmanlar bozuksa hata atılır: yükleyen taraf bunu yakalar ve söyler. Verilen kayıt değişmez.
 */
export const HARITA_SINIR = { en: 8, cok: 128 };

const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tam = (v: unknown, a: number, b: number): boolean => sayi(v) && Number.isInteger(v) && v >= a && v <= b;

export function kayitOnar(d: SaveData): SaveData {
  const n = d.size;
  if (!tam(n, HARITA_SINIR.en, HARITA_SINIR.cok)) throw new Error(`Harita boyu geçersiz: ${n}`);
  if (!sayi(d.seed)) throw new Error('Tohum geçersiz');
  const katman = (ad: string, v: unknown, boy: number): Uint8Array => {
    const b = typeof v === 'string' ? b64ToBytes(v) : null;
    if (b?.length !== boy) throw new Error(`Katman bozuk: ${ad}`);
    return b;
  };
  const h = new Float32Array(katman('heights', d.heights, (n + 1) * (n + 1) * 4).buffer);
  if (h.some((y) => !(Math.abs(y) < 1000))) throw new Error('Yükseklik geçersiz');
  for (const ad of ['tiles', 'roads', 'zones', 'junctions'] as const) katman(ad, d[ad], n * n);
  if (!Array.isArray(d.buildings)) throw new Error('Bina listesi bozuk');
  const y: SaveData = { ...d };
  // Okunamayan tek bina atlanır
  y.buildings = d.buildings.filter((r) => Array.isArray(r) && sayi(r[0]) && tam(r[3], 0, 3) && tam(r[4], 1, 3) && sayi(r[5]) && sayi(r[6]) && sayi(r[7])
    && tam(r[8] ?? 1, 1, n) && tam(r[9] ?? 1, 1, n) && tam(r[1], 0, n - Number(r[8] ?? 1)) && tam(r[2], 0, n - Number(r[9] ?? 1))
    && (!r[10] || (typeof r[10] === 'string' && Object.prototype.hasOwnProperty.call(HIZMETLER, r[10]))));
  if (!tam(d.tick, 0, 1e12)) y.tick = 0;
  if (!sayi(d.rng)) y.rng = d.seed;
  if (!sayi(d.nextId)) y.nextId = 1 + Math.max(0, ...y.buildings.map((r) => Number(r[0])));
  for (const ad of ['money', 'rekor'] as const) if (d[ad] !== undefined && !sayi(d[ad])) delete y[ad]; // oyunun başlangıç değeri
  if (d.cagGun !== undefined && !tam(d.cagGun, -1e9, 1e9)) delete y.cagGun;
  if (d.tax !== undefined && !tam(d.tax, 0, EKONOMI.vergiKademe.length - 1)) delete y.tax;
  if (d.gorev !== undefined && !tam(d.gorev, 0, GOREVLER.length)) delete y.gorev; // yapılmış görevler yeniden sayılır
  return y;
}
