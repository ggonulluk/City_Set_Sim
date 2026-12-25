import { HIZMETLER, type HizmetId } from './hizmetler';

/** Ebeveyn özeti (SORULAR 212): ⚙️ Ayarlar > 👪 Ebeveyn. Büyükler için; okunmaz, yalnızca ekranda. */
export const HAFTA = {
  /** Bu hafta ve önceki üç hafta saklanır. */
  hafta: 4,
  /** Son dokunuştan sonra bu kadar saniye oynanmış sayılır (açık unutulan tablet sayılmasın). */
  bosta: 180,
  /** Birikenler bu kadar saniyede bir cihaza yazılır. */
  yaz: 30,
  /** Bir konuda en çok kaç şey adıyla yazılır. */
  enCok: 4,
};

export type KonuId = 'ulasim' | 'mahalle' | 'hizmet' | 'gezme' | 'doga' | 'uretim' | 'enerji' | 'para';
export const KONULAR: Record<KonuId, { ikon: string; ad: string }> = {
  ulasim: { ikon: '🛣️', ad: 'Yol ve ulaşım' },
  mahalle: { ikon: '🏠', ad: 'Evler ve iş yerleri' },
  hizmet: { ikon: '🏫', ad: 'Okul, sağlık ve hizmetler' },
  gezme: { ikon: '🎡', ad: 'Gezme, spor ve kültür' },
  doga: { ikon: '🌳', ad: 'Doğa' },
  uretim: { ikon: '🌾', ad: 'Tarım ve üretim' },
  enerji: { ikon: '💧', ad: 'Su ve elektrik' },
  para: { ikon: '🪙', ad: 'Para yönetimi' },
};

/** Bina olmayan işler. `kez`: kare değil, kaç kez yapıldığı sayılır. */
export const ISLER = {
  yol: { konu: 'ulasim', ad: 'yol çizdi', kez: true },
  kavsak: { konu: 'ulasim', ad: 'kavşak kurdu', kez: true },
  ray: { konu: 'ulasim', ad: 'ray döşedi', kez: true },
  patika: { konu: 'ulasim', ad: 'patika çizdi', kez: true },
  durak: { konu: 'ulasim', ad: 'otobüs durağı' },
  gecit: { konu: 'ulasim', ad: 'yaya geçidi' },
  konut: { konu: 'mahalle', ad: 'konut bölgesi boyadı', kez: true },
  ticaret: { konu: 'mahalle', ad: 'dükkân bölgesi boyadı', kez: true },
  sanayi: { konu: 'mahalle', ad: 'fabrika bölgesi boyadı', kez: true },
  agac: { konu: 'doga', ad: 'ağaç' },
  sus: { konu: 'doga', ad: 'çiçek ve süs' },
  arazi: { konu: 'doga', ad: 'araziyi şekillendirdi', kez: true },
  vergi: { konu: 'para', ad: 'vergiyi değiştirdi', kez: true },
  gise: { konu: 'para', ad: 'gişe ücretini değiştirdi', kez: true },
  kredi: { konu: 'para', ad: 'kredi aldı', kez: true },
} as const satisfies Record<string, { konu: KonuId; ad: string; kez?: boolean }>;
export type IsId = keyof typeof ISLER;

const KONU_HIZMET: Partial<Record<KonuId, HizmetId[]>> = {
  ulasim: ['otogar', 'havalimani', 'liman', 'benzinci', 'tamirci'],
  doga: ['park', 'geridonusum', 'barinak'],
  uretim: ['tarla', 'ambar', 'firin', 'market', 'ciftlik', 'bahce', 'balikci', 'tasocagi', 'maden', 'pazar', 'kargo'],
  enerji: ['sukulesi', 'aritma', 'ruzgar', 'gunes', 'santral', 'baraj', 'yagmurdeposu'],
  hizmet: ['okul', 'lise', 'universite', 'hastane', 'itfaiye', 'polis', 'belediye', 'banka', 'postane', 'cami', 'kilise', 'kutuphane', 'teknoloji', 'firlatma'],
};
const konuOf = new Map(Object.entries(KONU_HIZMET).flatMap(([k, l]) => l!.map((id) => [id, k as KonuId] as const)));
export const hizmetKonusu = (id: HizmetId): KonuId => konuOf.get(id) ?? 'gezme';

/** Özel adlar cümle içinde de büyük harfle yazılır. */
const OZEL_AD = new Set<HizmetId>(['ayasofya', 'sultanahmet', 'suleymaniye', 'galata', 'kizkulesi', 'topkapi', 'dolmabahce', 'beylerbeyi']);
export const hizmetAdi = (id: HizmetId): string => (OZEL_AD.has(id) ? HIZMETLER[id].ad : HIZMETLER[id].ad.toLocaleLowerCase('tr-TR'));

export const HAFTA_METIN = {
  baslik: '👪 Bu hafta neler yaptı?',
  dugmeAciklama: 'Büyükler bu hafta neler kurduğunu görebilir.',
  geri: '‹ Ayarlar',
  onceki: '‹ Önceki',
  sonraki: 'Sonraki ›',
  gunler: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'],
  sure: (dk: number) => {
    if (dk < 1) return '1 dakikadan az';
    const s = Math.floor(dk / 60), d = dk % 60;
    return [s ? `${s} saat` : '', d ? `${d} dakika` : ''].filter(Boolean).join(' ');
  },
  ozet: (gun: number, sure: string, buHafta: boolean) => `${buHafta ? 'Bu hafta' : 'O hafta'} ${gun} gün, toplam ${sure} oynadı.`,
  bos: (buHafta: boolean) => (buHafta ? 'Bu hafta henüz oynanmadı.' : 'O hafta oynanmadı.'),
  dakika: 'Çubukların üstündeki sayılar dakikadır.',
  denedi: '🧱 Neleri denedi',
  denemedi: 'Yeni bir şey kurmadı, şehrini gezdi.',
  kez: (n: number, ad: string) => `${n} kez ${ad}`,
  adet: (n: number, ad: string) => `${n} ${ad}`,
  daha: (n: number) => `${n} çeşit daha`,
  gizlilik: 'Bu özet yalnızca bu cihazda durur, hiçbir yere gönderilmez. Son dört hafta saklanır. Cihazda birden çok çocuk oynuyorsa hepsi birlikte sayılır.',
  sil: '🗑️ Özeti sil',
  silSor: 'Dört haftanın özeti silinsin mi? Şehirler silinmez.',
  silindi: 'Özet silindi',
};
