import type { HizmetId } from './hizmetler';

/**
 * Simülasyon modu ekonomisi (🪙). Serbest modda hiçbiri uygulanmaz.
 * Gelir ve giderler "günlük" tanımlıdır; her oyun saatinde 1/24'ü işlenir (para gözle görülür akar).
 * Denge (bekçi: tests/butce-denge.test.ts, hedefler docs/plan-butce.md): yalnız ev kuran kasaba hafif eksi, dengeli ilk şehir
 * +300..+900, 1.000 kişilik orta şehir +1.000..+2.000, deneme şehri +4.000..+7.000. Başlangıç parası ilk yollara ve 3-4 hizmete yeter.
 */
export type Mod = 'serbest' | 'simulasyon';

export const EKONOMI = {
  baslangic: 10000,
  /** Yol karesi fiyatı (türüne göre); suda köprü katı. */
  yol: { 1: 10, 2: 25, 3: 50, 5: 60, 6: 45, 7: 6, 8: 70, 9: 150, 11: 100, 12: 150, 13: 25 } as Record<number, number>,
  /** Yaya üst geçidine eklenen asansör. */
  asansor: 100,
  kopruCarpani: 3,
  patika: 5,
  /** Arazi düzenleme (peyzaj): değişen köşe başına ve ağaç dikilen kare başına. Ucuz ama ücretli. */
  arazi: { kose: 1, agac: 8 },
  /** Kavşak düzeni: 0 yol ver (bedava), 1 ışık, 2 göbek. */
  kavsak: { 0: 0, 1: 100, 2: 200, 3: 1200, 4: 150, 5: 250 } as Record<number, number>,
  yikim: 5,
  /**
   * Günlük vergi üç kalemden (Not 144):
   * - çalışan: işi olan kişi başına (çalışan = nüfus ile iş sayısının küçüğü); işsiz kişi `issiz` kadar verir;
   * - iş yeri: dolu iş başına (dükkân `ticaret`, fabrika `sanayi`; işçi bulduğu kadar);
   * - alışveriş: satış başına (satış = nüfus ile dükkân işi × `musteri`nin küçüğü).
   */
  vergi: { calisan: 1.4, issiz: 0.2, ticaret: 1.25, sanayi: 1.25, musteri: 3, alisveris: 0.6 },
  /** Küçük kasaba indirimi (Not 144): bu nüfusa kadar hizmet bakımının `oran`ı belediyeden; `bitis`e doğru kalkar. */
  indirim: { nufus: 250, bitis: 600, oran: 0.6 },

  /** Vergi kademesi: 0 düşük, 1 normal, 2 yüksek → gelir çarpanı ve talebe etkisi. */
  vergiKademe: [
    { carpan: 0.7, talep: 0.1 },
    { carpan: 1, talep: 0 },
    { carpan: 1.3, talep: -0.15 },
  ],
  /** Günlük yol bakımı (kare başına). */
  yolBakim: 0.5,
  /** Para eksiye düşerse günde bir kez destek: para bu seviyeye çıkar. */
  destek: 1000,
};

/** Hizmet binalarının fiyatı, günlük bakımı ve (varsa) günlük turizm geliri. */
export const HIZMET_FIYAT: Record<HizmetId, { fiyat: number; bakim: number; turizm?: number }> = {
  park: { fiyat: 100, bakim: 20 },
  okul: { fiyat: 1000, bakim: 150 },
  lise: { fiyat: 1500, bakim: 200 },
  universite: { fiyat: 4000, bakim: 500 },
  hastane: { fiyat: 2500, bakim: 300 },
  saglikOcagi: { fiyat: 600, bakim: 80 },
  itfaiye: { fiyat: 1200, bakim: 150 },
  polis: { fiyat: 1200, bakim: 150 },
  belediye: { fiyat: 2000, bakim: 200 },
  banka: { fiyat: 800, bakim: 50 },
  postane: { fiyat: 600, bakim: 40 },
  kargo: { fiyat: 1500, bakim: 120 },
  cami: { fiyat: 800, bakim: 30 },
  kilise: { fiyat: 800, bakim: 30 },
  sukulesi: { fiyat: 500, bakim: 60 },
  aritma: { fiyat: 2000, bakim: 200 },
  ruzgar: { fiyat: 600, bakim: 50 },
  gunes: { fiyat: 2000, bakim: 150 },
  otogar: { fiyat: 1500, bakim: 150, turizm: 250 },
  lunapark: { fiyat: 4000, bakim: 400, turizm: 600 },
  stadyum: { fiyat: 5000, bakim: 400, turizm: 400 },
  kayak: { fiyat: 3000, bakim: 320, turizm: 500 },
  restoran: { fiyat: 900, bakim: 60, turizm: 120 },
  dondurma: { fiyat: 300, bakim: 20 },
  lokanta: { fiyat: 500, bakim: 30, turizm: 60 },
  sinema: { fiyat: 900, bakim: 60, turizm: 80 },
  avm: { fiyat: 2500, bakim: 280, turizm: 300 },
  konser: { fiyat: 2000, bakim: 200, turizm: 250 },
  muze: { fiyat: 2200, bakim: 160, turizm: 350 },
  heykel: { fiyat: 200, bakim: 5, turizm: 30 },
  anit: { fiyat: 800, bakim: 20, turizm: 100 },
  ayasofya: { fiyat: 1500, bakim: 35, turizm: 250 },
  sultanahmet: { fiyat: 1500, bakim: 35, turizm: 250 },
  suleymaniye: { fiyat: 1200, bakim: 30, turizm: 200 },
  galata: { fiyat: 800, bakim: 20, turizm: 150 },
  kizkulesi: { fiyat: 800, bakim: 20, turizm: 150 },
  topkapi: { fiyat: 1800, bakim: 40, turizm: 280 },
  dolmabahce: { fiyat: 1600, bakim: 40, turizm: 250 },
  trenGari: { fiyat: 900, bakim: 20 },
  haydarpasa: { fiyat: 1600, bakim: 40, turizm: 250 },
  izmirSaat: { fiyat: 800, bakim: 20, turizm: 150 },
  asansor: { fiyat: 800, bakim: 20, turizm: 150 },
  kadifekale: { fiyat: 1200, bakim: 30, turizm: 200 },
  anitkabir: { fiyat: 2000, bakim: 40 },
  ankaraKalesi: { fiyat: 1500, bakim: 35, turizm: 230 },
  birinciMeclis: { fiyat: 900, bakim: 25, turizm: 160 },
  beylerbeyi: { fiyat: 1000, bakim: 25, turizm: 170 },
  buyukAnit: { fiyat: 3000, bakim: 60, turizm: 400 },
  saat: { fiyat: 1200, bakim: 30, turizm: 150 },
  tarla: { fiyat: 300, bakim: 15 },
  ambar: { fiyat: 250, bakim: 10 },
  firin: { fiyat: 500, bakim: 30 },
  market: { fiyat: 600, bakim: 40 },
  tasocagi: { fiyat: 800, bakim: 60 },
  maden: { fiyat: 2000, bakim: 150 },
  santral: { fiyat: 1500, bakim: 120 },
  ciftlik: { fiyat: 600, bakim: 40 },
  bahce: { fiyat: 500, bakim: 30 },
  balikci: { fiyat: 400, bakim: 30 },
  liman: { fiyat: 1500, bakim: 60 },
  havalimani: { fiyat: 6000, bakim: 200, turizm: 200 },
  benzinci: { fiyat: 700, bakim: 50 },
  tamirci: { fiyat: 400, bakim: 30 },
  geridonusum: { fiyat: 900, bakim: 60 },
  barinak: { fiyat: 600, bakim: 40 },
  kutuphane: { fiyat: 500, bakim: 30 },
  basketbol: { fiyat: 300, bakim: 15 },
  tenis: { fiyat: 500, bakim: 25 },
  havuz: { fiyat: 1200, bakim: 80 },
  baraj: { fiyat: 5000, bakim: 250 },
  yagmurdeposu: { fiyat: 250, bakim: 10 },
  pazar: { fiyat: 350, bakim: 25 },
  otel: { fiyat: 1500, bakim: 40 },
  teknoloji: { fiyat: 6000, bakim: 300 },
  firlatma: { fiyat: 4000, bakim: 100 },
};

/**
 * Turizm (Not 29): turizm geliri yalnızca şehir dışına yol varsa gelir.
 * Aynı türden k. yapı 1/k kadar getirir (azalan getiri); her farklı tür geliri %6 artırır (en çok %48).
 * Turist sayısı (📷, günlük) = turizm geliri / turistBasi.
 */
/** Turizm: çeşit bonusu; `gelirCarpan` yalnızca parayı ölçekler (turist sayısı aynı kalır; bütçe 3. adım). */
export const TURIZM = { cesitBonus: 0.06, enCokBonus: 0.48, turistBasi: 5, gelirCarpan: 0.4 };

/**
 * Kilit açma (yalnızca bütçeli mod): şehrin ulaştığı en yüksek nüfus yeni şeyleri açar.
 * Açılan kapanmaz. Seviye 2 için gerekenler (su, elektrik, okul, sağlık ocağı, karakol, itfaiye) baştan, hastane 100'de açık.
 */
export const KILITLER: { nufus: number; hizmet?: HizmetId[]; yol?: number[]; kavsak?: number[]; ray?: number[] }[] = [
  { nufus: 0, hizmet: ['park', 'okul', 'sukulesi', 'ruzgar', 'polis', 'itfaiye', 'cami', 'kilise', 'dondurma', 'heykel', 'basketbol', 'saglikOcagi'], yol: [1, 2, 13], kavsak: [0, 1] },
  { nufus: 100, hizmet: ['hastane', 'belediye', 'banka', 'postane', 'lokanta', 'sinema', 'tarla', 'ambar', 'firin', 'market', 'tasocagi', 'ciftlik', 'bahce', 'balikci', 'benzinci', 'tamirci', 'barinak', 'yagmurdeposu', 'kutuphane', 'tenis', 'pazar', 'galata', 'kizkulesi', 'izmirSaat', 'asansor', 'birinciMeclis'], ray: [2], yol: [7, 10, 11] },
  { nufus: 150, hizmet: ['liman'] },
  { nufus: 250, hizmet: ['lise', 'gunes', 'restoran', 'anit', 'saat', 'otel', 'kargo', 'maden', 'santral', 'geridonusum', 'havuz', 'ayasofya', 'sultanahmet', 'suleymaniye', 'topkapi', 'beylerbeyi', 'trenGari', 'kadifekale', 'anitkabir', 'ankaraKalesi'], yol: [3, 12], kavsak: [2, 4], ray: [1, 7] },
  { nufus: 500, hizmet: ['baraj', 'aritma', 'otogar', 'avm', 'konser', 'muze', 'dolmabahce', 'haydarpasa'], ray: [3], kavsak: [3], yol: [5, 6, 8, 9] },
  { nufus: 800, hizmet: ['universite', 'lunapark', 'kayak', 'buyukAnit'], ray: [5] },
  { nufus: 1000, hizmet: ['havalimani', 'teknoloji', 'firlatma'] },
  { nufus: 1200, hizmet: ['stadyum'] },
];

/** Bir şeyin açıldığı nüfus (bulunamazsa 0). */
export function kilitNufus(kind: 'hizmet' | 'yol' | 'kavsak' | 'ray', id: HizmetId | number): number {
  for (const k of KILITLER) if ((k[kind] as (HizmetId | number)[] | undefined)?.includes(id)) return k.nufus;
  return 0;
}
