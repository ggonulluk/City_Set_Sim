import type { HizmetId } from './hizmetler';

/**
 * Köy ve tarım (Not 114). Köy = kırsal yoğunlukla çizilmiş bölge kareleri.
 * Tarım yapıları yalnızca köyün yanına kurulur; eski kayıtlarda dışarıda kalanlar yarı ürün verir.
 */
export const KOY = {
  /** Tarım yapısının köy sayılması için en yakın kırsal bölge karesine en çok bu kadar kare. */
  yaricap: 3,
  /** Köy dışında kalmış (eski kayıt) tarım yapısının ürün oranı. */
  disVerim: 0.5,
  /** Yeni köy için önerilecek yerde en az bu kadar boş kare (yarıçap 2 içinde). */
  yerBos: 10,
  tarim: ['tarla', 'ciftlik', 'bahce'] as HizmetId[],
  /** Not 116: köyün ortasında köy modelini ve adını alan hizmetler (kural ve kapsam aynı). */
  kirsalModel: ['itfaiye', 'polis', 'belediye', 'okul', 'saglikOcagi'] as HizmetId[],
  /**
   * Not 116: köydeki patika araç yolu da sayılır (hizmet binası bağlanır, görev aracı geçer).
   * Araç patikada sokağın bu katı hızla gider.
   */
  patikaHiz: 0.4,
  /** 3. aşama: ambar da yalnızca köye kurulur. */
  koyYapisi: ['ambar'] as HizmetId[],
  /** Kış ayları (AYLAR sırası: Aralık, Ocak, Şubat): tarlalar dinlenir. */
  kisAylar: [9, 10, 11],
  /** Kışın tarım yapılarının ürün oranı. */
  kisVerim: 0.3,
  /** Muhtarlığı olan ve her ihtiyacı tamam köyün tarım yapıları bu kadar kat ürün verir (SORULAR 167, 2. adım). */
  tamamVerim: 1.1,
  /** Tamamlanınca havai fişek süresi (gerçek sn). */
  kutlamaSure: 7,
  /** Köy kasaba yapılınca bu kadar saat "köy kur" ve "köyü büyüt" görevi verilmez (bir ay; azarlama gibi durmasın). */
  kasabaBekle: 24,
  /** Bir ambarın sakladığı en çok buğday (günlük buğday birimi; bir tarla günde 800 verir). */
  ambarKapasite: 3000,
  /** Ambar varken fırına buğday kamyonla gider: sefer oranı bu kadarına iner (kamyon çok taşır). */
  kamyonOran: 0.5,
  /** Hasat ayı (Temmuz; takvim Mart'tan başlar). Biçerdöver bu ay tarlada çalışır. */
  hasatAy: 4,
  /** Hasat ayında buğday bu kadar katına çıkar (biçerdöver varsa). Artan ambara girer. */
  hasatCarpan: 1.5,
  /** Biçerdöveri açan akademi dersi (Not 114, 5. aşama: Tarladan sofraya). */
  bicerdoverDers: 'tarim',
  /** Traktörün tarlada çalıştığı saatler [başlangıç, bitiş). */
  calismaSaat: [7, 19] as [number, number],
};

/** Not 116: köydeki hizmet binasının adı (ikon aynı). Okunur: ad, kayda uygun. */
export const KOY_HIZMET_AD: Partial<Record<HizmetId, string>> = {
  itfaiye: 'Köy itfaiyesi',
  polis: 'Köy karakolu',
  belediye: 'Muhtarlık',
  okul: 'Köy okulu',
};

/** Okunan cümleler: sayı ve ad yok, hepsi kayda uygun. */
export const KOY_METIN = {
  red: 'Tarla, çiftlik ve meyve bahçesi köyde kurulur. Planla ile köy yeri çiz ya da yakına kırsal bölge boya.',
  disarida: 'Bu tarım yeri köyün dışında kaldı, yarısı kadar ürün veriyor. Yakınına kırsal bölge çiz, köye katılsın.',
  /** Köyü kasaba yap (3. adım): soru, bu köyde geçerliyse sonuçlar, bitince. */
  kasabaSor: 'Köyün kasaba olsun mu? Evler daha büyük olabilir.',
  kasabaTarim: 'Ama buradaki tarım yapıları daha az ürün verir.',
  kasabaKopuk: 'Yalnızca patikaya bağlı yapılar çalışmayı bırakır.',
  kasabaOldu: 'Köyün kasaba oldu! Evler hizmet geldikçe büyüyecek. Vazgeçersen geri al düğmesine dokun.',
  /** Köy tamamlanınca bir kez (muhtarlık başına). */
  tamamlandi: 'Köyün tamamlandı! Muhtarlık bayraklarla ve çiçeklerle süslendi. Köyün artık daha çok ürün veriyor.',
  koyKur: 'Ekmek yetmiyor ve şehrinin köyü yok. Şehrin kenarına kırsal bölge çiz, köy kur. Sonra köye tarla kur.',
  koyBuyut: 'Köyün ekmeğe yetmiyor. Köyüne yeni tarla kur, yer kalmadıysa köyü büyüt.',
  /** Ambar (3. aşama). */
  ambarRed: 'Ambar köyde kurulur. Planla ile köy yeri çiz ya da yakına kırsal bölge boya.',
  ambarKur: 'Kışın tarlalar az ürün veriyor, ekmek yetmiyor. Köye ambar kur, yazın artan buğdayı saklasın.',
  kisAmbar: 'Kış geldi, tarlalar dinleniyor. Ambardaki buğday fırınlara gidiyor.',
  kisAmbarsiz: 'Kış geldi, tarlalar az ürün veriyor. Köye ambar kurarsan yazın artan buğday kışa saklanır.',
  kisBitti: 'Bahar geldi! Tarlalar yeniden buğday veriyor.',
  ambarBitti: 'Ambar boşaldı. Gelecek yaz daha çok tarla ya da bir ambar daha kurabilirsin.',
  ambarDolu: 'Ambar dolu. Kışa hazırız!',
  ambarYarim: 'Ambarda buğday birikiyor. Yaz boyunca dolacak.',
  ambarBos: 'Ambar boş. Tarlalar şehre yetecek kadar ürettikçe artanı burada saklanır.',
  hasat: 'Hasat başladı! Biçerdöverler tarlada, bu ay buğday bol. Artanı ambarda sakla.',
  hasatBitti: 'Hasat bitti. Biçerdöverler dinlenmeye çekildi.',
  // 🍞 göstergesine dokununca (sayısız, sabit cümleler)
  ekmekKoyYok: 'Ekmek için önce köy gerekir. Kırsal bölge çiz, yanına tarla kur.',
  ekmekYetiyor: 'Ekmek herkese yetiyor. Evler markete yakın olsun, ekmeği alsınlar.',
  ekmekKisAmbar: 'Kış olduğu için tarlalar az ürün veriyor. Bahar gelince ekmek artacak. Gelecek kış için köye ambar kur.',
  ekmekKis: 'Kış olduğu için tarlalar az ürün veriyor. Bahar gelince ekmek artacak.',
  ekmekKoyKucuk: 'Buğday az geliyor. Köyü büyüt, daha çok tarla kur.',
  ekmekFirin: 'Buğday var ama fırın yetişemiyor. Bir fırın daha kur.',
  // Muhtarlık kartı (SORULAR 167)
  muhtarEksik: 'Köyünün eksikleri var. Eksik olana dokun, yerini göstereyim.',
  muhtarTamam: 'Köyünün her şeyi tamam. Ne güzel bir köy!',
  muhtarYer: 'Köyde bunun için uygun yerler parlıyor. Birine kur.',
  muhtarYerYok: 'Köyde boş yer kalmadı. Önce köyü büyüt, yanına kırsal bölge çiz.',
  muhtarYetisir: 'Şehirdeki bina bu köye de yetişiyor.',
  muhtarYolsuz: 'Bu bina yola bağlı değil. Yanına yol ya da patika çiz.',
};

/** Muhtarlık kartında sorulan köy ihtiyaçları (şehir ihtiyaçları sorulmaz: köy köy kalır). */
export type KoyIhtiyacId = 'tarla' | 'ambar' | 'okul' | 'saglikOcagi' | 'itfaiye' | 'polis';
/** Sağlık ocağının köy adı yok: köyde de adı aynı (eski çağlarda Dispanser, SORULAR 253). */
export const KOY_IHTIYAC: KoyIhtiyacId[] = ['tarla', 'ambar', 'okul', 'saglikOcagi', 'itfaiye', 'polis'];

/** Muhtarlık kartının ekran yazıları (okunmaz). */
export const KOY_KART = {
  kisi: (n: number) => `👪 ${n} kişi`,
  ambar: ['boş', 'doluyor', 'dolu'],
  ihtiyac: 'Köyün ihtiyaçları',
  tamam: 'Köyün her şeyi tamam 🎉',
  verim: (y: number) => `🌾 Ürün %${y} fazla`,
  koyum: 'Köyüm',
  kasaba: '🏘️ Köyü kasaba yap',
  kasabaSor: '🏘️ Köy kasaba olsun mu?',
  kasabaEv: '🏠 Evler iki katlı olabilir',
  kasabaTarim: (l: string) => `${l}: yarısı kadar ürün verir`,
  kasabaKopuk: (l: string) => `🛣️ Yalnızca patikaya bağlı, çalışmaz: ${l}`,
  kasabaOdul: '🎉 Köyün ürün ödülü biter',
  kasabaMuhtar: '🏛️ Muhtarlık belediye olur',
  kalsin: '🏡 Köy kalsın',
  yap: '🏘️ Kasaba yap',
  /** Parlayan yerlerin ve köyün gösterildiği süre (sn). */
  sure: 25,
  koySure: 8,
};

export type EkmekSoz = 'ekmekKoyYok' | 'ekmekYetiyor' | 'ekmekKisAmbar' | 'ekmekKis' | 'ekmekKoyKucuk' | 'ekmekFirin';
