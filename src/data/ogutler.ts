/**
 * Trafik danışmanı metinleri. Her sorun için birden çok çözüm önerilir:
 * çocuk tek doğru yol olmadığını, aynı sorunun farklı yollarla çözülebildiğini görür.
 */
export type OgutTuru = 'kavsak' | 'dar' | 'bulvar' | 'otobus' | 'otobusDurak' | 'otobusKilit' | 'yurume' | 'patika' | 'mac' | 'gecit' | 'ustGecit' | 'ustGecitAsansor' | 'ray' | 'yokus' | 'iyi';

export interface OgutMetni {
  ikon: string;
  sorun: string;
  cozumler: string[];
}

/** SORULAR 230, 3. adım: bulvarda tıkanan yaya geçidi. Son çözüm yalnızca asansör eklenebilen şehirde. */
const UST_GECIT: OgutMetni = {
  ikon: '🚶',
  sorun: 'Bulvardaki bu yaya geçidinde araçlar durup yayaları bekliyor, kuyruk uzuyor.',
  cozumler: ['🚶 Bu geçidin yerine yaya üst geçidi koy: yayalar yukarıdan geçer, araçlar durmaz.', '🛣️ Araçlar için yakına ikinci bir yol aç.'],
};

/** Tıkalı dar yolun tamamı (SORULAR 234, sim/darYol.ts): kavşağın ötesine ancak bu dolulukta geçer; en çok kare; parlama süresi (saniye). */
export const DAR_YOL = { dolu: 0.5, enCok: 40, sure: 14 };

export const OGUT: Record<OgutTuru, OgutMetni> = {
  kavsak: {
    ikon: '⚠️',
    sorun: 'Bu kavşakta araçlar birbirine yol vermeye çalışırken sıkışıyor.',
    cozumler: ['🚦 Işık koy: yönler sırayla geçer, kimse beklemez.', '⭕ Göbek yap: araçlar durmadan döner, en akıcı kavşak.', '🛣️ Yakına ikinci bir yol aç: araçların yarısı oradan gitsin.', '🍀 Çok kalabalık kavşağa yonca kavşak kur. Yol aracındaki hazır parçalarda; Ulaşım Akademisi dersinden sonra açılır.'],
  },
  gecit: {
    ikon: '🚸',
    sorun: 'Burada yayalar karşıya geçiyor, araçlar onlara yol verirken kuyruk oluşuyor.',
    cozumler: ['🚸 Geçidi kavşaktan biraz uzağa taşı: araçlar kavşakta beklemesin.', '🚶 Yayalar için yolun bu yanında da patika yap: karşıya geçmeleri gerekmesin.', '🛣️ Araçlar için yakına ikinci bir yol aç.'],
  },
  ustGecit: UST_GECIT,
  ustGecitAsansor: { ...UST_GECIT, cozumler: [...UST_GECIT.cozumler, '♿ Üst geçide asansör de ekle: merdiven çıkamayanlar da karşıya geçsin.'] },
  dar: {
    ikon: '🚗',
    sorun: 'Bu yol araçlara dar geliyor, kuyruk oluşuyor.',
    cozumler: ['⬆️ Göster’e dokun, parlayan yolun hepsini caddeye ya da bulvara çevir.', '🛣️ Yanına paralel bir yol yap: araçlar ikiye bölünsün.', '🏪 Evlerin yanına dükkân boya: insanlar uzağa gitmesin.', '🔎 Kuyruk sonra sıradaki dar yola kayabilir. O zaman bana yine sor.'],
  },
  bulvar: {
    ikon: '🛣️',
    sorun: 'Bulvar bile doldu! Herkes aynı yoldan gitmek zorunda.',
    cozumler: ['🛣️ Başka yönden ikinci bir ana yol aç.', '🚌 Belediye kur: otobüs çok kişiyi bir arada taşır.', '🚋 Bulvara tramvay ya da altına metro yap.', '🚶 Patika yap: yakına gidenler yürüsün.'],
  },
  ray: {
    ikon: '🚆',
    sorun: 'Şehir büyüdü, yollar arabaları taşımaya yetmiyor.',
    cozumler: ['🚋 Kalabalık caddeye tramvay rayı döşe: yolun üstünden çok kişi taşır.', '🚇 Metro yap: evlerin altından geçer, hiç yer kaplamaz.', '🚉 Her hatta en az iki durak olsun: biri evlerin, biri iş yerlerinin yanında.'],
  },
  otobus: {
    ikon: '🚌',
    sorun: 'Şehirde herkes arabayla gidiyor.',
    cozumler: ['🏛️ Belediye kur: her belediye bir otobüs hattı çalıştırır, arabalar azalır.'],
  },
  otobusDurak: {
    ikon: '🚏',
    sorun: 'Otobüsler var ama durakları yok, az kişi biniyor.',
    cozumler: ['🚏 Biri evlerin, biri iş yerlerinin yanına otobüs durağı koy: otobüsler duraktan durağa gider.'],
  },
  otobusKilit: {
    ikon: '🚌',
    sorun: 'Şehirde herkes arabayla gidiyor.',
    cozumler: ['👥 Şehir 100 kişi olunca belediye açılır, otobüsler çalışmaya başlar.'],
  },
  yurume: {
    ikon: '🏠',
    sorun: 'Evler dükkânlardan ve iş yerlerinden çok uzak, herkes arabaya biniyor.',
    cozumler: ['🏪 Evlerin arasına küçük dükkân alanları boya: yakındaki yere yürüyerek gidilir.', '🌳 Park ya da okul gibi yerleri evlerin yakınına kur.'],
  },
  patika: {
    ikon: '🚶',
    sorun: 'Dükkânlar yakın ama yürüyecek patika yok.',
    cozumler: ['🚶 Evlerden dükkânlara patika yap: yürüyenler artar, arabalar azalır.'],
  },
  mac: {
    ikon: '🏟️',
    sorun: 'Maç akşamı stadyuma giden yollar doluyor.',
    cozumler: ['🅿️ Stadyumun yanına otopark kur (katlı otopark çok araba alır): taraftar yer aramak için dolaşmaz.', '🛣️ Stadyuma ikinci bir yol aç ya da bulvar yap.', '🚌 Belediye kur: otobüsle gelen taraftar arabayı evde bırakır.'],
  },
  yokus: {
    ikon: '⛰️',
    sorun: 'Bu yokuşta araçlar yavaşlıyor. En çok kamyonlar ve otobüsler zorlanıyor.',
    cozumler: ['⛰️ Tünel aç: araçlar tepenin altından düz geçer.', '🛣️ Yokuşun yanından dolanan düz bir yol yap: biraz uzun ama hızlı.', '🏭 Fabrikaları düzlüğe kur: kamyonlar tırmanmasın.'],
  },
  iyi: {
    ikon: '🙂',
    sorun: 'Trafik akıyor, harika iş!',
    cozumler: ['Şehir büyüdükçe 🗺️ trafik haritasından kırmızı yolları izle.'],
  },
};

/** Danışman panelinde dönen kısa bilgiler. */
export const BILIYOR_MUSUN = [
  'Bir otobüs, yaklaşık 40 arabanın taşıdığı kadar insanı taşır.',
  'Göbek kavşakta araçlar durmadan döner; bu yüzden çoğu zaman ışıktan daha akıcıdır.',
  'Yakına yürüyen her çocuk, yoldan bir araba eksiltir.',
  'Yol genişletmek bazen daha çok araba çeker. Bazen en iyi çözüm, insanların uzağa gitmesine gerek bırakmamaktır.',
  'İki yol bir yoldan iyidir: biri tıkanırsa araçlar öbüründen gider.',
  'Işıklı kavşakta yönler sırayla geçer; kimse "önce ben" diye beklemez.',
];

export const DANISMAN = {
  baslik: '🚦 Trafik Danışmanı',
  akis: ['😣 Sıkışık', '😐 Biraz yoğun', '🙂 Akıyor'],
  yuruyen: 'Yürüyerek',
  otobusle: 'Otobüsle',
  raylıyla: 'Raylıyla',
  vapurla: 'Vapurla',
  goster: '📍 Göster',
  biliyor: '💡 Biliyor musun?',
  sikisti: '🚗 Trafik sıkıştı! Üstteki 🚗 yüzüne dokun, sana fikir vereyim',
  /** Birden çok çözümü olan öğütte sorun ile çözümler arasında okunur (kayıtlı ses). */
  dene: 'Şunları deneyebilirsin.',
};
