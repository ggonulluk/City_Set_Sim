// İzlenen kişinin bütün günü (SORULAR 231): takip kartındaki ☀️ düğmesiyle açılır.
// Kişi varınca kaybolmaz; binada kalır, saati gelince sıradaki yere yürür. Kayda yazılmaz.
import type { TakipAmac } from './takip';

export type GunYer = 'ev' | 'is' | 'okul' | 'dukkan' | 'gezi';

export const KISI_GUN = {
  /** false: düğme çıkmaz, takip eskisi gibi varınca biter. */
  acik: true,
  /** Bir yerde en az bu kadar saat kalınır (yola geç çıkılmışsa). */
  enAz: 0.75,
  /** Saati bu kadar geçmiş durak atlanır (eve dönüş atlanmaz). */
  gec: 1.5,
  /** Sıradaki yer için denenecek bina sayısı. */
  dene: 10,
  /** Gün bitince kart bu kadar saniye kalır. */
  sonBekle: 8,
};

/** Günün durakları ve oraya yola çıkış saati. */
export const GUN_PLANI: Record<'calisan' | 'ogrenci' | 'evde', { yer: GunYer; cik: number }[]> = {
  calisan: [{ yer: 'is', cik: 7.5 }, { yer: 'dukkan', cik: 12 }, { yer: 'is', cik: 13.25 }, { yer: 'gezi', cik: 16.5 }, { yer: 'ev', cik: 18.5 }],
  ogrenci: [{ yer: 'okul', cik: 7.5 }, { yer: 'ev', cik: 15 }, { yer: 'gezi', cik: 16.5 }, { yer: 'ev', cik: 18.5 }],
  evde: [{ yer: 'dukkan', cik: 9.5 }, { yer: 'ev', cik: 11.5 }, { yer: 'gezi', cik: 15 }, { yer: 'ev', cik: 18 }],
};

export const GUN_IKON: Record<GunYer, string> = { ev: '🏠', is: '💼', okul: '🏫', dukkan: '🛍️', gezi: '🎈' };

/** Yürüyüşün amacına göre varılan yerde ne yapıyor (okunur). */
export const KISI_GUN_METIN = {
  kal: {
    is: 'İşinde çalışıyor.',
    okul: 'Okulda, dersini dinliyor.',
    dukkan: 'Alışverişini yapıyor.',
    gezi: 'Geziyor, keyfi yerinde.',
    baska: 'Burada biraz vakit geçiriyor.',
    ev: 'Evinde dinleniyor.',
    uyku: 'Evinde uyuyor. Sabah olunca yine yola çıkacak.',
  },
  bitti: 'Günü bitti, evine döndü. İyi akşamlar!',
  yol: 'Gideceği yere yürüyecek yol bulamadı. Yollar ve patikalar birbirine bağlı mı?',
};

/** Yalnızca ekranda. */
export const KISI_GUN_KART = {
  dugme: '☀️ Gününü izle',
  cikis: (saat: string) => `🕒 ${saat} olunca yola çıkacak · ⏩ ile hızlandırabilirsin`,
  ozet: (yer: number) => `👣 Sen izlerken ${yer} yere yürüdü`,
};

/** Bu amaçlarla yürüyen kişinin günü izlenebilir (durak yolcusu ve taraftar kendi yolunu izler). */
export const GUN_AMAC: Partial<Record<TakipAmac, GunYer>> = {
  yayaIs: 'is', yayaEv: 'ev', yayaDukkan: 'dukkan', yayaGezi: 'gezi', yayaBiryer: 'gezi', yayaZiyaret: 'gezi', yayaOkul: 'okul', yayaOkulEv: 'ev',
};
