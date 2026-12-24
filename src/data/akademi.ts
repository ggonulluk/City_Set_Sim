/**
 * Akademiler (Not 94). Her akademi kısa bir ders: birkaç anlatım cümlesi (haritada gösterimle),
 * sonunda gerçek şehirde küçük bir "dene" adımı. Ders bitince gelişmiş öğeler açılır.
 * Cümleler okunur (seslendirme listesine girer): sayı yok, kodda birleştirilmez.
 */
export type AkademiId = 'trafik' | 'tarim' | 'orman' | 'su' | 'sinyal';

/** anlat: İleri düğmesiyle geçilir. dene: çocuk şehirde istenen şeyi yapınca biter. */
export type DersTur = 'anlat' | 'dene';
/** Haritada ne gösterilir: en kalabalık kavşak, şehirdeki hazır kavşak, bir gıda yapısı, orman (dene adımında dikilecek yer), su yapıları ya da ışıklı ve ışıksız kavşak. */
export type DersHedef = 'kavsak' | 'parca' | 'tarla' | 'ambar' | 'firin' | 'market' | 'orman' | 'suyapi' | 'baraj' | 'sudepo' | 'isik' | 'isiksiz';
/** Dene adımında sayılan şey: düzenli kavşak sayısı ambar ya da ağaçlı kare sayısı (artınca adım biter). */
export type DersOlcu = 'duzenli' | 'ambar' | 'agac' | 'sudepo' | 'isik';
/** Dene adımı yapılabilir mi: şehirde kavşak var mı, köy ambara hazır mı (yoksa Tamam ile geçilir). */
export type DersKosul = 'kavsak' | 'koy' | 'cayir' | 'sudepo' | 'isiksiz';

export interface DersAdim {
  tur: DersTur;
  metin: string;
  hedef?: DersHedef;
  /** Dene adımı: ne sayılır (varsayılan duzenli). */
  olcu?: DersOlcu;
  /** Dene adımı: sayı bu kadar artınca biter (varsayılan 1). */
  artis?: number;
  /** Dene adımı: yapılamıyorsa açıklama + Tamam. */
  kosul?: DersKosul;
}

export interface Akademi {
  ad: string;
  ikon: string;
  adimlar: DersAdim[];
  /** Ders bitince söylenir (açılan öğeler). */
  bitti: string;
  /** Şehir Günlüğü satırı. */
  gunluk: string;
}

export const AKADEMI: Record<AkademiId, Akademi> = {
  trafik: {
    ad: 'Ulaşım Akademisi',
    ikon: '🎓',
    adimlar: [
      { tur: 'anlat', metin: 'Ulaşım Akademisine hoş geldin! Gelişmiş yolları kurmadan önce kavşakları öğrenelim.' },
      { tur: 'anlat', hedef: 'kavsak', metin: 'Kavşak, yolların buluştuğu yerdir. Şehrinin en kalabalık kavşağı işte burada.' },
      { tur: 'anlat', hedef: 'kavsak', metin: 'Sola dönen araba, karşıdan gelenlerin geçmesini bekler. Arkasındakiler de bekler, kuyruk böyle oluşur.' },
      { tur: 'anlat', metin: 'Işık sırayı düzenler: yönler sırayla geçer. Göbekte herkes aynı yöne döner, kimse uzun süre durmaz.' },
      { tur: 'anlat', metin: 'Köprülü kavşakta düz gidenler üstten geçer, birbirini hiç beklemez. Dönmek isteyenler yandaki bağlantı yolunu kullanır.' },
      { tur: 'anlat', hedef: 'parca', metin: 'Yonca kavşakta köşelerde küçük halkalar vardır. Araçlar halkadan dolaşıp durmadan öbür yola katılır.' },
      { tur: 'anlat', metin: 'Tek yönlü yolda herkes aynı yöne gider. Katılım rampasında yan yoldaki araç, ana yolda boşluk görünce katılır.' },
      { tur: 'dene', hedef: 'kavsak', olcu: 'duzenli', kosul: 'kavsak', metin: 'Şimdi sen dene: Kavşak aracıyla bir kavşağa ışık, göbek ya da rampa koy.' },
    ],
    bitti: 'Tebrikler, dersi bitirdin! Hazır kavşaklar açıldı: elmas, yarım yonca ve yonca. Yol aracındaki parçalarda bulabilirsin.',
    gunluk: 'Ulaşım Akademisi dersini bitirdin',
  },
  // Not 114, 5. aşama: buğdaydan ekmeğe; ders biçerdöveri açar
  tarim: {
    ad: 'Tarladan Sofraya',
    ikon: '🌾',
    adimlar: [
      { tur: 'anlat', metin: 'Tarladan Sofraya dersine hoş geldin! Ekmeğin sofrana nasıl geldiğini birlikte görelim.' },
      { tur: 'anlat', hedef: 'tarla', metin: 'Her şey köydeki tarlada başlar. Çiftçiler buğday eker, sular, büyümesini bekler.' },
      { tur: 'anlat', hedef: 'tarla', metin: 'Yazın hasat zamanı gelir. Biçerdöver buğdayı biçer, taneleri saplarından ayırır.' },
      { tur: 'anlat', hedef: 'ambar', metin: 'Buğdayın artanı ambarda saklanır. Kışın tarlalar az ürün verir; ambar o zaman köyü ve şehri doyurur.' },
      { tur: 'anlat', hedef: 'firin', metin: 'Buğday fırına gider. Fırıncı onu una çevirir, hamur yoğurur, ekmek pişirir.' },
      { tur: 'anlat', hedef: 'market', metin: 'Ekmek markete gelir. Komşular marketten alır, sofralarına koyar. Bir halka eksik kalırsa ekmek yetmez.' },
      { tur: 'dene', hedef: 'ambar', olcu: 'ambar', kosul: 'koy', metin: 'Şimdi sen dene: Köye bir ambar kur. Yazın artan buğday kışa saklansın.' },
    ],
    bitti: 'Tebrikler, dersi bitirdin! Biçerdöver köyüne geldi. Hasat ayında tarlalarda çalışacak, buğday bol olacak.',
    gunluk: 'Tarladan Sofraya dersini bitirdin',
  },
  // Not 117: ders öğe açmaz; anlattığı her fayda oyunda gerçekten var (baraj, mutluluk, hayvanlar)
  orman: {
    ad: 'Orman Ne İşe Yarar?',
    ikon: '🌲',
    adimlar: [
      { tur: 'anlat', metin: 'Orman dersine hoş geldin! Ağaçların şehrine nasıl yardım ettiğini birlikte görelim.' },
      { tur: 'anlat', hedef: 'orman', metin: 'Yapraklar havayı temizler. Ormana yakın evlerde oturanlar daha mutlu olur.' },
      { tur: 'anlat', hedef: 'orman', metin: 'Yağmur yağınca ağaçlar suyu toprakta tutar. Su yavaş yavaş baraja ulaşır, kurak yazda da yeter.' },
      { tur: 'anlat', hedef: 'orman', metin: 'Orman hayvanların evidir. Sincaplar ağaçların arasında koşar, kuşlar dallara yuva yapar.' },
      { tur: 'anlat', metin: 'Ormanı şehrin dışına, dağ eteğine ya da su kenarına dikeriz. Böylece evlere de yer kalır.' },
      { tur: 'dene', hedef: 'orman', olcu: 'agac', kosul: 'cayir', artis: 12, metin: 'Şimdi sen dene: Peyzaj menüsünde Arazi aracını aç, orman fırçasıyla ağaç dik.' },
    ],
    bitti: 'Tebrikler, dersi bitirdin! Ormanın büyüdükçe sincaplar ve kuşlar gelecek. Bir ağaç diken, yarını düşünür.',
    gunluk: 'Orman dersini bitirdin',
  },
  // Not 94: su akademisi; ders su ekibini açar (sızan boru daha az su kaçırır, `SU.ekip`)
  su: {
    ad: 'Damladan Musluğa',
    ikon: '💧',
    adimlar: [
      { tur: 'anlat', metin: 'Damladan Musluğa dersine hoş geldin! Bir damla suyun yolculuğunu birlikte izleyelim.' },
      { tur: 'anlat', hedef: 'baraj', metin: 'Yağmur yağınca su barajda ve depolarda birikir. Şehir bu suyu yağmursuz günlerde kullanır.' },
      { tur: 'anlat', hedef: 'suyapi', metin: 'Su önce temizlenir, sonra evlere gönderilir. Bunun için su yapılarında çalışanlar var.' },
      { tur: 'anlat', metin: 'Su evlere yer altındaki borularla gider. Boru sızdırırsa su boşa akar; tamir ekibi gelip onarır.' },
      { tur: 'anlat', metin: 'Kurak yazda yağmur yağmaz, su azalır. Musluğu boşuna açık bırakmazsan herkese su yeter.' },
      { tur: 'dene', hedef: 'sudepo', olcu: 'sudepo', kosul: 'sudepo', metin: 'Şimdi sen dene: Hizmetlerde su bölümünü aç, yağmuru biriktiren küçük yapıyı kur.' },
    ],
    bitti: 'Tebrikler, dersi bitirdin! Su ekibin hazır. Sızan boruyu çabuk bulur, su daha az boşa akar.',
    gunluk: 'Damladan Musluğa dersini bitirdin',
  },
  // Not 94: akıllı sinyal; ders akıllı ışığı açar (Junction.Akilli)
  sinyal: {
    ad: 'Akıllı Işık',
    ikon: '🚦',
    adimlar: [
      { tur: 'anlat', metin: 'Akıllı Işık dersine hoş geldin! Trafik ışığının nasıl düşündüğünü öğrenelim.' },
      { tur: 'anlat', hedef: 'isik', metin: 'Düz ışık sırayla yanar. Önünde hiç araba olmasa bile yeşil kalır, öbür yoldakiler boşuna bekler.' },
      { tur: 'anlat', hedef: 'isik', metin: 'Akıllı ışığın kamerası vardır. Yaklaşan arabaları sayar, bekleyenin olduğu yöne yeşil yakar.' },
      { tur: 'anlat', metin: 'Yayalar da unutulmaz. Biri karşıya geçmek isterse arabalar durur, yaya yeşili yanar.' },
      { tur: 'anlat', metin: 'Akıllı ışık, bir yolu kalabalık öbür yolu sakin kavşakta en çok işe yarar. İki yol da çok doluysa yeni bir yol gerekir.' },
      { tur: 'dene', hedef: 'isiksiz', olcu: 'isik', kosul: 'isiksiz', metin: 'Şimdi sen dene: Kavşak aracıyla ışığı olmayan bir kavşağa ışık koy.' },
    ],
    bitti: 'Tebrikler, dersi bitirdin! Akıllı ışık açıldı. Kavşak aracında bulabilir, düz ışığın yerine koyabilirsin.',
    gunluk: 'Akıllı Işık dersini bitirdin',
  },
};

export const AKADEMI_METIN = {
  ileri: 'İleri',
  sonra: 'Sonra',
  tamam: 'Tamam',
  dinle: 'Dinle',
  /** Şehirde hiç kavşak yokken dene adımı: denemeden bitirilebilir. */
  kavsakYok: 'Şehrinde henüz kavşak yok. Yolları birleştirince kavşak olur; şimdilik Tamam diyebilirsin.',
  /** Köy yokken ya da ambar kilitliyken dene adımı. */
  koyYok: 'Köyün henüz ambara hazır değil. Kırsal bölge çiz, köyünü büyüt; şimdilik Tamam diyebilirsin.',
  /** Boş çayır yokken orman dersinin dene adımı. */
  cayirYok: 'Haritanda ağaç dikecek geniş bir çayır kalmamış. Şimdilik Tamam diyebilirsin.',
  /** Su dersinin dene adımı: yapı kilitli ya da kuracak yer yok. */
  sudepoYok: 'Bu yapı şehrin biraz daha büyüyünce açılacak. Şimdilik Tamam diyebilirsin.',
  /** Işıksız kavşak yokken akıllı ışık dersinin dene adımı. */
  isiksizYok: 'Şehrinde ışık bekleyen kavşak yok. Şimdilik Tamam diyebilirsin.',
  /** Su kartındaki düğme. */
  suDugme: '🎓 Damladan Musluğa dersi',
  /** İlk tarla kurulunca bir kez söylenir. */
  tarimOner: 'Tarladan Sofraya dersi seni bekliyor. Hizmetlerde gıda bölümündeki Akademi düğmesine dokun.',
  /** Yol aracındaki parça satırındaki düğme. */
  dugme: 'Akademi',
};
