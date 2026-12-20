import type { Cag } from './binalar';

/**
 * Köprü türleri (Not 125): Yol aracında seçilir, suya çizilen yolun köprü karelerine yazılır
 * (`world.kopruTur`). 0 kendiliğinden: görüntü açıklık uzunluğundan gelir (eski kural).
 * Açıklık sınırı uymazsa köprü yapılmaz, nedeni söylenir. Plan: docs/plan-kopru.md.
 */
export const KopruTur = { Kendi: 0, Duz: 1, Kemerli: 2, Fenerli: 3, Acilir: 4, Asma: 5, Kafes: 6 } as const;
export type KopruTur = (typeof KopruTur)[keyof typeof KopruTur];

export interface KopruTanimi {
  ad: string;
  ikon: string;
  /** Köprü karesinin fiyat çarpanı (yolun köprü bedelinin üstüne). */
  carpan: number;
  /** Açıklık sınırları (kare). */
  enAz: number;
  enCok: number;
  /** Yapılabildiği çağlar. */
  caglar: readonly Cag[];
  ipucu: string;
}

const HER: readonly Cag[] = ['1900', '1950', 'gunumuz', 'gelecek'];

export const KOPRU_TUR: Record<KopruTur, KopruTanimi> = {
  0: { ad: 'Kendiliğinden', ikon: '✨', carpan: 1, enAz: 1, enCok: 99, caglar: HER, ipucu: 'Köprünün biçimini uzunluğuna göre oyun seçer.' },
  1: { ad: 'Düz köprü', ikon: '➖', carpan: 1, enAz: 1, enCok: 99, caglar: ['1950', 'gunumuz', 'gelecek'], ipucu: 'Sade beton köprü. En ucuzu.' },
  2: { ad: 'Kemerli köprü', ikon: '🌈', carpan: 1.3, enAz: 1, enCok: 3, caglar: HER, ipucu: 'Taş kemerli eski köprü. Kısa sulara yapılır.' },
  3: { ad: 'Fenerli köprü', ikon: '🏮', carpan: 1.2, enAz: 1, enCok: 99, caglar: HER, ipucu: 'Fener sıralı alçak köprü. Akşam ışıl ışıl olur.' },
  4: { ad: 'Açılır köprü', ikon: '⛵', carpan: 2, enAz: 2, enCok: 99, caglar: HER, ipucu: 'Gemi gelince ortası kalkar, araçlar biraz bekler.' },
  5: { ad: 'Asma köprü', ikon: '🌉', carpan: 3, enAz: 4, enCok: 99, caglar: ['1950', 'gunumuz', 'gelecek'], ipucu: 'Kuleli, halatlı büyük köprü. Uzun sulara yapılır.' },
  6: { ad: 'Kafes köprü', ikon: '🔺', carpan: 1.5, enAz: 1, enCok: 6, caglar: HER, ipucu: 'Çelik kafesli sağlam köprü.' },
};

/** Köprü türü seçilebilen yol türleri (sokak, cadde, bulvar, otoyol). */
export const KOPRU_YOL: readonly number[] = [1, 2, 3, 8];

export const KOPRU_SIRA: readonly KopruTur[] = [0, 1, 2, 3, 4, 5, 6];

export const KOPRU_METIN = {
  baslik: 'Köprü',
  kisa: 'Bu köprü için su çok dar. Daha kısa bir köprü seç.',
  uzun: 'Bu köprü için su çok geniş. Daha uzun yapılan bir köprü seç.',
  cag: 'Bu köprü bu çağda yapılamıyor.',
  ray: 'Raylı yola açılır köprü yapılamaz. Kanat kalkınca ray kopar.',
  gecit: 'Üst geçidin altına açılır köprü yapılamaz. Kanat kalkınca geçide çarpar.',
  acildi: 'Köprü açılıyor! Tekne geçsin diye arabalar biraz bekliyor.',
};

/** Saf: tür bu açıklığa ve çağa uyuyor mu; uymuyorsa neden. */
export function kopruUyar(tur: number, uzunluk: number, cag: Cag): null | 'kisa' | 'uzun' | 'cag' {
  const t = KOPRU_TUR[tur as KopruTur] ?? KOPRU_TUR[0];
  if (!t.caglar.includes(cag)) return 'cag';
  if (uzunluk < t.enAz) return 'kisa';
  if (uzunluk > t.enCok) return 'uzun';
  return null;
}

/** Not 125, 3. adım: açılır köprünün zamanlaması (tik: saniyede 10). */
export const ACILIR = {
  /** Gemi yokken de bu aralıkla açılır, altından yelkenli geçer (oyun saati). */
  aralikSaat: 3,
  /** Kapanınca araçlar köprüden çıksın diye kanat kalkmadan önce bekleme. */
  uyariTik: 15,
  /** Kanadın kalkma ve inme süresi. */
  kalkTik: 20,
  /** Tam açık kalma süresi. */
  acikTik: 50,
  /** Gemi bu kadar kare yakındaysa köprü açılır. */
  gemiYakin: 4,
  /** Kanadın en çok kalkma açısı (radyan). */
  aci: 1.15,
};

/** Not 123: asma köprü askı ışıkları. Akşam yanar, renkler yavaşça değişir; düşük grafikte sabit sarı. */
export const ASMA_ISIK = {
  renkler: ['#ffd24a', '#ff5a4a', '#4aa8ff'],
  sabit: '#ffd24a',
  /** Saniyede kaç renk ilerler. */
  hiz: 0.12,
  /** Açıklık boyunca kaç renklik dalga (ışıklar sırayla değişsin). */
  dalga: 1.5,
  /** Gece oranı bunu geçince yanar (0 gündüz, 1 gece). */
  gece: 0.3,
  /** Işık küresinin yarıçapı (kare). */
  boy: 0.04,
};

/**
 * Bir askı ışığının rengi: iki komşu renk ve aradaki geçiş (0..1). Tohumlu: aynı açıklık hep aynı dalgayla başlar
 * (rastgele işlev yok). u açıklık boyunca konum, kimlik açıklığın kimliği, zaman saniye.
 */
export function asmaIsikRengi(u: number, kimlik: number, tohum: number, zaman: number): [number, number, number] {
  const n = ASMA_ISIK.renkler.length;
  const h = ((Math.sin(kimlik * 12.9898 + tohum * 78.233) * 43758.5453) % 1 + 1) % 1;
  const faz = zaman * ASMA_ISIK.hiz + u * ASMA_ISIK.dalga + h * n;
  const taban = Math.floor(faz), k = faz - taban;
  const f = k * k * (3 - 2 * k);
  return [((taban % n) + n) % n, (((taban + 1) % n) + n) % n, f];
}
