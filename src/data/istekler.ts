import type { MahalleOlcut } from './mahalle';

/**
 * İstek görevleri (SORULAR 157, 2. adım): bir şey bozuk olduğu için değil, şehir güzelleşsin diye.
 * Hikâye bitince sorun görevleriyle dönüşümlü gelir, hepsi geçilebilir. Kurallar: sim/istek.ts.
 * Metinlerde sayı yok (kayıtlı ses): kaç tane gerektiğini karttaki çubuk gösterir.
 */
export type IstekId = 'agac' | 'park' | 'otobus' | 'ornek' | 'plan' | 'bisiklet' | 'komsu' | 'kopru' | 'orman' | 'ustGecit' | 'meydan'
  // SORULAR 164, 3. adım: 12+ yönetici görevleri
  | 'yonButce' | 'yonTrafik' | 'yonDurak' | 'yonKiyi';

/** Geliş sırası: en uzun süredir gelmeyen, şehre uyan ilk istek seçilir. */
export const ISTEK_SIRASI: readonly IstekId[] = ['yonButce', 'agac', 'otobus', 'yonDurak', 'park', 'orman', 'meydan', 'komsu', 'yonTrafik', 'yonKiyi', 'ustGecit', 'plan', 'bisiklet', 'ornek', 'kopru'];

/**
 * Yönetici görevleri (SORULAR 164): yalnızca 12+. Bir şey yapmak değil, bir şeyi bir süre iyi tutmak;
 * sürerken su ya da elektrik biterse o öne geçer, görev sonra kaldığı yerden sürer.
 */
export const YONETICI: readonly IstekId[] = ['yonButce', 'yonTrafik', 'yonDurak', 'yonKiyi'];
export const YON = {
  odul: 900,
  /** Bu nüfustan küçük kasabaya gelmez. */
  nufus: 300,
  /** Üst üste artıda kapanan ay (yeni yapı, kredi ve destek sayılmaz). */
  ay: 3,
  /** Akıcı geçen saat; akıcı olmayan saat bir geri götürür. */
  saat: 24,
  akici: 0.6,
  /** Bundan sıkışık şehre görev gelmez (önce sorun görevi çözülür). */
  akiciBasla: 0.45,
  /** Durağa yakın evlerin yüzdesi. */
  durak: 50,
};

export const ISTEK = {
  odul: 300,
  /** Ağaç ve süs, 📍 yerinin bu kadar yakınında sayılır (kare). */
  agacYaricap: 5,
  parkYaricap: 4,
  agac: 5,
  sus: 6,
  /** Orman isteği (Not 117): dikilecek kare sayısı ve gelmesi için en az nüfus. */
  orman: 20,
  ormanNufus: 100,
  /** Otobüs bu kadar saniye izlenince (ya da varınca) görev biter. */
  izle: 5,
  /** Park ile okul arasındaki yol en az / en çok bu kadar kare (çok kısa ya da çok uzun olmasın). */
  bisikletEnAz: 3,
  bisikletEnCok: 24,
  /** Yaya üst geçidi: otoyolun iki yanında bu kadar kare içinde ev ve dükkân aranır; geçit de 📍 yerine bu kadar yakın olur. */
  ustYan: 6,
};

/** Otobüs sayılan araç türleri: şehirlerarası, okul servisi, belediye. */
export const OTOBUSLER: readonly number[] = [7, 9, 10];

export const ISTEK_METIN: Record<IstekId, { ikon: string; metin: string; neden: string }> = {
  agac: { ikon: '🌳', metin: 'Yeşili az bir mahalleye birkaç ağaç dik', neden: 'Ağaçlar gölge yapar, kuşlara yuva olur' },
  park: { ikon: '🌷', metin: 'Bir parkın çevresini çiçek, bank ya da fenerle süsle', neden: 'Süslü bir park herkesi gülümsetir' },
  otobus: { ikon: '🚌', metin: 'Bir otobüse dokun, nereye gittiğini izle', neden: 'Otobüsler bütün gün insan taşır' },
  ornek: { ikon: '🏘️', metin: 'Bir mahalleyi örnek mahalle yap', neden: 'Bu mahalle örnek olmaya çok yakın' },
  plan: { ikon: '🧩', metin: 'Bir bölge planla ve ona ad ver', neden: 'Güzel şehirler önce planlanır' },
  bisiklet: { ikon: '🚲', metin: 'Bir parkı okula bisiklet yoluyla bağla', neden: 'Çocuklar okula bisikletle gitmek istiyor' },
  komsu: { ikon: '💛', metin: 'Bir komşuya yardım et', neden: 'Bir komşu senden yardım bekliyor' },
  kopru: { ikon: '🌉', metin: 'Bir köprünün türünü değiştir', neden: 'Her köprünün ayrı bir güzelliği var' },
  orman: { ikon: '🌲', metin: 'Şehrinin dışına orman dik', neden: 'Orman havayı temizler, yağmuru toprakta tutar, hayvanlara yuva olur' },
  ustGecit: { ikon: '🚶', metin: 'Otoyolun üstüne yaya üst geçidi yap', neden: 'Evler otoyolun bir yanında, dükkânlar öbür yanında kaldı' },
  // SORULAR 252: eksik koşul değiştikçe neden de değişir (KENT_MEYDANI_METIN.simge, .yol)
  meydan: { ikon: '⛲', metin: 'Şehrine bir kent meydanı yap', neden: 'Meydan taşından büyük bir kare döşe, her kenarı üç taş olsun' },
  yonButce: { ikon: '📊', metin: 'Bütçen birkaç ay üst üste artıda kapansın', neden: 'Yeni yapılar, kredi ve destek sayılmaz' },
  yonTrafik: { ikon: '🚦', metin: 'Trafik bir gün boyunca akıcı kalsın', neden: 'Herkes işine zamanında varmak istiyor' },
  yonDurak: { ikon: '🚏', metin: 'Evlerin yarısı bir durağa yakın olsun', neden: 'Durağı yakın olan arabasını evde bırakır' },
  yonKiyi: { ikon: '🧱', metin: 'Kıyıdaki yolu fırtınaya hazırla', neden: 'Biriktirilen yağmur suyu, ağaçlar ve kıyı seti tehlikeyi azaltır. İkisi bir arada yolu su basmasından korur' },
};

/** Üst geçit kuruldu ama merdivenlerden biri patikaya bağlı değil (kartta neden olarak yazar). */
export const ISTEK_UST_PATIKA = 'Merdivenlerin indiği yerden evlere ve dükkânlara patika çiz';

/** Örnek mahalle isteğinde eksik ölçüt (kartta neden olarak yazar). */
export const ISTEK_ORNEK: Record<MahalleOlcut, string> = {
  karisim: 'Bu mahallenin evlerine yakın dükkân lazım',
  hizmet: 'Bu mahalleye okul ve sağlık hizmeti yetişsin',
  yesil: 'Bu mahallenin parka, ağaca ya da çiçeğe ihtiyacı var',
  sessiz: 'Bu mahallenin fabrikaları evlerden uzaklaşsın',
};
