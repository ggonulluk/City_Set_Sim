/**
 * Şehir karnesi (SORULAR 302, docs/plan-doyan-sehir.md "Genel karne taslağı"): yalnızca Usta Başkan'da.
 * Her yıl kendi ortalamasıyla yazılır ve değişmez; genel puan yılların ortalamasıdır, son günün değil.
 * `acik: false`: ölçüm, düğme, haber ve kayıt yok.
 */
export type KarneOlcu = 'refah' | 'mahalle' | 'trafik' | 'nufus' | 'kasa';

export const KARNE = {
  acik: true,
  /** Puandaki paylar (toplam 100). */
  pay: { refah: 40, mahalle: 20, trafik: 15, nufus: 15, kasa: 10 } as Record<KarneOlcu, number>,
  /** Bu nüfusta nüfus ölçüsü tam puan alır. */
  nufusTam: 3000,
  /** Kaç oyun saatinde bir ölçülür. */
  olcSaat: 3,
  /** Bir karne yılı kaç aydır. */
  yilAy: 12,
  /** Kayıtta tutulan en çok yıl. */
  enCokYil: 100,
};

export const KARNE_SIRASI: KarneOlcu[] = ['refah', 'mahalle', 'trafik', 'nufus', 'kasa'];

/** Yalnızca ekranda duran yazılar (okunmaz). */
export const KARNE_KART = {
  dugme: '🎓 Karnem',
  baslik: '🎓 Şehir karnem',
  olcu: {
    refah: { ikon: '🌟', ad: 'Refah' },
    mahalle: { ikon: '🏘️', ad: 'Geride kalan mahalle' },
    trafik: { ikon: '🚗', ad: 'Trafik' },
    nufus: { ikon: '👥', ad: 'Nüfus' },
    kasa: { ikon: '🛡️', ad: 'Sağlam kasa' },
  } as Record<KarneOlcu, { ikon: string; ad: string }>,
  ortalama: (n: number) => (n === 1 ? 'İlk yılın puanı' : `${n} yılın ortalaması`),
  suruyor: (ay: number) => `Bu yıl şimdiye kadar · ${ay}. ay`,
  yil: (n: number) => `${n}. yıl`,
  buYil: 'Bu yıl',
  tablo: 'Yıl yıl',
  tabloAlt: 'Biten yılın puanı değişmez. Sütunlar 100 üzerinden, 👥 yıl sonu nüfusu.',
  puan: 'Puan',
  goster: '📍 Mahalleyi göster',
  eksik: (ad: string, l: string[]) => `${ad}: ${l.join(', ')}`,
};

/** Okunan cümleler. */
export const KARNE_METIN = {
  bos: 'Karnen birkaç saat içinde dolmaya başlayacak.',
  haber: 'Bir yıl bitti. Şehir karnene yeni yılın puanı yazıldı.',
  /** En çok puan bekleyen ölçünün cümlesi. */
  ogut: {
    refah: 'En çok puanı refah bekliyor. Refah kartında en düşük satıra bak.',
    mahalle: 'En çok puanı geride kalan mahalle bekliyor. Oradaki eksikleri tamamla.',
    trafik: 'En çok puanı trafik bekliyor. Sıkışan yolun yanına ikinci bir yol ya da toplu taşıma düşün.',
    nufus: 'En çok puanı nüfus bekliyor. Şehir iş, ev ve hizmet birlikte artınca büyür.',
    kasa: 'En çok puanı kasa bekliyor. Yeni bir şey kurmadan önce kenara yedek para ayır.',
  } as Record<KarneOlcu, string>,
};
