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
  id: 'yilbasi' | 'cocukBayrami' | 'cumhuriyet';
  /** Kısa ad (yalnızca ekran; okunmaz). */
  kisa: string;
  ikon: string;
  /** Takvim saati aralığı [bas, bit). */
  bas: number;
  bit: number;
  /** Görünen tarih (SORULAR 251): olay sürerken tarih o ayda bu günde bekler. Olayın değdiği her ay için bir gün. */
  tarih: [ay: number, gun: number][];
  /** Şehre takılan süs (yalnızca görüntü). */
  sus: SusTuru;
  /** Havai fişek aralığı (takvim saati), varsa. */
  fisek?: [number, number];
  /** Havai fişek renkleri (yoksa yılbaşınınki). */
  fisekRenk?: string[];
  /** Bu yıldan önce yok (ör. Çocuk Bayramı 1929'dan beri kutlanır). */
  yildan?: number;
  haberBas: string;
  haberBit?: string;
  anlar?: TakvimAn[];
  /** Olay sürerken bütçeli modda ilk uygun yapı bedava (bkz. ARMAGAN). */
  armagan?: boolean;
}

/** Takvim saati: ay sırası × 24 + saat. */
export const takvimSaati = (ay: number, saat: number): number => ay * 24 + saat;

const ARALIK = 9, OCAK_AY = 10, NISAN = 1, EKIM = 7;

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
    id: 'cocukBayrami', kisa: '23 Nisan', ikon: '🎈', sus: 'bayrak', yildan: 1929, armagan: true,
    tarih: [[NISAN, 23]],
    bas: takvimSaati(NISAN, 7), bit: takvimSaati(NISAN, 21),
    haberBas: '🎈 Bugün 23 Nisan Ulusal Egemenlik ve Çocuk Bayramı! Şehir bayraklarla süslendi.',
    haberBit: '🎈 Bayram bitti. Ne güzel bir gündü!',
  },
  {
    // SORULAR 198. Cumhuriyet 1923'te ilan edildi, 1925'ten beri resmî bayram
    id: 'cumhuriyet', kisa: '29 Ekim', ikon: '🎉', sus: 'ayYildiz', yildan: 1925,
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
];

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
  return TAKVIM.find((o) => t >= o.bas && t < o.bit && (!o.yildan || yil >= o.yildan)) ?? null;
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

/** Takvimde gün (SORULAR 251). `acik: false`: yalnızca ay ve yıl yazar. */
export const TARIH = { acik: true };

/** Ayın kaç gün sürdüğü (AYLAR sırası; Şubat artık yılda 29). */
export function ayUzunlugu(ay: number, yil: number): number {
  if (ay === 11) return (yil % 4 === 0 && yil % 100 !== 0) || yil % 400 === 0 ? 29 : 28;
  return [31, 30, 31, 30, 31, 31, 30, 31, 30, 31, 31][ay];
}

/**
 * Ayın görünen günü (1..31). Yalnızca ekrandaki tarihtir: oyun günü yine bir aydır, hiçbir kural buna bakmaz.
 * Özel günde tarih bekler; öteki günler kalan saatlere eşit dağılır.
 */
export function ayinGunu(ay: number, saat: number, yil: number): number {
  const son = ayUzunlugu(ay, yil);
  const duraklar = TAKVIM.filter((o) => !o.yildan || yil >= o.yildan)
    .flatMap((o) => o.tarih.filter(([a]) => a === ay).map(([, gun]) => ({ gun, bas: Math.max(0, o.bas - ay * 24), bit: Math.min(24, o.bit - ay * 24) })))
    .sort((a, b) => a.bas - b.bas);
  let ilk = 1, t = 0;
  const yay = (n: number, bit: number) => ilk + Math.min(n - 1, Math.floor(((saat - t) / (bit - t)) * n));
  for (const d of duraklar) {
    if (saat < d.bas) return yay(d.gun - ilk, d.bas);
    if (saat < d.bit) return d.gun;
    ilk = d.gun + 1; t = d.bit;
  }
  return ilk > son ? son : yay(son - ilk + 1, 24);
}
