import { GAR } from './gar';
import { GEMI_METIN } from './gemi';
import { KOY_METIN } from './koy';
import { HAVALIMANI } from './havalimani';
import { ISTANBUL_YER, ANKARA_YER, IZMIR_YER, sehirKare } from './istanbulYer';
import { HARITALAR, SEHIRLER, type MapType } from './haritalar';
import type { Cag } from './binalar';
/**
 * Hizmet binaları. Her biri çevresindeki karelere bir "hizmet" (kapsama) sağlar.
 * Evler, dükkânlar ve fabrikalar seviye atlamak için bazı hizmetlere ihtiyaç duyar (IHTIYACLAR).
 * Çalışanlar sayı olarak tutulur ("hesapta herkes, ekranda örnek").
 */
export type Kapsam = 'egitim' | 'saglik' | 'guvenlik' | 'yangin' | 'mutluluk' | 'ekonomi' | 'gida' | 'yakit' | 'tamir' | 'hastane';
export const KAPSAMLAR: Kapsam[] = ['egitim', 'saglik', 'guvenlik', 'yangin', 'mutluluk', 'ekonomi', 'gida', 'yakit', 'tamir', 'hastane'];

export const KAPSAM_BILGI: Record<Kapsam, { ad: string; ikon: string; renk: string }> = {
  egitim: { ad: 'Eğitim', ikon: '🏫', renk: '#f2c230' },
  saglik: { ad: 'Sağlık', ikon: '🩺', renk: '#ef5b5b' },
  guvenlik: { ad: 'Güvenlik', ikon: '👮', renk: '#3f7fe0' },
  yangin: { ad: 'İtfaiye', ikon: '🚒', renk: '#ff8a3d' },
  mutluluk: { ad: 'Mutluluk', ikon: '🌳', renk: '#4cc38a' },
  ekonomi: { ad: 'Ekonomi', ikon: '🏦', renk: '#9b6ae2' },
  // Not 8: market kapsamı; marketin rafı fırının ekmeğiyle dolar (world.gida)
  gida: { ad: 'Ekmek', ikon: '🍞', renk: '#e0a050' },
  // Not 8 hizmet zinciri: büyük fabrika benzinci, büyük dükkân tamirci ister
  yakit: { ad: 'Yakıt', ikon: '⛽', renk: '#d04a3a' },
  tamir: { ad: 'Tamir', ikon: '🔧', renk: '#7f8c99' },
  // SORULAR 253: yalnızca hastanenin verdiği kapsam; apartman bunu ister (küçük eve sağlık ocağı yeter)
  hastane: { ad: 'Hastane', ikon: '🏥', renk: '#ef5b5b' },
};

/**
 * Altyapı kaynakları: kapsama değil kapasite. Tesisler bütün şehre üretir, binalar tüketir
 * (boru ve kablo yok). Üretim yetmezse binaların bir kısmı eksik kalır ve büyüyemez.
 */
export type Kaynak = 'su' | 'elektrik';
export const KAYNAKLAR: Kaynak[] = ['su', 'elektrik'];
export const KAYNAK_BILGI: Record<Kaynak, { ad: string; ikon: string; renk: string }> = {
  su: { ad: 'Su', ikon: '💧', renk: '#3fa9e8' },
  elektrik: { ad: 'Elektrik', ikon: '⚡', renk: '#f5c518' },
};
/** Bina başına tüketim: kapasite (kişi/iş) × çarpan. Hizmet binaları çalışan sayısı kadar. */
export const TUKETIM: Record<1 | 2 | 3, Record<Kaynak, number>> = {
  1: { su: 1, elektrik: 1 },
  2: { su: 0.8, elektrik: 1.2 },
  3: { su: 1.5, elektrik: 1.5 },
};

/**
 * Üretim zinciri ürünleri (Not 8, ham madde): şehir geneli kapasite (su gibi). Yalnızca Sim yardımında
 * büyümeye engel olur; Arcade'de binalar beklemez (ocak ve maden yine kurulur, kamyonlar dolaşır).
 */
export type Urun = 'hammadde' | 'mal' | 'paket';
export const URUNLER: Urun[] = ['hammadde', 'mal', 'paket'];
export const URUN_BILGI: Record<Urun, { ad: string; ikon: string; renk: string }> = {
  hammadde: { ad: 'Ham madde', ikon: '🪨', renk: '#9a8f80' },
  mal: { ad: 'Mal', ikon: '📦', renk: '#c79a5b' },
  /** Not 37: kargo deposundan paket (yalnızca Sim yardımında büyümeyi bekletir). */
  paket: { ad: 'Paket', ikon: '🚚', renk: '#e8874a' },
};

/** Seviye atlamayı engelleyebilen her şey: hizmet kapsamı, altyapı kaynağı ya da zincir ürünü. */
export type Ihtiyac = Kapsam | Kaynak | Urun;
export const IHTIYAC_LISTESI: Ihtiyac[] = [...KAPSAMLAR, ...KAYNAKLAR, ...URUNLER];
export const IHTIYAC_BILGI: Record<Ihtiyac, { ad: string; ikon: string; renk: string }> = { ...KAPSAM_BILGI, ...KAYNAK_BILGI, ...URUN_BILGI };

export type HizmetId = 'park' | 'okul' | 'lise' | 'universite' | 'hastane' | 'itfaiye' | 'polis' | 'belediye' | 'banka' | 'cami' | 'kilise' | 'sukulesi' | 'aritma' | 'ruzgar' | 'gunes' | 'otogar' | 'lunapark' | 'stadyum' | 'kayak' | 'restoran'
  | 'postane' | 'kargo' | 'dondurma' | 'lokanta' | 'sinema' | 'avm' | 'konser' | 'muze' | 'heykel' | 'anit' | 'buyukAnit' | 'saat' | 'santral' | 'ciftlik' | 'bahce' | 'balikci' | 'benzinci' | 'tamirci' | 'liman'
  | 'tarla' | 'ambar' | 'firin' | 'market' | 'tasocagi' | 'maden' | 'geridonusum' | 'barinak' | 'baraj' | 'yagmurdeposu' | 'kutuphane' | 'basketbol' | 'tenis' | 'havuz'
  | 'ayasofya' | 'sultanahmet' | 'suleymaniye' | 'galata' | 'kizkulesi' | 'havalimani' | 'topkapi' | 'dolmabahce' | 'beylerbeyi' | 'pazar' | 'otel' | 'teknoloji' | 'firlatma' | 'haydarpasa' | 'trenGari' | 'saglikOcagi' | 'izmirSaat' | 'asansor' | 'kadifekale' | 'anitkabir' | 'ankaraKalesi' | 'birinciMeclis';

export interface HizmetTanimi {
  ad: string;
  ikon: string;
  /** Kare cinsinden kenar (kare bina). */
  boyut: 1 | 2 | 3;
  /** Sağladığı hizmetler: tür → [yarıçap (kare), güç 0..1]. */
  kapsam: Partial<Record<Kapsam, [number, number]>>;
  /** Altyapı tesisi: bütün şehre üretim (kişi başı birim). */
  uretim?: Partial<Record<Kaynak, number>>;
  /** Gezme/ziyaret yeri ise ağırlığı (öğlen ve akşam yolculukları buraya da gider). */
  ziyaret?: number;
  calisan: number;
  meslek: string;
  /** Dağ binası: karda, kayada ve dik yamaçta da kurulur (taş temel). */
  dag?: boolean;
  /** Yakınında (2 kare) kar olmalı. */
  kar?: boolean;
  /**
   * Gıda zinciri (Not 8): tarla buğday üretir, fırın buğdayı ekmeğe çevirir (en çok bu kadar),
   * market ekmeği evlere dağıtır (gida kapsamı). Birimler günlük, kişi başı 1 ekmek.
   */
  zincir?: { bugday?: number; ekmek?: number; hammadde?: number; sut?: number; meyve?: number; balik?: number };
  /** Su üretimi barajın dolulukla değişir (Not 57: baraj, yağmur suyu deposu). */
  birikinti?: boolean;
  /** Bir kare yakınında su olmalı (balıkçı). */
  kiyi?: boolean;
  /** Denizin içine de kurulur (Kız Kulesi): kıyıya en çok `ADA.uzak` kare açıkta, vapur yolunun üstüne değil. */
  ada?: boolean;
  /** Yakınında (2 kare) kayalık ya da kar olmalı (maden). */
  kaya?: boolean;
  /** Eğlence yeri (Not 26): refahın "eğlence çeşitliliği" parçasına sayılır. */
  eglence?: boolean;
  /** Anma yeri (SORULAR 254): kurulunca alkış yok, turist ve para cümlesi yok. */
  saygi?: boolean;
  /** Turistik yer (Not 29): şehir dışına yol varsa turist çeker. */
  turistik?: boolean;
  /** Gürültülü: 2 kare yakınındaki evlerin refahını biraz düşürür (konser, stadyum, lunapark). Sayı: yarıçap (havalimanı). */
  gurultu?: boolean | number;
  /**
   * Not 77: uzun yapı (havalimanı): `boyut` × `uzun` kare. Yatay ya da dikey kurulur (`World.hizmetYeri` sığan yönü seçer).
   * Ön yüzü uzun kenara bakar; model uzun kenarı x ekseninde çizilir.
   */
  uzun?: number;
  /** Not 84: yalnızca sıcak aylarda tam hizmet verir (açık yüzme havuzu); öteki aylarda kapsamı `YAZ.kis` katına iner. */
  yaz?: boolean;
  /** Yüzü (modelin arka uzun kenarı) yola değil denize döner; sığan iki yönden denizi en çok gören seçilir (Haydarpaşa, SORULAR 239). */
  denizeBak?: boolean;
  /** Tren rayının yanına kurulur, arkası raya döner (tren garı). */
  rayYani?: boolean;
  /** Düz yer ister: eğimli ya da kumlu yerde altı düzlenir (Not 75 düzlemesi, Not 77). */
  duzle?: boolean;
  ipucu: string;
  /** Yalnızca bu çağlarda kurulur (yoksa her çağda). */
  caglar?: Cag[];
  /** Yalnızca bu haritalarda kurulur (Not 63: İstanbul'un ikonik yapıları). */
  harita?: MapType[];
  /** Şehirde yalnızca bir tane olur. */
  tek?: boolean;
  /**
   * Gerçek yeri (Not 63): [boylam, enlem]; kareye `gercekKare` çevirir (yapının haritasına göre) (harita alanı değişse de doğru kalır).
   * Oraya yakın kurulursa "doğru yer" haberi ve turizm artışı (`IKONIK`).
   */
  gercekYer?: readonly [number, number];
}

/**
 * Sağlık ocağı (SORULAR 253, docs/plan-saglik.md): 2. seviye eve yeter, 3. seviye (apartman) hastane ister.
 * `acik: false` eski kural: sağlık ocağı kurulamaz, bütün evler hastane ister.
 */
export const SAGLIK_OCAGI = { acik: true, /** Ambulans ocaktan da çıkar (en yakın sağlık yapısından); false: yalnızca hastaneden. */ ambulans: true };
/** Bu yapı istenen ekibi gönderir mi. */
export const ekipCikar = (yapi: HizmetId | undefined, ekip: HizmetId): boolean =>
  yapi === ekip || (yapi === 'saglikOcagi' && ekip === 'hastane' && SAGLIK_OCAGI.acik && SAGLIK_OCAGI.ambulans);
/** Sağlık isteyen eve önerilen en küçük yapı. */
export const saglikYapisi = (): HizmetId => (SAGLIK_OCAGI.acik ? 'saglikOcagi' : 'hastane');

export const HIZMETLER: Record<HizmetId, HizmetTanimi> = {
  park: { ad: 'Park', ikon: '🌳', boyut: 1, kapsam: { mutluluk: [5, 0.7] }, ziyaret: 6, calisan: 2, meslek: 'Bahçıvan', ipucu: 'Park: çevresindeki evleri mutlu eder' },
  okul: { ad: 'İlkokul', ikon: '🏫', boyut: 2, kapsam: { egitim: [10, 0.8] }, calisan: 10, meslek: 'Öğretmen', ipucu: 'İlkokul: evlerin büyümesi için eğitim gerekir' },
  lise: { ad: 'Lise', ikon: '🎒', boyut: 2, kapsam: { egitim: [14, 1] }, calisan: 14, meslek: 'Öğretmen', ipucu: 'Lise: daha geniş alana eğitim verir' },
  universite: { ad: 'Üniversite', ikon: '🎓', boyut: 3, kapsam: { egitim: [24, 1], ekonomi: [12, 0.6] }, calisan: 40, meslek: 'Akademisyen', ipucu: 'Üniversite: bütün şehre eğitim, çevresine iş' },
  hastane: { ad: 'Hastane', ikon: '🏥', boyut: 2, kapsam: { saglik: [14, 1], hastane: [14, 1] }, calisan: 30, meslek: 'Sağlıkçı', ipucu: 'Hastane: hastalara bakar, evler büyür' },
  saglikOcagi: { ad: 'Sağlık ocağı', ikon: '🩺', boyut: 1, kapsam: { saglik: [8, 0.8] }, calisan: 6, meslek: 'Sağlıkçı', ipucu: 'Sağlık ocağı: mahallenin küçük sağlık yapısı. Evler büyür, apartmanlar ise hastane ister' },
  itfaiye: { ad: 'İtfaiye', ikon: '🚒', boyut: 2, kapsam: { yangin: [12, 1] }, calisan: 12, meslek: 'İtfaiyeci', ipucu: 'İtfaiye: yangınları söndürür' },
  polis: { ad: 'Karakol', ikon: '👮', boyut: 2, kapsam: { guvenlik: [12, 1] }, calisan: 12, meslek: 'Polis', ipucu: 'Karakol: mahalleyi güvende tutar' },
  belediye: { ad: 'Belediye', ikon: '🏛️', boyut: 2, kapsam: { mutluluk: [16, 0.5], ekonomi: [10, 0.4] }, calisan: 20, meslek: 'Memur', ipucu: 'Belediye: şehrin yönetimi, çevresini canlandırır' },
  banka: { ad: 'Banka', ikon: '🏦', boyut: 1, kapsam: { ekonomi: [8, 1] }, calisan: 8, meslek: 'Bankacı', ipucu: 'Banka: dükkânların büyümesine yardım eder' },
  // Not 37: posta ve kargo dükkânları büyütür; posta aracı ve kargo kamyoneti şehirde dolaşır.
  postane: { ad: 'Postane', ikon: '📮', boyut: 1, kapsam: { ekonomi: [7, 0.6], mutluluk: [5, 0.2] }, calisan: 6, meslek: 'Postacı', ipucu: 'Postane: mektup ve paketleri evlere götürür; dükkânlara yardım eder' },
  kargo: { ad: 'Kargo deposu', ikon: '📦', boyut: 2, kapsam: { ekonomi: [12, 0.8] }, calisan: 14, meslek: 'Kargocu', ipucu: 'Kargo deposu: paketleri dükkânlara ve evlere taşır. Şehir dışına yol varsa daha çok iş' },
  cami: { ad: 'Cami', ikon: '🕌', boyut: 2, kapsam: { mutluluk: [9, 0.8] }, ziyaret: 6, calisan: 3, meslek: 'Din görevlisi', ipucu: 'Cami: mahalleye huzur verir' },
  sukulesi: { ad: 'Su kulesi', ikon: '💧', boyut: 1, kapsam: {}, uretim: { su: 1200 }, calisan: 2, meslek: 'Su teknisyeni', ipucu: 'Su kulesi: binaların büyümesi için su gerekir' },
  aritma: { ad: 'Su arıtma', ikon: '🚰', boyut: 2, kapsam: {}, uretim: { su: 5000 }, calisan: 8, meslek: 'Su teknisyeni', ipucu: 'Su arıtma: çok büyük şehre yetecek kadar temiz su' },
  ruzgar: { ad: 'Rüzgâr gülü', ikon: '🌬️', boyut: 1, kapsam: {}, uretim: { elektrik: 1000 }, calisan: 1, meslek: 'Elektrikçi', ipucu: 'Rüzgâr gülü: rüzgârdan temiz elektrik üretir' },
  gunes: { ad: 'Güneş paneli', ikon: '☀️', boyut: 2, kapsam: {}, uretim: { elektrik: 4000 }, calisan: 3, meslek: 'Elektrikçi', caglar: ['gunumuz', 'gelecek'], ipucu: 'Güneş panelleri: güneşten temiz elektrik üretir' },
  // Çağ (Not 2, 40): 1900'de güneş paneli yok; elektrik kömürlü buhar santralinden gelir
  santral: { ad: 'Buhar santrali', ikon: '🏭', boyut: 2, kapsam: {}, uretim: { elektrik: 4000 }, calisan: 10, meslek: 'Ateşçi', gurultu: true, caglar: ['1900', '1950'], ipucu: 'Buhar santrali: kömür yakıp elektrik üretir. Dumanlı ve gürültülü, evlerden uzağa koy' },
  otogar: { ad: 'Otogar', ikon: '🚌', boyut: 2, kapsam: { ekonomi: [10, 0.5] }, ziyaret: 10, calisan: 15, meslek: 'Şoför', ipucu: 'Otogar: başka şehirlere otobüs. Harita kenarına giden yol gerekir' },
  lunapark: { ad: 'Lunapark', ikon: '🎡', boyut: 3, kapsam: { mutluluk: [22, 1] }, ziyaret: 40, calisan: 25, meslek: 'Lunapark görevlisi', eglence: true, gurultu: true, ipucu: 'Lunapark: bütün şehir eğlenir, ziyaretçi gelir' },
  stadyum: { ad: 'Stadyum', ikon: '🏟️', boyut: 3, kapsam: { mutluluk: [18, 0.8], ekonomi: [10, 0.5] }, ziyaret: 15, calisan: 30, meslek: 'Sporcu', eglence: true, gurultu: true, ipucu: 'Stadyum: maç akşamları herkes stadyuma akın eder' },
  kayak: { ad: 'Kayak merkezi', ikon: '⛷️', boyut: 2, kapsam: { mutluluk: [12, 0.8] }, ziyaret: 20, calisan: 12, meslek: 'Kayak hocası', dag: true, eglence: true, turistik: true, kar: true, ipucu: 'Kayak merkezi: karlı dağa kurulur. Yol yoksa teleferik istasyonunun yanındaki mavi alana koy' },
  restoran: { ad: 'Dağ restoranı', ikon: '🍽️', boyut: 1, kapsam: { mutluluk: [6, 0.6] }, ziyaret: 8, calisan: 6, meslek: 'Aşçı', dag: true, turistik: true, ipucu: 'Dağ restoranı: tepeye de kurulur, manzaralı. Yol yoksa teleferik istasyonunun yanındaki mavi alana koy' },
  // Eğlence (Not 26): çocuk dostu; azalan getiri, çeşit bonusu
  dondurma: { ad: 'Dondurmacı', ikon: '🍦', boyut: 1, kapsam: { mutluluk: [5, 0.5] }, ziyaret: 6, calisan: 3, meslek: 'Dondurmacı', eglence: true, ipucu: 'Dondurmacı: küçük ama herkesi sevindirir. Parkın, plajın yanına' },
  lokanta: { ad: 'Lokanta', ikon: '🍝', boyut: 1, kapsam: { mutluluk: [5, 0.4], ekonomi: [4, 0.3] }, ziyaret: 8, calisan: 6, meslek: 'Aşçı', eglence: true, ipucu: 'Lokanta: aileler akşam yemeğe gider' },
  sinema: { ad: 'Sinema', ikon: '🎬', boyut: 1, kapsam: { mutluluk: [8, 0.6] }, ziyaret: 12, calisan: 8, meslek: 'Makinist', eglence: true, ipucu: 'Sinema: film izlemeye gelenler mutlu döner' },
  avm: { ad: 'Alışveriş merkezi', ikon: '🛍️', boyut: 2, kapsam: { mutluluk: [10, 0.5], ekonomi: [10, 0.6] }, ziyaret: 30, calisan: 40, meslek: 'Satıcı', eglence: true, ipucu: 'Alışveriş merkezi: çok kişi gelir, dükkânları büyütür. Trafiği de artırır' },
  konser: { ad: 'Konser salonu', ikon: '🎵', boyut: 2, kapsam: { mutluluk: [14, 0.8] }, ziyaret: 15, calisan: 15, meslek: 'Müzisyen', eglence: true, gurultu: true, ipucu: 'Konser salonu: müzik herkesi sevindirir ama biraz gürültülü, evlerin dibine koyma' },
  // Turistik yerler (Not 29): şehir dışına yol varsa turist ve para getirir
  muze: { ad: 'Müze', ikon: '🏺', boyut: 2, kapsam: { mutluluk: [10, 0.6], egitim: [8, 0.4] }, ziyaret: 12, calisan: 10, meslek: 'Müze rehberi', turistik: true, ipucu: 'Müze: eski eserler. Turist çeker, çocuklar öğrenir' },
  heykel: { ad: 'Heykel', ikon: '🗿', boyut: 1, kapsam: { mutluluk: [3, 0.3] }, calisan: 1, meslek: 'Bekçi', turistik: true, ipucu: 'Küçük heykel: meydanı süsler, birkaç turist fotoğraf çeker' },
  anit: { ad: 'Anıt', ikon: '🗽', boyut: 1, kapsam: { mutluluk: [6, 0.5] }, calisan: 1, meslek: 'Bekçi', turistik: true, ipucu: 'Anıt: şehrin simgesi olur, turist çeker' },
  buyukAnit: { ad: 'Büyük anıt', ikon: '🗼', boyut: 2, kapsam: { mutluluk: [12, 0.7] }, ziyaret: 10, calisan: 4, meslek: 'Rehber', turistik: true, ipucu: 'Büyük anıt: uzaktan görünen şehir simgesi. Çok turist gelir' },
  saat: { ad: 'Saat kulesi', ikon: '🕰️', boyut: 1, kapsam: { mutluluk: [6, 0.4] }, calisan: 1, meslek: 'Saatçi', turistik: true, ipucu: 'Saat kulesi: tarihi kule, meydanın ortasına çok yakışır' },
  // Gıda zinciri (Not 8): tarla → fırın → market; kargo kamyoneti taşır
  tarla: { ad: 'Buğday tarlası', ikon: '🌾', boyut: 2, kapsam: {}, zincir: { bugday: 800 }, calisan: 4, meslek: 'Çiftçi', ipucu: 'Tarla: buğday yetiştirir. Fırın buğdayı ekmek yapar. Çölde yarısı kadar ürün verir' },
  // Not 114, 3. aşama: ambar köyde yazın artan buğdayı saklar, kışın fırına verir
  ambar: { ad: 'Ambar', ikon: '🛖', boyut: 1, kapsam: {}, calisan: 2, meslek: 'Çiftçi', ipucu: 'Ambar: köye kurulur. Yazın artan buğdayı saklar, kışın fırına verir' },
  firin: { ad: 'Fırın', ikon: '🥖', boyut: 1, kapsam: {}, zincir: { ekmek: 2000 }, calisan: 5, meslek: 'Fırıncı', ipucu: 'Fırın: tarladan gelen buğdayı ekmek yapar, markete gönderir' },
  market: { ad: 'Market', ikon: '🛒', boyut: 1, kapsam: { gida: [9, 1] }, ziyaret: 8, calisan: 6, meslek: 'Kasiyer', ipucu: 'Market: çevresindeki evlere ekmek satar. Ekmeği fırından gelir' },
  // Ham madde zinciri (Not 8): ocak ve maden → fabrika → dükkân (Sim yardımında zorunlu)
  tasocagi: { ad: 'Taş ocağı', ikon: '🪨', boyut: 2, kapsam: {}, zincir: { hammadde: 600 }, calisan: 8, meslek: 'Taşçı', ipucu: 'Taş ocağı: fabrikalara ham madde verir. Kayalığın yanında iki kat çıkarır' },
  maden: { ad: 'Maden', ikon: '⛏️', boyut: 2, kapsam: {}, zincir: { hammadde: 1500 }, calisan: 15, meslek: 'Madenci', dag: true, kaya: true, ipucu: 'Maden: dağın kayalık yamacına kurulur, çok ham madde çıkarır' },
  // Sofra (Not 8): süt, meyve, balık. Şehrin refahında "Sofra" parçası; çeşit çoğaldıkça puan artar
  ciftlik: { ad: 'Çiftlik', ikon: '🐄', boyut: 2, kapsam: {}, zincir: { sut: 800 }, calisan: 5, meslek: 'Çiftçi', ipucu: 'Çiftlik: inekler süt verir, sofralar zenginleşir. Çölde yarısı kadar' },
  bahce: { ad: 'Meyve bahçesi', ikon: '🍎', boyut: 2, kapsam: {}, zincir: { meyve: 800 }, calisan: 4, meslek: 'Bahçıvan', ipucu: 'Meyve bahçesi: elma, armut, kiraz. Sofralar zenginleşir. Çölde yarısı kadar' },
  havalimani: { ad: 'Havalimanı', ikon: '✈️', boyut: 3, uzun: HAVALIMANI.uzun, duzle: true, gurultu: HAVALIMANI.sesYaricap, kapsam: { ekonomi: [16, 0.6] }, calisan: 60, meslek: 'Pilot', ipucu: 'Havalimanı: uçaklar iner, kalkar. Turist ve para getirir. Uçak sesi yakın evleri rahatsız eder, evlerden biraz uzağa kur' },
  liman: { ad: 'Liman', ikon: '⚓', boyut: 2, kapsam: {}, calisan: 24, meslek: 'Liman işçisi', kiyi: true, ipucu: 'Liman: gemilerin geçtiği geniş suyun kıyısına kur. Gemiler uğrar, dükkânlara mal getirir, şehre para bırakır' },
  balikci: { ad: 'Balıkçı', ikon: '🎣', boyut: 1, kapsam: {}, zincir: { balik: 700 }, calisan: 4, meslek: 'Balıkçı', kiyi: true, ipucu: 'Balıkçı: göl, nehir ya da deniz kıyısına kurulur, taze balık getirir' },
  // Hizmet zinciri (Not 8): benzinci ve tamirci
  benzinci: { ad: 'Benzinci', ikon: '⛽', boyut: 2, kapsam: { yakit: [12, 1] }, calisan: 6, meslek: 'Pompacı', ipucu: 'Benzinci: kamyonlar ve arabalar yakıt alır. Büyük fabrikalar benzinci ister' },
  tamirci: { ad: 'Tamirci', ikon: '🔧', boyut: 1, kapsam: { tamir: [10, 1] }, calisan: 4, meslek: 'Tamirci', ipucu: 'Tamirci: aletleri ve arabaları onarır. Büyük dükkânlar tamirci ister' },
  // Not 57: baraj ve yağmur suyu deposu: üretim birikintiyle (yağmurla dolar, kurakta azalır)
  baraj: { ad: 'Baraj', ikon: '🏞️', boyut: 3, kapsam: {}, uretim: { su: 6000 }, birikinti: true, kiyi: true, calisan: 10, meslek: 'Su teknisyeni', caglar: ['1950', 'gunumuz', 'gelecek'], ipucu: 'Baraj: göl ya da nehir kıyısına kur. Yağmur suyunu biriktirir, çok su verir. Kurakta azalır' },
  yagmurdeposu: { ad: 'Yağmur suyu deposu', ikon: '🌧️', boyut: 1, kapsam: {}, uretim: { su: 500 }, birikinti: true, calisan: 1, meslek: 'Su teknisyeni', ipucu: 'Yağmur suyu deposu: çatılardan akan yağmuru biriktirir, bahçeleri sular' },
  // Not 56: değerler. Geri dönüşüm doğa puanına katılır; barınak sokak hayvanlarına bakar (olay: yavru köpek)
  geridonusum: { ad: 'Geri dönüşüm merkezi', ikon: '♻️', boyut: 2, kapsam: {}, calisan: 10, meslek: 'Geri dönüşüm işçisi', ipucu: 'Geri dönüşüm merkezi: kâğıt, cam ve plastik yeniden kullanılır. Doğa puanını artırır' },
  barinak: { ad: 'Hayvan barınağı', ikon: '🐾', boyut: 2, kapsam: { mutluluk: [6, 0.3] }, calisan: 6, meslek: 'Veteriner', ipucu: 'Hayvan barınağı: veteriner sokak hayvanlarına bakar, yuva bulur' },
  // Not 56: kütüphane (toplum merkezi): kitap, masal saati, mahalle toplantısı
  kutuphane: { ad: 'Kütüphane', ikon: '📚', boyut: 1, kapsam: { egitim: [8, 0.5], mutluluk: [6, 0.4] }, ziyaret: 8, calisan: 4, meslek: 'Kütüphaneci', ipucu: 'Kütüphane: kitap okumak, masal dinlemek ve komşularla buluşmak için. Okula da yardım eder' },
  // Not 84: mahalle sporu. Patika yeter; çocuklar ve gençler gelir
  basketbol: { ad: 'Basketbol sahası', ikon: '🏀', boyut: 1, kapsam: { mutluluk: [6, 0.5] }, ziyaret: 6, calisan: 1, meslek: 'Antrenör', eglence: true, caglar: ['1950', 'gunumuz', 'gelecek'], ipucu: 'Basketbol sahası: gençler top oynar, mahalle neşelenir. Evlerin arasına küçük bir yer yeter' },
  tenis: { ad: 'Tenis kortu', ikon: '🎾', boyut: 1, uzun: 2, duzle: true, kapsam: { mutluluk: [7, 0.5] }, ziyaret: 6, calisan: 2, meslek: 'Tenis hocası', eglence: true, ipucu: 'Tenis kortu: iki kare uzunluğunda düz bir yer ister. Raketler, toplar, alkışlar' },
  havuz: { ad: 'Açık yüzme havuzu', ikon: '🏊', boyut: 2, duzle: true, yaz: true, kapsam: { mutluluk: [10, 0.7] }, ziyaret: 14, calisan: 6, meslek: 'Cankurtaran', eglence: true, caglar: ['1950', 'gunumuz', 'gelecek'], ipucu: 'Açık yüzme havuzu: yazın herkes serinlemeye gelir. Kışın kapalıdır, mayıs ayında yeniden açılır' },
  // Not 63: İstanbul'un ikonik yapıları (yalnızca İstanbul haritasında, birer tane). Gerçek yer: scripts/istanbul-harita.py alanına göre oran.
  ayasofya: { ad: 'Ayasofya', ikon: '🕌', boyut: 2, kapsam: { mutluluk: [14, 1] }, ziyaret: 30, calisan: 12, meslek: 'Rehber', turistik: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.ayasofya, ipucu: 'Ayasofya: 1500 yıllık dev kubbe. Gerçek yeri tarihî yarımadanın ucu, Sultanahmet Camii\'nin karşısı. Patika da yeter' },
  sultanahmet: { ad: 'Sultanahmet Camii', ikon: '🕌', boyut: 2, kapsam: { mutluluk: [14, 1] }, ziyaret: 30, calisan: 12, meslek: 'Rehber', turistik: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.sultanahmet, ipucu: 'Sultanahmet Camii: altı minareli, içi mavi çinili. Gerçek yeri Ayasofya\'nın hemen yanı. Patika da yeter' },
  suleymaniye: { ad: 'Süleymaniye Camii', ikon: '🕌', boyut: 2, kapsam: { mutluluk: [12, 1] }, ziyaret: 24, calisan: 10, meslek: 'Rehber', turistik: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.suleymaniye, ipucu: 'Süleymaniye: Mimar Sinan\'ın eseri. Gerçek yeri Haliç\'e bakan tepede, tarihî yarımadada. Patika da yeter' },
  galata: { ad: 'Galata Kulesi', ikon: '🗼', boyut: 1, kapsam: { mutluluk: [8, 0.8] }, ziyaret: 16, calisan: 4, meslek: 'Rehber', turistik: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.galata, ipucu: 'Galata Kulesi: taş kule, tepesinden bütün şehir görünür. Gerçek yeri Haliç\'in kuzey kıyısı' },
  kizkulesi: { ad: 'Kız Kulesi', ikon: '🏝️', boyut: 1, kapsam: { mutluluk: [8, 0.8] }, ziyaret: 16, calisan: 4, meslek: 'Rehber', turistik: true, kiyi: true, ada: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.kizkulesi, ipucu: 'Kız Kulesi: denizin içinde küçük kule. Kıyıya yakın denize ya da kıyıya kurulur; gerçek yeri Üsküdar açığı, Boğaz\'ın girişi' },
  // Not 124: saraylar
  topkapi: { ad: 'Topkapı Sarayı', ikon: '🏰', boyut: 2, uzun: 3, kapsam: { mutluluk: [14, 1] }, ziyaret: 30, calisan: 12, meslek: 'Rehber', turistik: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.topkapi, ipucu: 'Topkapı Sarayı: padişahlar yüzyıllarca burada yaşadı. Avlular, sivri kuleli kapı, Adalet Kulesi ve mutfak bacaları. Gerçek yeri Sarayburnu, Ayasofya\'nın hemen arkası. Patika da yeter' },
  dolmabahce: { ad: 'Dolmabahçe Sarayı', ikon: '🏛️', boyut: 1, uzun: 3, kapsam: { mutluluk: [12, 1] }, ziyaret: 24, calisan: 10, meslek: 'Rehber', turistik: true, kiyi: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.dolmabahce, ipucu: 'Dolmabahçe Sarayı: deniz kıyısında upuzun beyaz saray, ortasındaki büyük salonda dev bir avize var. Kıyıya kurulur; gerçek yeri Beşiktaş, Boğaz\'ın Avrupa yakası' },
  beylerbeyi: { ad: 'Beylerbeyi Sarayı', ikon: '🏛️', boyut: 1, uzun: 2, kapsam: { mutluluk: [10, 0.8] }, ziyaret: 18, calisan: 8, meslek: 'Rehber', turistik: true, kiyi: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.beylerbeyi, ipucu: 'Beylerbeyi Sarayı: Boğaz kıyısında beyaz yazlık saray, iki küçük deniz köşkü var. Kıyıya kurulur; gerçek yeri Asya yakası, Boğaz Köprüsü\'nün dibi' },
  // SORULAR 254: İzmir'in ikonik yapıları (model `render/izmir.ts`)
  izmirSaat: { ad: 'İzmir Saat Kulesi', ikon: '🕰️', boyut: 1, kapsam: { mutluluk: [8, 0.8] }, ziyaret: 16, calisan: 4, meslek: 'Rehber', turistik: true, harita: ['izmir'], tek: true, gercekYer: IZMIR_YER.saatKulesi, ipucu: 'İzmir Saat Kulesi: yüz yıldan eski, incecik taş kule. Dibinde küçük çeşmeler var. Gerçek yeri Konak, körfezin kıyısı. Patika da yeter' },
  asansor: { ad: 'Tarihî Asansör', ikon: '🔼', boyut: 1, kapsam: { mutluluk: [8, 0.8] }, ziyaret: 16, calisan: 4, meslek: 'Rehber', turistik: true, harita: ['izmir'], tek: true, gercekYer: IZMIR_YER.asansor, ipucu: 'Tarihî Asansör: aşağıdaki sokağı tepedeki sokağa bağlar. Eskiden buharla çalışırdı, şimdi elektrikle çalışır. Gerçek yeri Karataş, Konak\'ın batısı. Patika da yeter' },
  kadifekale: { ad: 'Kadifekale', ikon: '🏰', boyut: 2, kapsam: { mutluluk: [12, 1] }, ziyaret: 24, calisan: 8, meslek: 'Rehber', turistik: true, harita: ['izmir'], tek: true, gercekYer: IZMIR_YER.kadifekale, ipucu: 'Kadifekale: tepedeki çok eski kale. Surlarından bütün körfez görünür. Gerçek yeri Konak\'ın arkasındaki tepe. Patika da yeter' },
  // SORULAR 254, karar D: Anıtkabir turistik sayılmaz (para, turist, otel yok), alkış çalmaz
  anitkabir: { ad: 'Anıtkabir', ikon: '🏛️', boyut: 3, duzle: true, kapsam: { egitim: [14, 0.5] }, ziyaret: 30, calisan: 12, meslek: 'Görevli', saygi: true, harita: ['ankara'], tek: true, gercekYer: ANKARA_YER.anitkabir, caglar: ['1950', 'gunumuz', 'gelecek'], ipucu: 'Anıtkabir: Cumhuriyet\'in kurucusu Atatürk burada yatıyor. İnsanlar onu saygıyla ziyaret eder' },
  ankaraKalesi: { ad: 'Ankara Kalesi', ikon: '🏰', boyut: 3, kapsam: { mutluluk: [14, 1] }, ziyaret: 26, calisan: 8, meslek: 'Rehber', turistik: true, harita: ['ankara'], tek: true, gercekYer: ANKARA_YER.kale, ipucu: 'Ankara Kalesi: şehrin en eski yeri. Surlarında kırk iki burç var, içinde eski evler durur. Patika da yeter' },
  birinciMeclis: { ad: 'Birinci Meclis', ikon: '📜', boyut: 2, kapsam: { egitim: [10, 0.5], mutluluk: [10, 0.6] }, ziyaret: 20, calisan: 6, meslek: 'Rehber', turistik: true, harita: ['ankara'], tek: true, gercekYer: ANKARA_YER.meclis, caglar: ['1950', 'gunumuz', 'gelecek'], ipucu: 'Birinci Meclis: ülkenin ilk meclisi 23 Nisan 1920\'de burada açıldı. Şimdi müze. Gerçek yeri Ulus. Patika da yeter' },
  // SORULAR 236: sırtı raya döner (`data/gar.ts`)
  trenGari: { ad: 'Tren garı', ikon: '🚂', boyut: 1, uzun: 3, kapsam: {}, rayYani: true, calisan: 10, meslek: 'Makinist', ipucu: 'Tren garı: tren rayının yanına kurulur, istasyonu da içindedir. Uzaktaki evlerden bile yolcu gelir' },
  // SORULAR 239: gar. Raysız da kurulur; model `render/gar.ts`
  haydarpasa: { ad: 'Haydarpaşa Garı', ikon: '🚂', boyut: 2, uzun: 3, kapsam: { mutluluk: [12, 1] }, ziyaret: 24, calisan: 12, meslek: 'Rehber', turistik: true, kiyi: true, denizeBak: true, harita: ['istanbul'], tek: true, gercekYer: ISTANBUL_YER.haydarpasa, ipucu: 'Haydarpaşa Garı: denize bakan, iki kuleli büyük tren garı. Trenler Anadolu\'ya buradan yola çıkardı. Kıyıya kurulur; gerçek yeri Kadıköy, Asya yakası. Önüne ray gelirse trenler burada durur. Patika da yeter' },
  kilise: { ad: 'Kilise', ikon: '⛪', boyut: 2, kapsam: { mutluluk: [9, 0.8] }, ziyaret: 6, calisan: 3, meslek: 'Din görevlisi', ipucu: 'Kilise: mahalleye huzur verir' },
  // SORULAR 193: kurallar `data/pazarOtel.ts` ve `sim/pazarOtel.ts`
  pazar: { ad: 'Semt pazarı', ikon: '🍅', boyut: 1, uzun: 2, kapsam: { mutluluk: [7, 0.5], ekonomi: [6, 0.5] }, ziyaret: 14, calisan: 8, meslek: 'Pazarcı', ipucu: 'Semt pazarı: sabah kurulur, akşam toplanır. Çevresindeki evleri sevindirir, şehre para kazandırır' },
  teknoloji: { ad: 'Teknoloji merkezi', ikon: '🔬', boyut: 3, kapsam: { ekonomi: [12, 0.6] }, calisan: 40, meslek: 'Mühendis', caglar: ['gunumuz'], tek: true, ipucu: 'Teknoloji merkezi: mühendisler burada şehrin ilk uydusunu yapar. Üniversite ister' },
  firlatma: { ad: 'Fırlatma rampası', ikon: '🚀', boyut: 3, kapsam: { ekonomi: [10, 0.4] }, calisan: 20, meslek: 'Uçuş görevlisi', caglar: ['gunumuz'], tek: true, gurultu: 3, ipucu: 'Fırlatma rampası: hazır uyduyu roketle uzaya gönderir. Sesi yüksektir, evlerden uzağa kur' },
  otel: { ad: 'Otel', ikon: '🏨', boyut: 1, kapsam: { ekonomi: [8, 0.4] }, calisan: 15, meslek: 'Otel görevlisi', ipucu: 'Otel: turistler kalacak yer bulunca daha çok gelir. Önce gezilecek bir yer kur' },
};

/**
 * Not 75: kıyı yapısı (liman, balıkçı, baraj) kumsala ve eğimli kıyıya da kurulur; altındaki köşeler bir yüksekliğe düzlenir.
 * azami: köşeler arasındaki en büyük fark (daha diki olmaz); ustSu: düzlem su seviyesinin en az bu kadar üstünde.
 */
export const KIYI_DUZLE = { azami: 1.6, ustSu: 0.08, kilitPay: 0.05 };

/** Not 84: açık havuzun açık olduğu aylar (AYLAR sırası: 2 Mayıs .. 6 Eylül) ve kışın kalan kapsam payı. */
export const YAZ = { aylar: [2, 3, 4, 5, 6], kis: 0.3 };
/** SORULAR 162: plajda yüzen ve güneşlenen var mı: sıcak ay, gündüz, yağmur yok (ay: 0 Mart). */
export const PLAJ = { basla: 9, bitir: 19, yagmur: 0.3 };
export const plajSaati = (ay: number, saat: number, yagmur = 0): boolean =>
  YAZ.aylar.includes(ay) && saat >= PLAJ.basla && saat < PLAJ.bitir && yagmur < PLAJ.yagmur;
export const YAZ_METIN = {
  acildi: 'Açık yüzme havuzu yaz için açıldı! Haydi serinlemeye 🏊',
  kapandi: 'Yaz bitti, açık yüzme havuzu kapandı. Mayısta görüşmek üzere 🍂',
};

/** Denize kurulan yapı (Kız Kulesi): kıyıdan en çok kaç kare açıkta. */
export const ADA = { uzak: 2 };

/** Hizmet binası neden kurulamıyor: önizleme etiketinde söylenir. */
export const HIZMET_RED = {
  tek: (ad: string) => `${ad} şehirde zaten var: bir tane olur`,
  kiyi: (ad: string) => `${ad} kıyıya kurulur`,
  ada: (ad: string) => `${ad} kıyıya ya da kıyıya yakın denize kurulur`,
  kar: (ad: string) => `${ad} karlı dağın yanına kurulur`,
  kaya: (ad: string) => `${ad} kayalık yerin yanına kurulur`,
  ray: (ad: string) => `${ad} düz tren rayının yanına kurulur`,
  yer: 'Burası dolu ya da çok eğimli',
  dolu: 'Burası dolu. Boş bir yer seç',
  dik: 'Burası çok dik. Biraz daha düz bir kıyı seç',
  golDolu: 'Barajın gölüne yer kalmadı. Arkası boş bir kıyı seç',
  golYer: 'Burada göle yer yok. Arkası boş ve biraz yüksek bir kıyı seç',
  gemi: () => GEMI_METIN.limanYer,
  gemiYok: () => GEMI_METIN.gemiYok,
  koy: KOY_METIN.red,
  koyAmbar: KOY_METIN.ambarRed,
  merkez: 'Önce teknoloji merkezi kur. Uydu orada yapılır',
  universite: 'Önce üniversite kur. Teknoloji merkezinin mühendisleri orada yetişir',
};
export type HizmetRed = keyof typeof HIZMET_RED;
/** Not 135: adlı red cümlelerinin okunan hâli (ad cümlenin içinde olunca kayıtla eşleşmez; yapının adı zaten seçili). */
export const HIZMET_RED_SOZ: Partial<Record<HizmetRed, string>> = {
  tek: 'Bu yapıdan şehirde zaten var: bir tane olur',
  kiyi: 'Bu yapı kıyıya kurulur',
  ada: 'Bu yapı kıyıya ya da kıyıya yakın denize kurulur',
  kar: 'Bu yapı karlı dağın yanına kurulur',
  kaya: 'Bu yapı kayalık yerin yanına kurulur',
  ray: 'Bu yapı düz tren rayının yanına kurulur',
};

export const HIZMET_SIRASI: HizmetId[] = ['park', 'okul', 'lise', 'universite', 'hastane', 'itfaiye', 'polis', 'belediye', 'banka', 'postane', 'kargo', 'cami', 'kilise', 'sukulesi', 'aritma', 'ruzgar', 'gunes', 'otogar', 'lunapark', 'stadyum', 'restoran', 'kayak',
  'dondurma', 'lokanta', 'sinema', 'avm', 'konser', 'muze', 'heykel', 'anit', 'saat', 'buyukAnit', 'tarla', 'ambar', 'firin', 'market', 'tasocagi', 'maden', 'santral', 'ciftlik', 'bahce', 'balikci', 'liman', 'benzinci', 'tamirci', 'geridonusum', 'barinak', 'kutuphane', 'basketbol', 'tenis', 'havuz', 'baraj', 'yagmurdeposu', 'ayasofya', 'sultanahmet', 'suleymaniye', 'galata', 'kizkulesi', 'havalimani', 'topkapi', 'dolmabahce', 'beylerbeyi', 'pazar', 'otel', 'teknoloji', 'firlatma', 'haydarpasa', 'trenGari', 'saglikOcagi', 'izmirSaat', 'asansor', 'kadifekale', 'anitkabir', 'ankaraKalesi', 'birinciMeclis'];

/** Sağlık ocakları 1961'deki yasayla kuruldu; önceki mahalle sağlık yapısı. */
const DISPANSER = { ad: 'Dispanser', ipucu: 'Dispanser: mahallenin küçük sağlık yapısı. Evler büyür, apartmanlar ise hastane ister' };

/** Çağa göre ad, simge ve ipucu (Not 2, 40). Yazılmayan alan günümüzdekiyle aynı kalır. */
export const CAG_HIZMET: Partial<Record<Cag, Partial<Record<HizmetId, { ad?: string; ikon?: string; ipucu?: string }>>>> = {
  '1900': {
    havalimani: { ad: 'Zeplin iskelesi', ikon: '🎈', ipucu: 'Zeplin iskelesi: dev balon gemiler kuleye bağlanır. Turist ve para getirir. Motor sesi yakın evleri rahatsız eder' },
    ruzgar: { ad: 'Yel değirmeni', ipucu: 'Yel değirmeni: rüzgârla döner, elektrik üretir' },
    avm: { ad: 'Kapalı çarşı', ikon: '🧺', ipucu: 'Kapalı çarşı: yüzlerce küçük dükkân bir çatı altında. Çok kişi gelir' },
    otogar: { ad: 'Araba durağı', ikon: '🐎', ipucu: 'Araba durağı: atlı arabalar başka şehirlere yolcu taşır. Harita kenarına giden yol gerekir' },
    sinema: { ipucu: 'Sinema: sessiz film zamanı! Piyano çalar, herkes güler' },
    market: { ad: 'Bakkal', ikon: '🧺', ipucu: 'Bakkal: çevresindeki evlere ekmek satar. Ekmeği fırından gelir' },
    kargo: { ad: 'Nakliye ambarı', ipucu: 'Nakliye ambarı: atlı yük arabaları paketleri dükkânlara taşır' },
    benzinci: { ad: 'Gaz yağı deposu', ikon: '🛢️', ipucu: 'Gaz yağı deposu: eski kamyonlar ve makineler yakıtı bidonla buradan alır. Büyük fabrikalar ister' },
    tamirci: { ad: 'Demirci', ikon: '⚒️', ipucu: 'Demirci: at nalı çakar, araba tekerini ve aletleri onarır. Büyük dükkânlar ister' },
    geridonusum: { ad: 'Eskici', ikon: '🛒', ipucu: 'Eskici: eski eşyaları toplar, yeniden kullanılsın diye onarır. Doğa puanını artırır' },
    yagmurdeposu: { ad: 'Sarnıç', ikon: '🏺', ipucu: 'Sarnıç: yağmur suyunu yer altındaki taş havuzda biriktirir' },
    saglikOcagi: DISPANSER,
    universite: { ad: 'Darülfünun', ipucu: 'Darülfünun: o zamanın üniversitesi. Bütün şehre eğitim verir' },
  },
  '1950': {
    saglikOcagi: DISPANSER,
    ruzgar: { ad: 'Yel değirmeni', ipucu: 'Yel değirmeni: rüzgârla döner, elektrik üretir' },
    avm: { ad: 'Pasaj', ikon: '🛍️', ipucu: 'Pasaj: camlı çatılı dükkân sokağı. Çok kişi gelir, dükkânları büyütür' },
    market: { ad: 'Bakkal', ikon: '🧺', ipucu: 'Bakkal: çevresindeki evlere ekmek satar. Ekmeği fırından gelir' },
    sinema: { ipucu: 'Sinema: renkli filmler ve neon tabela! Çok kişi gelir' },
    yagmurdeposu: { ad: 'Sarnıç', ikon: '🏺', ipucu: 'Sarnıç: yağmur suyunu yer altındaki taş havuzda biriktirir' },
    geridonusum: { ad: 'Eskici', ikon: '🛒', ipucu: 'Eskici: eski eşyaları toplar, yeniden kullanılsın diye onarır. Doğa puanını artırır' },
  },
};

/** Bu çağda (ve haritada) kurulur mu. Harita verilmezse haritaya özel yapılar yok sayılır. */
export function hizmetVar(id: HizmetId, cag: Cag, map?: MapType): boolean {
  const d = HIZMETLER[id];
  if ((d.rayYani && !GAR.acik) || (id === 'saglikOcagi' && !SAGLIK_OCAGI.acik)) return false;
  if (id === 'liman' && map && HARITALAR[map].denizsiz) return false;
  if (d.harita && !SEHIRLER.yapilar && !d.harita.includes('istanbul')) return false;
  return (!d.caglar || d.caglar.includes(cag)) && (!d.harita || (!!map && d.harita.includes(map)));
}

/**
 * Gerçek yerine yakınlık ödülü (Not 63): yarıçap harita kenarına oran (en az `enAz` kare); turizm çarpanı.
 * 64'lük haritada bir kare ~660 m: yarıçap "doğru semt" kadar cömert (kıyı şeridi kurulamaz, yakın kara aranır).
 */
export const IKONIK = { yaricap: 0.05, enAz: 6, turizm: 1.5 };

export const IKONIK_METIN = {
  dogru: (ad: string) => `📍 Doğru yer! ${ad} gerçekten burada. Turistler daha çok gelecek`,
  ipucu: (ad: string) => `${ad} kuruldu. İpucu: gerçek yerine kursan turistler daha çok gelir`,
  /** Not 135: okunan hâller (ad ayrı cümle olarak önce okunur). */
  dogruSoz: 'Doğru yer! Gerçek yeri tam burası. Turistler daha çok gelecek',
  ipucuSoz: 'Kuruldu. İpucu: gerçek yerine kursan turistler daha çok gelir',
  saygiDogru: 'Gerçek yeri tam burası, Anıttepe',
  saygiIpucu: 'Kuruldu. Gerçek yeri Anıttepe',
};

/** Yapının gerçek yeri, kendi haritasında kare koordinatı (yoksa null). */
export function gercekKare(id: HizmetId, size: number): [number, number] | null {
  const d = HIZMETLER[id], g = d.gercekYer;
  return g ? sehirKare(d.harita?.[0] ?? 'istanbul', g[0], g[1], size) : null;
}

/** Bina gerçek yerine yakın mı (bina ortası ile gerçek yer arası, harita boyuna göre). */
export function gercekYerde(id: HizmetId, i: number, j: number, size: number): boolean {
  const g = HIZMETLER[id].gercekYer;
  if (!g) return false;
  const n = HIZMETLER[id].boyut, [x, z] = gercekKare(id, size)!;
  return Math.hypot(i + n / 2 - x, j + n / 2 - z) <= Math.max(IKONIK.enAz, IKONIK.yaricap * size);
}

export function hizmetAd(id: HizmetId, cag: Cag): string {
  return CAG_HIZMET[cag]?.[id]?.ad ?? HIZMETLER[id].ad;
}

export function hizmetIkon(id: HizmetId, cag: Cag): string {
  return CAG_HIZMET[cag]?.[id]?.ikon ?? HIZMETLER[id].ikon;
}

export function hizmetIpucu(id: HizmetId, cag: Cag): string {
  return CAG_HIZMET[cag]?.[id]?.ipucu ?? HIZMETLER[id].ipucu;
}

/** Yazıdaki günümüz hizmet adlarını çağın adlarıyla değiştirir (görev ve haber metinleri için). */
export function cagaGore(text: string, cag: Cag): string {
  const m = CAG_HIZMET[cag];
  if (!m) return text;
  for (const id of Object.keys(m) as HizmetId[]) {
    const yeni = m[id]?.ad;
    if (!yeni) continue;
    const eski = HIZMETLER[id].ad;
    text = text.split(eski).join(yeni).split(kucuk(eski)).join(kucuk(yeni));
  }
  return text;
}

function kucuk(s: string): string {
  return s.charAt(0).toLocaleLowerCase('tr-TR') + s.slice(1);
}

/** Bu kapsam değerinin altı "yok" sayılır. */
export const YETERLI = 0.25;

/**
 * Seviye atlamak için gereken hizmetler: [bölge][hedef seviye].
 * 1. seviye her zaman çıkar (çocuk hemen bir şey görsün); büyümek için hizmet gerekir.
 */
export const IHTIYACLAR: Record<1 | 2 | 3, Record<2 | 3, Ihtiyac[]>> = {
  1: { 2: ['su', 'elektrik', 'egitim', 'saglik'], 3: ['su', 'elektrik', 'egitim', 'hastane', 'guvenlik', 'yangin', 'mutluluk', 'gida'] },
  2: { 2: ['su', 'elektrik', 'guvenlik'], 3: ['su', 'elektrik', 'guvenlik', 'yangin', 'ekonomi', 'tamir', 'mal', 'paket'] },
  3: { 2: ['su', 'elektrik', 'yangin'], 3: ['su', 'elektrik', 'yangin', 'guvenlik', 'yakit', 'hammadde'] },
};

/** Bölgenin bu seviyeye çıkmak için istedikleri (sağlık ocağı kapalıyken her ev hastane ister). */
export function ihtiyaclar(zone: 1 | 2 | 3, seviye: 2 | 3): Ihtiyac[] {
  const l = IHTIYACLAR[zone][seviye];
  return SAGLIK_OCAGI.acik ? l : l.map((x) => (x === 'saglik' ? 'hastane' : x));
}

/** Gıda zinciri ayarları (Not 8). */
export const GIDA = {
  /** Kişi başı günlük ekmek. */
  kisiBasi: 1,
  /** Çöl karesindeki tarla bu oranda ürün verir. */
  colVerim: 0.5,
  /** HUD'da 🍞 göstergesi bu nüfustan sonra görünür. */
  gosterNufus: 100,
};

/** Sofra (Not 8): her taze gıda türü nüfusun bu kadarına yeterse sofrada sayılır (kişi başı günlük). */
export const TAZE = { kisiBasi: 0.2, turler: ['sut', 'meyve', 'balik'] as const };
export const TAZE_BILGI = { sut: { ad: 'Süt', ikon: '🥛' }, meyve: { ad: 'Meyve', ikon: '🍎' }, balik: { ad: 'Balık', ikon: '🐟' } } as const;

/**
 * Ham madde zinciri ayarları (Not 8). Fabrika işçisi başına günde 1 ham madde ister ve 2 mal yapar
 * (ham maddesi kadar); dükkân çalışanı başına günde 1 mal satılır.
 */
export const HAM = {
  fabrikaIhtiyac: 1,
  malBasina: 2,
  dukkanIhtiyac: 1,
  /** Taş ocağının yakınında (2 kare) kayalık yoksa verimi. */
  duzVerim: 0.5,
};
