import type { BarajGol } from './baraj';
import type { PlanKayit } from './plan';
import type { Yardim } from '../data/eylem';
import type { Cag } from '../data/binalar';
import type { MapType } from '../data/haritalar';

/**
 * Kayıt biçimi. Arazi kaydedilmez, tohum ve harita türünden yeniden üretilir;
 * yalnızca oyuncunun değiştirdikleri (yükseklik düzlemesi, kesilen ağaçlar, yollar, bölgeler, binalar) saklanır.
 * Biçim değişirse SAVE_VERSION artırılır ve eski kayıtlar için dönüştürücü yazılır.
 */
/**
 * 1: ilk biçim. 2: patikalar ve bina boyutu (w, d). 3: harita atölyesi: 'ozel' haritalarda ağaç listesi
 * (tohumdan üretilemez). 4: oyun modu, para, vergi. Eski sürümler okunmaya devam eder (serbest mod).
 */
export const SAVE_VERSION = 5;

export interface SaveData {
  v: number;
  seed: number;
  map: MapType;
  size: number;
  tick: number;
  nextId: number;
  rng: number;
  /** Köşe yükseklikleri (Float32, base64). */
  heights: string;
  /** Kare türleri (orman kesilince çayıra döner). */
  tiles: string;
  /** Ağacı kalan karelerin bit kümesi. */
  trees: string;
  roads: string;
  zones: string;
  junctions: string;
  /** v2: yaya yolları. */
  paths?: string;
  /** v4: 'serbest' | 'simulasyon' (yoksa serbest), para, vergi kademesi. */
  mode?: 'serbest' | 'simulasyon';
  /** SORULAR 211: 1 = kasa donduruldu (serbeste geçti), 2 = bütçeliye geri döndü. */
  duran?: number;
  /** Şehrin çağı (Not 2, 40); yoksa günümüz. */
  cag?: Cag;
  /** SORULAR 200: bu şehrin yardım düzeyi; eski kayıtta yoktur (cihazdaki ayar kullanılır). */
  yardim?: Yardim;
  /** Oyuncunun verdiği şehir adı (Not 54). */
  ad?: string;
  /** Şu anki çağın başladığı gün (takvim için). */
  cagGun?: number;
  /** Not 56: su tasarrufu kampanyası [bitiş tiki, yenisi için tik, kuraklıkta kampanya sayısı]. */
  su?: number[];
  /** Köy kasaba yapıldıktan sonra köy görevinin yeniden gelebileceği tik. */
  koyGorev?: number;
  /** SORULAR 148: arabasız gün [bitiş tiki, yenisi için tik, biten gün sayısı]. */
  toplu?: number[];
  money?: number;
  tax?: number;
  /** v4: ulaşılan en yüksek nüfus (kilitler). */
  rekor?: number;
  /** Sıradaki görevin sırası (yoksa eski kayıt). */
  gorev?: number;
  /** Gösterilmiş yeni özellik tanıtımları ve biten sorun görevi sayısı (Not 21). */
  tanitim?: string[];
  /** Not 56: kazanılan değer rozetleri. */
  rozet?: string[];
  /** Not 96: 2. ve 3. kata çıkmış rozetler [kimlik, kat]. Yoksa kazanılanlar 1. kat. */
  rozetKat?: [string, number][];
  /** Bitirilen akademi dersleri (Not 94; 'trafik' hazır kavşak parçalarını açar). */
  akademi?: string[];
  /** Not 56: ekiple kurtarılan hayvan sayısı. */
  hayvan?: number;
  /** Not 74: ilk gemi ve ilk liman haberi verildi (1/0). */
  gemi?: number[];
  /** Not 77: ilk uçuş haberi verildi. */
  ucus?: 1;
  /** Not 56: yardım edilen komşu sayısı. */
  komsu?: number;
  /** İsimli komşular: [id, adim, acik, duyuruldu] */
  komsular?: [string, number, number, number][];
  /** Şehir Günlüğü (sim/gunluk.ts Gunluk) */
  gunluk?: unknown;
  /** Not 142: aylık bütçe raporu (açık ay + son 12 ay). */
  /** SORULAR 150: süren belediye kredisi [tür, kalan taksit, sıradaki taksite saat]. */
  kredi?: [string, ...number[]];
  /** SORULAR 150: Sim yardımında hediye destek [takvim yılı, o yıl verilen, son destek günü]. */
  destek?: number[];
  /** Galibiyet neşesinin bittiği tik. */
  takimNese?: number;
  /** SORULAR 262: vapuru önceden durdurulan fırtına (dilim) ve ıslananların etkisinin bittiği tik. */
  vapurDur?: number;
  /** Su basan yollar: fırtınanın dilimi, yerleri (kare listesi), kapatılanlar, suda kalan arabalar [yer, kare]. */
  suBasan?: { b: number; y: number[][]; /** Kum torbası [yer, bittiği tik]. */ q?: [number, number][]; k: number[]; n: [number, number][] };
  /** SORULAR 295: rüzgâr gülleri [fırtınanın dilimi, durdurma istendi, durdurulan kareler, arızalı [kare, bitiş tiki], hasarı işlenen fırtına]. */
  gul?: [number, 0 | 1, number[], [number, number][], number];
  islak?: number;
  /** SORULAR 270: ilk sarsıntı yaşandı (1); hazırlık eksiğinin bittiği tik. */
  sarsinti?: 1;
  hazirlik?: number;
  /** Uydu yapımı (SORULAR 207), bkz. `UzayKayit`. */
  uzay?: import('./uzay').UzayKayit;
  /** Şehrin takımları (SORULAR 203), bkz. `TakimKayit`. */
  takim?: import('./takim').TakimKayit[];
  butce?: { acik: import('./butceRapor').AyRapor; gecmis: import('./butceRapor').AyRapor[] };
  gonullu?: number;
  /** Yaprakları toplanan parklar [kare, gün] (SORULAR 208). */
  yaprak?: [number, number][];
  /** Son düğün konvoyunun günü (SORULAR 208). */
  dugun?: number;
  /** Not 37: [depo karesi, kamyonet sayısı] (yalnızca başlangıçtan farklılar). */
  kamyonet?: [number, number][];
  /** SORULAR 233: oyuncunun seçtiği otobüs sayısı (yoksa kendiliğinden). */
  otobusSayi?: number;
  oylama?: { o: import('./vatandas').Oylama | null; sonraki: number; yapildi: number; son?: number };
  /** SORULAR 269: baraj gölleri [bina no, göl]. */
  goller?: [number, BarajGol][];
  /** Not 57: baraj doluluğu 0..1. */
  baraj?: number;
  /** SORULAR 274: su yönetiminin başlayacağı tik. */
  suGecis?: number;
  /** SORULAR 293: elektrik mevsiminin başlayacağı tik. */
  elkGecis?: number;
  /** SORULAR 294: kasaba dönemi [gelebilecek kişi, ay, bu ay gelen]; yoksa sınır yok. */
  gelis?: [number, number, number];
  /** SORULAR 294: gösterilen durak kartı sayısı. */
  durakKart?: number;
  /** SORULAR 255: [basit ekonomi seçili (1/0), gerçek ekonominin başladığı tik]. */
  eko?: [number, number | null];
  /** SORULAR 255: başarı hibesi [iyi ayların maskesi, bakılan ay, bu ay destek alındı]. */
  hibe?: number[];
  /** SORULAR 315: satılmış arsalar. */
  arsa?: import('./arsa').ArsaKayit;
  /** SORULAR 302: şehir karnesi (süren yıl ve biten yıllar). */
  karne?: import('./karne').KarneKayit;
  /** SORULAR 305: karne yarışı [süre, başka türde oynandı mı, arkadaşın karnesi]. */
  yaris?: import('./yaris').YarisKayit;
  /** Dış ticaret [beklet, bekleyen mal, değeri, ekmek al, mal al]. */
  ticaret?: number[];
  /** Birikim hesabı [tutar, ay içindeki en az]. */
  birikim?: number[];
  /** Teşvik: süren ve son biten. */
  tesvik?: (number[] | null)[];
  /** Sosyal yardım ve devletin yapı teklifi [düzey, yapı, kabul, bitiş ayı, sonraki teklif ayı]. */
  destekEko?: (number | string)[];
  /** SORULAR 274, 3. adım: [su kısıntısı basamağı, son baraj haberinin tiki]. */
  suYon?: [number, number];
  sorun?: number;
  /** SORULAR 157: son görevler (hemen tekrar gelmesin). */
  gorevSon?: string[];
  /** İstek görevleri: gelenler (eskiden yeniye), sıradaki istek mi, süren istek. */
  istek?: { l: string[]; s?: 1; d?: import('./istek').IstekDurum };
  /** SORULAR 155: olay rastgeleliği ve verilmiş haberler. */
  olay?: import('./events').OlayHafiza;
  /** v5: süs öğeleri (kare başına SUS_SIRASI + 1). */
  decor?: string;
  /** v5: zemin kaplaması ve yaya geçitleri. */
  ground?: string;
  crossings?: string;
  /** Yol lambaları (Not 24). */
  lamps?: string;
  /** Kıyı seti (SORULAR 262). */
  setler?: string;
  /** Otobüs durakları (SORULAR 169): yol kareleri. */
  otobus?: number[];
  /** Ücret gişeleri (Not 103): kareler, ücret kademesi, ilk haber. */
  /** Yaya üst geçidi olan kareler (SORULAR 230). */
  yayaUst?: number[];
  /** Bunlardan asansörü olanlar. */
  asansor?: number[];
  gise?: { k: string; u: number; h: 0 | 1 };
  /** Not 114, 3. aşama: ambardaki buğday. */
  ambar?: number;
  /** Bölge yoğunluğu (Not 31), yoksa hepsi şehir. */
  density?: string;
  /** Tünel kareleri (yolun dağın içinden geçen kısmı). */
  tunnels?: string;
  /** Üst geçit kareleri (Not 38): eksen + 1, altından yol geçiyorsa +4. */
  viaduct?: string;
  /** Bisiklet yolu kareleri (Not 41). */
  bikes?: string;
  /** Not 90: tek yönlü yol (kare başına yön kodu). */
  tekYon?: string;
  /** Not 111: dönüşsüz katlı kavşaklar (yoksa hepsi eski tip, dönüşe açık). */
  katliDuz?: string;
  /** Not 125: köprü kareleri türü (data/kopruler.ts; yoksa hepsi kendiliğinden). */
  kopru?: string;
  /** Not 112: bölge planı (kareler + ad/renk). */
  plan?: PlanKayit;
  /** Açılır köprünün ilk açılış haberi verildi. */
  acilirHaber?: 1;
  /** Süslerin oyuncu dönüşü (0-3). */
  decorRot?: string;
  /** Çiçek ve süs ağacı öbek sayısı. */
  decorN?: string;
  /** Bitkinin yanındaki küçük süs (sırası SUS_SIRASI) ve dönüşü. */
  ek?: string;
  ekRot?: string;
  /** İnce dere kareleri (arazinin parçası). */
  streams?: string;
  /** Coğrafi boya (Not 39): kare başına BOYA_TUR sırası + 1. */
  paint?: string;
  /** Serbest boya alt hücreleri (Not 43, kare başına 4×4); eski kayıtlarda yok. */
  paintFine?: string;
  /** Raylar (kare başına tür) ve istasyonlar. */
  rails?: string;
  stops?: string;
  /** Yer altı: metro tüneli ve istasyonları. */
  metro?: string;
  metroStops?: string;
  /** Teleferik hatları: [alt, üst] istasyon kare indisleri. */
  cables?: [number, number][];
  /** Not 64: vapur hatları (iki iskele karesi); yol yüklemede yeniden bulunur. */
  vapur?: [number, number][];
  /** Kayak pistleri (Not 35), yukarıdan aşağı kare dizileri. */
  pistes?: number[][];
  /** v3, yalnızca 'ozel' haritada: ağaçlar [x×100, z×100, tür, ölçek×100, dönüş×100] düz dizi. */
  treeList?: number[];
  /** [id, i, j, zone, level, facing, variant, bornTick, w?, d?, hizmet?, döndürüldü?] */
  buildings: (number | string)[][];
}

/** Kayıt yuvasında listede gösterilen özet. */
export interface SaveMeta {
  map: MapType;
  seed: number;
  population: number;
  savedAt: number;
  /** Şehrin adı (Not 54). */
  ad?: string;
  /** Küçük ekran görüntüsü (data URL), olmayabilir. */
  thumb?: string;
}

export function bytesToB64(bytes: Uint8Array): string {
  let s = '';
  for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode(...bytes.subarray(k, k + 0x8000));
  return btoa(s);
}

export function b64ToBytes(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let k = 0; k < s.length; k++) out[k] = s.charCodeAt(k);
  return out;
}

export function packBits(flags: boolean[]): Uint8Array {
  const out = new Uint8Array(Math.ceil(flags.length / 8));
  flags.forEach((f, k) => { if (f) out[k >> 3] |= 1 << (k & 7); });
  return out;
}

export function bit(bytes: Uint8Array, k: number): boolean {
  return ((bytes[k >> 3] >> (k & 7)) & 1) === 1;
}
