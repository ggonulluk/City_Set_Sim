import { ANMA } from './anma';

/**
 * Takvim olayları (Yaşayan şehir paketi A, Not 85). Oyun takvimine bağlıdır: bir oyun günü bir ay (AYLAR sırası:
 * 0 Mart .. 9 Aralık, 10 Ocak, 11 Şubat). Saat ay × 24 + saat biçiminde "takvim saati"dir; olay iki aya yayılabilir.
 * Yeni olay eklemek bir veri satırıdır: süs türü, haberler, isteğe bağlı anlar.
 */
export type SusTuru = 'isik' | 'bayrak' | 'ayYildiz';

export interface TakvimAn {
  /** Takvim saati (ay × 24 + saat), tam saat. */
  t: number;
  metin: string;
}

export interface TakvimOlay {
  id: 'yilbasi' | 'cocukBayrami' | 'cumhuriyet' | 'genclik' | 'zafer' | 'anma';
  /** Kısa ad (yalnızca ekran; okunmaz). */
  kisa: string;
  ikon: string;
  /** Takvim saati aralığı [bas, bit). */
  bas: number;
  bit: number;
  /** Görünen tarih (SORULAR 251): o oyun günü boyunca saatte bu gün yazar. Olayın değdiği her ay için bir gün. */
  tarih: [ay: number, gun: number][];
  /** Şehre takılan süs (yalnızca görüntü); anma gününde yok. */
  sus?: SusTuru;
  /** Havai fişek aralığı (takvim saati), varsa. */
  fisek?: [number, number];
  /** Havai fişek renkleri (yoksa yılbaşınınki). */
  fisekRenk?: string[];
  /** Bu yıldan önce yok (ör. Çocuk Bayramı 1929'dan beri kutlanır). */
  yildan?: number;
  /** Kent meydanı varsa belediye bandosu çalar (SORULAR 252, data/bando.ts). */
  bando?: boolean;
  haberBas: string;
  /** Bayramın adı sonradan değiştiyse: bu yıldan önce okunan haber. */
  eskiAd?: { once: number; haberBas: string };
  haberBit?: string;
  anlar?: TakvimAn[];
  /** Olay sürerken bütçeli modda ilk uygun yapı bedava (bkz. ARMAGAN). */
  armagan?: boolean;
}

/** Takvim saati: ay sırası × 24 + saat. */
export const takvimSaati = (ay: number, saat: number): number => ay * 24 + saat;

const ARALIK = 9, OCAK_AY = 10, NISAN = 1, MAYIS = 2, AGUSTOS = 5, EKIM = 7, KASIM = 8;

export const TAKVIM: TakvimOlay[] = [
  {
    id: 'yilbasi', kisa: 'Yılbaşı', ikon: '🎆', sus: 'isik',
    tarih: [[ARALIK, 31], [OCAK_AY, 1]],
    bas: takvimSaati(ARALIK, 18), bit: takvimSaati(OCAK_AY, 2),
    fisek: [takvimSaati(OCAK_AY, 0), takvimSaati(OCAK_AY, 1.5)],
    haberBas: '✨ Yılın son günü! Şehir yeni yıl için ışıklarla süslendi.',
    anlar: [
      { t: takvimSaati(ARALIK, 23), metin: '⏳ Yeni yıla az kaldı! Herkes meydanlarda bekliyor.' },
      { t: takvimSaati(OCAK_AY, 0), metin: '🎆 Mutlu yıllar! Yeni yıla girdik. Herkese sağlık ve neşe dolu bir yıl!' },
    ],
  },
  {
    id: 'cocukBayrami', kisa: '23 Nisan', ikon: '🎈', sus: 'bayrak', yildan: 1929, armagan: true, bando: true,
    tarih: [[NISAN, 23]],
    bas: takvimSaati(NISAN, 7), bit: takvimSaati(NISAN, 21),
    haberBas: '🎈 Bugün 23 Nisan Ulusal Egemenlik ve Çocuk Bayramı! Şehir bayraklarla süslendi.',
    haberBit: '🎈 Bayram bitti. Ne güzel bir gündü!',
  },
  {
    // SORULAR 198. Cumhuriyet 1923'te ilan edildi, 1925'ten beri resmî bayram
    id: 'cumhuriyet', kisa: '29 Ekim', ikon: '🎉', sus: 'ayYildiz', yildan: 1925, bando: true,
    tarih: [[EKIM, 29]],
    bas: takvimSaati(EKIM, 7), bit: takvimSaati(EKIM, 23),
    fisek: [takvimSaati(EKIM, 20), takvimSaati(EKIM, 22)], fisekRenk: ['#ff2f3a', '#ffffff', '#ff7a7a'],
    haberBas: '🎉 Bugün 29 Ekim Cumhuriyet Bayramı! Sokaklar bayraklarla süslendi.',
    anlar: [
      { t: takvimSaati(EKIM, 11), metin: '🗳️ Cumhuriyette halk, yöneticilerini kendisi seçer. Şehrindeki oylamalarda da herkesin sözü var!' },
      { t: takvimSaati(EKIM, 20), metin: '🎆 Havai fişekler başladı! Cumhuriyet Bayramı kutlu olsun!' },
    ],
    haberBit: '🎉 Bayram bitti. Ne güzel bir gündü!',
  },
  {
    // SORULAR 252: 20 Haziran 1938 tarihli kanunla bayram, ilk kutlama 1939; bugünkü adı 1981'den beri
    id: 'genclik', kisa: '19 Mayıs', ikon: '🏃', sus: 'ayYildiz', yildan: 1939, bando: true,
    tarih: [[MAYIS, 19]],
    bas: takvimSaati(MAYIS, 7), bit: takvimSaati(MAYIS, 21),
    haberBas: '🏃 Bugün 19 Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı! Sokaklar bayraklarla süslendi.',
    eskiAd: { once: 1981, haberBas: '🏃 Bugün 19 Mayıs Gençlik ve Spor Bayramı! Sokaklar bayraklarla süslendi.' },
    haberBit: '🏃 Bayram bitti. Gençler çok eğlendi!',
  },
  {
    // SORULAR 252: 1926 tarihli kanunla bayram
    id: 'zafer', kisa: '30 Ağustos', ikon: '🏅', sus: 'ayYildiz', yildan: 1926, bando: true,
    tarih: [[AGUSTOS, 30]],
    bas: takvimSaati(AGUSTOS, 7), bit: takvimSaati(AGUSTOS, 21),
    haberBas: '🏅 Bugün 30 Ağustos Zafer Bayramı! Sokaklar bayraklarla süslendi.',
    haberBit: '🏅 Bayram bitti. Ne güzel bir gündü!',
  },
  {
    // SORULAR 251: Atatürk 10 Kasım 1938'de öldü, ilk yıldönümü 1939. Ayrıntılar data/anma.ts
    id: 'anma', kisa: '10 Kasım', ikon: '🖤', yildan: 1939,
    tarih: [[KASIM, 10]],
    bas: takvimSaati(KASIM, 7), bit: takvimSaati(KASIM, 24),
    haberBas: '🖤 Bugün 10 Kasım. Atatürk’ü saygı ve özlemle anıyoruz. Saat dokuzu beş geçe siren çalacak, bütün şehir kısa bir an duracak. Korkma, bu siren onu anmak için çalar.',
  },
];

/** Bu yıl kutlanıyor ya da anılıyor mu. */
const gecerli = (o: TakvimOlay, yil: number): boolean => (!o.yildan || yil >= o.yildan) && (o.id !== 'anma' || ANMA.acik);

/** 23 Nisan armağanı: bayramda kurulan ilk park ya da eğlence yeri bedava (bütçeli modda). */
export const ARMAGAN = {
  haber: '🎁 Bayram armağanı: bugün kuracağın ilk park ya da eğlence yeri bedava!',
  kullanildi: '🎁 Armağanı kullandın. Çocuklar çok sevindi!',
};

/** Süsler: renkler çağa göre (1900 fener ve sıcak ışık). Yalnızca görüntü. */
export const TAKVIM_SUS = {
  /** Kaç yol karesinden birine süs dizisi (tohumlu). */
  oran: 0.4,
  /** En çok süs parçası (tek InstancedMesh). */
  azami: 900,
  isik: { gunumuz: ['#ff5a5a', '#ffd23f', '#4fc3ff', '#7cff6b', '#ff8cf0'], eski: ['#ffb347', '#ffd27a', '#ff8a3d'] },
  bayrak: ['#e30a17', '#ffffff'],
  /** Havai fişek: aynı anda en çok kaç patlama, bir patlamadaki kıvılcım. */
  fisek: { patlama: 6, kivilcim: 48 },
};

/** O anki takvim olayı (yoksa null). */
export function takvimAt(ay: number, saat: number, yil: number): TakvimOlay | null {
  const t = takvimSaati(ay, saat);
  return TAKVIM.find((o) => t >= o.bas && t < o.bit && gecerli(o, yil)) ?? null;
}

/** Havai fişek zamanı mı. */
export function fisekAt(ay: number, saat: number, yil: number): boolean {
  const o = takvimAt(ay, saat, yil), t = takvimSaati(ay, saat);
  return !!o?.fisek && t >= o.fisek[0] && t < o.fisek[1];
}

/** Kimliğe göre takvim olayı. */
export function takvimOlayi(id: string): TakvimOlay | null {
  return TAKVIM.find((o) => o.id === id) ?? null;
}

/** Önemli günün tarihi (SORULAR 251). `acik: false`: her zaman yalnızca ay ve yıl yazar. */
export const TARIH = { acik: true };

/**
 * O ayın önemli günü (23 Nisan, 29 Ekim, 31 Aralık, 1 Ocak ...), yoksa undefined: saatte yalnızca ay ve yıl yazar.
 * Bir oyun günü bir ay olduğu için gün saymaz; tarih gece yarısından gece yarısına aynı kalır. Yalnızca görüntü.
 */
export function onemliGun(ay: number, yil: number): number | undefined {
  if (!TARIH.acik) return undefined;
  for (const o of TAKVIM) if (gecerli(o, yil)) for (const [a, gun] of o.tarih) if (a === ay) return gun;
  return undefined;
}

/** Bu tik 10 Kasım 09.05 mi (yılda tek tik; kayıttan sonra açılınca yinelenmez). `tikSaat`: bir oyun saatindeki tik. */
export function anmaAni(ay: number, saat: number, yil: number, tikSaat: number): boolean {
  return takvimAt(ay, saat, yil)?.id === 'anma' && Math.round(saat * tikSaat) === Math.ceil(ANMA.saat * tikSaat - 1e-6);
}
