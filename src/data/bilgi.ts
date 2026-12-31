import type { HizmetId, Kapsam } from './hizmetler';

/** "Ne kazandırır?" kartı (SORULAR 319, docs/plan-bilgi-karti.md). `acik: false`: 🔎 kartı eskisi gibi yalnızca Binalarım'dır. */
export const BILGI = {
  acik: true,
  /** Geliri kurulduğu yere ya da yakınındakilere bağlı olanlar: "bir tane daha" için sayı verilmez. */
  yereBagli: ['pazar', 'liman', 'kargo', 'kayak', 'trenGari'] as HizmetId[],
  /** Bu kadar ziyaretçi çeken yapı "trafik artar" der. */
  ziyaret: 10,
};
export type BilgiSira = 'tur' | 'kazanc' | 'ucuz';
export const BILGI_SIRALAR: BilgiSira[] = ['tur', 'kazanc', 'ucuz'];

export type BilgiNot = 'issiz' | 'calisanAz' | 'azalan' | 'yolYok' | 'dolu' | 'tek' | 'yer' | 'gerekli';

/** Yalnızca ekranda; okunan tek şey yapının kendi adı (zaten kayıtlı). */
export const BILGI_KART = {
  sekme: ['🔎 Binalarım', '📖 Ne kazandırır?'],
  baslik: '📖 Ne kazandırır?',
  baslikParasiz: '📖 Ne işe yarar?',
  sira: { tur: 'Türe göre', kazanc: 'En çok kazandıran', ucuz: 'En ucuz' } as Record<BilgiSira, string>,
  bolge: '🏘️ Bölgeler',
  kolon: { ad: 'Yapı', fiyat: 'Fiyat', ay: 'Bir tane daha kurarsan, ayda' },
  bedava: 'bedava', yok: 'yok', yere: 'yerine göre', para: 'para getirir', bakimli: 'bakımı var', denk: 'başa baş',
  ipucu: 'Eksi yazan yapı kötü değildir: okul para getirmez ama okulsuz evler büyümez, vergi de artmaz.',
  geri: '← Liste',
  sende: (n: number) => (n ? `şehrinde ${n} tane` : 'şehrinde yok'),
  fiyat: 'Fiyat', bakim: 'Bakım, ayda',
  simdi: '📍 Senin şehrinde, şimdi', genel: '📘 Genelde', etki: '✨ Neyi etkiler?', ister: '⬆️ Büyümek için ister',
  sehirdeki: (n: number) => (n > 1 ? `Şehirdeki ${n} tanesi, toplam` : 'Şehirdeki'),
  birDaha: 'Bir tane daha kurarsan', ilk: 'Kurarsan',
  boy: (ad: string) => `Yeni ${ad.toLocaleLowerCase('tr-TR')}`,
  ayda: (s: string) => `ayda ${s}`,
  odeme: 'Fiyatını çıkarması', odemeAy: (n: number) => `yaklaşık ${n.toLocaleString('tr-TR')} ay`,
  turizm: 'Turizm, ilk yapıda', sart: 'Turist için şart', sartYol: 'şehir dışına bağlantı',
  yenileme: 'Eskiyince yenileme payı',
  indirim: 'Küçük kasaba indirimi', indirimYuzde: (n: number) => `bakımın %${n} kadarı`,
  kur: '🔨 Bunu kur', kilit: (n: number) => `🔒 ${n.toLocaleString('tr-TR')} kişide açılır`,
  not: {
    issiz: 'Şehrinde iş arayan var. Yeni ev az vergi getirir, yeni iş yeri ise çalışanın vergisini de getirir.',
    calisanAz: 'Şehrinde çalışacak insan az. Yeni iş yeri ötekilerden çalışan alır; önce ev kurmak daha çok kazandırır.',
    azalan: 'Aynı türün ikincisi daha az turist çeker, bakımı ise aynıdır.',
    yolYok: 'Şehir dışına bağlantı olmadan turist gelmez, bu yüzden şimdi para getirmiyor.',
    dolu: 'Şehrin ağırlayabileceği kadar turist zaten geliyor. Yenisi çok az para getirir.',
    tek: 'Bundan şehirde yalnızca bir tane olur.',
    yer: 'Kazancı kurduğun yere bağlı, önceden kesin sayı verilemez.',
    gerekli: 'Para getirmez, şehre başka türlü yarar.',
  } as Record<BilgiNot, string>,
  kapsam: {
    egitim: 'Eğitim: evler büyür', saglik: 'Sağlık: evler büyür', guvenlik: 'Güvenlik: binalar büyür', yangin: 'İtfaiye: yangına yetişir, binalar büyür',
    mutluluk: 'Mutluluk: refah artar', ekonomi: 'Ekonomi: dükkânlar büyür', gida: 'Ekmek: apartmanlar büyür', yakit: 'Yakıt: fabrikalar büyür', tamir: 'Tamir: dükkânlar büyür', hastane: 'Hastane: apartmanlar büyür',
  } as Record<Kapsam, string>,
  kare: (n: number) => `, ${n} kare çevresinde`,
  uretim: (n: number) => `${n.toLocaleString('tr-TR')} kişiye yetecek`,
  zincir: { bugday: '🌾 Buğday yetiştirir', ekmek: '🥖 Ekmek yapar', hammadde: '🪨 Fabrikalara ham madde verir', sut: '🥛 Süt verir, sofra zenginleşir', meyve: '🍎 Meyve verir, sofra zenginleşir', balik: '🐟 Balık verir, sofra zenginleşir' },
  turist: '📷 Turist getirir', trafik: '🚗 Çok kişi gelir, trafik artar', gurultu: '🔊 Gürültülü, evlerden uzağa kur', is: (n: string) => `👷 ${n} kişiye iş`, oturan: (n: string) => `👪 ${n} kişi oturur`,
  bolgeEtki: { 1: ['🏪 Dükkânlara müşteri olur', '🚗 İşe gidenler trafik yapar'], 2: ['🛍️ Halk alışveriş eder', '🚗 Müşteri ve mal kamyonu gelir'], 3: ['📦 Dükkânlara mal üretir', '🔊 Evlerin dibinde rahatsız eder'] } as Record<1 | 2 | 3, string[]>,
  seviye: (n: number) => `${n}. boy: `,
};

/** 3. adım: yapıların yanında yollar, raylar ve peyzaj. `diger: false`: kartta yalnızca yapılar kalır. */
export const BILGI_BOLUM = { diger: true };
export type BilgiBolum = 'yapi' | 'yol' | 'ray' | 'peyzaj';
export const BILGI_BOLUMLER: BilgiBolum[] = ['yapi', 'yol', 'ray', 'peyzaj'];
export type BilgiBirim = 'kare' | 'tane' | 'hat' | 'kose';

const kat = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
/** Yalnızca ekranda. */
export const BILGI_DIGER = {
  bolum: { yapi: '🏠 Yapılar', yol: '🛣️ Yollar', ray: '🚆 Raylar', peyzaj: '🌷 Peyzaj' } as Record<BilgiBolum, string>,
  grup: { yol: '🛣️ Yollar', ek: '🚏 Yola eklenenler', kavsak: '🚦 Kavşaklar', ray: '🚆 Raylar, teleferik, vapur', arazi: '⛰️ Arazi' },
  kolon: { ad: 'Ne', fiyat: 'Fiyat', bakim: 'Bakım, ayda' },
  ipucu: {
    yol: 'Yolun kendisi para getirmez. Ama yolsuz bina kurulmaz, sıkışan yol da mutluluğu düşürür.',
    ray: 'Raylar para getirmez, bakımı da yoktur. Arabaları azaltır, yollar rahatlar.',
    peyzaj: 'Süslerin bakımı yoktur. Her biri az mutluluk verir, yan yana gelince toplanır.',
  } as Record<Exclude<BilgiBolum, 'yapi'>, string>,
  birim: { kare: 'kare', tane: 'tane', hat: 'hat', kose: 'köşe' } as Record<BilgiBirim, string>,
  basina: { kare: 'kare başına', tane: 'tanesi', hat: 'hat başına', kose: 'köşe başına' } as Record<BilgiBirim, string>,
  sende: (n: number, b: BilgiBirim) => (n ? `şehrinde ${n.toLocaleString('tr-TR')} ${b === 'kose' ? 'köşe' : b}` : 'şehrinde yok'),
  butunYollar: 'Bütün yolların bakımı',
  su: 'Suyun üstünde (köprü)', suDeger: (n: number) => `${n} 🪙 ve üstü`, suSade: (n: number) => `${n} 🪙`,
  genislet: 'Sokağı buna çevirmek', durak: 'Her durağı', istasyon: 'İki istasyonu', iskele: 'İki iskelesi', asansor: 'Asansör eklemek',
  durakAra: 'Tramvay, tren, metro durağı', kordon: 'Üstüne dizilen fener, bank, ağaç', kendi: 'kendi fiyatıyla',
  hiz: (n: number) => `🏎️ Sokaktan ${kat(n)} kat hızlı`, kap: (n: number) => `🚗 Sokağın ${kat(n)} katı araç taşır`,
  binen: (kare: number, pay: number) => `🚗 Durağa ${kare} kare yakın evlerden buna binen olur (en çok yaklaşık %${Math.round(pay * 100)}), araba azalır`,
  bisiklet: (kare: number, pay: number) => `🚲 ${kare} kare yakınındaki evlerin yaklaşık %${Math.round(pay * 100)} kadarı bisiklete biner, araba azalır`,
  patika: (kare: number, pay: number) => `🚶 ${kare} kare yakınındaki evlerden yakına yürüyen artar (yaklaşık %${Math.round(pay * 100)}), araba azalır`,
  gise: (n: number) => `🪙 Geçen her araç ${n} öder. Ücreti bütçe kartından seçersin`, giseSoz: '🪙 Geçen her araç para öder',
  pist: '📷 Kayak merkezine daha çok turist getirir', hazirlik: '🟢 Hazırlık: refah artar',
};
