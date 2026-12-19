/**
 * Hazır kavşak parçaları (Not 107, yol paketi 5. aşama). Ortada dönüşsüz katlı kavşak; dönen araçlar
 * çevresindeki bağlantı yollarını kullanır ve kollara katılım rampasıyla (Rampa kavşağı) karışır.
 * Biçimler ölçülerek seçildi (docs/plan-yol-kavsak.md): bağlantı yolu kollardan büyük olmamalı,
 * yoksa rampa ana yolu yanlış seçer.
 */
import { RoadType } from '../data/yollar';

/** 3 Elmas (küçük halka), 4 Yarım yonca (iki karşı çeyrek), 5 Yonca (tam halka). */
export type KavsakParca = 3 | 4 | 5;
export const KAVSAK_PARCA = { Elmas: 3, YarimYonca: 4, Yonca: 5 } as const;

/** Halka uzaklığı (merkezden kare) ve kolların halkadan sonra uzaması. */
const UZAK: Record<KavsakParca, number> = { 3: 2, 4: 3, 5: 3 };
const KOL_PAY = 2;

export interface KavsakPlan {
  /** Kollar (seçilen yol türünde). */
  kollar: [number, number][];
  /** Bağlantı yolları (kollardan büyük değil). */
  baglanti: [number, number][];
  merkez: [number, number];
  /** Bağlantının kola değdiği kareler: Rampa kavşağı. */
  rampalar: [number, number][];
  /** Kaplanan alan (önizleme sınırı): yarı genişlik. */
  yari: number;
}

/**
 * Parçanın planı. yon (yalnızca yarım yonca): 0 kuzeydoğu + güneybatı, 1 kuzeybatı + güneydoğu çeyrekleri.
 */
export function kavsakPlan(tur: KavsakParca, ci: number, cj: number, yon: 0 | 1 = 0): KavsakPlan {
  const d = UZAK[tur], L = d + KOL_PAY;
  const kollar: [number, number][] = [];
  for (let k = -L; k <= L; k++) { kollar.push([ci + k, cj]); if (k) kollar.push([ci, cj + k]); }
  const baglanti: [number, number][] = [];
  const kenar = (i0: number, j0: number, i1: number, j1: number) => {
    const di = Math.sign(i1 - i0), dj = Math.sign(j1 - j0);
    for (let i = i0, j = j0; ; i += di, j += dj) { if (i !== ci && j !== cj) baglanti.push([i, j]); if (i === i1 && j === j1) break; }
  };
  /** Bir çeyrek: (si, sj) yönündeki köşeden iki kola. */
  const ceyrek = (si: number, sj: number) => {
    kenar(ci + si * d, cj, ci + si * d, cj + sj * d);
    kenar(ci, cj + sj * d, ci + si * d, cj + sj * d);
  };
  const hepsi: [number, number][] = [[1, -1], [-1, 1], [-1, -1], [1, 1]];
  const secili = tur === KAVSAK_PARCA.YarimYonca ? (yon === 0 ? hepsi.slice(0, 2) : hepsi.slice(2)) : hepsi;
  for (const [si, sj] of secili) ceyrek(si, sj);
  // Köşe iki kenarda: tekrarı at
  const goruldu = new Set<string>();
  const tek = baglanti.filter(([i, j]) => !goruldu.has(i + ',' + j) && !!goruldu.add(i + ',' + j));
  const rampalar: [number, number][] = [[ci + d, cj], [ci - d, cj], [ci, cj + d], [ci, cj - d]]
    .filter(([i, j]) => tek.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) === 1)) as [number, number][];
  return { kollar, baglanti: tek, merkez: [ci, cj], rampalar, yari: L };
}

/** Bağlantı yolunun türü: kollardan büyük olmasın (en çok cadde). */
export const baglantiTuru = (kol: number): number => Math.min(kol, RoadType.Cadde);

/** Sürüklemeden yarım yonca yönü: çapraz sürükleme hangi çeyrek çiftini gösteriyor. */
export const parcaYonu = (di: number, dj: number): 0 | 1 => (di && dj && Math.sign(di) === Math.sign(dj) ? 1 : 0);
