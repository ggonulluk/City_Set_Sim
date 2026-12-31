/**
 * Aylık bütçe raporu (Not 142, bütçe planı 1. adım): her ay gelir ve gider kalemleri toplanır, son 12 ay saklanır.
 * Bir oyun günü bir aydır (Not 70). Kalemler ve okunan sabit cümleler burada.
 */
import type { HizmetId } from './hizmetler';

export const RAPOR = {
  /** Saklanan ay sayısı. */
  ay: 12,
  /** Raporda en çok kaç kalem çubuğu görünür. */
  enCokKalem: 6,
};

export type KalemId =
  | 'vergi' | 'calisan' | 'isyeri' | 'alisveris' | 'disSatis' | 'indirim' | 'turizm' | 'kargo' | 'gemi' | 'ucus' | 'gise' | 'pazar' | 'takim' | 'bagis' | 'devlet' | 'hibe' | 'faiz' | 'sartli' | 'arsaSatis' | 'destek' | 'kredi'
  | 'bSu' | 'bOkul' | 'bGuvenlik' | 'bGida' | 'bMahalle' | 'bEglence' | 'yol' | 'yenileme' | 'ithalat' | 'yardim' | 'tesvik' | 'arsa' | 'arsaAlis' | 'otobus' | 'yapim' | 'takimDestek' | 'uydu' | 'cekici' | 'taksit';

export interface Kalem { ikon: string; ad: string; gider?: true }

export const KALEMLER: Record<KalemId, Kalem> = {
  vergi: { ikon: '🧾', ad: 'Vergiler' },
  calisan: { ikon: '👷', ad: 'Çalışanların vergisi' },
  isyeri: { ikon: '🏭', ad: 'İş yeri vergisi' },
  alisveris: { ikon: '🛍️', ad: 'Alışveriş vergisi' },
  disSatis: { ikon: '🚚', ad: 'Dışarıya satış vergisi' },
  indirim: { ikon: '🌱', ad: 'Küçük kasaba indirimi' },
  turizm: { ikon: '📷', ad: 'Turizm' },
  kargo: { ikon: '📦', ad: 'Kargo' },
  gemi: { ikon: '🚢', ad: 'Liman' },
  ucus: { ikon: '✈️', ad: 'Uçuşlar' },
  gise: { ikon: '🎫', ad: 'Gişe' },
  pazar: { ikon: '🍅', ad: 'Semt pazarı' },
  takim: { ikon: '🏆', ad: 'Takımlar' },
  bagis: { ikon: '💝', ad: 'Komşu bağışı' },
  devlet: { ikon: '🏛️', ad: 'Devlet payı' },
  hibe: { ikon: '🏅', ad: 'Başarı hibesi' },
  faiz: { ikon: '🐷', ad: 'Birikim faizi' },
  sartli: { ikon: '🏛️', ad: 'Devletin yapı desteği' },
  arsaSatis: { ikon: '🏷️', ad: 'Arsa satışı' },
  destek: { ikon: '🤝', ad: 'Belediye desteği' },
  kredi: { ikon: '🏦', ad: 'Alınan kredi' },
  bSu: { ikon: '💧', ad: 'Su ve elektrik', gider: true },
  bOkul: { ikon: '🎒', ad: 'Okul ve sağlık', gider: true },
  bGuvenlik: { ikon: '👮', ad: 'Güvenlik ve yönetim', gider: true },
  bGida: { ikon: '🍞', ad: 'Gıda ve ham madde', gider: true },
  bMahalle: { ikon: '🌳', ad: 'Mahalle ve spor', gider: true },
  bEglence: { ikon: '🎡', ad: 'Eğlence ve gezi', gider: true },
  yol: { ikon: '🛣️', ad: 'Yol bakımı', gider: true },
  yenileme: { ikon: '🔧', ad: 'Yenileme payı', gider: true },
  ithalat: { ikon: '🚚', ad: 'Dışarıdan alınan', gider: true },
  arsa: { ikon: '🏗️', ad: 'Satılan arsaların altyapısı', gider: true },
  arsaAlis: { ikon: '🏛️', ad: 'Geri alınan arsa', gider: true },
  tesvik: { ikon: '🏷️', ad: 'Teşvik indirimi', gider: true },
  yardim: { ikon: '🤝', ad: 'Sosyal yardım', gider: true },
  otobus: { ikon: '🚌', ad: 'Otobüsler', gider: true },
  yapim: { ikon: '🏗️', ad: 'Yeni yapılar', gider: true },
  takimDestek: { ikon: '📣', ad: 'Takıma destek', gider: true },
  uydu: { ikon: '🛰️', ad: 'Uydu yapımı', gider: true },
  cekici: { ikon: '⛈️', ad: 'Fırtına giderleri', gider: true },
  taksit: { ikon: '🏦', ad: 'Kredi taksiti', gider: true },
};

/** Hizmet binasının bakımı hangi gider kalemine yazılır (listede olmayan: Mahalle ve spor). */
export const BAKIM_KALEMI: Partial<Record<HizmetId, KalemId>> = {};
const grup = (k: KalemId, idler: HizmetId[]) => { for (const id of idler) BAKIM_KALEMI[id] = k; };
grup('bSu', ['sukulesi', 'aritma', 'yagmurdeposu', 'baraj', 'ruzgar', 'gunes', 'santral']);
grup('bOkul', ['okul', 'lise', 'universite', 'hastane', 'saglikOcagi', 'teknoloji', 'firlatma', 'anitkabir']);
grup('bGuvenlik', ['polis', 'itfaiye', 'belediye', 'banka', 'postane', 'kargo', 'otogar', 'trenGari', 'liman', 'havalimani']);
grup('bGida', ['tarla', 'ambar', 'firin', 'market', 'ciftlik', 'bahce', 'balikci', 'tasocagi', 'maden', 'benzinci', 'tamirci']);
grup('bEglence', ['sinema', 'avm', 'konser', 'lunapark', 'heykel', 'anit', 'saat', 'muze', 'buyukAnit', 'kayak', 'restoran', 'otel',
  'ayasofya', 'sultanahmet', 'suleymaniye', 'galata', 'kizkulesi', 'topkapi', 'dolmabahce', 'beylerbeyi', 'haydarpasa', 'izmirSaat', 'asansor', 'kadifekale', 'ankaraKalesi', 'birinciMeclis']);
export const bakimKalemi = (id: HizmetId): KalemId => BAKIM_KALEMI[id] ?? 'bMahalle';

export const RAPOR_METIN = {
  dugme: '📊 Aylık rapor',
  baslik: 'Aylık rapor',
  /** Ay adı ekranda başlığa eklenir (okunmaz). */
  alt: 'Ay dönünce hazırlanır, son on iki ay saklanır',
  buAy: 'Bu ay şimdiye kadar',
  enCok: 'En büyük kalemler',
  son: 'Son aylar (kalan)',
  eksi: 'eksi ay',
  arti: 'artı ay',
  bos: 'Rapor ay dönünce hazırlanır. Biraz bekle!',
  /** Okunan sabit cümleler (sayısız): en büyük gelir ve gider. */
  gelirSoz: {
    vergi: 'En büyük gelirin vergilerden.',
    calisan: 'En büyük gelirin çalışanlardan.',
    isyeri: 'En büyük gelirin fabrika ve dükkânlardan.',
    alisveris: 'En büyük gelirin alışverişten.',
    disSatis: 'En büyük gelirin başka şehirlere satılan mallardan.',
    indirim: 'En büyük yardımın küçük kasaba indirimi.',
    turizm: 'En büyük gelirin turistlerden.',
    kargo: 'En büyük gelirin kargodan.',
    gemi: 'En büyük gelirin limandan.',
    ucus: 'En büyük gelirin uçuşlardan.',
    gise: 'En büyük gelirin gişeden.',
    pazar: 'En büyük gelirin semt pazarından.',
    takim: 'En büyük gelirin şehrin takımlarından.',
    bagis: 'En büyük gelirin komşu bağışlarından.',
    devlet: 'En büyük gelirin devlet payı.',
    hibe: 'Bu ay başarı hibesi geldi.',
    faiz: 'En büyük gelirin birikim faizinden.',
    sartli: 'Bu ay devlet, yaptığın yapının yarısını ödedi.',
    arsaSatis: 'Bu ay arsa sattın. Üstüne kurulan yapının altyapısını her ay ödeyeceksin.',
    destek: 'Bu ay belediye destek verdi.',
    kredi: 'Bu ay kredi aldın. Onu taksitlerle geri ödeyeceksin.',
  } as Record<string, string>,
  giderSoz: {
    bSu: 'En büyük giderin su ve elektrik.',
    bOkul: 'En büyük giderin okullar ve hastaneler: sağlıklı ve okuyan bir şehir için değer!',
    bGuvenlik: 'En büyük giderin güvenlik ve yönetim.',
    bGida: 'En büyük giderin gıda ve ham madde yapıları.',
    bMahalle: 'En büyük giderin parklar ve mahalle yapıları.',
    bEglence: 'En büyük giderin eğlence ve gezi yerleri.',
    yol: 'En büyük giderin yol bakımı.',
    yenileme: 'En büyük giderin yenileme payı: eskiyen yollar ve yapılar onarılıyor.',
    ithalat: 'En büyük giderin dışarıdan alınan mallar.',
    tesvik: 'En büyük giderin teşvik için vazgeçtiğin vergi.',
    arsa: 'En büyük giderin sattığın arsaların yolu ve altyapısı.',
    arsaAlis: 'Bu ay sattığın bir arsayı geri aldın.',
    yardim: 'En büyük giderin sosyal yardım.',
    otobus: 'En büyük giderin otobüsler.',
    yapim: 'En büyük giderin yeni yapılar: şehrin büyüyor!',
    takimDestek: 'En büyük giderin takıma verdiğin destek.',
    uydu: 'En büyük giderin uydu yapımı.',
    cekici: 'En büyük giderin fırtına giderleri.',
    taksit: 'En büyük giderin kredi taksiti.',
  } as Record<string, string>,
  arttiSoz: 'Bu ay kumbaran doldu.',
  azaldiSoz: 'Bu ay kumbaran boşaldı.',
};

/** Not 144: bütçe eksideyken söylenen en büyük neden. Eşikler ve sabit, sayısız cümleler. */
export type ButceNedenId = 'isBekliyor' | 'calisanBekliyor' | 'dukkanYok' | 'bakimBuyuk' | 'durgunluk' | 'yenileme' | 'yardim' | 'tesvik' | 'cekim';
export const BUTCE_NEDEN = {
  /** İş sayısı nüfusun bu payından azsa: evler iş bekliyor. */
  isAz: 0.8,
  /** Nüfus dükkân ve fabrika işinin bu payından azsa: iş yerleri çalışan bekliyor. */
  calisanAz: 0.8,
  /** Dükkânların alabileceği müşteri nüfusun bu payından azsa (bu nüfustan sonra): dükkân az. */
  dukkanAz: 0.5,
  dukkanNufus: 60,
  /** Haber: net bu kadar oyun saati üst üste eksiyse; sonra bu kadar saat susar. */
  haberSaat: 4,
  haberAra: 72,
  soz: {
    isBekliyor: 'Evler iş bekliyor: işi olmayan vergi veremez. Dükkân ya da fabrika bölgesi boya.',
    calisanBekliyor: 'Fabrikalar ve dükkânlar çalışan bekliyor: ev bölgesi boya.',
    cekim: 'İş yerleri çalışan bekliyor ama insanlar gelmek istemiyor. Ekonomi kartında nedenine bak.',
    dukkanYok: 'Alışveriş yapacak dükkân az: dükkân bölgesi boya.',
    bakimBuyuk: 'Hizmet bakımı gelirden büyük: şehir büyüyene kadar yeni hizmet kurmayı bekle.',
    durgunluk: 'Durgun dönemdeyiz, gelir azaldı. Bu geçici: yedek paranı kullan.',
    tesvik: 'Teşvik için vergiden vazgeçiyorsun. Süre bitince vergi geri gelecek.',
    yardim: 'Sosyal yardım bütçeyi zorluyor. Daha düşük bir yardım seçebilir ya da gelirini artırabilirsin.',
    yenileme: 'Eskiyen yolları ve yapıları yenilemek pahalı. Az kullanılan bir yapıyı kaldırabilir ya da gelirini artırabilirsin.',
  } as Record<ButceNedenId, string>,
  /** Ekranda bütçe kartında nedenin önündeki etiket (okunmaz). */
  baslik: '💡 Neden eksi?',
  /** Küçük kasaba indirimi satırı. */
  indirimSoz: 'Şehir küçükken hizmet bakımının bir kısmını belediye karşılıyor.',
};
