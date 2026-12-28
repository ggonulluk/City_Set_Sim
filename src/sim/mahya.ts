import { MAHYA, MAHYA_CAMI, MAHYA_HARF, MAHYA_RESIM, MAHYA_YAZI } from '../data/mahya';
import type { Building, World } from './world';

const GUN_MS = 864e5;

/** Oyun anının gerçek takvimdeki günü (1970’ten beri, kesirli). Bir oyun günü bir ay: saat, ayın içindeki yeri verir. */
export function takvimGunu(ay: number, saat: number, yil: number): number {
  let a = (ay + 2) % 12, y = yil; // AYLAR 0 = Mart
  while (saat >= 24) { saat -= 24; if (++a === 12) { a = 0; y++; } }
  const bas = Date.UTC(y, a, 1) / GUN_MS, boy = Date.UTC(y, a + 1, 1) / GUN_MS - bas;
  return bas + (saat / 24) * boy;
}

/** Bu gün hangi Ramazan’ın içinde (sıra numarası), değilse null. */
export function ramazan(gun: number): number | null {
  const ref = Date.UTC(...MAHYA.basi) / GUN_MS, k = Math.floor((gun - ref + 0.5) / MAHYA.ayYili);
  for (const n of [k, k + 1]) if (gun >= Math.round(ref + n * MAHYA.ayYili) && gun < Math.round(ref + n * MAHYA.ayYili + MAHYA.gun)) return n;
  return null;
}

/** Gece gücü 0..1 (akşam yavaşça yanar, sabaha karşı söner). */
export function mahyaGucu(saat: number): number {
  const { yak, son, gecis } = MAHYA;
  return Math.max(0, Math.min(1, saat >= 12 ? (saat - yak) / gecis : (son - saat) / gecis));
}

export interface MahyaAni { no: number; guc: number; elveda: boolean; resim: boolean }

/** O an mahya yanıyor mu; yanıyorsa hangi Ramazan, ne kadar parlak, son gece mi. */
export function mahyaAt(ay: number, saat: number, yil: number): MahyaAni | null {
  const guc = MAHYA.acik ? mahyaGucu(saat) : 0;
  if (guc <= 0) return null;
  const no = ramazan(takvimGunu(ay, saat, yil));
  if (no === null) return null;
  // Kalan ışıklı saat (Ramazan gündüz bitebilir: son gece ona göre bulunur)
  let kalan = 0;
  for (let s = saat; kalan <= MAHYA.elveda && ramazan(takvimGunu(ay, s, yil)) === no; s += 0.25) if (mahyaGucu(s % 24) > 0) kalan += 0.25;
  return { no, guc, elveda: kalan <= MAHYA.elveda, resim: yil < MAHYA.harfYil };
}

/** Mahyası yanan camiler: şehre bağlı, elektriği kesik değil. */
export function mahyaCamileri(w: World): Building[] {
  if (w.map !== 'istanbul') return [];
  return [...w.buildings.values()].filter((b) => b.service && MAHYA_CAMI[b.service] && w.serviceConnected(b)
    && !w.events.karanlik.some(([x, z, r]) => Math.hypot(b.i + 1 - x, b.j + 1 - z) < r));
}

/** Yazının ya da resmin lambaları: [sütun, satır][] ve sütun sayısı. `sira`: hangi yazı (her oyun saatinde değişir). */
export function mahyaNoktalari(an: Pick<MahyaAni, 'elveda' | 'resim'>, sira: number): { en: number; nokta: [number, number][] } {
  const nokta: [number, number][] = [];
  const koy = (satirlar: string[], x: number) => { satirlar.forEach((s, y) => { for (let k = 0; k < s.length; k++) if (s[k] === '#') nokta.push([x + k, y]); }); return Math.max(...satirlar.map((s) => s.length)); };
  if (an.resim) { const en = koy(MAHYA_RESIM[sira % MAHYA_RESIM.length], 0); return { en, nokta }; }
  const son = MAHYA_YAZI.length - 1;
  let x = 0;
  for (const h of an.elveda ? MAHYA_YAZI[son] : MAHYA_YAZI[sira % son]) x += koy(MAHYA_HARF[h], x) + 1;
  return { en: x - 1, nokta };
}
