import { GOREV_ARACI } from '../data/araclar';
import { HAVA } from '../data/hava';
import { alcakYol, suOnlem, suYerleri, type FirtinaSonuc, type SuOnlem, type SuYeri } from './suBasan';
import { firtinaBilgi, firtinaGucu, firtinaOlur, ozelGun, simdiki, siradakiFirtina, type Firtina } from './firtina';
import { FIRTINA, FIRTINA_KART, FIRTINA_METIN } from '../data/firtina';
import { GAR, GAR_METIN, GAR_TUR } from '../data/gar';
import { SEFER_METIN } from '../data/sefer';
import { OTOBUSLERIM } from '../data/otobuslerim';
import { otobusGider } from './otobuslerim';
import type { GorevMerkezi } from './merkez';
import type { SehirYonetim } from './yonetim';
import { MEVSIM_IZI, mevsimIzi } from '../data/mevsim';
import { SEHIR_HABER } from '../data/sehirHaber';
import { enSussuz } from './bul';
import { TOPLU, TOPLU_METIN } from '../data/topluTasima';
import { OLAY, OLAY_SAAT, saatte } from '../data/olaylar';
import { ARAYA, TERAS, bitkiSus, citMi, cizgiSus, kucukSus, obekSiniri, susHaritada, SUSLAR, SUS_FIRCA, SUS_SIRASI, SUS_SINIR, type SusId } from '../data/suslar';
import { agacAc, classifyTile, MAX_BUILD_SLOPE, clearTrees, cornerHeight, generateFlatTerrain, generateTerrain, heightAt, isBuildable, Tile, tileAt, tileSlope, type Terrain } from './terrain';
import { hash2, Rng } from './rng';
import { clamp } from './math';
import { YOGUNLUK, type Yogunluk, type Cag, BINALAR, BUYUME, CAG_BILGI, CAG_GECIS, sonrakiCag } from '../data/binalar';
import { KATLI, OTOYOL, RoadType, TEK_YON } from '../data/yollar';
import { findPath } from './pathfind';
import { baglantiTuru, kavsakPlan, type KavsakParca } from './kavsakParca';
import { bilesenler, tekYonGecer, tersYon, yonKodu } from './tekYon';
import { PlanKatmani } from './plan';
import { ACILIR, KOPRU_METIN, KOPRU_TUR, type KopruTur, KopruTur as KopruTurId, kopruUyar } from '../data/kopruler';
import { AcilirKopruler } from './acilirKopru';
import { Traffic } from './traffic';
import { Events } from './events';
import { Missions } from './missions';
import { findProblem } from './problems';
import { BUYUK_TRAFIK, HARITA_BOYU, type MapType } from '../data/haritalar';
import { GUN, OCAK, SEHIR_ADI_UZUNLUK, YIL } from '../data/zaman';
import { ARMAGAN, takvimAt, takvimOlayi, takvimSaati, type TakvimOlay } from '../data/takvim';
import { KOMSU } from '../data/olaylar';
import { havaAt, type Hava } from './hava';
import { SU, SU_METIN } from '../data/su';
import { SU_YONETIM, SU_YONETIM_METIN, type SuOneri } from '../data/suYonetim';
import { depoToplama } from './depoCati';
import { barajYeri, sehirBarajGerek } from './suTahmin';
import { suDegisim, suHesap, suKapasite, suOneri, type SuHesap, type SuTesis } from './suYonetim';
import { BINA_RENK } from '../data/binaKart';
import { temizHava } from './orman';
import { KARGO } from '../data/kargo';
import { GEMI, GEMI_METIN } from '../data/gemi';
import { GISE, GISE_METIN, type GiseRed } from '../data/gise';
import { YAYA_UST, YAYA_UST_METIN } from '../data/yayaUst';
import { yanlar, yayaUstRed } from './yayaUst';
import { VapurSefer } from './vapur';
import { OTOBUS, OTOBUS_METIN } from '../data/otobus';
import { durakTurlari, otobusRed } from './otobus';
import { HAVALIMANI, HAVALIMANI_METIN } from '../data/havalimani';
import { GemiTrafik } from './gemi';
import { depoKaybi, sehirSatis } from './kaynak';
import { ROZETLER, ROZET_KADEME, ROZET_METIN, type RozetId } from '../data/rozetler';
import { katArtanlar, rozetKati, yeniRozetler } from './rozetler';
import { kayitOnar } from './kayitDenetim';
import { EKONOMI, HIZMET_FIYAT, KILITLER, kilitNufus, type Mod } from '../data/ekonomi';
import { HIZMETLER as HZ } from '../data/hizmetler';
import { DIS, OTOGAR } from '../data/araclar';
import { findIstek } from './istek';
import { GOREV_TAMAM, MOLA } from '../data/gorevler';
import { GOL } from '../data/baraj';
import { golIsaretle, golKapat, golKaz, golKutu, golPlani, type BarajGol, type GolYeri } from './baraj';
import { cagaGore, SAGLIK_OCAGI, ADA, YAZ, YAZ_METIN, KIYI_DUZLE, GIDA, HAM, HIZMETLER, TAZE, hizmetAd, hizmetVar, ihtiyaclar, IHTIYAC_LISTESI, KAPSAMLAR, KAYNAKLAR, TUKETIM, YETERLI, type HizmetId, type HizmetRed, type Ihtiyac, type Kapsam, type Kaynak } from '../data/hizmetler';
import type { Yardim } from '../data/eylem';
import { b64ToBytes, bit, bytesToB64, packBits, SAVE_VERSION, type SaveData } from './save';
import { MapEditor, type EditGuard } from './mapEdit';
import { RailNet } from './rail';
import { BINA_AD, KATMAN_AD, KATMAN_SIRA, type Katman } from '../data/katmanlar';
import { PAZAR } from '../data/pazarOtel';
import { oteller, pazarGelir } from './pazarOtel';
import { hesaplaRefah, turizm as turizmHesap, type Refah } from './refah';
import { cekim, cekimNeden, hizmetOrani, hizmetIsleri, kaynakOrani } from './cekim';
import { CEKIM } from '../data/cekim';
import { KASABA } from '../data/kasaba';
import { ELEKTRIK_METIN, ELEKTRIK_MEVSIM } from '../data/elektrik';
import { elektrikPayi } from './elektrik';
import { hazirlikPay } from './toplanma';
import { PIST, RAYLAR, Ray, TELEFERIK, VAPUR, type RayTuru } from '../data/raylar';
import type { BosNeden } from '../data/bosBolge';
import { oylamaSaat, type Oylama } from './vatandas';
import { komsuKayit, komsuSaat, komsuYukle, type KomsuDurum } from './komsular';
import { KOMSULAR, type KomsuId } from '../data/komsular';
import { AKADEMI, AKADEMI_METIN, type AkademiId } from '../data/akademi';
import { gocHaberSaati, gocYolu } from './goc';
import { BALIK_NO, tekneRed, tekneYeri } from './tekne';
import { CAY_NO, citVar, kordonEgri, kordonGezi, kordonPlani, KIYI_NO, KORDON_NO, type KordonDugum, type KordonEgri, type KordonGezi, type KordonPlani } from './kordon';
import { KIYI_CIZIM, KORDON } from '../data/kordon';
import { dugunSaatleri, dugunTuru } from './dugun';
import { kurakTahmini, rampaOlan, merkezOf, universiteVar, uzayHaberi, uzayKayit, uzaySaat, uzayYukle, yeniUzay } from './uzay';
import { UZAY_KART, UZAY_METIN } from '../data/uzay';
import { DUGUN, DUGUN_METIN } from '../data/dugun';
import { GOC_METIN } from '../data/goc';
import { MAHYA_METIN } from '../data/mahya';
import { KENT_MEYDANI_METIN } from '../data/kentMeydani';
import { BANDO_METIN } from '../data/bando';
import { bandoCalar, bandoMeydani } from './bando';
import { kentMeydani, meydanlarHesap, type Meydan } from './kentMeydani';
import { mahyaAt, mahyaCamileri } from './mahya';
import { TAKIM_ADLARI, TAKIM_KART, TAKIM_NESE, SPORLAR, SPOR_SIRASI, type SporId } from '../data/takim';
import { kupaSaat, macHaberi, macSaat, sporOf, takimGelir, takimHaberi, takimKayit, takimSaat, takimYukle, type Takim } from './takim';
import { gunlugeYaz, gunlukSaat, gunlukYukle, yeniGunluk, type Gunluk, type YilAni } from './gunluk';
import { GUNLUK_METIN } from '../data/gunluk';
import { KOY, KOY_HIZMET_AD, KOY_METIN, type EkmekSoz } from '../data/koy';
import { bakimKalemi, BUTCE_NEDEN, type KalemId } from '../data/butceRapor';
import { tamamKoyler, type TamamKoyler } from './koy';
import { ORGANIZE, ORGANIZE_METIN } from '../data/organize';
import { organizeHesap, type Organize } from './organize';
import { CARSI, CARSI_METIN } from '../data/carsi';
import { carsiHesap, type Carsi } from './carsi';
import { OKUL_YOLU_METIN } from '../data/okulYolu';
import { okulYoluHesap, type OkulYolu } from './okulYolu';
import { boruHesap, type BoruAgi } from './boru';
import { EGLENCE_SEMTI_METIN } from '../data/eglenceSemti';
import { eglenceSemtiHesap, type EglenceSemti } from './eglenceSemti';
import { KORULUK_METIN } from '../data/koruluk';
import { korulukHesap, type Koruluk } from './koruluk';
import { butceNedeni, kasabaIndirimi, vergiKalemleri, type ButceGun } from './vergi';
import { KREDI, KREDI_METIN, type KrediId, type KrediRed } from '../data/kredi';
import { TESVIK, type TesvikSektor, DESTEK, type YardimDuzey, BIRIKIM, EKONOMI_USTA, EKONOMI_USTA_METIN, TICARET, type TicaretMal } from '../data/ekonomiUsta';
import { dalga, dalgaHaber, devletPayi, tesvikDene, tesvikKayit, tesvikYukle, type Tesvik, destekKayit, destekYukle, issizSayisi, yeniDestek, type Destek, birikimYukle, krediTeklif, yeniBirikim, type Birikim, type KrediTeklif, dunyaFiyat, ticaretKayit, ticaretYukle, yeniTicaret, type Ticaret, hibeAy, hibeTutar, hibeYukle, yeniHibe, yenilemePayi, type Hibe, type HibeKosullar } from './ekonomiUsta';
import { destekTuru, kalanAna, krediAc, krediBilgi, krediRed, krediSaat, krediYukle, type Kredi } from './kredi';
import { karneAy, karneKayit, karneOlc, karneYukle, yeniKarne, type Karne } from './karne';
import { KARNE, KARNE_METIN, YARIS, YARIS_METIN } from '../data/karne';
import { ARSA } from '../data/arsa';
import { arsaFiyat, arsaKareleri, arsaKayit, arsaYerRed, arsaYukle, arsaYuku, bosKaybi, sehirMerkezi, zorlanma, type Arsa, type ArsaRed } from './arsa';
import { yarisKayit, yarisYukle, type Yaris } from './yaris';
import { ayKapat, defterKayit, defterYaz, defterYukle, yeniDefter, type ButceDefteri } from './butceRapor';

/** Saniyedeki simülasyon adımı (tik). Görüntüden bağımsızdır. */
export const TICKS_PER_SECOND = 10;
/** Bir oyun saati kaç tik (gün 6 dk = 3600 tik). */
export const TICKS_PER_HOUR = (GUN.saniye / 24) * TICKS_PER_SECOND;

/** Kavşak düzeni: 0 = dur-bak-geç (yol ver), 1 = trafik ışığı, 2 = göbek (döner kavşak). */
export const Junction = { Yield: 0, Light: 1, Roundabout: 2, Katli: 3, Rampa: 4, Akilli: 5 } as const;
/** Işıklı kavşak mı (düz ya da akıllı ışık). */
export const isikli = (tur: number): boolean => tur === Junction.Light || tur === Junction.Akilli;

export const Zone = { None: 0, Residential: 1, Commercial: 2, Industrial: 3 } as const;
export type ZoneType = (typeof Zone)[keyof typeof Zone];

/** Komşu yönleri: 0 = +z, 1 = +x, 2 = -z, 3 = -x */
export const DIRS: readonly [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** Bir bölge karesi yola en fazla bu kadar uzaksa bina çıkabilir. */
export const ROAD_REACH = 3;
/** Yalnızca patikayla bağlanması yeten hizmetler (araç gerekmez). */
// Not 42: anıt ve heykele patika da yeter; Not 8: tarlaya da (traktör yolu sayılır)
// Yayayla gidilen yapılar: patika da yeter. Tarihî yarımadanın camileri ve Ayasofya da (Not 69: dar sokaklı, yaya bölgesi)
const YAYA_YETER = new Set<HizmetId>(['park', 'cami', 'kilise', 'heykel', 'anit', 'buyukAnit', 'saat', 'tarla', 'ayasofya', 'sultanahmet', 'suleymaniye', 'topkapi', 'haydarpasa', 'izmirSaat', 'asansor', 'kadifekale', 'anitkabir', 'ankaraKalesi', 'birinciMeclis', 'basketbol', 'tenis', 'havuz', 'pazar']);
/**
 * Not 72: araç çıkaran hizmetler (ekip aracı, kamyon, otobüs, otopark). Bunlar yol ister; geri kalanlara
 * ana yola bağlanan patika ağı da yeter (patika binalar arasında dolanıp sonunda ana yola çıkıyorsa).
 */
export const ARAC_ISTER = new Set<HizmetId>(['ambar', 'hastane', 'saglikOcagi', 'itfaiye', 'polis', 'belediye', 'barinak', 'postane', 'kargo', 'otogar', 'stadyum',
  'firin', 'market', 'tasocagi', 'maden', 'ciftlik', 'bahce', 'balikci', 'benzinci', 'tamirci', 'geridonusum', 'kayak', 'liman']);

/** Yol bu eğimden dik karelere yapılamaz. */
export const MAX_ROAD_SLOPE = 0.8;
const TERAS_NO = SUS_SIRASI.indexOf('teras') + 1;

/** Bağlantı maskesi düz mü (kavşak ya da dönemeç değil). */
export function straight(m: number): boolean {
  return (m & 0b1010) === 0 || (m & 0b0101) === 0;
}

export interface Building {
  id: number;
  i: number;
  j: number;
  /** 1-3 bölge binası; 0 hizmet binası (service dolu). */
  zone: 0 | 1 | 2 | 3;
  level: 1 | 2 | 3;
  service?: HizmetId;
  /** Yola bakan yön (DIRS indeksi). */
  facing: number;
  /** Oyuncu döndürdü: yol sonradan gelse de kendiliğinden dönmez. */
  turned?: boolean;
  /** Muhtarlık: köyünün tamamlanması bir kez kutlandı (SORULAR 167). 1: listede sağlık ocağı yokken (ödülü korunur, 253), 2: varken. */
  kutlandi?: 1 | 2;
  /** Oyuncunun boyadığı renk (Not 18; BINA_RENK sırası, 1'den). Bina büyüse de kalır. */
  renk?: number;
  /** Görsel çeşitlilik için. */
  variant: number;
  /** Çağ atlamasından önce kurulmuş, henüz yenilenmemiş bina: kendi çağında görünür (yoksa şehrin çağı). */
  cag?: Cag;
  bornTick: number;
  /** Baraj gölü (SORULAR 269): göl kareleri de binanındır (üstüne bir şey kurulmaz, dokununca barajın kartı açılır). */
  gol?: BarajGol;
  /** Kapladığı alan (kare). Bölge binaları 1×1; hizmet binaları daha büyük olabilir. (i, j) sol-üst köşe. */
  w?: number;
  d?: number;
}

export interface Demand {
  r: number;
  c: number;
  i: number;
  /** Neden böyle (Not 23): her bölge için metin anahtarları, en önemlisi önce (data/metinler.ts TALEP.neden). */
  why?: { r: TalepNeden[]; c: TalepNeden[]; i: TalepNeden[] };
}

export type TalepNeden = 'isVar' | 'isYok' | 'trafik' | 'vergiYuksek' | 'vergiDusuk' | 'otogar' | 'alisveris' | 'dukkanBol' | 'isArayan' | 'fabrikaBol' | 'disBaglanti' | 'durgun' | 'canli' | 'yolda' | 'refahDusuk' | 'refahYuksek' | 'kaynakAz' | 'hizmetUzak';

/**
 * Şehrin tüm durumu. Grafik bilmez; görüntü katmanı yalnızca okur.
 * Değişiklikler komut fonksiyonlarıyla (placeRoads, zoneTiles, bulldoze) yapılır.
 */
export class World {
  readonly terrain: Terrain;
  readonly size: number;
  readonly roads: Uint8Array;
  readonly zones: Uint8Array;
  /** Kavşak düzeni (yalnızca 3+ bağlantılı yol karelerinde anlamlı). */
  readonly junctions: Uint8Array;
  readonly buildings = new Map<number, Building>();
  readonly traffic: Traffic;
  readonly events: Events;
  /** Görev Merkezi açıkken dolu (SORULAR 160); kayda girmez. */
  merkez: GorevMerkezi | null = null;
  /** Kendi şehrinde çocuğun yönettiği çağrılar (seçenek açıkken); kayda girmez. */
  yonetim: SehirYonetim | null = null;
  /** Görev zinciri (sırayla tek görev). */
  readonly missions = new Missions();
  tick = 0;
  population = 0;
  jobs = 0;
  demand: Demand = { r: 0.5, c: 0, i: 0 };
  /** Meslek → çalışan sayısı (hizmet binalarından). */
  meslekler: Record<string, number> = {};
  /** Seviye atlamak için hizmet bekleyen binalar: bina anahtarı → eksik hizmet (simge gösterilir). */
  readonly blocked = new Map<number, Ihtiyac>();
  /** Oyun modu: serbest (para yok) ya da simülasyon (bütçe). */
  mode: Mod = 'serbest';
  /** Şehrin çağı (Not 2, 40): yeni şehirde seçilir; şimdilik yalnızca görüntüyü değiştirir. */
  cag: Cag = 'gunumuz';
  /** Oyuncunun verdiği şehir adı; boşsa oyunun adı görünür (Not 54). */
  ad = '';
  /** Bu çağın başladığı gün: yıl buradan sayılır. */
  cagGun = 1;
  money = EKONOMI.baslangic;
  /** Vergi kademesi: 0 düşük, 1 normal, 2 yüksek. */
  tax = 1;
  /** Bugünkü ve dünkü gelir-gider (bütçe panelinde). */
  readonly ledger = { gelir: 0, gider: 0, dunGelir: 0, dunGider: 0 };
  /** Son komut neden yapılamadı ('para': yeterli para yok). Arayüz okur ve sıfırlar. */
  refused: 'para' | 'kilit' | 'akademi' | null = null;
  /** Bitirilen Ulaşım Akademisi dersleri (Not 94). 'trafik' hazır kavşak parçalarını açar. */
  readonly akademi = new Set<string>();
  /** Şehrin ulaştığı en yüksek nüfus: kilitler buna göre açılır (nüfus düşse de kapanmaz). */
  rekor = 0;
  /** Oyuncu ağaç dikti ya da kaldırdı: ağaçlar tek tek kaydedilir (tohumdan yeniden üretilemez). */
  treesEdited = false;
  destekGun = -1;
  /** Sim yardımında bu takvim yılında verilen hediye destek (SORULAR 150). */
  destekYil = 0;
  destekSayi = 0;
  /** Kalkış sürüyor (main yazar, kayda girmez): rampa o sırada yıkılmaz, taşınmaz, dönmez. */
  kalkis = false;
  /** Uydu yapımı (SORULAR 207; kayıtta `uzay`). */
  uzay = yeniUzay();
  /** Şehrin takımları (SORULAR 203; kayıtta `takim`). */
  takimlar = new Map<SporId, Takim>();
  /** Galibiyet neşesinin bittiği tik (refah satırı; kayıtta `takimNese`). */
  takimNese = 0;
  /** Kazanan takımın tesisinde konfeti: görüntü okur ve siler; `kupa` ekranda olmasa da kutlanır. */
  takimKutlama: { i: number; j: number; kupa: boolean } | null = null;
  /** Su ve elektrik: bütün şehrin üretimi ve tüketimi. */
  /** Gıda zinciri (Not 8): günlük buğday, ekmek (fırın kapasitesi ve buğdayla sınırlı) ve gereken ekmek. */
  readonly gida = { bugday: 0, ekmek: 0, ihtiyac: 0, ithal: 0 };
  /** Not 114, 3. aşama: ambardaki buğday (günlük buğday birimi), kışın ambardan gelen günlük buğday, kışsız ham üretim. */
  ambarStok = 0;
  ambarDestek = 0;
  private gidaHam = 0;
  private kisDuyuruldu: boolean | null = null;
  private hasatDuyuruldu: boolean | null = null;
  private ambarBittiDuyuruldu = false;
  /** Sofra (Not 8): taze gıda üretimi ve her tür için gereken (kişi başı TAZE.kisiBasi). */
  readonly taze = { sut: 0, meyve: 0, balik: 0, ihtiyac: 0 };
  /**
   * Ham madde zinciri (Not 8): günlük ham madde (ocak + maden), fabrikaların istediği, yapılan mal ve dükkânların istediği.
   * Büyümeye yalnızca `zincirZor` (Sim yardımı, `yardimSec`) açıkken engel olur.
   */
  readonly ham = { hammadde: 0, fabrika: 0, mal: 0, dukkan: 0, ithal: 0 };
  zincirZor = false;
  /** SORULAR 200: yardım düzeyi şehre aittir; henüz verilmediyse null (yeni şehir, eski kayıt). */
  yardim: Yardim | null = null;
  /** Yardım düzeyini ve ona bağlı kuralları (mal zinciri, zor görevler) birlikte değiştirir. */
  yardimSec(y: Yardim): void {
    this.yardim = y;
    if (y !== 'sim') this.yarisFarkli();
    this.zincirZor = this.missions.zor = y === 'sim';
  }
  readonly supply: Record<Kaynak, { uretim: number; tuketim: number }> = { su: { uretim: 0, tuketim: 0 }, elektrik: { uretim: 0, tuketim: 0 } };
  /** Görüntü katmanı neyin yeniden çizileceğini bu sayaçlardan anlar. */
  readonly version = { roads: 0, zones: 0, buildings: 0, trees: 0, terrain: 0, junctions: 0, paths: 0, needs: 0, decor: 0, rails: 0, cag: 0 };
  /** Yaya yolu (patika): araç giremez, yayalar kullanır. Suda yaya köprüsü olur. */
  readonly paths: Uint8Array;
  /** Süs öğeleri: 0 yok, yoksa SUS_SIRASI sırası + 1. */
  readonly decor: Uint8Array;
  /** Zemin kaplaması (meydan taşı, kıyı taşı, plaj): 0 yok, yoksa SUS_SIRASI + 1. Üstüne süs konabilir. */
  readonly ground: Uint8Array;
  /** Yaya geçidi olan yol kareleri (1). */
  readonly crossings: Uint8Array;
  /** Yaya üst geçidi olan yol kareleri (SORULAR 230): 1 merdivenli, 2 asansörlü. */
  readonly yayaUst: Uint8Array;
  /** Yol lambası olan yol kareleri (1): kaldırımda durur (Not 24). */
  readonly lamps: Uint8Array;
  /** Kıyı seti olan kareler (1): su kenarında durur, karedeki yolu, süsü, zemini etkilemez. */
  readonly setler: Uint8Array;
  /** Ücret gişesi (Not 103): otoyolun düz karesinde 1. */
  readonly gise: Uint8Array;
  /** SORULAR 169: otobüs durağı olan yol kareleri (sim/otobus.ts). */
  readonly otobus: Uint8Array;
  /** Gişe ücret kademesi (GISE.ucret sırası); bütçe kartından seçilir. */
  giseKademe = GISE.varsayilan;
  /** İlk geçiş haberi verildi mi. */
  giseHaber = false;
  /** Gişe geliri: bugün ve dün (bütçe tahmini için). */
  private giseBugun = 0;
  private giseDun = 0;
  /** Bölge yoğunluğu (Not 31): 0 şehir, 1 kasaba, 2 kırsal. */
  readonly density: Uint8Array;
  /** Not 59: ev talebi kaç saattir üst üste eksi (sorun görevi için; kayda girmez). */
  evTalepEksi = 0;
  /** Not 59: karenin bölgesi en son ne zaman boyandı (tik; kayda girmez, yüklenince 0). */
  readonly zoneTick: Int32Array;
  /** Tünel: yol bu karede dağın içinden geçer (1). Yüzeyde görünmez, yanındaki binaya yol sayılmaz. */
  readonly tunnels: Uint8Array;
  /** Üst geçit (Not 38): 0 yok; 1 kuzey-güney, 2 doğu-batı ekseni; +4: altından yol geçiyor (kesişme). */
  readonly viaduct: Uint8Array;
  /** Bisiklet yolu (Not 41): yol karesinde kenar şeridi, patikada bisiklet patikası. */
  readonly bikes: Uint8Array;
  /** Not 90: tek yönlü yol (0 iki yön; 1 +i, 2 −i, 3 +j, 4 −j: yalnızca bu yöne gidilir). sim/tekYon.ts. */
  readonly tekYon: Uint8Array;
  /** Son tek yön değişikliğinde yeni ulaşılamaz kalan bina (uyarı için; yoksa null). */
  tekYonUyari: { i: number; j: number } | null = null;
  /** Not 111: dönüşsüz (yeni tip) katlı kavşak. 0 = eski tip, dönüşe açık (eski kayıtlar). */
  readonly katliDuz: Uint8Array;
  /** Not 125: köprü karesinin türü (data/kopruler.ts; 0 kendiliğinden). Yalnızca sudaki yol karesinde anlamlı. */
  readonly kopruTur: Uint8Array;
  /** Not 112: çocuğun bölge planı (yalnızca ad ve renk; kurala karışmaz). */
  readonly plan: PlanKatmani;
  /** Son yol çiziminde seçilen köprü açıklığa/çağa uymadıysa nedeni (main balon söyler). */
  kopruRed: 'kisa' | 'uzun' | 'cag' | 'ray' | 'gecit' | null = null;
  /** Not 125, 3. adım: açılır köprülerin kanatları (kayda yazılmaz). */
  readonly acilir: AcilirKopruler;
  /** İlk açılış haberi verildi mi (kayıtta). */
  acilirHaber = false;
  /** Yeni katlı kavşak bir yönden ötekine dönüşü imkânsız bıraktıysa yeri (main söyler). */
  katliUyari: { i: number; j: number } | null = null;
  /** Oyuncunun süse verdiği dönüş (0-3, çeyrek tur; kendiliğinden yönün üstüne eklenir). */
  readonly decorRot: Uint8Array;
  /** Çiçek ve süs ağacı öbek sayısı (0 ya da 1: tek öbek, en çok OBEK_EN_COK). */
  readonly decorN: Uint8Array;
  /** Çiçek ya da süs ağacının yanındaki küçük süs (SORULAR 279). Yalnızca `decor` bitkiyken dolu; tek başına duran küçük süs `decor`dadır. */
  readonly ek: Uint8Array;
  readonly ekRot: Uint8Array;
  /** Yer üstü raylar: 0 yok, 1 tren (yolla kesişince hemzemin geçit), 2 tramvay (yol üstünde). */
  readonly rails: Uint8Array;
  /** Yer üstü istasyon ve duraklar (ray karesinde 1). */
  readonly stops: Uint8Array;
  /** Yer altı: metro tüneli ve istasyon girişi (1). Yer üstündeki her şeyin altından geçer. */
  readonly metro: Uint8Array;
  readonly metroStops: Uint8Array;
  /** Teleferik hatları: [alt istasyon, üst istasyon] kare indisleri (Ulaşım 2b). */
  cables: [number, number][] = [];
  /** Kayak pistleri (Not 35): her biri yukarıdan aşağı sıralı kare dizisi. */
  pistes: number[][] = [];
  /** Karedeki pist (sıra + 1), yoksa 0. */
  pisteAt: Int16Array;
  /** İstasyon karesi → hattın öbür ucu. */
  private cableEnds = new Map<number, number>();
  /** Not 64: vapur hatları (iki iskele karesi) ve su üstündeki yolları (kare dizini, iskeleden iskeleye). */
  vapurlar: [number, number][] = [];
  vapurYollari: number[][] = [];
  /** Vapurların tarifesi (sim/vapur.ts). */
  readonly vapurSefer = new VapurSefer(this);
  /** İskele karesi → hat sırası. */
  private iskeleUc = new Map<number, number>();
  /** Hatlar ve trenler. */
  readonly railNet: RailNet;

  private rng: Rng;
  private nextId = 1;
  private zoned: number[] = [];
  private zonedDirty = true;
  private roadCount = 0;
  /** Kare → onu kaplayan binanın anahtarı (-1 boş). buildings değişince tembelce yeniden kurulur. */
  private occupant: Int32Array;
  private occupantVersion = -1;
  private coverage = {} as Record<Kapsam, Float32Array>;
  private coverageVersion = '';

  readonly map: MapType;

  constructor(readonly seed: number, size = 64, opts: { flat?: boolean; map?: MapType } = {}) {
    this.map = opts.map ?? 'vadi';
    this.terrain = opts.flat ? generateFlatTerrain(size) : generateTerrain(seed, size, this.map);
    this.size = size;
    /** Kare başına yol türü (0 = yol yok). */
    this.roads = new Uint8Array(size * size);
    this.zones = new Uint8Array(size * size);
    this.junctions = new Uint8Array(size * size);
    this.paths = new Uint8Array(size * size);
    this.decor = new Uint8Array(size * size);
    this.ground = new Uint8Array(size * size);
    this.crossings = new Uint8Array(size * size);
    this.yayaUst = new Uint8Array(size * size);
    this.tunnels = new Uint8Array(size * size);
    this.viaduct = new Uint8Array(size * size);
    this.bikes = new Uint8Array(size * size);
    this.tekYon = new Uint8Array(size * size);
    this.katliDuz = new Uint8Array(size * size);
    this.kopruTur = new Uint8Array(size * size);
    this.plan = new PlanKatmani(size);
    this.acilir = new AcilirKopruler(this);
    this.lamps = new Uint8Array(size * size);
    this.setler = new Uint8Array(size * size);
    this.gise = new Uint8Array(size * size);
    this.otobus = new Uint8Array(size * size);
    this.density = new Uint8Array(size * size);
    this.zoneTick = new Int32Array(size * size);
    this.decorRot = new Uint8Array(size * size);
    this.decorN = new Uint8Array(size * size);
    this.ek = new Uint8Array(size * size);
    this.ekRot = new Uint8Array(size * size);
    this.rails = new Uint8Array(size * size);
    this.stops = new Uint8Array(size * size);
    this.metro = new Uint8Array(size * size);
    this.metroStops = new Uint8Array(size * size);
    this.pisteAt = new Int16Array(size * size);
    this.railNet = new RailNet(this);
    this.occupant = new Int32Array(size * size).fill(-1);
    this.rng = new Rng(seed ^ 0x9e3779b9);
    this.traffic = new Traffic(this, new Rng(seed ^ 0x51ed270b));
    this.events = new Events(this, seed);
    this.traffic.maxCars = BUYUME.azamiArac;
    if (size > HARITA_BOYU.normal) { this.traffic.maxCars = BUYUK_TRAFIK.arac; this.traffic.maxWalkers = BUYUK_TRAFIK.yaya; }
  }

  // ---------- Saat ----------

  /** Oyun saati (0-24, ondalıklı). Tikten hesaplanır. */
  get hour(): number {
    const days = this.tick / TICKS_PER_SECOND / GUN.saniye + GUN.baslangicSaat / 24;
    return (days - Math.floor(days)) * 24;
  }

  /** Takvim yılı (Not 54): çağın başlangıç yılından, Ocak'ta artar (Not 70); sonraki çağın yılına varmaz. */
  get year(): number { return this.yilGun(this.day); }
  /** Verilen günün takvim yılı. */
  yilGun(gun: number): number {
    const base = YIL.baslangic[this.cag];
    const next = sonrakiCag(this.cag);
    const y = base + Math.floor((Math.max(0, gun - this.cagGun) + YIL.gun - OCAK) / YIL.gun);
    return next ? Math.min(y, YIL.baslangic[next] - 1) : y;
  }

  /** Ay sırası 0-11 (AYLAR: 0 Mart .. 11 Şubat, Not 70): bir oyun günü bir ay. */
  get ay(): number {
    return Math.max(0, this.day - this.cagGun) % YIL.gun;
  }

  /** Mevsim sırası 0-3 (MEVSIM): her mevsim 3 ay. */
  get season(): number {
    return Math.floor(this.ay / 3);
  }

  /** Şu anki hava (Not 50): tohum, gün ve saatten; yalnızca görüntü. */
  get hava(): Hava {
    const h = havaAt(this.seed, this.day, this.hour, this.ay, (this.ay + 11) % 12);
    const firtina = firtinaGucu(this);
    if (firtina > 0) return { ...h, firtina };
    // Kurak yaz (Not 56): o gün yağmur yağmaz
    if (this.ay === SU.kurak.ay && this.kurakYil && h.tur === 'yagmur') return { tur: 'acik', bulut: 0, yagmur: 0, kar: 0, gokkusagi: 0, sis: h.sis };
    return h;
  }

  /** Bu yıl kurak yaz mı (tohumdan, kayıt gerekmez). */
  get kurakYil(): boolean { return this.kurakYilGun(this.day); }
  /** Verilen günün yılında kurak yaz var mı (uydu gelecek aya bakar). */
  kurakYilGun(gun: number): boolean {
    const yil = Math.floor(Math.max(0, gun - this.cagGun) / YIL.gun);
    return hash2(this.seed, yil, 0xd0) < SU.kurak.olasilik;
  }

  /** Şu an kurak yaz mı (Not 56): su üretimi azalır. */
  get kurak(): boolean {
    return this.ay === SU.kurak.ay && this.hour >= SU.kurak.basSaat && this.kurakYil;
  }

  /** Su tasarrufu kampanyası (Not 56): bitiş tiki, yenisinin açılacağı tik, kuraklıkta yapılan kampanya sayısı. */
  kampanyaBitis = 0;
  kampanyaSonra = 0;
  /** Köy kasaba yapıldı: bu tike kadar köy görevi verilmez (KOY.kasabaBekle). */
  koyGorevSonra = 0;
  suDostu = 0;
  /** Arabasız gün (SORULAR 148): bitiş tiki, yenisinin açılacağı tik, biten gün sayısı (rozet). */
  gunBitis = 0;
  gunSonra = 0;
  yolcuDostu = 0;
  get arabasizGun(): boolean { return this.tick < this.gunBitis; }
  /** Arabasız günü başlat; durağa yakın ev azsa 'durak' döner ve başlamaz. */
  arabasizGunBasla(): 'basladi' | 'suruyor' | 'bekle' | 'durak' {
    if (this.arabasizGun) return 'suruyor';
    if (this.tick < this.gunSonra) return 'bekle';
    const d = this.traffic.durakAgi, G = TOPLU.gun;
    if (!d.durak || d.oran < TOPLU.yeter) return 'durak';
    this.gunBitis = this.tick + G.saat * TICKS_PER_HOUR;
    this.gunSonra = this.gunBitis + G.ara * TICKS_PER_HOUR;
    this.events.news.push({ text: TOPLU_METIN.haberGun, i: -1, j: -1 });
    this.traffic.rayPayiYenile();
    return 'basladi';
  }
  /** Ekiple kurtarılan hayvan sayısı (Not 56 rozeti). */
  hayvanDostu = 0;
  /** Ticaret gemileri (Not 74): gemi yolu, gemiler, limana uğrayınca mal süresi. Kayda girmez. */
  readonly gemi = new GemiTrafik();
  /** İlk gemi ve limana ilk yanaşan gemi haber verildi mi (kayıtta `gemi`). */
  gemiHaber = { ilk: false, liman: false };
  /** Not 77: ilk uçuş haberi verildi mi. */
  ucusHaber = false;
  /** Not 77: uçak sesi duyulan kareler (mutluluk biraz az). */
  private ucakSesi = new Uint8Array(0);
  /** Çocuğun yardım ettiği komşu sayısı (Not 56 rozeti). */
  iyiKomsu = 0;
  /** İsimli komşular (Yaşayan şehir B) */
  komsular = new Map<KomsuId, KomsuDurum>();
  /** Şehir Günlüğü (Yaşayan şehir C); ilk saatte kurulur */
  gunluk: Gunluk | null = null;
  /** Not 142: aylık bütçe raporu (açık ay + son 12 ay; yalnızca bütçeli modda dolar). */
  butce: ButceDefteri = yeniDefter(0);
  /** Gönüllü günü (Not 56): çocuğun gönüllüleri çağırdığı iş sayısı (kayıtta `gonullu`). */
  gonullu = 0;
  /** Yaprakları toplanan parklar: kare → toplandığı gün (SORULAR 208; kayıtta `yaprak`). O sonbahar yığın yeniden çıkmaz. */
  readonly yaprakTemiz = new Map<number, number>();

  /** Bu karedeki parkın yaprak yığını, 0 (yok) .. 1. */
  yaprakBoyu(k: number): number {
    const t = this.yaprakTemiz.get(k);
    return t !== undefined && this.day - t < MEVSIM_IZI.temizGun ? 0 : mevsimIzi(this.ay, this.hour).yaprak;
  }
  /** Oyunun hızı (main yazar: 0, 1, 3). Komşu olayları gerçek saniyeyle geçsin diye (Not 82). */
  hiz = 1;
  /** Not 82: komşuya yardım edilen yerler, bitiş tikine kadar çevrede mutluluk artar (kayda yazılmaz). */
  sevincler: { i: number; j: number; bitis: number }[] = [];
  private sevincSurum = 0;
  /** Kargo deposu başına kamyonet sayısı (Not 37; anahtar depo karesi, yoksa `KARGO.baslangic`). Kayıtta `kamyonet`. */
  kamyonet = new Map<number, number>();
  /** Son kargo hesabı: günlük paket isteği ve dağıtılan, depo başına durum. */
  kargo = { istek: 0, teslim: 0, uzak: 0, depolar: new Map<number, { istek: number; kapasite: number; bekleyen: number }>() };
  /** Paket bekleyen binalar (kare anahtarı): depo uzak ya da kamyonet yetmiyor. */
  paketBekleyen = new Set<number>();
  /** Bekleyen binanın deposu (kare anahtarı); yoksa hiçbir depo oraya yetişmiyor. */
  private paketDepo = new Map<number, number>();
  /** Bekleyen binanın işine bakan depo; hiçbiri yetişmiyorsa undefined. */
  paketDepoOf(key: number): Building | undefined { const d = this.paketDepo.get(key); return d === undefined ? undefined : this.buildings.get(d); }
  /** Paket neden gelmiyor (SORULAR 189): depo uzak, kamyonet az ya da depo en çok kamyonetle bile dolu. Çözümleri farklı. */
  paketNeden(key: number): 'paketUzak' | 'paketAz' | 'paketDolu' {
    const d = this.paketDepo.get(key);
    return d === undefined ? 'paketUzak' : this.kamyonetOf(d) < KARGO.enCok ? 'paketAz' : 'paketDolu';
  }
  /** Mahalle oylaması (Not 56, `sim/vatandas.ts`); kayıtta `oylama`. */
  oylama: Oylama | null = null;
  /** Bir sonraki oylama en erken bu tikte. */
  sonrakiOylama = 0;
  /** Son oy veren mahalle (SORULAR 277): sıradaki oylama başka mahallede olsun. */
  sonOyMahalle = 0;
  /** Kazananı kurulan oylama sayısı (rozet). */
  oylamaYapildi = 0;
  private kurakDuyuruldu = false;
  get kampanya(): boolean { return this.tick < this.kampanyaBitis; }

  /** Kazanılan değer rozetleri (Not 56), kazanma sırasıyla. */
  readonly rozetler = new Set<RozetId>();
  /** Not 96: kazanılan rozetin katı (1-3). */
  readonly rozetKat = new Map<RozetId, number>();
  /** Bütün katların toplamı (yeni rozet ya da kat artışında büyür). */
  get rozetToplam(): number { let n = 0; for (const k of this.rozetKat.values()) n += k; return n; }
  private rozetSaat(): void {
    for (const id of yeniRozetler(this, this.rozetler)) {
      this.rozetler.add(id);
      this.rozetKat.set(id, Math.max(1, rozetKati(this, id)));
      const r = ROZETLER[id];
      this.events.news.push({ text: ROZET_METIN.haber(r.ikon, r.ad, r.neden), soz: `${ROZET_METIN.yeniSoz} ${r.ad}. ${r.neden}`, i: -1, j: -1 });
      this.gunlugeYaz(r.ikon, GUNLUK_METIN.rozet(r.ad));
    }
    for (const [id, k] of katArtanlar(this, this.rozetKat)) {
      this.rozetKat.set(id, k);
      const r = ROZETLER[id];
      this.events.news.push({ text: ROZET_METIN.kat(r.ikon, r.ad), soz: `${r.ad}. ${ROZET_METIN.katSoz}`, i: -1, j: -1 });
      this.gunlugeYaz(r.ikon, GUNLUK_METIN.rozetKat(r.ad));
    }
  }

  /** Kampanyayı başlat: 'basladi', 'suruyor' ya da 'bekle'. */
  suKampanya(): 'basladi' | 'suruyor' | 'bekle' {
    if (this.kampanya) return 'suruyor';
    if (this.tick < this.kampanyaSonra) return 'bekle';
    const K = SU.kampanya;
    this.kampanyaBitis = this.tick + K.saat * TICKS_PER_HOUR;
    this.kampanyaSonra = this.kampanyaBitis + K.ara * TICKS_PER_HOUR;
    if (this.kurak) this.suDostu++;
    this.events.news.push({ text: SU_METIN.haberKampanya, i: -1, j: -1 });
    this.updateStats();
    return 'basladi';
  }

  /** Baraj ve depoların doluluğu (Not 57), 0..1; kayıtta. */
  baraj = SU.baraj.baslangic;
  get barajCarpan(): number { const B = SU.baraj; return B.taban + (1 - B.taban) * this.baraj; }
  /** Bütün su yapıları dolu barajla ne kadar verir (kuraklık sayılmaz, arızalı yapı sayılmaz); kullanım oranı bununla bulunur. */
  private suGuc = 0;
  /** SORULAR 274, 4. adım: kolay modlarda barajın boşalma hızı, şehrin su kullanımına göre (0,5 .. 1,25). Kampanyanın indirimi burada sayılmaz: o ayrıca yavaşlatır. */
  get suKullanim(): number {
    const K = SU.baraj.kullanim;
    if (!K.acik || this.suUsta) return 1;
    const istek = this.supply.su.tuketim / (this.kampanya ? 1 - SU.kampanya.tasarruf : 1);
    return Math.min(K.cok, Math.max(K.en, this.suGuc > 0 ? istek / this.suGuc : K.cok));
  }
  /** Şehirde baraj ya da yağmur suyu deposu var mı. */
  get birikintiVar(): boolean { for (const b of this.buildings.values()) if (b.service && HIZMETLER[b.service].birikinti) return true; return false; }
  /** Sızdıran boru sayısı (Not 56). */
  /** Trafik kazası olan yol kareleri (SORULAR 164). */
  get kazalar(): ReadonlySet<number> | undefined { return this.events?.kazalar; }
  get sizintiSayisi(): number { return this.events ? this.events.list.filter((e) => e.tur === 'sizinti').length : 0; }

  /** Saatlik: hava ve kullanım birikintiyi değiştirir. */
  /** Yağmuru tutan yapılar (Not 108): yağmur suyu deposu ve baraj sayısı. */
  get depoSayisi(): { depo: number; baraj: number } {
    let depo = 0, baraj = 0;
    for (const b of this.buildings.values()) { if (b.service === 'yagmurdeposu') depo++; else if (b.service === 'baraj') baraj++; }
    return { depo, baraj };
  }
  /** SORULAR 274: su yönetiminin başlayacağı tik (var olan şehre bir yıl geçiş); null = bu şehir henüz Usta Başkan olmadı. Kayıtta. */
  suGecis: number | null = null;
  /** Son su hesabı (yalnızca su yönetiminde dolu). */
  suHesabi: SuHesap | null = null;
  /** Baraj ve depoların bilinen hacmi; -1 = daha bakılmadı (yükleme). */
  private suKap = -1;
  /** Bu şehirde su yönetimi geçerli mi: Usta Başkan, bütçeli ve barajı olan çağ. */
  get suUstaMi(): boolean {
    return SU_YONETIM.acik && this.zincirZor && this.mode === 'simulasyon' && hizmetVar('baraj', this.cag, this.map);
  }
  /** Geçiş yılı da bitti: yeni su hesabı çalışıyor. */
  get suUsta(): boolean { return this.suUstaMi && this.suGecis !== null && this.tick >= this.suGecis; }
  /** Su tesisleri; `calisan`: arızalı olanlar sayılmaz. */
  suTesis(calisan = false): SuTesis {
    const t: SuTesis = { kule: 0, aritma: 0, baraj: 0, depo: 0 };
    for (const [key, b] of this.buildings) {
      if (!b.service || (calisan && this.events?.broken(key))) continue;
      if (b.service === 'sukulesi') t.kule++;
      else if (b.service === 'aritma') t.aritma++;
      else if (b.service === 'baraj') t.baraj++;
      else if (b.service === 'yagmurdeposu') t.depo++;
    }
    return t;
  }
  /** Su kısıntısı (SORULAR 274, 3. adım): oyuncunun seçtiği basamak; yalnızca su yönetiminde işler. Kayıtta. */
  private suKis: 0 | 1 | 2 = 0;
  get suKisinti(): 0 | 1 | 2 { return SU_YONETIM.tahmin.acik && this.suUsta ? this.suKis : 0; }
  suKisintiSec(k: 0 | 1 | 2): boolean {
    if (!this.suUsta || k === this.suKis) return false;
    this.suKis = k;
    this.updateStats();
    return true;
  }
  /** Kampanya, sızıntı ve kısıntı olmadan şehrin su kullanımı (baraj ihtiyacı bununla bulunur). */
  suIstek = 0;
  /** Son “baraj yeri ayır” haberinin tiki; -1 = hiç. Kayıtta. */
  private suHaber = -1;
  /** Günde bir bakılır, haber en çok yılda bir. */
  private barajHaber(): void {
    const T = SU_YONETIM.tahmin;
    if (!T.acik || !this.suUstaMi || this.suGecis === null || Math.floor(this.hour) !== 10) return;
    if (this.suHaber >= 0 && this.tick - this.suHaber < T.haberSaat * TICKS_PER_HOUR) return;
    if (!this.isUnlocked('hizmet', 'baraj') || sehirBarajGerek(this) <= this.depoSayisi.baraj) return;
    this.suHaber = this.tick;
    const yer = barajYeri(this);
    this.events.news.push({ text: yer ? SU_YONETIM_METIN.haberBaraj : SU_YONETIM_METIN.haberBarajYok, i: yer ? yer[0] + 1 : -1, j: yer ? yer[1] + 1 : -1 });
  }
  /** Su için kurulması işe yarayan yapı. */
  suOner(): SuOneri { return suOneri(this.suTesis(), (id) => this.isUnlocked('hizmet', id)); }
  /** Saatlik: geçiş yılını başlat ve bitir (haber verir). Küçük şehirde hemen başlar. */
  private suGecisSaat(): void {
    if (!this.suUstaMi) return;
    const G = SU_YONETIM.gecis;
    if (this.suGecis === null) {
      const kucuk = this.population < G.nufus;
      this.suGecis = kucuk ? this.tick : this.tick + G.saat * TICKS_PER_HOUR;
      if (!kucuk) this.events.news.push({ text: SU_YONETIM_METIN.haberGecis, i: -1, j: -1 });
    } else if (this.tick === this.suGecis) this.events.news.push({ text: SU_YONETIM_METIN.haberBasladi, i: -1, j: -1 });
  }
  /** SORULAR 293: elektrik mevsiminin başlayacağı tik (var olan şehre bir yıl geçiş); null = daha gerçek ekonomiye geçmedi. Kayıtta. */
  elkGecis: number | null = null;
  /** Güneş yazın, rüzgâr kışın çok üretiyor mu. */
  get elektrikUsta(): boolean { return ELEKTRIK_MEVSIM.acik && this.ekoUsta && this.elkGecis !== null && this.tick >= this.elkGecis; }
  /** Saatlik: geçiş yılını başlatır ve bitirir (haber verir). Küçük şehirde hemen başlar. */
  private elkGecisSaat(): void {
    if (!ELEKTRIK_MEVSIM.acik || !this.ekoUsta) return;
    const G = ELEKTRIK_MEVSIM.gecis;
    if (this.elkGecis === null) {
      const kucuk = this.population < G.nufus;
      this.elkGecis = kucuk ? this.tick : this.tick + G.saat * TICKS_PER_HOUR;
      if (!kucuk) this.events.news.push({ text: ELEKTRIK_METIN.haberGecis, i: -1, j: -1 });
    } else if (this.tick === this.elkGecis) this.events.news.push({ text: ELEKTRIK_METIN.haberBasladi, i: -1, j: -1 });
  }
  private ormanOnbellek = { tick: -1, pay: 0 };
  /** Orman payı (Not 117): ağaçlı kara karelerinin kara karelerine oranı (saatte bir hesaplanır). */
  get ormanPayi(): number {
    const o = this.ormanOnbellek, saat = Math.floor(this.tick / TICKS_PER_HOUR);
    if (o.tick === saat) return o.pay;
    const t = this.terrain, N = this.size, agac = new Uint8Array(N * N);
    for (const tr of t.trees) agac[Math.floor(tr.z) * N + Math.floor(tr.x)] = 1;
    let kara = 0, dolu = 0;
    for (let k = 0; k < N * N; k++) if (t.tiles[k] !== Tile.Water) { kara++; dolu += agac[k]; }
    o.tick = saat; o.pay = kara ? dolu / kara : 0;
    return o.pay;
  }
  /** Saatlik baraj değişimi (Not 57, 108, 117). */
  barajDegisim(): number {
    if (this.suUsta) {
      if (!this.suHesabi) this.updateStats();
      return suDegisim({ baraj: this.depoSayisi.baraj, toplama: this.hava.tur === 'yagmur' ? depoToplama(this) : 0 }, this.suHesabi!, this.baraj, this.hava.tur, this.ormanPayi >= SU.orman.esik, this.ay);
    }
    const B = SU.baraj, h = this.hava, O = SU.orman, D = SU.depo;
    const orman = this.ormanPayi >= O.esik;
    let d = h.tur === 'yagmur' ? B.yagmur : h.tur === 'kar' ? B.kar : this.kurak ? B.kurak : B.normal;
    if (h.tur === 'yagmur') {
      const { depo, baraj } = this.depoSayisi;
      d += Math.min(D.enCokEk, depo * D.yagmurEk + baraj * D.barajEk) + (orman ? O.yagmurEk : 0);
    }
    if (d < 0 && this.kurak && orman) d *= O.kurakCarpan;
    if (d < 0 && this.kampanya) d *= B.kampanya;
    if (d < 0) d *= this.suKullanim;
    return d;
  }
  private ormanOgutYil = -1;
  /** Göl doldu haberi verildi; göl çekilince yeniden kurulur (kayda yazılmaz: yüklemede tekrar söylenmez). */
  private golDolduDendi = true;
  private barajSaat(): void {
    const B = SU.baraj, onceki = this.baraj;
    const d = this.barajDegisim();
    this.baraj = Math.min(1, Math.max(this.suUsta ? 0 : B.en, this.baraj + d));
    const gol = GOL.canli.acik ? [...this.buildings.values()].find((b) => b.gol) : undefined, C = GOL.canli;
    if (onceki >= B.uyari && this.baraj < B.uyari && this.birikintiVar) {
      this.events.news.push(gol ? { text: SU_METIN.haberGolAz, i: gol.i + 1, j: gol.j + 1 } : { text: SU_METIN.haberBaraj, i: -1, j: -1 });
    }
    if (this.baraj < C.kur) this.golDolduDendi = false;
    else if (!this.golDolduDendi && this.baraj >= C.dolu) {
      this.golDolduDendi = true;
      if (gol) this.events.news.push({ text: SU_METIN.haberGolDolu, i: gol.i + 1, j: gol.j + 1 });
    }
  }

  /** Saatlik: kuraklık başlayınca ve bitince haber. */
  private suSaat(): void {
    this.suGecisSaat();
    this.elkGecisSaat();
    this.barajSaat();
    this.barajHaber();
    const k = this.kurak;
    if (k !== this.kurakDuyuruldu) {
      this.kurakDuyuruldu = k;
      this.events.news.push({ text: k ? SU_METIN.haberKurak : SU_METIN.haberKurakBitti, i: -1, j: -1 });
      // Not 117: kurak yazda orman çok azsa yılda bir öğüt
      if (k && this.ormanPayi < SU.orman.az && this.ormanOgutYil !== this.year) {
        this.ormanOgutYil = this.year;
        this.events.news.push({ text: SU_METIN.haberOrman, i: -1, j: -1 });
      }
    }
  }

  // ---------- Ambar ve kış (Not 114, 3. aşama) ----------

  /** Kış ayı mı: tarlalar dinlenir. */
  get kis(): boolean {
    return KOY.kisAylar.includes(this.ay);
  }

  /** Tarım ürününe kış çarpanı. */
  get kisCarpan(): number {
    return this.kis ? KOY.kisVerim : 1;
  }

  /** Biçerdöver açık mı (Tarladan sofraya dersi bitince). */
  get bicerdover(): boolean {
    return this.akademi.has(KOY.bicerdoverDers);
  }

  /** Hasat ayı ve biçerdöver var: tarlalar bol buğday verir. */
  get hasat(): boolean {
    return this.bicerdover && this.ay === KOY.hasatAy;
  }

  /** Çalışan (yola bağlı, bozuk olmayan) ambar sayısı. */
  ambarSayisi(): number {
    let n = 0;
    for (const [key, b] of this.buildings) if (b.service === 'ambar' && this.serviceConnected(b) && !this.events?.broken(key)) n++;
    return n;
  }

  /** Ambarların toplam yeri. */
  get ambarKapasite(): number {
    return this.ambarSayisi() * KOY.ambarKapasite;
  }

  /** Ambarın doluluğu: 0 boş, 1 yarım, 2 dolu (dokununca söylenir). */
  ambarDurum(): 0 | 1 | 2 {
    const cap = this.ambarKapasite;
    if (!cap || this.ambarStok < cap * 0.05) return 0;
    return this.ambarStok >= cap * 0.9 ? 2 : 1;
  }

  /**
   * Saatlik: kışın dışında artan buğday ambara girer (yer kadar), kışın eksik buğday ambardan gelir.
   * Kışın başında ve sonunda haber verilir. Yüklemeden sonraki ilk saat yalnızca durumu öğrenir.
   */
  private ambarSaat(): void {
    const cap = this.ambarKapasite, ihtiyac = this.gida.ihtiyac, uretim = this.gidaHam, kis = this.kis;
    this.ambarStok = Math.min(this.ambarStok, cap);
    if (!cap) this.ambarDestek = 0;
    else if (!kis) {
      this.ambarDestek = 0;
      this.ambarStok = Math.min(cap, this.ambarStok + Math.max(0, uretim - ihtiyac) / 24);
    } else {
      const al = Math.min(this.ambarStok, Math.max(0, ihtiyac - uretim) / 24);
      this.ambarStok -= al;
      this.ambarDestek = al * 24;
      if (cap && this.ambarStok <= 0 && al === 0 && ihtiyac > uretim && !this.ambarBittiDuyuruldu && this.kisDuyuruldu === true) {
        this.ambarBittiDuyuruldu = true;
        this.events.news.push({ text: KOY_METIN.ambarBitti, i: -1, j: -1 });
      }
    }
    if (this.kisDuyuruldu === null) { this.kisDuyuruldu = kis; return; }
    if (kis === this.kisDuyuruldu) return;
    this.kisDuyuruldu = kis;
    this.ambarBittiDuyuruldu = false;
    if (!this.serviceCount('tarla')) return;
    this.events.news.push({ text: kis ? (cap && this.ambarStok > 0 ? KOY_METIN.kisAmbar : KOY_METIN.kisAmbarsiz) : KOY_METIN.kisBitti, i: -1, j: -1 });
  }

  /** Saatlik: hasat başlayınca ve bitince haber (yüklemeden sonraki ilk saat yalnızca durumu öğrenir). */
  private hasatSaat(): void {
    const h = this.hasat;
    if (this.hasatDuyuruldu === null) { this.hasatDuyuruldu = h; return; }
    if (h === this.hasatDuyuruldu) return;
    this.hasatDuyuruldu = h;
    if (this.serviceCount('tarla')) this.events.news.push({ text: h ? KOY_METIN.hasat : KOY_METIN.hasatBitti, i: -1, j: -1 });
  }

  /** Şehrin adını değiştir (boş: oyunun adı). */
  setAd(ad: string): void {
    this.ad = ad.replace(/\s+/g, ' ').trim().slice(0, SEHIR_ADI_UZUNLUK);
  }

  /** Kaçıncı gün (1'den başlar). */
  get day(): number {
    return Math.floor(this.tick / TICKS_PER_SECOND / GUN.saniye + GUN.baslangicSaat / 24) + 1;
  }

  // ---------- Kayıt ----------

  /** Şehrin kaydı. Yoldaki araçlar kaydedilmez; yüklenince yeniden çıkarlar. */
  toSave(): SaveData {
    const t = this.terrain;
    const treeTiles = new Array<boolean>(this.size * this.size).fill(false);
    for (const tr of t.trees) treeTiles[Math.floor(tr.z) * this.size + Math.floor(tr.x)] = true;
    return {
      v: SAVE_VERSION, seed: this.seed, map: this.map, size: this.size,
      tick: this.tick, nextId: this.nextId, rng: this.rng.state,
      mode: this.mode, ...(this.durakGoren ? { durakKart: this.durakGoren } : {}), ...(this.duran ? { duran: this.duran } : {}), ...(this.yardim ? { yardim: this.yardim } : {}), ...(this.ticaret.bekle || this.ticaret.stok >= 1 || this.ticaret.al.ekmek || this.ticaret.al.mal ? { ticaret: ticaretKayit(this.ticaret) } : {}), ...(this.tesvik || this.tesvikSon ? { tesvik: [this.tesvik && tesvikKayit(this.tesvik), this.tesvikSon && tesvikKayit(this.tesvikSon)] } : {}), ...(this.destek.yardim || this.destek.sonraki || this.destek.teklif ? { destekEko: destekKayit(this.destek) } : {}), ...(this.birikim.tutar > 0 ? { birikim: [this.birikim.tutar, this.birikim.taban] } : {}), ...(this.yaris ? { yaris: yarisKayit(this.yaris) } : {}), ...((a) => (a ? { arsa: a } : {}))(arsaKayit(this.arsaYil, this.arsaSay, this.arsaSon, this.arsalar)), ...(KARNE.acik && karneKayit(this.karne) ? { karne: karneKayit(this.karne) } : {}), ...(this.hibe.n || this.hibe.destek ? { hibe: [this.hibe.maske, this.hibe.n, this.hibe.destek ? 1 : 0] } : {}), ...(this.ekoBasit || this.ekoBas !== null ? { eko: [this.ekoBasit ? 1 : 0, this.ekoBas] as [number, number | null] } : {}), ...(this.cag !== 'gunumuz' ? { cag: this.cag } : {}), ...(this.ad ? { ad: this.ad } : {}), ...(this.koyGorevSonra > this.tick ? { koyGorev: this.koyGorevSonra } : {}), ...(this.cagGun !== 1 ? { cagGun: this.cagGun } : {}), ...(this.kampanyaSonra || this.suDostu ? { su: [this.kampanyaBitis, this.kampanyaSonra, this.suDostu] } : {}), ...(this.takimlar.size ? { takim: takimKayit(this.takimlar) } : {}), ...(this.takimNese > this.tick ? { takimNese: this.takimNese } : {}), ...(this.vapurDur >= 0 ? { vapurDur: this.vapurDur } : {}), ...(this.suSecilen ? { suBasan: { b: this.suBas, y: this.suSecilen.map((y) => y.kareler), k: [...this.suKapali], n: this.suKalan, ...(this.suKum.size ? { q: [...this.suKum] } : {}) } } : {}), ...((this.gulBas >= 0 || this.gulAriza.size || this.gulVurdu >= 0) && [...this.buildings.values()].some((b) => b.service === 'ruzgar') ? { gul: [this.gulBas, this.gulIstek ? 1 : 0, [...this.gulBagli], [...this.gulAriza], this.gulVurdu] as [number, 0 | 1, number[], [number, number][], number] } : {}), ...(this.islakBitis > this.tick ? { islak: this.islakBitis } : {}), ...(this.sarsintiGordu ? { sarsinti: 1 as const } : {}), ...(this.hazirlikBitis > this.tick ? { hazirlik: this.hazirlikBitis } : {}), ...(this.destekSayi ? { destek: [this.destekYil, this.destekSayi, this.destekGun] } : {}), ...(this.otobusSayi !== null ? { otobusSayi: this.otobusSayi } : {}), ...(this.kredi ? { kredi: [this.kredi.tur, this.kredi.kalan, this.kredi.saat, ...(this.kredi.kosul ? [this.kredi.kosul.tutar, this.kredi.kosul.ay, this.kredi.kosul.oran, this.kredi.kosul.taksit] : [])] as [string, ...number[]] } : {}), ...(this.gunSonra || this.yolcuDostu ? { toplu: [this.gunBitis, this.gunSonra, this.yolcuDostu] } : {}), money: Math.round(this.money), tax: this.tax, rekor: this.rekor, gorev: this.missions.index, ...(this.missions.intros.size ? { tanitim: [...this.missions.intros] } : {}), ...(this.rozetler.size ? { rozet: [...this.rozetler] } : {}), ...(this.akademi.size ? { akademi: [...this.akademi] } : {}), ...([...this.rozetKat.values()].some((k) => k > 1) ? { rozetKat: [...this.rozetKat].filter(([, k]) => k > 1) } : {}), ...(this.hayvanDostu ? { hayvan: this.hayvanDostu } : {}), ...(this.gemiHaber.ilk || this.gemiHaber.liman ? { gemi: [this.gemiHaber.ilk ? 1 : 0, this.gemiHaber.liman ? 1 : 0] } : {}), ...(this.ucusHaber ? { ucus: 1 as const } : {}), ...(this.iyiKomsu ? { komsu: this.iyiKomsu } : {}), ...(this.komsular.size ? { komsular: komsuKayit(this.komsular) } : {}), ...(this.gunluk ? { gunluk: this.gunluk } : {}), ...((this.mode !== 'serbest' || this.duran === 1) && (this.butce.gecmis.length || Object.keys(this.butce.acik.k).length) ? { butce: defterKayit(this.butce) } : {}), ...(this.gonullu ? { gonullu: this.gonullu } : {}), ...(uzayKayit(this.uzay) ? { uzay: uzayKayit(this.uzay)! } : {}), ...(this.dugunGun >= 0 ? { dugun: this.dugunGun } : {}), ...(this.yaprakTemiz.size ? { yaprak: [...this.yaprakTemiz].filter(([, g]) => this.day - g < MEVSIM_IZI.temizGun) } : {}), ...(this.kamyonetKayit().length ? { kamyonet: this.kamyonetKayit() } : {}), ...(this.oylama || this.sonrakiOylama || this.oylamaYapildi ? { oylama: { o: this.oylama, sonraki: this.sonrakiOylama, yapildi: this.oylamaYapildi, ...(this.sonOyMahalle ? { son: this.sonOyMahalle } : {}) } } : {}), ...(this.baraj !== SU.baraj.baslangic ? { baraj: Math.round(this.baraj * 1000) / 1000 } : {}), ...(this.suGecis !== null ? { suGecis: this.suGecis } : {}), ...(this.elkGecis !== null ? { elkGecis: this.elkGecis } : {}), ...(this.gelis && this.rekor < KASABA.bitis ? { gelis: [Math.round(this.gelis.hak * 100) / 100, this.gelis.ay, this.gelis.geldi] as [number, number, number] } : {}), ...(this.suKis || this.suHaber >= 0 ? { suYon: [this.suKis, this.suHaber] as [number, number] } : {}), ...(this.missions.solved ? { sorun: this.missions.solved } : {}), ...(this.missions.son.length ? { gorevSon: this.missions.son } : {}), ...this.istekKayit(), olay: this.events.kayit(),
      heights: bytesToB64(new Uint8Array(t.heights.buffer, t.heights.byteOffset, t.heights.byteLength)),
      tiles: bytesToB64(t.tiles),
      trees: bytesToB64(packBits(treeTiles)),
      roads: bytesToB64(this.roads),
      zones: bytesToB64(this.zones),
      junctions: bytesToB64(this.junctions),
      paths: bytesToB64(this.paths),
      ...(this.decor.some((x) => x) ? { decor: bytesToB64(this.decor) } : {}),
      ...(this.ground.some((x) => x) ? { ground: bytesToB64(this.ground) } : {}),
      ...(this.crossings.some((x) => x) ? { crossings: bytesToB64(this.crossings) } : {}),
      ...(this.tunnels.some((x) => x) ? { tunnels: bytesToB64(this.tunnels) } : {}),
      ...(this.viaduct.some((x) => x) ? { viaduct: bytesToB64(this.viaduct) } : {}),
      ...(this.bikes.some((x) => x) ? { bikes: bytesToB64(this.bikes) } : {}),
      ...(this.tekYon.some((x, k) => x && this.roads[k]) ? { tekYon: bytesToB64(this.tekYon.map((x, k) => (this.roads[k] ? x : 0))) } : {}),
      ...(this.katliDuz.some((x, k) => x && this.junctions[k] === Junction.Katli) ? { katliDuz: bytesToB64(this.katliDuz.map((x, k) => (this.junctions[k] === Junction.Katli ? x : 0))) } : {}),
      ...(this.acilirHaber ? { acilirHaber: 1 as const } : {}),
      ...(this.kopruTur.some((x, k) => x && this.roads[k]) ? { kopru: bytesToB64(this.kopruTur.map((x, k) => (this.roads[k] ? x : 0))) } : {}),
      ...(this.lamps.some((x) => x) ? { lamps: bytesToB64(this.lamps) } : {}),
      ...(this.setler.some((x) => x) ? { setler: bytesToB64(this.setler) } : {}),
      ...((pk) => (pk ? { plan: pk } : {}))(this.plan.kayit(bytesToB64)),
      ...(this.ambarStok > 0 ? { ambar: Math.round(this.ambarStok) } : {}),
      ...(this.otobus.some((x) => x) ? { otobus: this.otobusDuraklari() } : {}),
      ...(this.yayaUst.some((x) => x) ? { yayaUst: this.yayaUstleri() } : {}),
      ...(this.yayaUst.includes(2) ? { asansor: this.yayaUstleri().filter((k) => this.yayaUst[k] === 2) } : {}),
      ...(this.gise.some((x) => x) || this.giseHaber || this.giseKademe !== GISE.varsayilan ? { gise: { k: bytesToB64(this.gise), u: this.giseKademe, h: this.giseHaber ? 1 as const : 0 as const } } : {}),
      ...(this.density.some((x) => x) ? { density: bytesToB64(this.density) } : {}),
      ...(this.decorRot.some((x) => x) ? { decorRot: bytesToB64(this.decorRot) } : {}),
      ...(this.decorN.some((x) => x > 1) ? { decorN: bytesToB64(this.decorN) } : {}),
      ...(this.ek.some((x) => x) ? { ek: bytesToB64(this.ek), ekRot: bytesToB64(this.ekRot) } : {}),
      ...(t.streams.some((x) => x) ? { streams: bytesToB64(t.streams) } : {}),
      ...(t.paint?.some((x) => x) ? { paint: bytesToB64(t.paint) } : {}),
      ...(t.paintFine?.some((x) => x) ? { paintFine: bytesToB64(t.paintFine) } : {}),
      ...(this.rails.some((x) => x) ? { rails: bytesToB64(this.rails), stops: bytesToB64(this.stops) } : {}),
      ...(this.metro.some((x) => x) ? { metro: bytesToB64(this.metro), metroStops: bytesToB64(this.metroStops) } : {}),
      ...(this.cables.length ? { cables: this.cables.map(([a, b]) => [a, b] as [number, number]) } : {}),
      ...(this.vapurlar.length ? { vapur: this.vapurlar.map(([a, b]) => [a, b] as [number, number]) } : {}),
      ...(this.pistes.length ? { pistes: this.pistes.map((p) => [...p]) } : {}),
      ...(this.map === 'ozel' || this.treesEdited ? { treeList: t.trees.flatMap((tr) => [Math.round(tr.x * 100), Math.round(tr.z * 100), tr.kind, Math.round(tr.scale * 100), Math.round(tr.rot * 100)]) } : {}),
      ...((l) => (l.length ? { goller: l.map((b) => [b.id, b.gol!] as [number, BarajGol]) } : {}))([...this.buildings.values()].filter((b) => b.gol)),
      buildings: [...this.buildings.values()].map((b) => [b.id, b.i, b.j, b.zone, b.level, b.facing, b.variant, b.bornTick, b.w ?? 1, b.d ?? 1, b.service ?? '', b.turned ? 1 : 0, b.cag ?? '', ...(b.renk ? [b.kutlandi ?? 0, b.renk] : b.kutlandi ? [b.kutlandi] : [])]),
    };
  }

  /** Kayıttan şehri kur. Arazi tohumdan üretilir, sonra oyuncunun değişiklikleri uygulanır. */
  static fromSave(ham: SaveData): World {
    if (!(ham.v >= 1 && ham.v <= SAVE_VERSION)) throw new Error(`Kayıt sürümü desteklenmiyor: ${ham.v}`);
    const d = kayitOnar(ham);
    const w = new World(d.seed, d.size, { map: d.map });
    const t = w.terrain;
    t.heights.set(new Float32Array(b64ToBytes(d.heights).buffer));
    t.tiles.set(b64ToBytes(d.tiles));
    if (d.treeList) {
      w.treesEdited = w.map !== 'ozel';
      // Çizilmiş harita: ağaçlar tek tek saklı
      const L = d.treeList;
      t.trees = [];
      for (let k = 0; k + 4 < L.length; k += 5) t.trees.push({ x: L[k] / 100, z: L[k + 1] / 100, kind: L[k + 2] as 0 | 1, scale: L[k + 3] / 100, rot: L[k + 4] / 100 });
    } else {
      const trees = b64ToBytes(d.trees);
      t.trees = t.trees.filter((tr) => bit(trees, Math.floor(tr.z) * w.size + Math.floor(tr.x)));
    }
    w.roads.set(b64ToBytes(d.roads));
    w.zones.set(b64ToBytes(d.zones));
    w.junctions.set(b64ToBytes(d.junctions));
    if (d.paths) w.paths.set(b64ToBytes(d.paths)); // v1 kayıtlarda patika yok
    if (d.decor) w.decor.set(b64ToBytes(d.decor)); // v5: süsler
    if (d.ground) w.ground.set(b64ToBytes(d.ground));
    if (d.crossings) w.crossings.set(b64ToBytes(d.crossings));
    if (d.tunnels) w.tunnels.set(b64ToBytes(d.tunnels));
    if (d.viaduct) w.viaduct.set(b64ToBytes(d.viaduct));
    if (d.bikes) w.bikes.set(b64ToBytes(d.bikes));
    if (d.tekYon) w.tekYon.set(b64ToBytes(d.tekYon));
    if (d.katliDuz) w.katliDuz.set(b64ToBytes(d.katliDuz));
    if (d.kopru) w.kopruTur.set(b64ToBytes(d.kopru));
    if (d.acilirHaber) w.acilirHaber = true;
    if (d.lamps) w.lamps.set(b64ToBytes(d.lamps));
    if (d.setler) w.setler.set(b64ToBytes(d.setler));
    if (d.plan) w.plan.yukle(d.plan, b64ToBytes);
    if (d.ambar) w.ambarStok = d.ambar;
    if (d.yayaUst && YAYA_UST.acik) {
      for (const k of d.yayaUst) w.yayaUst[k] = 1;
      if (YAYA_UST.asansor.acik) for (const k of d.asansor ?? []) if (w.yayaUst[k]) w.yayaUst[k] = 2;
    }
    if (d.gise) { w.gise.set(b64ToBytes(d.gise.k)); w.giseKademe = d.gise.u; w.giseHaber = !!d.gise.h; }
    if (d.otobus) for (const k of d.otobus) w.otobus[k] = 1;
    if (d.density) w.density.set(b64ToBytes(d.density));
    if (d.decorRot) w.decorRot.set(b64ToBytes(d.decorRot));
    if (d.decorN) w.decorN.set(b64ToBytes(d.decorN));
    if (d.ek) w.ek.set(b64ToBytes(d.ek));
    if (d.ekRot) w.ekRot.set(b64ToBytes(d.ekRot));
    w.yerleriAc();
    if (d.streams) t.streams.set(b64ToBytes(d.streams));
    if (d.paint) t.paint = b64ToBytes(d.paint);
    if (d.paintFine) t.paintFine = b64ToBytes(d.paintFine); // yoksa kare boyasından genişletilir (fineView)
    // Eski kayıtlar: yüksek ama düz kayalık kare artık çayır (yayla kuralı, 2026-12-10)
    for (let j = 0; j < t.size; j++) for (let i = 0; i < t.size; i++) {
      const k = j * t.size + i;
      if (t.tiles[k] === Tile.Rock && !t.paint?.[k] && tileSlope(t, i, j) <= MAX_BUILD_SLOPE) t.tiles[k] = classifyTile(t, i, j, false);
    }
    if (d.rails) w.rails.set(b64ToBytes(d.rails));
    if (d.stops) w.stops.set(b64ToBytes(d.stops));
    if (d.metro) w.metro.set(b64ToBytes(d.metro));
    if (d.metroStops) w.metroStops.set(b64ToBytes(d.metroStops));
    if (d.cables) { w.cables = d.cables.map(([a, b]) => [a, b]); w.rebuildCableEnds(); }
    if (d.vapur) { w.vapurlar = d.vapur.map(([a, b]) => [a, b]); w.vapurYenile(); }
    if (d.pistes) { w.pistes = d.pistes.map((p) => [...p]); w.rebuildPisteAt(); }
    for (const row of d.buildings) {
      const [id, i, j, zone, level, facing, variant, bornTick, bw = 1, bd = 1] = row as number[];
      const b: Building = { id, i, j, zone: zone as 0 | 1 | 2 | 3, level: level as 1 | 2 | 3, facing, variant, bornTick };
      if (bw > 1 || bd > 1) { b.w = bw; b.d = bd; }
      if (row[10]) b.service = row[10] as unknown as HizmetId;
      if (row[11]) b.turned = true;
      if (row[12]) b.cag = row[12] as Cag;
      if (row[13]) b.kutlandi = Number(row[13]) === 2 ? 2 : 1;
      if (row[14] && BINA_RENK[Number(row[14]) - 1]) b.renk = Number(row[14]);
      const gol = d.goller?.find((x) => x[0] === id)?.[1];
      if (gol) { b.gol = gol; golIsaretle(t, gol, gol.L); }
      w.buildings.set(w.idx(i, j), b);
    }
    w.tick = d.tick;
    w.nextId = d.nextId;
    w.mode = d.mode ?? 'serbest';
    w.duran = d.duran === 1 || d.duran === 2 ? d.duran : 0;
    if (d.yardim === 'arcade' || d.yardim === 'sim') w.yardimSec(d.yardim);
    w.cag = d.cag ?? 'gunumuz';
    w.ad = typeof d.ad === 'string' ? d.ad.slice(0, SEHIR_ADI_UZUNLUK) : '';
    w.cagGun = d.cagGun ?? 1;
    if (Array.isArray(d.toplu)) [w.gunBitis, w.gunSonra, w.yolcuDostu] = [0, 1, 2].map((k) => Number(d.toplu![k]) || 0);
    w.koyGorevSonra = Number(d.koyGorev) || 0;
    if (Array.isArray(d.su)) [w.kampanyaBitis, w.kampanyaSonra, w.suDostu] = d.su.map((n) => Number(n) || 0);
    w.money = d.money ?? EKONOMI.baslangic;
    w.tax = d.tax ?? 1;
    w.rekor = d.rekor ?? 0;
    w.rng.state = d.rng;
    w.roadCount = w.roads.reduce((n, r) => n + (r ? 1 : 0), 0);
    w.zonedDirty = true;
    // SORULAR 158: eski (dönüşe açık) katlı kavşak, yan bağlantısı varsa dönüşe kapanır; yoksa şehir bölünmesin diye açık kalır
    for (let k = 0; k < w.junctions.length; k++) {
      if (w.junctions[k] !== Junction.Katli || w.viaduct[k] || w.katliDuz[k]) continue;
      w.katliDuz[k] = 1;
      if (w.katliDonusYok(k)) w.katliDuz[k] = 0;
    }
    for (const k of Object.keys(w.version) as (keyof typeof w.version)[]) w.version[k]++;
    if (typeof d.suGecis === 'number') w.suGecis = d.suGecis;
    if (typeof d.elkGecis === 'number') w.elkGecis = d.elkGecis;
    w.durakGoren = Math.max(0, Math.floor(Number(d.durakKart) || 0));
    if (Array.isArray(d.gelis) && d.gelis.length === 3 && d.gelis.every(Number.isFinite)) w.gelis = { hak: d.gelis[0], ay: d.gelis[1], geldi: d.gelis[2] };
    w.hibe = hibeYukle(d.hibe);
    if (KARNE.acik) w.karne = karneYukle(d.karne);
    if (YARIS.acik) w.yaris = yarisYukle(d.yaris);
    w.ticaret = ticaretYukle(d.ticaret);
    w.birikim = birikimYukle(d.birikim);
    w.destek = destekYukle(d.destekEko);
    w.arsaDoldur(arsaYukle(d.arsa, w.size));
    w.tesvik = tesvikYukle(d.tesvik?.[0]); w.tesvikSon = tesvikYukle(d.tesvik?.[1]);
    if (Array.isArray(d.eko)) { w.ekoBasit = d.eko[0] === 1; w.ekoBas = typeof d.eko[1] === 'number' ? d.eko[1] : null; }
    if (Array.isArray(d.suYon)) { w.suKis = d.suYon[0] === 1 || d.suYon[0] === 2 ? d.suYon[0] : 0; w.suHaber = typeof d.suYon[1] === 'number' ? d.suYon[1] : -1; }
    if (typeof d.baraj === 'number') w.baraj = Math.min(1, Math.max(w.suUsta ? 0 : SU.baraj.en, d.baraj));
    w.updateStats();
    // v5'te 9. sıraya süs görevi eklendi: eski kayıt aynı görevde kalsın
    for (const id of d.tanitim ?? []) w.missions.intros.add(id);
    w.hayvanDostu = Number(d.hayvan) || 0;
    if (Array.isArray(d.gemi)) w.gemiHaber = { ilk: !!d.gemi[0], liman: !!d.gemi[1] };
    w.ucusHaber = !!d.ucus;
    w.iyiKomsu = Number(d.komsu) || 0;
    w.komsular = komsuYukle(d.komsular);
    w.gunluk = gunlukYukle(d.gunluk);
    w.butce = defterYukle(d.butce, w.ay);
    if (w.mode !== 'serbest' || w.duran === 1) w.kredi = krediYukle(d.kredi);
    if (Array.isArray(d.destek)) [w.destekYil, w.destekSayi, w.destekGun] = [0, 1, 2].map((k) => Number(d.destek![k]) || 0);
    w.uzay = uzayYukle(d.uzay);
    w.takimlar = takimYukle(d.takim); w.takimNese = Number(d.takimNese) || 0;
    w.vapurDur = Number(d.vapurDur ?? -1); w.islakBitis = Number(d.islak) || 0; w.sarsintiGordu = !!d.sarsinti; w.hazirlikBitis = Number(d.hazirlik) || 0;
    if (Array.isArray(d.gul)) { w.gulBas = d.gul[0]; w.gulIstek = d.gul[1] === 1; w.gulBagli = new Set(d.gul[2]); w.gulAriza = new Map(d.gul[3]); w.gulVurdu = d.gul[4]; }
    if (d.suBasan) { w.suBas = Number(d.suBasan.b); w.suSecilen = d.suBasan.y.map((l) => ({ no: l[0], kareler: [...l] })); w.suKapali = new Set(d.suBasan.k); w.suKalan = d.suBasan.n.map(([a, b]) => [a, b]); w.suKum = new Map(d.suBasan.q ?? []); }
    w.gonullu = Number(d.gonullu) || 0;
    if (typeof d.dugun === 'number') w.dugunGun = d.dugun;
    if (Array.isArray(d.yaprak)) for (const [k, g] of d.yaprak) w.yaprakTemiz.set(k, g);
    if (typeof d.otobusSayi === 'number' && d.otobusSayi >= 1) w.otobusSayi = Math.floor(d.otobusSayi);
    if (Array.isArray(d.kamyonet)) for (const [k, n] of d.kamyonet) w.kamyonet.set(Number(k), Number(n));
    if (d.oylama) { w.oylama = d.oylama.o ?? null; w.sonrakiOylama = Number(d.oylama.sonraki) || 0; w.oylamaYapildi = Number(d.oylama.yapildi) || 0; w.sonOyMahalle = Number(d.oylama.son) || 0; }
    for (const id of d.akademi ?? []) w.akademi.add(String(id));
    for (const id of d.rozet ?? []) if (id in ROZETLER) { w.rozetler.add(id as RozetId); w.rozetKat.set(id as RozetId, 1); }
    for (const [id, k] of d.rozetKat ?? []) if (w.rozetler.has(id as RozetId)) w.rozetKat.set(id as RozetId, Math.min(ROZET_KADEME, Math.max(1, Math.round(Number(k) || 1))));
    w.missions.solved = d.sorun ?? 0;
    if (Array.isArray(d.gorevSon)) w.missions.son = d.gorevSon.map(String).slice(-MOLA.hafiza);
    if (d.istek) { w.missions.istekler = (d.istek.l ?? []).map(String); w.missions.istekSira = !!d.istek.s; w.missions.istekYarim = d.istek.d ? { ...d.istek.d } : undefined; }
    if (d.gorev !== undefined) w.missions.index = d.v < 5 && d.gorev >= 9 ? d.gorev + 1 : d.gorev;
    else w.missions.skipDone(w); // görevsiz eski kayıt: yapılmışları ödülsüz geç
    w.events.yuklendi(d.olay, w.tick);
    return w;
  }

  /** SORULAR 155: oyuncu şehrine döndü (geri almada çağrılmaz): kısa soluk, sonra görev, sonra olaylar. */
  sakinAcilis(): void {
    this.events.sakin = OLAY.sakinAcilis;
    this.missions.acilis();
  }

  idx(i: number, j: number): number {
    return j * this.size + i;
  }

  inBounds(i: number, j: number): boolean {
    return i >= 0 && j >= 0 && i < this.size && j < this.size;
  }

  isRoad(i: number, j: number): boolean {
    return this.inBounds(i, j) && this.roads[this.idx(i, j)] !== 0;
  }

  roadType(i: number, j: number): number {
    return this.inBounds(i, j) ? this.roads[this.idx(i, j)] : 0;
  }

  /** Kareyi kaplayan bina (çok kareli binalarda her karesi için aynı bina). */
  buildingAt(i: number, j: number): Building | undefined {
    if (!this.inBounds(i, j)) return undefined;
    if (this.occupantVersion !== this.version.buildings) {
      this.occupantVersion = this.version.buildings;
      this.occupant.fill(-1);
      for (const [key, b] of this.buildings)
        for (let dj = 0; dj < (b.d ?? 1); dj++) for (let di = 0; di < (b.w ?? 1); di++) this.occupant[this.idx(b.i + di, b.j + dj)] = key;
      for (const [key, b] of this.buildings) if (b.gol) { for (const k of b.gol.g) this.occupant[k] = key; for (const k of b.gol.uc) this.occupant[k] = key; }
    }
    const key = this.occupant[this.idx(i, j)];
    return key < 0 ? undefined : this.buildings.get(key);
  }

  /** Kareyi kaplayan binayı kaldır. */
  private removeBuildingAt(i: number, j: number): boolean {
    const b = this.buildingAt(i, j);
    if (!b) return false;
    this.buildings.delete(this.idx(b.i, b.j));
    this.version.buildings++;
    if (b.gol) this.golSil(b.gol);
    return true;
  }

  isPath(i: number, j: number): boolean {
    return this.inBounds(i, j) && this.paths[this.idx(i, j)] !== 0;
  }

  /** Patika yapılabilir mi? Çayır, orman, kum ve su (yaya köprüsü); yol ve bina olmayan kare. */
  canPath(i: number, j: number): boolean {
    if (this.satildi(i, j)) return false;
    if (!this.inBounds(i, j) || this.buildingAt(i, j) || this.isRoad(i, j) || this.isPath(i, j) || this.railBlocks(i, j)) return false;
    const ground = tileAt(this.terrain, i, j);
    if (ground === Tile.Rock || ground === Tile.Snow) return false;
    return ground === Tile.Water || tileSlope(this.terrain, i, j) <= MAX_ROAD_SLOPE;
  }

  placePaths(tiles: [number, number][]): number {
    if (!this.pay(this.pathCost(tiles))) return 0;
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canPath(i, j)) continue;
      this.patikaYap(this.idx(i, j));
      n++;
    }
    return n;
  }

  private patikaYap(k: number): void {
    this.paths[k] = 1;
    this.version.paths++;
    this.clearDecor(k, true);
    if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
    if (clearTrees(this.terrain, k % this.size, Math.floor(k / this.size))) this.version.trees++;
  }

  /** Kaç yöne bağlı (kavşak: 3 ya da 4). */
  roadLinks(i: number, j: number): number {
    const m = this.roadMask(i, j);
    return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
  }

  isJunction(i: number, j: number): boolean {
    return this.isRoad(i, j) && this.roadLinks(i, j) >= 3;
  }

  /** Yol bağlantı maskesi: bit 0..3 = DIRS yönlerinde yol var mı. */
  roadMask(i: number, j: number): number {
    let m = 0;
    const k = this.idx(i, j);
    DIRS.forEach(([di, dj], d) => { if (this.isRoad(i + di, j + dj) && this.stepOk(k, d & 1, this.idx(i + di, j + dj))) m |= 1 << d; });
    return m;
  }

  /** Üst geçidin ekseni (0 kuzey-güney, 1 doğu-batı); -1 değil. */
  viaAxis(k: number): number {
    return this.viaduct[k] ? (this.viaduct[k] & 3) - 1 : -1;
  }

  /** Üst geçit rampası (Not 106): geçidin ucundaki yol karesi (havada değil). Bağlı geçit karesi; değilse -1. */
  rampaOf(k: number): number {
    if (k < 0 || !this.roads[k] || this.viaduct[k]) return -1;
    const N = this.size, i = k % N, j = (k - i) / N;
    for (const [di, dj] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      if (!this.inBounds(i + di, j + dj)) continue;
      const n = this.idx(i + di, j + dj);
      if (this.viaduct[n] && this.viaAxis(n) === (dj ? 0 : 1)) return n;
    }
    return -1;
  }

  /** Bir üst geçidin bütün kareleri (havadakiler ve iki uçtaki rampa), k geçidin ya da rampasının karesi. */
  ustGecitKareleri(k: number): number[] {
    const k0 = this.viaduct[k] ? k : this.rampaOf(k);
    const axis = this.viaAxis(k0);
    if (axis < 0) return [];
    const N = this.size, [di, dj] = axis === 0 ? [0, 1] : [1, 0], out = [k0];
    for (const s of [1, -1]) {
      let i = k0 % N + di * s, j = Math.floor(k0 / N) + dj * s;
      while (this.inBounds(i, j)) {
        const n = this.idx(i, j);
        if (this.viaAxis(n) === axis) { out.push(n); i += di * s; j += dj * s; continue; }
        if (this.rampaOf(n) >= 0) out.push(n);
        break;
      }
    }
    return out;
  }

  /**
   * İki komşu yol karesi arasında geçilir mi (axis: hareketin ekseni, 0 j yönü, 1 i yönü).
   * Üst geçidin havadaki karesine yalnızca kendi ekseninde girilir; yanındaki yola sapılmaz.
   * Kesişme karesinde alttaki yol çapraz eksende geçer (kat değiştirilmez: `katliDuzMu`).
   * Tünelin içine de yalnızca kendi ekseninde girilir (SORULAR 158).
   */
  stepOk(a: number, axis: number, b: number): boolean {
    const ok = (k: number) => !this.viaduct[k] || this.viaAxis(k) === axis || (this.viaduct[k] & 4) !== 0;
    if ((this.tunnels[a] && !this.tunelGecer(a, axis)) || (this.tunnels[b] && !this.tunelGecer(b, axis))) return false;
    return ok(a) && ok(b) && tekYonGecer(this.tekYon, a, b, this.size);
  }

  /** Tünel karesinden bu eksende geçilir mi. Değer 2 + eksen; eski kayıtlarda 1: eksen komşu tünel karelerinden. */
  private tunelGecer(k: number, axis: number): boolean {
    const v = this.tunnels[k];
    if (v >= 2) return v - 2 === axis;
    const N = this.size, i = k % N, j = (k - i) / N;
    const ew = (i > 0 && !!this.tunnels[k - 1]) || (i + 1 < N && !!this.tunnels[k + 1]);
    const ns = (j > 0 && !!this.tunnels[k - N]) || (j + 1 < N && !!this.tunnels[k + N]);
    return ew === ns || (axis === 1 ? ew : ns);
  }

  /** Göbek kavşak karesi mi (araç adanın çevresinden döner, SORULAR 161). */
  gobekMi(k: number): boolean {
    return this.junctions[k] === Junction.Roundabout && this.isJunction(k % this.size, Math.floor(k / this.size));
  }

  // ---------- Tek yön (Not 90) ----------

  /** Tek yön konabilir mi: düz yol karesi (kavşak değil). */
  tekYonOk(i: number, j: number): boolean {
    return this.isRoad(i, j) && !this.isJunction(i, j);
  }

  /** Karenin yol ekseni: 1 doğu-batı, 3 kuzey-güney (yön kodunun artı yanı). */
  private yolEkseni(i: number, j: number): number {
    return this.isRoad(i - 1, j) || this.isRoad(i + 1, j) ? 1 : 3;
  }

  /** İki kavşak arasındaki düz yol parçası (bu kareden iki yöne). */
  tekYonParcasi(i: number, j: number): number[] {
    if (!this.tekYonOk(i, j)) return [];
    const ax = this.yolEkseni(i, j), di = ax === 1 ? 1 : 0, dj = ax === 1 ? 0 : 1;
    const out = [this.idx(i, j)];
    for (const s of [1, -1]) {
      let a = i + di * s, b = j + dj * s;
      while (this.tekYonOk(a, b) && this.yolEkseni(a, b) === ax) { out.push(this.idx(a, b)); a += di * s; b += dj * s; }
    }
    return out;
  }

  /**
   * Tek yön koy (Yol aracı, tür 10). Sürükleme: her kare sürükleme yönüne bakar (kavşaklar iki yön kalır).
   * Tek dokunuş: o düz parçanın yönü sırayla değişir: iki yön → bir yön → ters yön → iki yön.
   * Yeni ulaşılamaz kalan bina olursa `tekYonUyari` dolar (değişiklik yine yapılır; geri al ile döner).
   */
  placeTekYon(tiles: [number, number][]): number {
    if (!this.unlocked('yol', TEK_YON.tur)) return 0;
    const once = this.ulasilamayanlar();
    let n = 0;
    if (tiles.length === 1) {
      const [i, j] = tiles[0], parca = this.tekYonParcasi(i, j);
      if (!parca.length) return 0;
      const d = this.tekYon[parca[0]], ax = this.yolEkseni(i, j);
      const yeni = d === 0 ? ax : d === ax ? tersYon(ax) : 0;
      for (const k of parca) this.tekYon[k] = yeni;
      n = parca.length;
    } else {
      for (let q = 0; q < tiles.length; q++) {
        const [i, j] = tiles[q];
        if (!this.tekYonOk(i, j)) continue;
        const a = this.idx(...tiles[Math.max(0, q - (q + 1 < tiles.length ? 0 : 1))]);
        const b = this.idx(...tiles[q + 1 < tiles.length ? q + 1 : q]);
        const d = yonKodu(a, b, this.size);
        if (!d) continue;
        this.tekYon[this.idx(i, j)] = d;
        n++;
      }
    }
    if (!n) return 0;
    this.version.roads++;
    this.traffic.onRoadsChanged();
    const yeni = this.ulasilamayanlar().filter((b) => !once.includes(b));
    this.tekYonUyari = yeni.length ? { i: yeni[0].i, j: yeni[0].j } : null;
    return n;
  }

  /**
   * Arabanın gidip gelemediği binalar: yol erişim karesi, en çok binanın bağlı olduğu
   * güçlü bağlı yol bileşeninde değil (tek yön yüzünden yalnız gidilen ya da yalnız gelinen).
   */
  ulasilamayanlar(): Building[] {
    if (!this.tekYon.some((x) => x)) return [];
    const comp = bilesenler(this.size, this.roads, (a, b) => this.stepOk(a, Math.abs(b - a) === this.size ? 0 : 1, b));
    const erisim: [Building, number][] = [];
    const say = new Map<number, number>();
    for (const b of this.buildings.values()) {
      const k = this.roadAccess(b);
      if (k < 0 || comp[k] < 0) continue;
      erisim.push([b, comp[k]]);
      say.set(comp[k], (say.get(comp[k]) ?? 0) + 1);
    }
    let ana = -1, en = 0;
    for (const [c, m] of say) if (m > en) { en = m; ana = c; }
    return erisim.filter(([, c]) => c !== ana).map(([b]) => b);
  }

  // ---------- Komutlar ----------

  /** Bütçeli modda kilit: bu şey açıldı mı? */
  isUnlocked(kind: 'hizmet' | 'yol' | 'kavsak' | 'ray', id: HizmetId | number): boolean {
    return this.mode === 'serbest' || this.rekor >= kilitNufus(kind, id);
  }

  private unlocked(kind: 'hizmet' | 'yol' | 'kavsak' | 'ray', id: HizmetId | number): boolean {
    if (this.isUnlocked(kind, id)) return true;
    this.refused = 'kilit';
    return false;
  }

  /** Simülasyon modunda parayı öde; yetmezse hiçbir şey yapılmaz (false). Serbest modda hep true. */
  /** Bedeli öde (serbest modda bedava). Yetmezse false ve `refused = 'para'`. */
  pay(cost: number, kalem: KalemId = 'yapim'): boolean {
    if (this.mode === 'serbest' || cost <= 0) return true;
    if (this.money < cost) { this.refused = 'para'; return false; }
    this.money -= cost;
    this.harcanan += cost;
    this.ledger.gider += cost;
    defterYaz(this.butce, kalem, cost);
    return true;
  }

  /** Geri alınan işin parasını iade et. */
  refund(cost: number): void {
    if (this.mode === 'serbest' || cost <= 0) return;
    this.money += cost;
    this.harcanan -= cost;
    this.ledger.gider = Math.max(0, this.ledger.gider - cost);
    defterYaz(this.butce, 'yapim', -cost);
  }

  /** Yol çizmenin bedeli (yeni kare tam fiyat, köprü katlı; yükseltme farkı). */
  roadCost(tiles: [number, number][], type: number = RoadType.Sokak, kopru = 0): number {
    let c = 0;
    for (const [i, j] of tiles) {
      const su = tileAt(this.terrain, i, j) === Tile.Water;
      const bridge = su ? EKONOMI.kopruCarpani * (KOPRU_TUR[kopru as KopruTur] ?? KOPRU_TUR[0]).carpan : 1;
      if (this.kopruDegisir(i, j, type, kopru)) { c += EKONOMI.yol[type] * bridge; continue; } // köprü yeniden yapılır
      if (!this.canRoad(i, j, type)) continue;
      const old = this.roads[this.idx(i, j)];
      c += old ? Math.max(0, EKONOMI.yol[type] - EKONOMI.yol[old]) * bridge : EKONOMI.yol[type] * bridge;
    }
    return Math.round(c);
  }

  /** Not 125: aynı türde var olan köprünün yalnızca köprü türü değişecek mi. */
  kopruDegisir(i: number, j: number, type: number, kopru: number): boolean {
    if (!kopru || !this.inBounds(i, j)) return false;
    const k = this.idx(i, j);
    return this.roads[k] === type && !this.tunnels[k] && tileAt(this.terrain, i, j) === Tile.Water && this.kopruTur[k] !== kopru;
  }

  /**
   * Not 125: çizilecek su karelerinin açıklık uzunluğu. Her su karesi için iki eksende,
   * çizilen ya da var olan yollu su kareleri boyunca uzanılır; uzun olan eksen açıklıktır.
   */
  kopruAciklik(tiles: [number, number][], type: number, kopru = 0): Map<number, number> {
    const su = (i: number, j: number) => this.inBounds(i, j) && tileAt(this.terrain, i, j) === Tile.Water;
    const ciz = new Set<number>();
    for (const [i, j] of tiles) if (su(i, j) && (this.canRoad(i, j, type) || this.kopruDegisir(i, j, type, kopru) || this.isRoad(i, j))) ciz.add(this.idx(i, j));
    const yollu = (i: number, j: number) => su(i, j) && (ciz.has(this.idx(i, j)) || this.isRoad(i, j));
    const out = new Map<number, number>();
    for (const k of ciz) {
      const i = k % this.size, j = Math.floor(k / this.size);
      let en = 1;
      for (const [di, dj] of [[1, 0], [0, 1]]) {
        let n = 1;
        for (let a = i + di, b = j + dj; yollu(a, b); a += di, b += dj) n++;
        for (let a = i - di, b = j - dj; yollu(a, b); a -= di, b -= dj) n++;
        en = Math.max(en, n);
      }
      out.set(k, en);
    }
    return out;
  }

  pathCost(tiles: [number, number][]): number {
    let c = 0;
    for (const [i, j] of tiles) if (this.canPath(i, j)) c += EKONOMI.patika * (tileAt(this.terrain, i, j) === Tile.Water ? EKONOMI.kopruCarpani : 1);
    return c;
  }

  junctionCost(tiles: [number, number][], type: number): number {
    let c = 0;
    for (const [i, j] of tiles) if (this.canSetJunction(i, j, type)) c += EKONOMI.kavsak[type] ?? 0;
    return c;
  }

  bulldozeCost(tiles: [number, number][]): number {
    let c = 0;
    for (const [i, j] of tiles) if (this.canBulldoze(i, j)) c += EKONOMI.yikim;
    return c;
  }

  /** Yol yapılabilir mi? Var olan yol farklı türe çevrilebilir (yükseltme). */
  canRoad(i: number, j: number, type: number = RoadType.Sokak): boolean {
    if (!this.inBounds(i, j) || this.satildi(i, j) || this.buildingAt(i, j) || this.isPath(i, j)) return false;
    if (this.isRoad(i, j)) return !this.tunnels[this.idx(i, j)] && this.roadType(i, j) !== type;
    const k = this.idx(i, j);
    if (this.metroStops[k] || this.ucDurak(k)) return false;
    if (this.rails[k] === Ray.Tren && (this.stops[k] || !straight(this.railNet.mask(k)))) return false; // hemzemin geçit yalnızca düz rayda
    const ground = tileAt(this.terrain, i, j);
    if (ground === Tile.Rock || ground === Tile.Snow) return false;
    return ground === Tile.Water || tileSlope(this.terrain, i, j) <= MAX_ROAD_SLOPE;
  }

  /** Yol yap ya da türünü değiştir. Su üzerinde köprü olur, ormanda ağaçlar kesilir. Değişen kare sayısını döner. */
  placeRoads(tiles: [number, number][], type: number = RoadType.Sokak, kopru = 0): number {
    this.kopruRed = null;
    if (kopru) {
      // Not 125: seçilen köprü açıklığa ve çağa uymuyorsa hiç yapılmaz, nedeni söylenir
      for (const uzun of this.kopruAciklik(tiles, type, kopru).values()) {
        const red = kopruUyar(kopru, uzun, this.cag);
        if (red) { this.kopruRed = red; return 0; }
      }
      if (kopru === KopruTurId.Acilir && tiles.some(([i, j]) => this.inBounds(i, j) && this.rails[this.idx(i, j)] && tileAt(this.terrain, i, j) === Tile.Water)) { this.kopruRed = 'ray'; return 0; }
      if (kopru === KopruTurId.Acilir && tiles.some(([i, j]) => this.inBounds(i, j) && this.viaduct[this.idx(i, j)] && tileAt(this.terrain, i, j) === Tile.Water)) { this.kopruRed = 'gecit'; return 0; }
    }
    if (!this.unlocked('yol', type) || !this.pay(this.roadCost(tiles, type, kopru))) return 0;
    let n = 0;
    for (const [i, j] of tiles) {
      const k = this.idx(i, j);
      if (this.kopruDegisir(i, j, type, kopru)) { this.kopruTur[k] = kopru; n++; this.missions.isaret('kopru'); continue; }
      if (!this.canRoad(i, j, type)) continue;
      if (tileAt(this.terrain, i, j) === Tile.Water) this.kopruTur[k] = kopru;
      const isNew = this.roads[k] === 0;
      if (this.gise[k] && type !== OTOYOL.tur) { this.gise[k] = 0; this.version.decor++; }
      this.roads[k] = type;
      n++;
      if (!isNew) continue;
      this.tekYon[k] = 0;
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
      this.roadCount++;
    }
    if (n) {
      this.version.roads++;
      this.levelRoads(tiles);
    }
    return n;
  }

  /**
   * Yolun enine eğimini düzle: doğu-batı yolda kuzey ve güney köşeleri eşitlenir,
   * kuzey-güney yolda doğu ve batı köşeleri; kavşakta dört köşe. Böylece yol yamaçta rampa gibi durur.
   */
  private levelRoads(tiles: [number, number][], mask = (i: number, j: number) => this.roadMask(i, j), has = (i: number, j: number) => this.isRoad(i, j)): void {
    const t = this.terrain, s = this.size + 1, h = t.heights, W = t.waterLevel;
    let changed = false;
    const avg = (...ks: number[]) => {
      if (ks.some((k) => h[k] < W + 0.05)) return; // kıyı ve köprü kenarına dokunma
      const v = ks.reduce((a, k) => a + h[k], 0) / ks.length;
      for (const k of ks) if (Math.abs(h[k] - v) > 1e-4) { h[k] = v; changed = true; }
    };
    for (const [i, j] of tiles) {
      if (!has(i, j) || tileAt(t, i, j) === Tile.Water) continue;
      const m = mask(i, j);
      const c00 = j * s + i, c10 = c00 + 1, c01 = c00 + s, c11 = c01 + 1;
      const ew = (m & 0b1010) !== 0, ns = (m & 0b0101) !== 0;
      if (ew && !ns) { avg(c00, c01); avg(c10, c11); }
      else if (ns && !ew) { avg(c00, c10); avg(c01, c11); }
      else avg(c00, c10, c01, c11);
    }
    if (changed) { this.version.terrain++; this.version.trees++; }
  }

  // ---------- Raylar ----------

  /** Bu karede yer kaplayan ray var mı (tren rayı ya da metro istasyonu girişi): bina, bölge, süs konmaz. */
  railBlocks(i: number, j: number): boolean {
    if (!this.inBounds(i, j)) return false;
    const k = this.idx(i, j);
    return this.rails[k] === Ray.Tren || this.metroStops[k] !== 0 || this.ucDurak(k);
  }

  /** Yer üstü ray türü (0, 1 tren, 2 tramvay). */
  railAt(i: number, j: number): number {
    return this.inBounds(i, j) ? this.rails[this.idx(i, j)] : 0;
  }

  /** Bu karede bu türden ray var mı (metro yer altı katmanında). */
  hasRail(i: number, j: number, kind: RayTuru): boolean {
    return this.inBounds(i, j) && this.railNet.has(this.idx(i, j), kind);
  }

  /** Tek karede ray konabilir mi (yöne bakmadan). Tren: kara ya da köprü, yolda yalnızca düz yol; tramvay: yol üstü; metro: her yer. */
  canRail(i: number, j: number, kind: RayTuru): boolean {
    if (!this.inBounds(i, j)) return false;
    const k = this.idx(i, j);
    if (kind === Ray.Metro) return !this.metro[k];
    if (this.rails[k]) return false;
    if (this.roads[k] && this.kopruTur[k] === KopruTurId.Acilir) return false; // Not 125: kanat kalkınca ray kopar
    if (kind === Ray.Tramvay) return this.roads[k] !== 0;
    if (this.satildi(i, j)) return false;
    if (this.buildingAt(i, j) || this.paths[k] || this.crossings[k]) return false;
    const g = tileAt(this.terrain, i, j);
    if (g === Tile.Rock || g === Tile.Snow) return false;
    if (this.roads[k] && !straight(this.roadMask(i, j))) return false;
    return g === Tile.Water || tileSlope(this.terrain, i, j) <= MAX_ROAD_SLOPE;
  }

  /** Çizilen hattın konabilecek kareleri. Tren yolu yolla yalnızca dik kesişir (hemzemin geçit). */
  railPlan(tiles: [number, number][], kind: RayTuru): [number, number][] {
    return tiles.filter(([i, j], n) => {
      if (!this.canRail(i, j, kind)) return false;
      if (kind !== Ray.Tren || !this.isRoad(i, j)) return true;
      const p = tiles[n - 1] ?? tiles[n + 1], q = tiles[n + 1] ?? tiles[n - 1];
      if (!p || !q) return true;
      const ew = p[1] === j && q[1] === j, ns = p[0] === i && q[0] === i;
      const roadNS = (this.roadMask(i, j) & 0b1010) === 0;
      return (ew && roadNS) || (ns && !roadNS);
    });
  }

  railCost(tiles: [number, number][], kind: RayTuru): number {
    let c = 0;
    for (const [i, j] of this.railPlan(tiles, kind))
      c += RAYLAR[kind].fiyat * (kind === Ray.Tren && tileAt(this.terrain, i, j) === Tile.Water ? EKONOMI.kopruCarpani : 1);
    return c;
  }

  /** SORULAR 241: demiryolu şehir dışına yeni bağlandıysa haberi. */
  private disHaber(once: boolean, i: number, j: number): void {
    if (!once && this.railNet.disBagli) this.events.news.push({ text: SEFER_METIN.baglandi, i, j });
  }

  placeRails(tiles: [number, number][], kind: RayTuru): number {
    const plan = this.railPlan(tiles, kind), disVar = this.railNet.disBagli;
    if (!plan.length || !this.unlocked('ray', kind) || !this.pay(this.railCost(tiles, kind))) return 0;
    for (const [i, j] of plan) {
      const k = this.idx(i, j);
      if (kind === Ray.Metro) { this.metro[k] = 1; continue; }
      this.rails[k] = kind;
      if (kind !== Ray.Tren) continue;
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    }
    this.version.rails++;
    if (kind === Ray.Tren) this.garDurakAc();
    if (kind === Ray.Tren) this.levelRoads(plan, (i, j) => this.railNet.mask(this.idx(i, j)), (i, j) => this.railAt(i, j) === Ray.Tren);
    this.disHaber(disVar, plan[plan.length - 1][0], plan[plan.length - 1][1]);
    return plan.length;
  }

  /**
   * Bu kareye hangi hattın istasyonu konabilir (0: hiçbiri). Önce yer üstü: tren ve tramvayda düz rayda
   * (tren istasyonu yolda değil). Yoksa metro: yolsuz, binasız, raysız kara karesi (giriş yer kaplar).
   */
  stopKind(i: number, j: number): 0 | RayTuru {
    if (!this.inBounds(i, j)) return 0;
    const k = this.idx(i, j), r = this.rails[k], g = tileAt(this.terrain, i, j);
    if (r === Ray.Tramvay && !this.stops[k] && !this.crossings[k] && !this.otobus[k] && straight(this.roadMask(i, j))) return Ray.Tramvay;
    if (r === Ray.Tren && !this.stops[k] && g !== Tile.Water && !this.roads[k] && straight(this.railNet.mask(k))) return Ray.Tren;
    if (this.metro[k] && !this.satildi(i, j) && !this.metroStops[k] && !r && !this.roads[k] && !this.paths[k] && !this.buildingAt(i, j) && !this.terrain.streams[k]
      && g !== Tile.Water && g !== Tile.Rock && g !== Tile.Snow && tileSlope(this.terrain, i, j) <= MAX_ROAD_SLOPE) return Ray.Metro;
    return 0;
  }

  canStop(i: number, j: number): boolean {
    return this.stopKind(i, j) !== 0;
  }

  placeStop(i: number, j: number): boolean {
    const kind = this.stopKind(i, j);
    if (!kind) return false;
    const k = this.idx(i, j), disVar = this.railNet.disBagli;
    if (!this.unlocked('ray', kind) || !this.pay(RAYLAR[kind].istasyon)) return false;
    if (kind === Ray.Metro) this.metroStops[k] = 1; else this.stops[k] = 1;
    if (kind === Ray.Metro) {
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    }
    this.version.rails++;
    this.disHaber(disVar, i, j);
    return true;
  }

  // ---------- Tünel (Ulaşım 2c) ----------

  /** Binanın bağlanabileceği yol: yüzeydeki yol, otoyol değil (Not 103: otoyolun yanına bina bağlanmaz). */
  binaYolu(i: number, j: number): boolean {
    return this.surfaceRoad(i, j) && this.roads[this.idx(i, j)] !== OTOYOL.tur;
  }

  /** Yüzeyde görünen yol (tünel değil). Binalar `binaYolu`na bağlanır. */
  private yolYukArazi = -1;
  private yolYukYol = -1;
  private yolYuk = new Float32Array(0);
  /**
   * Not 118: yol karesinin orta yüksekliği (yokuş hesabı). Tünel, havadaki üst geçit ve sudaki köprü NaN (düz sayılır).
   * Arazi ya da yol değişince bir kez yeniden hesaplanır.
   */
  yolYuksek(k: number): number {
    if (this.yolYukArazi !== this.version.terrain || this.yolYukYol !== this.version.roads) {
      this.yolYukArazi = this.version.terrain; this.yolYukYol = this.version.roads;
      const n = this.size, t = this.terrain, W = t.waterLevel + 0.05;
      if (this.yolYuk.length !== n * n) this.yolYuk = new Float32Array(n * n);
      for (let q = 0; q < n * n; q++) {
        const i = q % n, j = (q - i) / n;
        const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
        const ok = this.roads[q] && !this.tunnels[q] && (this.viaduct[q] === 0 || (this.viaduct[q] & 4) !== 0) && c.every((x) => x >= W);
        this.yolYuk[q] = ok ? (c[0] + c[1] + c[2] + c[3]) / 4 : NaN;
      }
    }
    return this.yolYuk[k];
  }

  surfaceRoad(i: number, j: number): boolean {
    if (!this.isRoad(i, j)) return false;
    const k = this.idx(i, j);
    return !this.tunnels[k] && (this.viaduct[k] === 0 || (this.viaduct[k] & 4) !== 0);
  }

  // ---------- Bisiklet yolu (Not 41) ----------

  /** Bisiklet yolu konur mu: yüzeydeki yol (havada ya da tünelde değil) ya da patika, henüz yoksa. */
  canBike(i: number, j: number): boolean {
    if (!this.inBounds(i, j) || this.bikes[this.idx(i, j)]) return false;
    return this.surfaceRoad(i, j) || this.isPath(i, j);
  }

  bikeCost(tiles: [number, number][]): number {
    return tiles.filter(([i, j]) => this.canBike(i, j)).length * EKONOMI.yol[7];
  }

  /** Bisiklet yolu boya (yolda kenar şeridi, patikada bisiklet patikası). Konan kare sayısı. */
  placeBikes(tiles: [number, number][]): number {
    if (!this.unlocked('yol', 7) || !this.pay(this.bikeCost(tiles))) return 0;
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canBike(i, j)) continue;
      this.bikes[this.idx(i, j)] = 1;
      n++;
    }
    if (n) this.version.paths++;
    return n;
  }

  // ---------- Üst geçit (Not 38) ----------

  /**
   * Üst geçit hattı: düz çizgi, en az 3 kare; iki uç rampa (yol yapılabilen ya da düz yüzey yolu).
   * Aradakiler havada: boş arazi, su, bölge (kalkar) ya da çapraz geçen düz yol (altından geçer, kimse beklemez).
   * Bina, ray, patika, tünel, başka üst geçit olmaz. Uzunluk sınırı yok.
   */
  viaductOk(tiles: [number, number][]): boolean {
    if (tiles.length < 3) return false;
    const [a, b] = [tiles[0], tiles[tiles.length - 1]];
    if (a[0] !== b[0] && a[1] !== b[1]) return false;
    const axis = a[0] === b[0] ? 0 : 1, cross = axis === 0 ? 0b1010 : 0b0101;
    const ramp = ([i, j]: [number, number]) => {
      if (!this.inBounds(i, j)) return false;
      const k = this.idx(i, j);
      if (this.viaduct[k] || this.tunnels[k]) return false;
      if (this.isRoad(i, j)) return !this.isJunction(i, j) && !this.rails[k] && (this.roadMask(i, j) & cross) === 0;
      return this.canRoad(i, j, RoadType.Cadde);
    };
    if (!ramp(a) || !ramp(b)) return false;
    return tiles.slice(1, -1).every(([i, j]) => {
      if (!this.inBounds(i, j)) return false;
      const k = this.idx(i, j);
      if (this.satildi(i, j) || this.viaduct[k] || this.tunnels[k] || this.paths[k] || this.buildingAt(i, j) || this.rails[k] || this.metroStops[k] || this.ucDurak(k) || this.pisteAt[k]) return false;
      if (!this.roads[k]) return true;
      // Not 125: açılır köprünün kanadı kalkınca geçide çarpar
      if (this.kopruTur[k] === KopruTurId.Acilir) return false;
      // Altından geçecek yol: çapraz eksende düz, kavşak değil
      const m = this.roadMask(i, j);
      return !this.isJunction(i, j) && m !== 0 && (m & ~cross & 0b1111) === 0;
    });
  }

  viaductCost(tiles: [number, number][]): number {
    return this.viaductOk(tiles) ? tiles.length * EKONOMI.yol[6] : 0;
  }

  /** Üst geçit kur: uçlar cadde rampası, ara kareler havada cadde. Çapraz yol altında kalır (katlı geçiş). */
  placeViaduct(tiles: [number, number][]): number {
    if (!this.viaductOk(tiles) || !this.unlocked('yol', 6) || !this.pay(this.viaductCost(tiles))) return 0;
    const a = tiles[0], b = tiles[tiles.length - 1];
    const axis = a[0] === b[0] ? 0 : 1;
    const ends = [a, b];
    tiles.forEach(([i, j], n) => {
      const k = this.idx(i, j);
      const end = n === 0 || n === tiles.length - 1;
      if (!end) {
        if (this.roads[k]) { this.viaduct[k] = axis + 1 + 4; this.junctions[k] = Junction.Katli; this.roads[k] = Math.max(this.roads[k], RoadType.Cadde); return; }
        this.viaduct[k] = axis + 1;
        this.roads[k] = RoadType.Cadde;
        this.roadCount++;
        this.clearDecor(k);
        if (clearTrees(this.terrain, i, j)) this.version.trees++; // tablayı delmesin
        if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
        return;
      }
      if (this.roads[k]) return;
      this.roads[k] = RoadType.Cadde;
      this.roadCount++;
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    });
    this.version.roads++;
    this.version.junctions++;
    this.levelRoads(ends);
    this.traffic.onRoadsChanged();
    return tiles.length;
  }

  /** Üst geçidin bir karesi yıkılınca bütün geçit gider: altındaki yollar ve rampalar kalır. */
  private removeViaductAt(k0: number): void {
    const N = this.size, axis = this.viaAxis(k0);
    if (axis < 0) return;
    const [di, dj] = axis === 0 ? [0, 1] : [1, 0];
    for (const s of [1, -1]) {
      let i = k0 % N, j = Math.floor(k0 / N);
      if (s === -1) { i -= di; j -= dj; }
      while (this.inBounds(i, j) && this.viaAxis(this.idx(i, j)) === axis) {
        const k = this.idx(i, j);
        if (this.viaduct[k] & 4) this.junctions[k] = 0;
        else { this.roads[k] = 0; this.junctions[k] = 0; this.roadCount--; }
        this.viaduct[k] = 0;
        i += di * s; j += dj * s;
      }
    }
    this.version.roads++;
    this.version.junctions++;
    this.traffic.onRoadsChanged();
  }

  /**
   * Tünel hattı: düz çizgi, en az 3 kare. İki uç ağız: yol yapılabilen ya da var olan yüzey yolu.
   * Aradaki kareler dağın içi: su olmaz; yol, bina, ray, istasyon olmaz (kaya, kar, dik yamaç, orman olur).
   */
  tunnelOk(tiles: [number, number][]): boolean {
    if (tiles.length < 3) return false;
    const [a, b] = [tiles[0], tiles[tiles.length - 1]];
    if (a[0] !== b[0] && a[1] !== b[1]) return false;
    const portal = ([i, j]: [number, number]) => this.surfaceRoad(i, j) || this.canRoad(i, j, RoadType.Cadde);
    if (!portal(a) || !portal(b)) return false;
    return tiles.slice(1, -1).every(([i, j]) => {
      if (!this.inBounds(i, j)) return false;
      const k = this.idx(i, j);
      return !this.satildi(i, j) && tileAt(this.terrain, i, j) !== Tile.Water && !this.roads[k] && !this.paths[k] && !this.buildingAt(i, j)
        && !this.rails[k] && !this.metroStops[k] && !this.ucDurak(k) && !this.zones[k];
    });
  }

  tunnelCost(tiles: [number, number][]): number {
    return this.tunnelOk(tiles) ? tiles.length * EKONOMI.yol[5] : 0;
  }

  /** Tünel kaz: ağızlar cadde, içi tünel (cadde hızında). Ağaçlar ve dağ yerinde kalır. */
  placeTunnel(tiles: [number, number][]): number {
    if (!this.tunnelOk(tiles) || !this.unlocked('yol', 5) || !this.pay(this.tunnelCost(tiles))) return 0;
    const ends = [tiles[0], tiles[tiles.length - 1]];
    for (const [i, j] of tiles) {
      const k = this.idx(i, j);
      if (this.roads[k]) continue; // var olan ağız yolu
      this.roads[k] = RoadType.Cadde;
      this.roadCount++;
      const inside = !ends.some(([x, y]) => x === i && y === j);
      if (inside) { this.tunnels[k] = tiles[0][0] === tiles[1][0] ? 2 : 3; continue; }
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    }
    this.version.roads++;
    this.levelRoads(ends);
    return tiles.length;
  }

  /** Tünelin bir karesi yıkılınca bütün tünel gider (ağızlar yol olarak kalır). */
  private removeTunnelAt(k0: number): void {
    const N = this.size, q = [k0];
    while (q.length) {
      const k = q.pop()!;
      if (!this.tunnels[k]) continue;
      this.tunnels[k] = 0;
      this.roads[k] = 0;
      this.junctions[k] = 0;
      this.roadCount--;
      const i = k % N, j = (k - i) / N;
      for (const [di, dj] of DIRS) if (this.inBounds(i + di, j + dj)) q.push(this.idx(i + di, j + dj));
    }
    this.version.roads++;
    this.version.junctions++;
  }

  // ---------- Teleferik (Ulaşım 2b) ----------

  /** Bu kare teleferik istasyonu mu; öyleyse hattın öbür ucu, değilse -1. */
  cableEnd(k: number): number {
    return this.cableEnds.get(k) ?? -1;
  }

  /** Teleferik istasyonu konabilir mi: boş kara karesi. Kar, kaya ve dik yamaç olur (taş temel). */
  canCableStation(i: number, j: number): boolean {
    if (!this.inBounds(i, j) || this.satildi(i, j)) return false;
    const k = this.idx(i, j);
    if (tileAt(this.terrain, i, j) === Tile.Water || this.terrain.streams[k]) return false;
    return !this.roads[k] && !this.paths[k] && !this.rails[k] && !this.metroStops[k] && !this.ucDurak(k) && !this.buildingAt(i, j);
  }

  /** a'dan b'ye teleferik kurulabilir mi (uzunluk ve iki istasyon karesi). */
  canCable(a: [number, number], b: [number, number]): boolean {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return len >= TELEFERIK.enKisa && len <= TELEFERIK.enUzun && this.canCableStation(a[0], a[1]) && this.canCableStation(b[0], b[1]);
  }

  cableCost(a: [number, number], b: [number, number]): number {
    return Math.round(2 * TELEFERIK.istasyon + Math.hypot(b[0] - a[0], b[1] - a[1]) * TELEFERIK.fiyat);
  }

  /** Teleferik kur. Alçaktaki uç alt istasyon olur. */
  placeCable(a: [number, number], b: [number, number]): boolean {
    if (!this.canCable(a, b) || !this.unlocked('ray', TELEFERIK.mod) || !this.pay(this.cableCost(a, b))) return false;
    for (const [i, j] of [a, b]) {
      const k = this.idx(i, j);
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    }
    const ka = this.idx(a[0], a[1]), kb = this.idx(b[0], b[1]);
    const h = (i: number, j: number) => cornerHeight(this.terrain, i, j) + cornerHeight(this.terrain, i + 1, j + 1);
    const low = h(a[0], a[1]) <= h(b[0], b[1]);
    this.cables.push(low ? [ka, kb] : [kb, ka]);
    this.rebuildCableEnds();
    this.version.rails++;
    return true;
  }

  /** İstasyon karesindeki hattı kaldır (iki istasyon birlikte gider). */
  private removeCableAt(k: number): boolean {
    const n = this.cables.findIndex(([a, b]) => a === k || b === k);
    if (n < 0) return false;
    this.cables.splice(n, 1);
    this.rebuildCableEnds();
    this.version.rails++;
    return true;
  }

  private rebuildCableEnds(): void {
    this.cableEnds.clear();
    for (const [a, b] of this.cables) { this.cableEnds.set(a, b); this.cableEnds.set(b, a); }
  }

  /** Not 130: haritada karlı kare var mı. */
  karVar(): boolean {
    return this.terrain.tiles.some((t) => t === Tile.Snow);
  }

  /** Not 122: yayaların yürüyebileceği duraklar (tren/tramvay istasyonu, metro, teleferik, vapur iskelesi). */
  yayaDuraklari(): number[] {
    const out: number[] = [];
    for (let k = 0; k < this.stops.length; k++) if (this.stops[k] || this.metroStops[k]) out.push(k);
    for (const k of this.cableEnds.keys()) out.push(k);
    for (const k of this.iskeleUc.keys()) out.push(k);
    return out;
  }

  /** Teleferik istasyonu ya da vapur iskelesi: kareyi kaplar (yol, bina, bölge konmaz). */
  ucDurak(k: number): boolean {
    return this.cableEnds.has(k) || this.iskeleUc.has(k);
  }

  // ---------- Vapur (Not 64) ----------

  /** Bu kare vapur iskelesi mi. */
  isIskele(k: number): boolean {
    return this.iskeleUc.has(k);
  }

  /** Su karesinde balık ekmek teknesi var mı (SORULAR 273): vapur ve gemi yolu çevresinden dolaşır. */
  tekneVar(k: number): boolean { return this.decor[k] === BALIK_NO; }

  /** İskele konabilir mi: suya (4 komşudan biri) değen boş kara karesi; kumsal da olur. */
  canIskele(i: number, j: number): boolean {
    if (!this.inBounds(i, j) || this.satildi(i, j) || tileAt(this.terrain, i, j) === Tile.Water) return false;
    const k = this.idx(i, j);
    if (this.roads[k] || this.paths[k] || this.rails[k] || this.metroStops[k] || this.ucDurak(k) || this.buildingAt(i, j)) return false;
    return this.iskeleSulari(i, j).length > 0;
  }

  /** İskelenin değdiği su kareleri (4 komşu). */
  private iskeleSulari(i: number, j: number): number[] {
    const out: number[] = [];
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]])
      if (this.inBounds(a, b) && tileAt(this.terrain, a, b) === Tile.Water && !this.tekneVar(this.idx(a, b))) out.push(this.idx(a, b));
    return out;
  }

  /**
   * a iskelesinden b iskelesine su üstünden en kısa yol (8 komşu; çaprazda iki yanı da su olmalı, kıyı köşesi kesilmez).
   * Dönüş: [a, ...su kareleri, b] ya da null (su bağlı değil ya da uzunluk sınır dışı).
   */
  vapurYolu(a: [number, number], b: [number, number]): number[] | null {
    const ka = this.idx(a[0], a[1]), kb = this.idx(b[0], b[1]);
    if (ka === kb || !this.inBounds(a[0], a[1]) || !this.inBounds(b[0], b[1])) return null;
    // Önizleme her harekette sorar: son sonucu (arazi değişmediyse) yeniden kullan
    const anahtar = `${ka},${kb},${this.version.terrain},${this.version.decor}`;
    if (this.vapurOnbellek?.k === anahtar) return this.vapurOnbellek.y;
    const y = this.vapurAra(ka, kb, a, b);
    this.vapurOnbellek = { k: anahtar, y };
    return y;
  }
  private vapurOnbellek: { k: string; y: number[] | null } | null = null;

  private vapurAra(ka: number, kb: number, a: [number, number], b: [number, number]): number[] | null {
    const N = this.size;
    const hedef = new Set(this.iskeleSulari(b[0], b[1]));
    const bas = this.iskeleSulari(a[0], a[1]);
    if (!bas.length || !hedef.size) return null;
    // Denizdeki yapının (Kız Kulesi) çevresinden dolaşır
    const su = (x: number, y: number) => this.inBounds(x, y) && tileAt(this.terrain, x, y) === Tile.Water && !this.buildingAt(x, y) && !this.tekneVar(y * N + x);
    const dist = new Float64Array(N * N).fill(Infinity), from = new Int32Array(N * N).fill(-1); // 64 bit: yığındaki uzaklıkla birebir karşılaştırılır
    // Dijkstra (düz 1, çapraz 1.41), ikili yığın: [uzaklık, kare] çiftleri
    const yigin: [number, number][] = [];
    const ekle = (d: number, k: number) => {
      yigin.push([d, k]);
      for (let c = yigin.length - 1; c > 0;) { const p = (c - 1) >> 1; if (yigin[p][0] <= yigin[c][0]) break; [yigin[p], yigin[c]] = [yigin[c], yigin[p]]; c = p; }
    };
    const al = (): [number, number] => {
      const ust = yigin[0], son = yigin.pop()!;
      if (yigin.length) {
        yigin[0] = son;
        for (let c = 0; ;) {
          const l = 2 * c + 1, r = l + 1; let m = c;
          if (l < yigin.length && yigin[l][0] < yigin[m][0]) m = l;
          if (r < yigin.length && yigin[r][0] < yigin[m][0]) m = r;
          if (m === c) break;
          [yigin[m], yigin[c]] = [yigin[c], yigin[m]]; c = m;
        }
      }
      return ust;
    };
    for (const k of bas) { dist[k] = 0; ekle(0, k); }
    let son = -1;
    while (yigin.length) {
      const [d, k] = al();
      if (d > dist[k]) continue;
      if (hedef.has(k)) { son = k; break; }
      const x = k % N, y = (k - x) / N;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (!su(nx, ny) || (dx && dy && (!su(x + dx, y) || !su(x, y + dy)))) continue;
        const nk = ny * N + nx, nd = dist[k] + (dx && dy ? 1.41 : 1);
        if (nd >= dist[nk]) continue;
        dist[nk] = nd; from[nk] = k; ekle(nd, nk);
      }
    }
    if (son < 0) return null;
    const yol: number[] = [];
    for (let k = son; k >= 0; k = from[k]) yol.push(k);
    yol.reverse();
    if (yol.length < VAPUR.enKisa || yol.length > VAPUR.enUzun) return null;
    return [ka, ...yol, kb];
  }

  /**
   * Not 75: dokunulan kare iskele olamıyorsa (suya ya da kıyıdan biraz içeriye dokunuldu)
   * VAPUR.kiyiAra kare çevresinde en yakın iskele yeri. Yoksa null.
   */
  iskeleYeri(i: number, j: number): [number, number] | null {
    if (this.canIskele(i, j)) return [i, j];
    const k = this.yakinYol(i, j, VAPUR.kiyiAra, (x, y) => this.canIskele(x, y));
    return k < 0 ? null : [k % this.size, Math.floor(k / this.size)];
  }

  /** İki dokunuşun iskele yerleri (en yakın kıyıya kayar) ve aralarında su yolu varsa. */
  vapurUclari(a: [number, number], b: [number, number]): [[number, number], [number, number]] | null {
    const x = this.iskeleYeri(a[0], a[1]), y = this.iskeleYeri(b[0], b[1]);
    if (!x || !y || this.vapurYolu(x, y) === null) return null;
    return [x, y];
  }

  /** a'dan b'ye vapur hattı kurulabilir mi (iki iskele yeri ve su yolu). */
  canVapur(a: [number, number], b: [number, number]): boolean {
    return this.vapurUclari(a, b) !== null;
  }

  vapurCost(a: [number, number], b: [number, number]): number {
    const u = this.vapurUclari(a, b);
    const y = u && this.vapurYolu(u[0], u[1]);
    return y ? 2 * VAPUR.iskele + (y.length - 2) * VAPUR.fiyat : 0;
  }

  /** Vapur hattı kur: iki uca iskele (en yakın kıyı karesine). */
  placeVapur(a0: [number, number], b0: [number, number]): boolean {
    const u = this.vapurUclari(a0, b0);
    if (!u || !this.unlocked('ray', VAPUR.mod) || !this.pay(this.vapurCost(a0, b0))) return false;
    const [a, b] = u;
    for (const [i, j] of [a, b]) {
      const k = this.idx(i, j);
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      if (this.ground[k]) { this.ground[k] = 0; this.version.decor++; }
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    }
    this.vapurlar.push([this.idx(a[0], a[1]), this.idx(b[0], b[1])]);
    this.vapurYenile();
    this.version.rails++;
    return true;
  }

  /** İskele karesindeki hattı kaldır (iki iskele birlikte gider). */
  private removeVapurAt(k: number): boolean {
    const n = this.iskeleUc.get(k);
    if (n === undefined) return false;
    this.vapurlar.splice(n, 1);
    this.vapurYenile();
    this.version.rails++;
    return true;
  }

  /** Uçlardan yolları yeniden bul (yüklemede ve değişince). Su artık bağlamıyorsa düz çizgi kalır, görüntü yine çizer. */
  vapurYenile(): void {
    this.iskeleUc.clear();
    this.vapurYollari = this.vapurlar.map(([a, b], n) => {
      this.iskeleUc.set(a, n); this.iskeleUc.set(b, n);
      const N = this.size;
      return this.vapurYolu([a % N, Math.floor(a / N)], [b % N, Math.floor(b / N)]) ?? [a, b];
    });
    this.vapurSefer.yenile();
  }

  // ---------- Kayak pisti (Not 35) ----------

  /** Pist bu kareden geçebilir mi: su ve başka yapı yok. */
  canPisteTile(i: number, j: number): boolean {
    if (!this.inBounds(i, j) || this.satildi(i, j)) return false;
    const k = this.idx(i, j);
    return tileAt(this.terrain, i, j) !== Tile.Water && !this.roads[k] && !this.paths[k] && !this.rails[k] && !this.metroStops[k]
      && !this.ucDurak(k) && !this.buildingAt(i, j) && !this.zones[k] && !this.pisteAt[k] && !this.decor[k] && !this.ground[k];
  }

  private pisteH(k: number): number {
    const N = this.size, i = k % N, j = (k - i) / N;
    return heightAt(this.terrain, i + 0.5, j + 0.5);
  }

  /**
   * Çizilen kareler pist olur mu. Hangi uçtan çizildiği fark etmez: yüksek uç üst sayılır.
   * Üst uç bir kayak merkezinin yanında olmalı, pist toplamda inmeli ve yokuş yukarı çıkmamalı.
   * Uygunsa yukarıdan aşağı sıralı kareleri, değilse null döner.
   */
  pistePlan(tiles: [number, number][]): number[] | null {
    if (tiles.length < PIST.enKisa || !tiles.every(([i, j]) => this.canPisteTile(i, j))) return null;
    let ks = tiles.map(([i, j]) => this.idx(i, j));
    if (this.pisteH(ks[0]) < this.pisteH(ks[ks.length - 1])) ks = ks.reverse();
    if (this.pisteH(ks[0]) - this.pisteH(ks[ks.length - 1]) < PIST.enAzInis) return null;
    for (let n = 1; n < ks.length; n++) if (this.pisteH(ks[n]) - this.pisteH(ks[n - 1]) > PIST.enCokCikis) return null;
    return this.pisteResort(ks[0]) ? ks : null;
  }

  /** Bu karenin yanındaki (her yönde PIST.yakin kare) kayak merkezi. */
  pisteResort(k: number): Building | null {
    const N = this.size, i = k % N, j = (k - i) / N, r = PIST.yakin;
    for (const b of this.buildings.values()) {
      if (b.service !== 'kayak') continue;
      const n = b.w ?? 1;
      if (i >= b.i - r && i < b.i + n + r && j >= b.j - r && j < b.j + n + r) return b;
    }
    return null;
  }

  /** Pistin zorluğu: kare başına en büyük iniş (0 kolay, 1 orta, 2 zor). */
  pisteLevel(p: number[]): 0 | 1 | 2 {
    let worst = 0;
    for (let n = 1; n < p.length; n++) worst = Math.max(worst, this.pisteH(p[n - 1]) - this.pisteH(p[n]));
    return worst < PIST.zorluk[0] ? 0 : worst < PIST.zorluk[1] ? 1 : 2;
  }

  pisteCost(tiles: [number, number][]): number {
    return tiles.length * PIST.fiyat;
  }

  placePiste(tiles: [number, number][]): boolean {
    const plan = this.pistePlan(tiles);
    if (!plan || !this.pay(this.pisteCost(tiles))) return false;
    for (const k of plan) {
      const N = this.size, i = k % N, j = (k - i) / N;
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    }
    this.pistes.push(plan);
    this.rebuildPisteAt();
    this.version.rails++;
    return true;
  }

  private rebuildPisteAt(): void {
    this.pisteAt.fill(0);
    this.pistes.forEach((p, n) => { for (const k of p) this.pisteAt[k] = n + 1; });
  }

  /**
   * Kayak merkezinin turizm çarpanı: pistsiz az, pistler uzadıkça ve zorluk çeşitlendikçe çok.
   * Üst ucu bu merkezin yanında olan pistler sayılır.
   */
  pisteBonus(b: Building): number {
    let len = 0;
    const kinds = new Set<number>();
    for (const p of this.pistes) {
      if (this.pisteResort(p[0]) !== b) continue;
      len += p.length;
      kinds.add(this.pisteLevel(p));
    }
    if (!len) return PIST.pistsiz;
    return 1 + PIST.uzunlukKatki * Math.min(1, len / PIST.tamUzunluk) + PIST.cesitKatki * Math.max(0, kinds.size - 1);
  }

  /** Kavşak düzeni koy. Yalnızca kavşak karelerinde geçerli; katlı kavşak hemzemin geçide de konur. */
  canSetJunction(i: number, j: number, type: number): boolean {
    if (!this.inBounds(i, j) || this.junctions[this.idx(i, j)] === type || this.viaduct[this.idx(i, j)]) return false; // üst geçidin kesişmesi kavşak değil
    if (type === Junction.Akilli && !this.akilliVar) return false;
    if (type !== Junction.Katli) return this.isJunction(i, j);
    if (!this.isJunction(i, j) && !this.levelCrossing(i, j)) return false;
    return this.overAxis(i, j) >= 0;
  }

  /** Tren yolunun yolu kestiği kare (hemzemin geçit). */
  levelCrossing(i: number, j: number): boolean {
    return this.isRoad(i, j) && this.rails[this.idx(i, j)] === Ray.Tren;
  }

  /**
   * Katlı kavşakta üstten (köprüyle) geçen eksen: 0 kuzey-güney, 1 doğu-batı; -1 olmaz.
   * Hemzemin geçitte yolun ekseni. Kavşakta iki yanı da yol olan eksenlerden büyük yollu olan;
   * iki komşu düz yol olmalı (rampa orada iner), başka kavşak ya da katlı kavşak olamaz.
   */
  overAxis(i: number, j: number): number {
    if (this.inBounds(i, j) && this.viaduct[this.idx(i, j)]) return this.viaAxis(this.idx(i, j));
    let best = -1, bestW = -1;
    for (const axis of [0, 1]) {
      const [di, dj] = axis === 0 ? [0, 1] : [1, 0];
      const a: [number, number] = [i - di, j - dj], b: [number, number] = [i + di, j + dj];
      if (!this.isRoad(...a) || !this.isRoad(...b)) continue;
      if (this.isJunction(...a) || this.isJunction(...b) || this.levelCrossing(...a) || this.levelCrossing(...b)) continue;
      if (this.levelCrossing(i, j) && !straight(this.roadMask(i, j))) continue;
      if (this.levelCrossing(i, j) && (axis === 0) !== ((this.roadMask(i, j) & 0b1010) === 0)) continue;
      const wgt = this.roadType(...a) + this.roadType(...b);
      if (wgt > bestW) { best = axis; bestW = wgt; }
    }
    return best;
  }

  /** Katlı kavşak sayısı (araç yüksekliği hesabını boşuna yapmamak için). */
  katliCount(): number {
    let n = 0;
    for (const v of this.junctions) if (v === Junction.Katli) n++;
    for (const v of this.viaduct) if (v) n++;
    return n;
  }

  /** Aracın köprüdeki yüksekliği: katlı kavşağın üst ekseninde ve iki yanındaki rampada. axis: aracın ekseni. */
  katliLift(x: number, z: number, axis: number): number {
    const i = Math.floor(x), j = Math.floor(z);
    const H = KATLI.yukseklik;
    const on = (a: number, b: number) => this.inBounds(a, b)
      && (this.viaAxis(this.idx(a, b)) === axis || (this.junctions[this.idx(a, b)] === Junction.Katli && this.overAxis(a, b) === axis));
    if (on(i, j)) return H;
    if (axis === 0) {
      if (on(i, j + 1)) return H * (z - j);
      if (on(i, j - 1)) return H * (1 - (z - j));
    } else {
      if (on(i + 1, j)) return H * (x - i);
      if (on(i - 1, j)) return H * (1 - (x - i));
    }
    return 0;
  }

  /** Hazır kavşak parçası buraya sığar mı (bütün kareleri yol olabilir mi)? */
  kavsakParcaSigar(tur: KavsakParca, ci: number, cj: number, yon: 0 | 1, kolTur: number): boolean {
    const p = kavsakPlan(tur, ci, cj, yon), bt = baglantiTuru(kolTur);
    const uygun = ([i, j]: [number, number], t: number) => this.inBounds(i, j) && (this.isRoad(i, j) || this.canRoad(i, j, t)) && !this.viaduct[this.idx(i, j)] && !this.tunnels[this.idx(i, j)];
    return p.kollar.every((x) => uygun(x, kolTur)) && p.baglanti.every((x) => uygun(x, bt));
  }

  /**
   * Hazır kavşak parçası (Not 107): ortada dönüşsüz katlı kavşak, çevresinde bağlantı yolları, kollarda rampa.
   * Ulaşım Akademisi trafik dersinden sonra açılır. Bütün kareler uygun değilse hiçbir şey yapılmaz.
   */
  placeKavsakParca(tur: KavsakParca, ci: number, cj: number, yon: 0 | 1, kolTur: number): number {
    if (!this.akademi.has('trafik')) { this.refused = 'akademi'; return 0; }
    if (!this.kavsakParcaSigar(tur, ci, cj, yon, kolTur)) return 0;
    const p = kavsakPlan(tur, ci, cj, yon), bt = baglantiTuru(kolTur);
    // Var olan büyük yol küçülmez
    const kol = p.kollar.filter(([i, j]) => this.roadType(i, j) < kolTur), bag = p.baglanti.filter(([i, j]) => this.roadType(i, j) < bt);
    const bedel = this.roadCost(kol, kolTur) + this.roadCost(bag, bt) + (EKONOMI.kavsak[Junction.Katli] ?? 0) + p.rampalar.length * (EKONOMI.kavsak[Junction.Rampa] ?? 0);
    if (this.mode !== 'serbest' && this.money < bedel) { this.refused = 'para'; return 0; }
    if (kol.length) this.placeRoads(kol, kolTur);
    if (bag.length) this.placeRoads(bag, bt);
    this.pay((EKONOMI.kavsak[Junction.Katli] ?? 0) + p.rampalar.length * (EKONOMI.kavsak[Junction.Rampa] ?? 0));
    const [mi, mj] = p.merkez, m = this.idx(mi, mj);
    if (this.overAxis(mi, mj) >= 0) { this.junctions[m] = Junction.Katli; this.katliDuz[m] = 1; this.version.rails++; }
    else this.junctions[m] = Junction.Light; // köprü konamıyorsa (dar yer) ışık
    for (const [i, j] of p.rampalar) if (this.isJunction(i, j)) { this.junctions[this.idx(i, j)] = Junction.Rampa; this.katliDuz[this.idx(i, j)] = 0; }
    this.version.junctions++;
    this.version.roads++;
    this.traffic.onRoadsChanged();
    return kol.length + bag.length + 1;
  }

  /** Not 111: bu karede düz geçilir mi (dönüşsüz katlı kavşak)? */
  katliDuzMu(k: number): boolean {
    if (this.viaduct[k] & 4) return true; // SORULAR 158: üst geçidin altından geçen yola köprüden inilmez
    return !!this.katliDuz[k] && this.junctions[k] === Junction.Katli && this.roadLinks(k % this.size, Math.floor(k / this.size)) >= 3;
  }

  /** Dönüşsüz karede yüzeydeki (alttaki) yolun ekseni: 0 kuzey-güney, 1 doğu-batı, -1 belirsiz. */
  katliAlt(k: number): number {
    const ust = this.overAxis(k % this.size, Math.floor(k / this.size));
    return ust < 0 ? -1 : 1 - ust;
  }

  /** Dönüşsüz katlı kavşakta bir koldan dik koldaki bir başkasına hiç yol yok mu (yan bağlantı eksik)? */
  katliDonusYok(k: number): boolean {
    if (!this.katliDuzMu(k)) return false;
    const N = this.size, i = k % N, j = Math.floor(k / N);
    const kol = (di: number, dj: number) => (this.isRoad(i + di, j + dj) ? this.idx(i + di, j + dj) : -1);
    const ns = [kol(0, 1), kol(0, -1)].filter((x) => x >= 0), ew = [kol(1, 0), kol(-1, 0)].filter((x) => x >= 0);
    const yol = (a: number, b: number) => findPath(N, a, b, (m) => (this.roads[m] ? 1 : Infinity), 1, 6000,
      (x, ax, y) => this.stepOk(x, ax, y), undefined, (m) => this.katliDuzMu(m));
    for (const a of ns) for (const b of ew) if (!yol(a, b) || !yol(b, a)) return true;
    return false;
  }

  /** Akıllı ışık bu çağda var mı (kameralı: günümüz ve sonrası). */
  get akilliVar(): boolean { return this.cag !== '1900' && this.cag !== '1950'; }

  setJunctions(tiles: [number, number][], type: number): number {
    if (type === Junction.Akilli && !this.akademi.has('sinyal')) { this.refused = 'akademi'; return 0; }
    if (!this.unlocked('kavsak', type) || !this.pay(this.junctionCost(tiles, type))) return 0;
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canSetJunction(i, j, type)) continue;
      if (this.levelCrossing(i, j) || this.junctions[this.idx(i, j)] === Junction.Katli) this.version.rails++; // geçit bariyeri değişir
      this.junctions[this.idx(i, j)] = type;
      this.katliDuz[this.idx(i, j)] = type === Junction.Katli ? 1 : 0; // yeni kurulan katlı dönüşsüz (Not 111)
      n++;
    }
    if (n) this.version.junctions++;
    if (n && type === Junction.Katli) {
      this.traffic.onRoadsChanged(); // artık dönemeyen araçlar
      const k = tiles.map(([i, j]) => this.idx(i, j)).find((k) => this.katliDonusYok(k));
      this.katliUyari = k === undefined ? null : { i: k % this.size, j: Math.floor(k / this.size) };
    }
    return n;
  }

  canZone(i: number, j: number, zone: ZoneType, density: Yogunluk = 0): boolean {
    if (this.satildi(i, j) || !isBuildable(this.terrain, i, j) || this.isRoad(i, j) || this.isPath(i, j) || this.railBlocks(i, j)) return false;
    if (this.buildingAt(i, j)?.service) return false; // hizmet binası bölge boyamayla silinmez (Yık kullanılır)
    if (this.decor[this.idx(i, j)] || this.ground[this.idx(i, j)]) return false; // süs de silinmez: çocuğun emeği
    const k = this.idx(i, j);
    return this.zones[k] !== zone || this.density[k] !== density;
  }

  /** Karede binanın çıkabileceği en yüksek seviye (yoğunluğa göre). */
  levelCap(k: number): 1 | 2 | 3 {
    return YOGUNLUK[this.density[k] as Yogunluk]?.enCok ?? 3;
  }

  /** Bölge boya. Başka bölgeye ait bina varsa kaldırılır. */
  zoneTiles(tiles: [number, number][], zone: ZoneType, density: Yogunluk = 0): number {
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canZone(i, j, zone, density)) continue;
      const k = this.idx(i, j);
      const same = this.zones[k] === zone;
      if (!same) this.zoneTick[k] = this.tick;
      this.zones[k] = zone;
      this.density[k] = density;
      n++;
      // Aynı bölgede yalnızca yoğunluk değişti: bina kalır, gerekirse alçalır (Not 31)
      const b = same ? this.buildingAt(i, j) : null;
      if (b && b.zone === zone) {
        const cap = this.levelCap(k);
        if (b.level > cap) { b.level = cap; this.version.buildings++; }
        else this.version.buildings++; // görünüm (kırsal model) değişebilir
        continue;
      }
      this.removeBuildingAt(i, j);
    }
    if (n) { this.zonedDirty = true; this.version.zones++; }
    return n;
  }

  // ---------- Hizmetler ----------

  /** Hizmet binası konabilir mi? Tüm alan kurulabilir ve boş, en az bir kenarı araç yoluna bitişik olmalı. Dönüş: yol yönü ya da -1. */
  /**
   * Hizmet binası buraya kurulabilir mi; kurulursa hangi yöne baksın (en yakın yola). -1: kurulamaz.
   * Yol şart değil (Not 10): yola bağlanana kadar kapsama vermez, üstünde 🛣️ simgesi çıkar.
   */
  serviceFacing(i: number, j: number, id: HizmetId, yon = 0): number {
    return this.serviceWhy(i, j, id, yon) ? -1 : this.serviceDir(i, j, id, yon);
  }

  /** Not 77: hizmetin kapladığı alan [en (i), boy (j)]. yon 0: uzun kenar i boyunca, 1: j boyunca. */
  hizmetEbat(id: HizmetId, yon = 0): [number, number] {
    const def = HIZMETLER[id], u = def.uzun ?? def.boyut;
    return yon ? [def.boyut, u] : [u, def.boyut];
  }

  /** Binanın yönü (uzun yapıda uzun kenar j boyuncaysa 1). */
  binaYon(b: Building): number {
    return (b.d ?? 1) > (b.w ?? 1) ? 1 : 0;
  }

  /**
   * Not 77: parmağın altındaki kareye göre hizmetin yeri (parmak binanın ortasında).
   * Uzun yapıda önce yatay, sığmazsa dikey denenir. Dönüş: sol-üst köşe, yön, alan ve kurulamazsa nedeni.
   */
  hizmetYeri(ci: number, cj: number, id: HizmetId): { i: number; j: number; yon: number; w: number; d: number; why: HizmetRed | null } {
    // Baraj: göl her yere sığmaz; parmağın yakınındaki ilk uygun yer seçilir
    if (id === 'baraj' && GOL.acik) {
      const i = ci - 1, j = cj - 1;
      if (this.inBounds(i, j) && this.golPlani(i, j) && !this.serviceWhy(i, j, id)) return { i, j, yon: 0, w: 3, d: 3, why: null };
      if (this.nearWaterArea(i, j, 3, GOL.dere + GOL.ara)) for (let r = 1; r <= GOL.ara; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++)
        if (Math.max(Math.abs(a), Math.abs(b)) === r && this.inBounds(i + a, j + b) && this.golPlani(i + a, j + b) && !this.serviceWhy(i + a, j + b, id)) return { i: i + a, j: j + b, yon: 0, w: 3, d: 3, why: null };
      return { i, j, yon: 0, w: 3, d: 3, why: this.serviceWhy(i, j, id) ?? 'golYer' };
    }
    const yonler = HIZMETLER[id].uzun ? [0, 1] : [0];
    type Yer = { i: number; j: number; yon: number; w: number; d: number; why: HizmetRed | null };
    let ilk: Yer | null = null, deniz: Yer | null = null, denizPuan = -1;
    for (const yon of yonler) {
      const [w, d] = this.hizmetEbat(id, yon);
      const i = ci - Math.floor((w - 1) / 2), j = cj - Math.floor((d - 1) / 2);
      const why = this.serviceWhy(i, j, id, yon);
      const r = { i, j, yon, w, d, why };
      if (!why && !HIZMETLER[id].denizeBak) return r;
      if (!why) { const p = this.denizYonu(i, j, w, d, yon).puan; if (p > denizPuan) { denizPuan = p; deniz = r; } }
      ilk ??= r;
    }
    return deniz ?? ilk!;
  }

  // ---------- Baraj gölü (SORULAR 269, `sim/baraj.ts`) ----------

  /** Göl yeri arayan için: üstünde hiçbir şey olmayan kare. */
  private golYeri(hersey = false): GolYeri {
    const bos = (k: number) => {
      const i = k % this.size, j = Math.floor(k / this.size);
      return !this.roads[k] && !this.paths[k] && !this.rails[k] && !this.metroStops[k] && !this.zones[k] && !this.decor[k] && !this.ground[k] && !this.tunnels[k]
        && !this.pisteAt[k] && !this.ucDurak(k) && !this.isIskele(k) && !this.buildingAt(i, j);
    };
    if (hersey) return { terrain: this.terrain, bos: () => true, kilit: () => false, dereOk: () => true };
    return {
      terrain: this.terrain, bos,
      // Bölge, süs ve meydan karesinin köşesi de tutulur: komşunun zemini eğilmesin
      kilit: (x, y) => {
        for (let j = y - 1; j <= y; j++) for (let i = x - 1; i <= x; i++) if (this.inBounds(i, j) && !bos(this.idx(i, j)) && !this.tasDisi(i, j)) return true;
        return false;
      },
      dereOk: (k) => !!this.editGuard.streamOk!(k % this.size, Math.floor(k / this.size)),
    };
  }
  /** Barajın kendi oturacağı karelerdeki bölge ve süs kalkar (öbür hizmetler gibi): köşesini tutmaz. */
  private tasDisi(i: number, j: number): boolean {
    const o = this.golOturan, k = this.idx(i, j);
    return !!o && i >= o[0] && j >= o[1] && i < o[0] + 3 && j < o[1] + 3 && !this.roads[k] && !this.paths[k] && !this.rails[k] && !this.buildingAt(i, j);
  }
  private golOturan: [number, number] | null = null;
  private golBellek = new Map<number, BarajGol | null>();
  private golAnahtar = '';

  /** (i, j) sol-üst köşeli barajın gölü; yer yoksa null. Şehir değişene kadar saklanır (önizleme ve yer ipucu çok sorar). */
  golPlani(i: number, j: number): BarajGol | null {
    const v = this.version, a = `${v.terrain}.${v.roads}.${v.paths}.${v.rails}.${v.zones}.${v.decor}.${v.buildings}`;
    if (a !== this.golAnahtar) { this.golAnahtar = a; this.golBellek.clear(); }
    const k = this.idx(i, j);
    let p = this.golBellek.get(k);
    if (p === undefined) {
      this.golOturan = [i, j];
      p = golPlani(this.golYeri(), i, j);
      this.golOturan = null;
      this.golBellek.set(k, p);
    }
    return p;
  }

  /** Şehir olmasa buraya göl sığar mıydı (nedeni doğru söylemek için; yalnızca araziye bağlı). */
  private bosGolVar(i: number, j: number): boolean {
    if (this.bosGolSurum !== this.version.terrain) { this.bosGolSurum = this.version.terrain; this.bosGol.clear(); }
    const k = this.idx(i, j);
    let v = this.bosGol.get(k);
    if (v === undefined) this.bosGol.set(k, v = !!golPlani(this.golYeri(true), i, j));
    return v;
  }
  private bosGol = new Map<number, boolean>();
  private bosGolSurum = -1;

  private golKur(b: Building, p: BarajGol): void {
    b.gol = p;
    golKaz(this.terrain, p);
    let agac = false;
    for (const k of [...p.g, ...p.uc, ...p.s.map((x) => x[0])]) agac = clearTrees(this.terrain, k % this.size, Math.floor(k / this.size)) || agac;
    if (new MapEditor(this.terrain).retile(...golKutu(p, this.size)) || agac) this.version.trees++;
    this.afterTerraform(false);
  }

  /** Baraj yıkıldı: arazi eski hâline döner (kesilen ağaçlar dönmez). */
  private golSil(p: BarajGol): void {
    const y = this.golYeri();
    golKapat(this.terrain, p, (x, z) => y.kilit(x, z));
    if (new MapEditor(this.terrain).retile(...golKutu(p, this.size))) this.version.trees++;
    this.afterTerraform(false);
  }

  /** Hizmet binası neden kurulamaz (önizleme etiketi); kurulabilirse null. */
  serviceWhy(i: number, j: number, id: HizmetId, yon = 0): HizmetRed | null {
    const def = HIZMETLER[id], n = def.boyut, [ew, ed] = this.hizmetEbat(id, yon);
    if (!hizmetVar(id, this.cag, this.map)) return 'yer';
    if (def.tek && [...this.buildings.values()].some((b) => b.service === id)) return 'tek';
    if (id === 'teknoloji' && !universiteVar(this)) return 'universite';
    if (id === 'firlatma' && !merkezOf(this)) return 'merkez';
    const duzle = def.kiyi || def.duzle;
    for (let dj = 0; dj < ed; dj++) for (let di = 0; di < ew; di++) {
      const x = i + di, y = j + dj;
      const ground = def.dag ? this.mountainOk(x, y) : isBuildable(this.terrain, x, y) || (def.ada && this.adaOk(x, y)) || (duzle && this.kiyiZemin(x, y));
      if (!ground) return def.ada && this.inBounds(x, y) && tileAt(this.terrain, x, y) === Tile.Water ? 'ada' : 'yer';
      if (this.isRoad(x, y) || this.isPath(x, y) || this.buildingAt(x, y) || this.railBlocks(x, y) || this.isIskele(this.idx(x, y)) || this.satildi(x, y)) return 'dolu';
    }
    if (id === 'baraj' && GOL.acik) {
      if (this.golPlani(i, j)) return null;
      if (!this.nearWaterArea(i, j, ew, GOL.dere, ed)) return 'kiyi';
      return this.bosGolVar(i, j) ? 'golDolu' : 'golYer';
    }
    if (duzle && this.kiyiDuzlem(i, j, ew, ed, !!def.duzle) === undefined) return 'dik';
    if (def.rayYani && !this.garYonu(i, j, ew, ed, yon).puan) return 'ray';
    if (def.kar && !this.nearSnow(i, j, n, 2)) return 'kar';
    if (def.kaya && !this.nearRock(i, j, n, 2)) return 'kaya';
    if (def.kiyi && !this.nearWaterArea(i, j, ew, 1, ed)) return def.ada ? 'ada' : 'kiyi';
    if (id === 'liman') { this.gemi.guncelle(this); if (!this.gemi.yol) return 'gemiYok'; if (this.gemi.limanSuyu(this, { i, j, w: n }) < 0) return 'gemi'; }
    if (KOY.tarim.includes(id) && !this.koyYakin(i, j, ew, ed)) return 'koy';
    if (KOY.koyYapisi.includes(id) && !this.koyYakin(i, j, ew, ed)) return 'koyAmbar';
    return null;
  }

  // ---------- Köy (Not 114) ----------

  /** Kırsal yoğunlukla çizilmiş bölge karesi. */
  koyKaresi(k: number): boolean {
    return this.zones[k] !== Zone.None && this.density[k] === 2;
  }

  /**
   * Dikdörtgen köyün içinde ya da yanında mı: çevresinde (yarıçap KOY.yaricap) kırsal bölge karesi var mı.
   * Altı kırsal çizilmiş tarım yapısı da köydedir (bina kurulunca bölge silinir, yoğunluk kalır).
   * Köy diye planlanan yer de köydür (Not 175).
   */
  koyYakin(i: number, j: number, w = 1, d = w): boolean {
    const r = KOY.yaricap;
    for (let y = j - r; y < j + d + r; y++) for (let x = i - r; x < i + w + r; x++) {
      if (!this.inBounds(x, y)) continue;
      const k = this.idx(x, y);
      if (this.koyKaresi(k)) return true;
      if (x >= i && x < i + w && y >= j && y < j + d && (this.density[k] === 2 || this.plan.koyMu(k))) return true;
    }
    return false;
  }

  /**
   * Köy alanı (Not 131 ipucu): tarım ve köy yapısının kurulabileceği boş kareler.
   * Her köy karesinin çevresi (yarıçap KOY.yaricap) ile altı kırsal kalmış boş kareler; bina, yol, patika, su hariç.
   */
  koyAlani(): number[] {
    const n = this.size, r = KOY.yaricap, isaret = new Uint8Array(n * n);
    for (let k = 0; k < n * n; k++) {
      if ((this.density[k] === 2 && !this.koyKaresi(k)) || this.plan.koyMu(k)) isaret[k] = 1;
      if (!this.koyKaresi(k)) continue;
      const i = k % n, j = Math.floor(k / n);
      for (let y = Math.max(0, j - r); y <= Math.min(n - 1, j + r); y++)
        for (let x = Math.max(0, i - r); x <= Math.min(n - 1, i + r); x++) isaret[y * n + x] = 1;
    }
    const sonuc: number[] = [];
    for (let k = 0; k < n * n; k++) {
      if (!isaret[k]) continue;
      const i = k % n, j = Math.floor(k / n);
      if (this.roads[k] || this.paths[k] || this.buildingAt(i, j) || tileAt(this.terrain, i, j) === Tile.Water) continue;
      sonuc.push(k);
    }
    return sonuc;
  }

  /**
   * Not 116: dikdörtgen köyün ortasında mı: çevresindeki (yarıçap KOY.yaricap) bölge karelerinin en az yarısı kırsal.
   * Şehrin kıyısında tek kırsal kare yetmez. Sonuç bina ve bölge sürümüne göre önbellekte.
   */
  kirsalda(i: number, j: number, w = 1, d = w): boolean {
    const key = this.version.zones * 100003 + this.version.buildings;
    if (this.kirsalSeen !== key) { this.kirsalSeen = key; this.kirsalBellek.clear(); }
    const ak = ((j * this.size + i) * 8 + w) * 8 + d;
    const v = this.kirsalBellek.get(ak);
    if (v !== undefined) return v;
    const r = KOY.yaricap;
    let kir = 0, diger = 0;
    for (let y = j - r; y < j + d + r; y++) for (let x = i - r; x < i + w + r; x++) {
      if (!this.inBounds(x, y)) continue;
      const k = this.idx(x, y);
      if (this.koyKaresi(k)) kir++;
      else if (this.zones[k] !== Zone.None) diger++;
    }
    const sonuc = kir > 0 && kir >= diger;
    this.kirsalBellek.set(ak, sonuc);
    return sonuc;
  }
  private kirsalSeen = -1;
  private kirsalBellek = new Map<number, boolean>();

  /** Not 116: köy modelini ve adını alan hizmet binası (köy itfaiyesi, köy karakolu, muhtarlık, köy okulu). */
  koyHizmeti(b: Building): boolean {
    return !!b.service && KOY.kirsalModel.includes(b.service) && this.kirsalda(b.i, b.j, b.w ?? 1, b.d ?? b.w ?? 1);
  }

  /** Not 116: binanın gösterilen adı (köydeyse köy adı). */
  binaAdi(b: Building): string {
    return (this.koyHizmeti(b) && KOY_HIZMET_AD[b.service!]) || hizmetAd(b.service!, b.cag ?? this.cag);
  }

  /**
   * Not 116: köy patikası: köyün yanındaki (yarıçap KOY.yaricap içinde kırsal bölge) yolsuz patika karesi.
   * Hizmet binasına yol sayılır, görev aracı yavaşça geçer. Patika, yol ya da bölge değişince bir kez taranır.
   */
  koyPatikasi(k: number): boolean {
    if (!this.paths[k] || this.roads[k]) return false;
    const key = (this.version.paths * 1009 + this.version.roads) * 1009 + this.version.zones;
    if (this.koyPatikaSeen !== key) {
      this.koyPatikaSeen = key;
      const N = this.size;
      this.koyPatika = new Uint8Array(N * N);
      for (let q = 0; q < N * N; q++) if (this.paths[q] && !this.roads[q] && this.koyYakin(q % N, Math.floor(q / N))) this.koyPatika[q] = 1;
    }
    return this.koyPatika[k] === 1;
  }
  private koyPatikaSeen = -1;
  private koyPatika = new Uint8Array(0);

  /** Not 175: köy planına kurulan köy yapısının altı kırsal sayılır; plan sonra silinse de yapı köyde kalır. */
  private koyDamga(id: HizmetId, k: number): void {
    if ((KOY.tarim.includes(id) || KOY.koyYapisi.includes(id)) && this.plan.koyMu(k)) this.density[k] = 2;
  }

  /** Haritada hiç köy (kırsal bölge ya da köy planı) var mı. */
  koyVar(): boolean {
    for (let k = 0; k < this.zones.length; k++) if (this.koyKaresi(k) || this.plan.koyMu(k)) return true;
    return false;
  }

  /** Bu tarım yapısı köyde mi (değilse yarı ürün). Tarım dışı binalar hep true. */
  koyde(b: Building): boolean {
    return !b.service || !KOY.tarim.includes(b.service) || this.koyYakin(b.i, b.j, b.w ?? 1, b.d ?? b.w ?? 1);
  }

  /**
   * Köy önerisi için yer (sorun görevi 📍): köy varsa kırsal karelerin ortasına en yakın kırsal kare;
   * yoksa şehrin ortasından en uzak, çevresi boş ve yapılabilir yol karesi.
   */
  koyYeri(): [number, number] | undefined {
    const N = this.size;
    const kir: number[] = [];
    for (let k = 0; k < this.zones.length; k++) if (this.koyKaresi(k)) kir.push(k);
    if (!kir.length) for (let k = 0; k < this.zones.length; k++) if (this.plan.koyMu(k)) kir.push(k);
    const ort = (ks: number[]) => [ks.reduce((t, k) => t + (k % N), 0) / ks.length, ks.reduce((t, k) => t + Math.floor(k / N), 0) / ks.length];
    if (kir.length) {
      const [cx, cz] = ort(kir);
      const k = kir.reduce((b, k) => (Math.hypot((k % N) - cx, Math.floor(k / N) - cz) < Math.hypot((b % N) - cx, Math.floor(b / N) - cz) ? k : b));
      return [k % N, Math.floor(k / N)];
    }
    const binalar = [...this.buildings.values()].map((b) => this.idx(b.i, b.j));
    if (!binalar.length) return undefined;
    const [cx, cz] = ort(binalar);
    let en: [number, number] | undefined, enUzak = -1;
    for (let k = 0; k < this.roads.length; k++) {
      if (!this.roads[k]) continue;
      const i = k % N, j = Math.floor(k / N);
      let bos = 0;
      for (let y = j - 2; y <= j + 2; y++) for (let x = i - 2; x <= i + 2; x++)
        if (this.inBounds(x, y) && isBuildable(this.terrain, x, y) && !this.isRoad(x, y) && !this.buildingAt(x, y) && !this.zones[this.idx(x, y)]) bos++;
      if (bos < KOY.yerBos) continue;
      const u = Math.hypot(i - cx, j - cz);
      if (u > enUzak) { enUzak = u; en = [i, j]; }
    }
    return en;
  }

  /** Köy yapısının gerçekten kurulabileceği, köyün ortasına en yakın kare (SORULAR 187: ders halkası). */
  koydeBosYer(id: HizmetId): [number, number] | undefined {
    const o = this.koyYeri();
    if (!o) return undefined;
    const N = this.size, uz = (k: number) => Math.hypot((k % N) - o[0], Math.floor(k / N) - o[1]);
    const k = this.koyAlani().sort((a, b) => uz(a) - uz(b)).find((k) => this.canService(k % N, Math.floor(k / N), id));
    return k === undefined ? undefined : [k % N, Math.floor(k / N)];
  }

  /** Bir binanın yakınında, yola değen ve bu hizmetin kurulabileceği en yakın kare (su dersinin dene adımı). */
  bosHizmetYeri(id: HizmetId, i: number, j: number): [number, number] | null {
    let en: [number, number] | null = null, uz = Infinity;
    for (let y = 0; y < this.size; y++) for (let x = 0; x < this.size; x++) {
      const u = Math.hypot(x - i, y - j);
      if (u >= uz || this.zones[this.idx(x, y)] || !DIRS.some(([a, b]) => this.inBounds(x + a, y + b) && this.isRoad(x + a, y + b)) || !this.canService(x, y, id)) continue;
      uz = u; en = [x, y];
    }
    return en;
  }

  /**
   * Denize kurulan yapının karesi (Kız Kulesi): su, köprü/iskele/vapur yolu değil,
   * en çok ADA.uzak kare ötede kara var.
   */
  adaOk(i: number, j: number): boolean {
    if (!this.inBounds(i, j) || tileAt(this.terrain, i, j) !== Tile.Water) return false;
    const k = this.idx(i, j);
    if (this.roads[k] || this.rails[k] || this.tekneVar(k) || this.vapurYollari.some((y) => y.includes(k))) return false;
    const R = ADA.uzak;
    for (let y = j - R; y <= j + R; y++) for (let x = i - R; x <= i + R; x++)
      if (this.inBounds(x, y) && tileAt(this.terrain, x, y) !== Tile.Water) return true;
    return false;
  }

  /** Denizdeki yapı en yakın kıyı yoluna baksın (DIRS: 0 güney j+1, 1 doğu, 2 kuzey, 3 batı). */
  private adaYon(i: number, j: number): number | undefined {
    const k = this.yakinYol(i, j, ROAD_REACH + ADA.uzak, (x, y) => this.binaYolu(x, y));
    if (k < 0) return undefined;
    const dx = (k % this.size) - i, dz = Math.floor(k / this.size) - j;
    return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 1 : 3) : (dz > 0 ? 0 : 2);
  }

  /** r kare çevresindeki (çapraz da) en yakın uygun yol karesi; yoksa -1. */
  yakinYol(i: number, j: number, r: number, ok: (i: number, j: number) => boolean): number {
    let best = -1, bd = Infinity;
    for (let y = j - r; y <= j + r; y++) for (let x = i - r; x <= i + r; x++) {
      if (!this.inBounds(x, y) || !ok(x, y)) continue;
      const d = (x - i) ** 2 + (y - j) ** 2;
      if (d < bd) { bd = d; best = this.idx(x, y); }
    }
    return best;
  }

  /** Kurulabilir hizmet binasının bakacağı yön (en yakın yol). */
  private serviceDir(i: number, j: number, id: HizmetId, yon = 0): number {
    const def = HIZMETLER[id], n = def.boyut;
    if (id === 'baraj' && GOL.acik) return this.golPlani(i, j)?.y ?? 0; // suya bakar
    // Not 77: uzun yapı uzun kenarındaki yola bakar (model uzun kenarı önde çizilir)
    if (def.uzun) {
      const [w, d] = this.hizmetEbat(id, yon);
      if (def.denizeBak) return this.denizYonu(i, j, w, d, yon).yon;
      if (def.rayYani) return this.garYonu(i, j, w, d, yon).yon;
      const r = this.edgeScan(i, j, w, yon ? 1 : 0, ROAD_REACH, (x, y) => this.binaYolu(x, y), d)?.d;
      return yon ? (r === 3 ? 3 : 1) : (r === 2 ? 2 : 0);
    }
    // Denizdeki yapıya kıyıdaki yol biraz daha uzaktan da ulaşır (kayıkla)
    const adaY = def.ada ? this.adaYon(i, j) : undefined;
    return this.edgeScan(i, j, n, 0, ROAD_REACH, (x, y) => this.binaYolu(x, y))?.d
      ?? adaY
      ?? this.edgeScan(i, j, n, 0, TELEFERIK.yakin, (x, y) => this.cableEnds.has(this.idx(x, y)))?.d
      ?? (YAYA_YETER.has(id) || !ARAC_ISTER.has(id) ? this.edgeScan(i, j, n, 0, 1, (x, y) => this.isPath(x, y))?.d : undefined) ?? 0;
  }

  // ---------- Gar (SORULAR 236, `data/gar.ts`) ----------

  /** Garın istasyonu olabilecek ray kareleri: önce ortadaki. Tren garında sırtındaki sıra, Haydarpaşa'da önündeki iki sıra. */
  private garKareleri(i: number, j: number, w: number, d: number, tur: 'sirt' | 'on', facing: number): number[] {
    const y = tur === 'sirt' ? (facing + 2) % 4 : facing; // rayın olduğu yan: 0 +z, 1 +x, 2 −z, 3 −x
    const uz = y % 2 ? d : w, sira = Array.from({ length: uz }, (_, k) => k).sort((a, b) => Math.abs(a - (uz - 1) / 2) - Math.abs(b - (uz - 1) / 2));
    const dogu = (y % 2 === 1) === (tur === 'on'), out: number[] = []; // rayın ekseni
    for (let r = 0; r < (tur === 'on' ? 2 : 1); r++) for (const s of sira) {
      const x = y === 1 ? i + w + r : y === 3 ? i - 1 - r : i + s, z = y === 0 ? j + d + r : y === 2 ? j - 1 - r : j + s;
      if (!this.inBounds(x, z)) continue;
      const k = this.idx(x, z);
      if (this.rails[k] !== Ray.Tren || (this.railNet.mask(k) & (dogu ? 0b0101 : 0b1010))) continue;
      if (this.stops[k] || this.stopKind(x, z) === Ray.Tren) out.push(k);
    }
    return out;
  }

  /** Tren garının sırtını döneceği yan: istasyonu olan, yoksa düz rayı çok olan. puan 0: yanında uygun ray yok. */
  private garYonu(i: number, j: number, w: number, d: number, yon: number): { yon: number; puan: number } {
    const puan = (f: number) => { const k = this.garKareleri(i, j, w, d, 'sirt', f); return k.length + (k.some((x) => this.stops[x]) ? 10 : 0); };
    const a = yon ? 1 : 0, b = a + 2, pa = puan(a), pb = puan(b);
    return pb > pa ? { yon: b, puan: pb } : { yon: a, puan: pa };
  }

  private garYerleri(b: Building): number[] {
    return this.garKareleri(b.i, b.j, b.w ?? 1, b.d ?? 1, GAR_TUR[b.service!]!, b.facing);
  }

  /** Garın istasyonu (kare), yoksa -1. */
  garDurak(b: Building): number {
    return this.garYerleri(b).find((k) => this.stops[k]) ?? -1;
  }

  /** İstasyonu olmayan garların yanında ray varsa istasyon kendiliğinden açılır (bedeli garın içinde). */
  private garDurakAc(): void {
    if (!GAR.acik) return;
    for (const b of this.buildings.values()) {
      if (!b.service || !GAR_TUR[b.service]) continue;
      const y = this.garYerleri(b);
      if (!y.length || y.some((k) => this.stops[k])) continue;
      this.stops[y[0]] = 1;
      this.version.rails++;
    }
  }

  private garKareIz = '';
  private garKare: readonly number[] = [];
  /** Garların istasyon kareleri (trenlerin çıkış yeri); içerik değişmedikçe aynı dizi. */
  get garKareler(): readonly number[] {
    const iz = `${GAR.acik}.${this.version.rails}.${this.version.buildings}`;
    if (iz !== this.garKareIz) {
      this.garKareIz = iz;
      const y: number[] = [];
      if (GAR.acik) for (const b of this.buildings.values()) if (b.service && GAR_TUR[b.service]) { const k = this.garDurak(b); if (k >= 0) y.push(k); }
      if (y.join() !== this.garKare.join()) this.garKare = y;
    }
    return this.garKare;
  }

  private garIz = '';
  private garMap = new Map<number, Building>();
  /** Garlı istasyonlar: istasyon karesi → gar (yola ya da patikaya bağlı olanlar). */
  get garDuraklar(): ReadonlyMap<number, Building> {
    const v = this.version, iz = GAR.acik ? `${v.rails}.${v.buildings}.${v.roads}.${v.paths}` : '';
    if (iz !== this.garIz) {
      this.garIz = iz;
      this.garMap.clear();
      if (GAR.acik) for (const b of this.buildings.values()) {
        if (!b.service || !GAR_TUR[b.service] || !this.serviceConnected(b)) continue;
        const k = this.garDurak(b);
        if (k >= 0) this.garMap.set(k, b);
      }
    }
    return this.garMap;
  }

  /** Gara dokununca söylenecek hâl. */
  garHal(b: Building): keyof typeof GAR_METIN | null {
    if (!GAR.acik || !b.service || !GAR_TUR[b.service]) return null;
    const k = this.garDurak(b);
    if (k < 0) return 'raysiz';
    if (!this.serviceConnected(b)) return 'yolsuz';
    return this.traffic.yolcular.durakAt(k) < 0 ? 'tekDurak' : 'calisiyor';
  }

  /** SORULAR 239: arka uzun kenarı denizi en çok gören yön ve o kenarın önündeki (4 kare) su karesi sayısı. */
  private denizYonu(i: number, j: number, w: number, d: number, yon: number): { yon: number; puan: number } {
    const su = (x: number, y: number) => (this.inBounds(x, y) && tileAt(this.terrain, x, y) === Tile.Water ? 1 : 0);
    let bir = 0, iki = 0; // bir: sol/üst kenarın önü, iki: sağ/alt kenarın önü
    for (let r = 1; r <= 4; r++) for (let k = 0; k < (yon ? d : w); k++) {
      bir += yon ? su(i - r, j + k) : su(i + k, j - r);
      iki += yon ? su(i + w - 1 + r, j + k) : su(i + k, j + d - 1 + r);
    }
    return { yon: iki > bir ? (yon ? 3 : 2) : (yon ? 1 : 0), puan: Math.max(bir, iki) };
  }

  /** Not 75: kıyı yapısının karesi: kara (kum, kaya, eğim serbest), dere değil. Kurulurken düzlenir. */
  private kiyiZemin(i: number, j: number): boolean {
    return this.inBounds(i, j) && tileAt(this.terrain, i, j) !== Tile.Water && !this.terrain.streams[this.idx(i, j)];
  }

  /**
   * Not 75: kıyı yapısının altını düzleme planı. null: düzlemeye gerek yok (zaten kurulabilir ya da denizde);
   * undefined: düzlenemez (çok dik ya da kilitli köşeler farklı yükseklikte); yoksa hedef yükseklik ve değişecek köşeler.
   */
  kiyiDuzlem(i: number, j: number, n: number, m = n, tamDuz = false): { h: number; koseler: number[] } | null | undefined {
    let gerek = false;
    for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) {
      const x = i + di, y = j + dj;
      if (!this.inBounds(x, y) || tileAt(this.terrain, x, y) === Tile.Water) return null;
      if (!isBuildable(this.terrain, x, y)) gerek = true;
    }
    // Not 77: düz yer isteyen yapı (havalimanı) hafif eğimde de düzlenir (pist dümdüz olmalı)
    if (!gerek && tamDuz) {
      const S0 = this.size + 1;
      let lo = Infinity, hi = -Infinity;
      for (let y = j; y <= j + m; y++) for (let x = i; x <= i + n; x++) { const h = this.terrain.heights[y * S0 + x]; lo = Math.min(lo, h); hi = Math.max(hi, h); }
      gerek = hi - lo > KIYI_DUZLE.kilitPay;
    }
    if (!gerek) return null;
    const t = this.terrain, S = this.size + 1, W = t.waterLevel;
    const hs: number[] = [], kilitli: number[] = [], kara: number[] = [];
    for (let y = j; y <= j + m; y++) for (let x = i; x <= i + n; x++) {
      const h = t.heights[y * S + x];
      hs.push(h);
      if (h >= W) kara.push(h);
      if (this.editGuard.lockCorner(x, y)) kilitli.push(h);
    }
    if (Math.max(...hs) - Math.min(...hs) > KIYI_DUZLE.azami) return undefined;
    let h: number;
    if (kilitli.length) {
      const lo = Math.min(...kilitli), hi = Math.max(...kilitli);
      if (hi - lo > KIYI_DUZLE.kilitPay) return undefined;
      h = (lo + hi) / 2;
      if (h < W + KIYI_DUZLE.ustSu) return undefined;
    } else {
      h = Math.max(W + KIYI_DUZLE.ustSu, kara.length ? kara.reduce((a, b) => a + b, 0) / kara.length : W);
    }
    const koseler: number[] = [];
    for (let y = j; y <= j + m; y++) for (let x = i; x <= i + n; x++)
      if (Math.abs(t.heights[y * S + x] - h) > 1e-4) koseler.push(y * S + x);
    return { h, koseler };
  }

  /** Dağ binası karesi: su ve dere değil (eğim, kaya ve kar serbest). */
  private mountainOk(i: number, j: number): boolean {
    return this.inBounds(i, j) && tileAt(this.terrain, i, j) !== Tile.Water && !this.terrain.streams[this.idx(i, j)];
  }

  /** Alanın çevresinde (r kare içinde) su var mı (balıkçı). */
  nearWaterArea(i: number, j: number, n: number, r: number, m = n): boolean {
    for (let y = j - r; y < j + m + r; y++) for (let x = i - r; x < i + n + r; x++)
      if (this.inBounds(x, y) && !this.terrain.gol?.[this.idx(x, y)] && (tileAt(this.terrain, x, y) === Tile.Water || tileAt(this.terrain, x, y) === Tile.Sand)) return true; // kumsal da kıyı (Not 63)
    return false;
  }

  /** Alanın çevresinde (r kare içinde) karlı kare var mı. */
  nearSnow(i: number, j: number, n: number, r: number): boolean {
    for (let y = j - r; y < j + n + r; y++) for (let x = i - r; x < i + n + r; x++)
      if (this.inBounds(x, y) && tileAt(this.terrain, x, y) === Tile.Snow) return true;
    return false;
  }


  canService(i: number, j: number, id: HizmetId, yon = 0): boolean {
    return this.serviceFacing(i, j, id, yon) >= 0;
  }

  placeService(i: number, j: number, id: HizmetId, yon = 0): boolean {
    const facing = this.serviceFacing(i, j, id, yon);
    if (facing < 0 || !this.unlocked('hizmet', id)) return false;
    const def = HIZMETLER[id], [n, m] = this.hizmetEbat(id, yon);
    // Not 75: kıyı yapısının altı düzlenir (köşe başına arazi bedeli); sonra yer yine uygun değilse geri alınır. Not 77: havalimanı da
    const gol = id === 'baraj' && GOL.acik ? this.golPlani(i, j) : null;
    const plan = !gol && (def.kiyi || def.duzle) ? this.kiyiDuzlem(i, j, n, m, !!def.duzle) : null;
    if (plan === undefined) return false;
    const eski = plan ? plan.koseler.map((k) => this.terrain.heights[k]) : [];
    const armagan = this.armaganVar(id);
    const bedel = (armagan ? 0 : HIZMET_FIYAT[id].fiyat) + (plan ? this.terraformCost(plan.koseler.length, 0) : 0);
    if (this.mode !== 'serbest' && this.money < bedel) { this.refused = 'para'; return false; }
    let agac = false;
    if (plan) {
      for (const k of plan.koseler) this.terrain.heights[k] = plan.h;
      agac = new MapEditor(this.terrain).retile(i - 1, j - 1, i + n, j + m);
      const geriAl = () => { plan.koseler.forEach((k, x) => { this.terrain.heights[k] = eski[x]; }); new MapEditor(this.terrain).retile(i - 1, j - 1, i + n, j + m); };
      let tamam = true;
      for (let dj = 0; dj < m && tamam; dj++) for (let di = 0; di < n; di++) if (tileAt(this.terrain, i + di, j + dj) === Tile.Water) { tamam = false; break; }
      if (tamam && def.kiyi && !this.nearWaterArea(i, j, n, 1, m)) tamam = false;
      if (tamam && id === 'liman') { this.gemi.guncelle(this); tamam = !!this.gemi.yol && this.gemi.limanSuyu(this, { i, j, w: n }) >= 0; }
      if (!tamam) { geriAl(); return false; }
    }
    if (!this.pay(bedel)) return false;
    if (plan) this.afterTerraform(agac);
    for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) {
      const k = this.idx(i + di, j + dj);
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      this.koyDamga(id, k);
      if (clearTrees(this.terrain, i + di, j + dj)) this.version.trees++;
    }
    const b: Building = { id: this.nextId++, i, j, zone: 0, level: 1, service: id, facing, variant: this.rng.int(0, 7), bornTick: this.tick };
    if (n > 1 || m > 1) { b.w = n; b.d = m; }
    this.buildings.set(this.idx(i, j), b);
    this.version.buildings++;
    if (gol) this.golKur(b, gol);
    if (GAR_TUR[id]) this.garDurakAc();
    if (!armagan) this.sartliKur(id, i, j);
    if (armagan) { this.armaganGun = this.day; this.events.news.push({ text: ARMAGAN.kullanildi, i, j }); }
    // Köy 5. aşama: ilk tarla kurulunca Tarladan Sofraya dersi önerilir (bir kez)
    if (id === 'tarla' && !this.akademi.has(KOY.bicerdoverDers) && this.serviceCount('tarla') === 1) this.events.news.push({ text: AKADEMI_METIN.tarimOner, i, j });
    this.updateStats();
    this.koyKutla();
    return true;
  }

  /** Bir karedeki hizmet düzeyi (0..1). */
  coverageAt(i: number, j: number, kind: Kapsam): number {
    if (this.coverageVersion !== this.coverageKey()) this.buildCoverage();
    return this.inBounds(i, j) ? this.coverage[kind][this.idx(i, j)] : 0;
  }

  /** Bütün kapsam haritası (görüntü katmanı için). */
  coverageMap(kind: Kapsam): Float32Array {
    if (this.coverageVersion !== this.coverageKey()) this.buildCoverage();
    return this.coverage[kind];
  }

  /** Kapsama, bina, yol ya da patika değişince yeniden hesaplanır (bağlantı değişebilir). */
  private coverageKey(): string {
    const v = this.version;
    return `${v.buildings}.${v.roads}.${v.paths}.${v.decor}.${v.rails}.${v.trees}.${this.plan.surum}.${this.sevincSurum}.${this.yazAcik ? 1 : 0}`;
  }

  private buildCoverage(): void {
    this.coverageVersion = this.coverageKey();
    this.refreshServiceFacing();
    const N = this.size;
    for (const k of KAPSAMLAR) this.coverage[k] = new Float32Array(N * N);
    for (const b of this.buildings.values()) {
      if (!b.service || !this.serviceConnected(b)) continue;
      const def = HIZMETLER[b.service];
      const cx = b.i + (b.w ?? 1) / 2, cz = b.j + (b.d ?? 1) / 2;
      const kat = def.yaz && !this.yazAcik ? YAZ.kis : 1; // Not 84: açık havuz kışın kapalı
      for (const [kind, [r, p0]] of Object.entries(def.kapsam) as [Kapsam, [number, number]][]) {
        const power = p0 * kat;
        const grid = this.coverage[kind];
        for (let j = Math.max(0, Math.floor(cz - r)); j < Math.min(N, Math.ceil(cz + r)); j++)
          for (let i = Math.max(0, Math.floor(cx - r)); i < Math.min(N, Math.ceil(cx + r)); i++) {
            const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cz) / r;
            if (d >= 1) continue;
            const v = power * (1 - d * d * 0.7);
            const k = j * N + i;
            if (v > grid[k]) grid[k] = v;
          }
      }
    }
    this.addDecorCoverage();
    this.ormanHavasiUygula();
    this.ucakSesiUygula();
    this.sevincUygula();
  }

  /** Yaşayan şehir A: o anki takvim olayı (yılbaşı, 23 Nisan...), yoksa null. Yalnızca takvimden; kayıt gerekmez. */
  get takvimOlay(): TakvimOlay | null {
    return takvimAt(this.ay, this.hour, this.year);
  }
  private takvimSon: string | null | undefined = undefined;
  /** 23 Nisan armağanı bu bayramda kullanıldı mı (bayram günü sırası; kayda yazılmaz). */
  private armaganGun = -1;

  /** 23 Nisan armağanı şu an geçerli mi (bütçeli modda, bayramda, henüz kullanılmadı). */
  armaganVar(id: HizmetId): boolean {
    const o = this.takvimOlay;
    return !!o?.armagan && this.mode !== 'serbest' && this.armaganGun !== this.day && (id === 'park' || !!HIZMETLER[id].eglence);
  }

  /** Saatlik: takvim olayı başlarken/biterken ve olayın anlarında haber. Yüklemeden sonraki ilk saat yalnızca durumu öğrenir. */
  private takvimSaatlik(): void {
    const o = this.takvimOlay, id = o?.id ?? null;
    if (this.takvimSon !== undefined && id !== this.takvimSon) {
      if (o) {
        // Tek balon (aynı tikteki son haber gösterilir); ses cümle cümle kayıttan çalar
        const bas = o.eskiAd && this.year < o.eskiAd.once ? o.eskiAd.haberBas : o.haberBas;
        this.events.news.push({ text: o.armagan && this.mode !== 'serbest' ? `${bas} ${ARMAGAN.haber}` : bas, i: -1, j: -1 });
      } else {
        const eski = this.takvimSon ? takvimOlayi(this.takvimSon) : null;
        if (eski?.haberBit) this.events.news.push({ text: eski.haberBit, i: -1, j: -1 });
      }
    }
    if (o?.anlar && this.takvimSon !== undefined) {
      const t = takvimSaati(this.ay, Math.round(this.hour) % 24);
      for (const an of o.anlar) if (an.t === t) this.events.news.push({ text: an.metin, i: -1, j: -1 });
    }
    this.takvimSon = id;
  }

  /** Son duyurulan Ramazan (kayda yazılmaz; yüklemeden sonraki ilk saat yanan mahyayı bilinir sayar). */
  private mahyaNo: number | null | undefined = undefined;
  /** SORULAR 251: Ramazan’da bir kez, mahyalar yanınca haber. İlk adımlarda, sakin açılışta ve başka haber varken bekler. */
  private mahyaSaat(): void {
    if (this.map !== 'istanbul') return;
    const an = mahyaAt(this.ay, this.hour + 1e-6, this.year), cami = an && an.no !== this.mahyaNo ? mahyaCamileri(this)[0] : undefined;
    if (this.mahyaNo === undefined) { this.mahyaNo = cami ? an!.no : null; return; }
    if (!cami || this.mesgul || this.merkez || this.events.sakin > 0 || this.events.news.length) return;
    this.mahyaNo = an!.no;
    this.events.news.push({ text: MAHYA_METIN.haber, i: cami.i, j: cami.j });
    this.gunlugeYaz(MAHYA_METIN.ikon, MAHYA_METIN.gunluk);
  }

  private meydanBellek: { a: string; v: Meydan[] } | null = null;
  /** Meydan taşı döşeli alanlar (SORULAR 252), en iyisi önce. */
  get meydanlar(): Meydan[] {
    const v = this.version, a = `${v.decor}|${v.roads}|${v.paths}|${v.buildings}|${v.rails}`;
    if (this.meydanBellek?.a !== a) this.meydanBellek = { a, v: meydanlarHesap(this) };
    return this.meydanBellek.v;
  }
  /** Kent meydanı duyuruldu mu (kayda yazılmaz; ilk saat var olanı bilinir sayar). */
  private meydanVar: boolean | undefined = undefined;
  /** İlk kent meydanı tamamlanınca bir kez haber. */
  private meydanSaat(): void {
    if (this.meydanVar) return;
    const m = kentMeydani(this);
    if (this.meydanVar === undefined) { this.meydanVar = !!m; return; }
    if (!m || this.mesgul || this.merkez || this.events.sakin > 0 || this.events.news.length || this.takvimOlay?.id === 'anma') return;
    this.meydanVar = true;
    this.events.news.push({ text: KENT_MEYDANI_METIN.haber, i: Math.floor(m.orta[0]), j: Math.floor(m.orta[1]) });
  }

  /** Bandonun duyurulduğu gün (kayda yazılmaz; yüklemeden sonraki ilk saat çalan bandoyu bilinir sayar). */
  private bandoGun: number | undefined = undefined;
  /** SORULAR 252: bando çalmaya başlayınca günde bir haber; başka haber varken bekler. */
  private bandoSaat(): void {
    const m = bandoCalar(this.hour + 1e-6) ? bandoMeydani(this) : null;
    if (this.bandoGun === undefined) { this.bandoGun = m ? this.day : -1; return; }
    if (!m || this.bandoGun === this.day || this.mesgul || this.events.sakin > 0 || this.events.news.length) return;
    this.bandoGun = this.day;
    this.events.news.push({ text: BANDO_METIN.haber, i: Math.floor(m.orta[0]), j: Math.floor(m.orta[1]) });
    this.gunlugeYaz(BANDO_METIN.ikon, BANDO_METIN.gunluk);
  }

  /** Hava olayları ayarı kapalı (main yazar): görünmeyen fırtına haber de vermez. */
  havaKapali = false;
  /** Vapurlar iskelede bekliyor (fırtına ya da oyuncunun kararı); her tikte hesaplanır. */
  vapurKapali = false;
  /** Oyuncunun vapurları önceden durdurduğu fırtına (başladığı dilim, kayıtta `vapurDur`), yoksa −1. */
  vapurDur = -1;
  /** İskelede ıslananların refaha etkisinin bittiği tik (kayıtta `islak`). */
  islakBitis = 0;
  /** SORULAR 270: ilk sarsıntı yaşandı (sonrakilerde toplanma alanı aranır); eksik hazırlığın refahtaki etkisinin bittiği tik. */
  sarsintiGordu = false;
  hazirlikBitis = 0;
  get hazirlikPayi(): number { return hazirlikPay(this); }
  /** Yüklemeden sonraki ilk tik yalnızca durumu öğrenir (süren fırtına yeniden ıslatmasın). */
  private vapurBilinir = false;
  /** Fırtınada duracak vapur var mı. */
  get firtinaVapur(): boolean { return FIRTINA.vapur.acik && this.vapurlar.length > 0; }

  private vapurHava(): void {
    const f = this.firtinaVapur && firtinaOlur(this) ? siradakiFirtina(this) : undefined;
    if (this.vapurDur >= 0 && f?.bas !== this.vapurDur) this.vapurDur = -1; // o fırtına geçti
    const suruyor = !!f && f.bas <= simdiki(this), kapali = suruyor || this.vapurDur >= 0;
    if (kapali !== this.vapurKapali) {
      this.vapurKapali = kapali;
      // Uyarısı duyurulmamış fırtına kimseyi cezalandırmaz
      if (this.vapurBilinir && suruyor && this.firtinaSon?.bas === f!.bas && this.vapurSefer.iskeleler().length) this.islakBitis = this.tick + FIRTINA.vapur.saat * TICKS_PER_HOUR;
      this.traffic.rayPayiYenile();
    }
    this.vapurBilinir = true;
  }

  /** Bu fırtınada su basabilecek yerler (SORULAR 262, 3. adım): bir kez seçilir, kayda yazılır; yıkılan yol düşer. */
  get suYerleri(): SuYeri[] {
    const s = `${this.version.roads}.${this.version.terrain}`;
    if (!this.suSecilen) { if (!this.suFirtina?.basar) return []; this.suSecilen = this.kiyiYerleri; this.suYerBellek = null; }
    if (this.suYerBellek?.s !== s) this.suYerBellek = { s, l: this.suSecilen.map((y) => ({ no: y.no, kareler: y.kareler.filter((k) => alcakYol(this, k)) })).filter((y) => y.kareler.length) };
    return this.suYerBellek.l;
  }
  private suSecilen: SuYeri[] | null = null;
  /** Fırtına yokken de su basabilecek yerler (önlem almak için): bilinen fırtınanınki, yoksa bugünkü yollara göre. */
  get kiyiYerleri(): SuYeri[] {
    if (this.suSecilen) return this.suYerleri;
    const s = `${this.version.roads}.${this.version.terrain}`;
    if (this.kiyiBellek?.s !== s) this.kiyiBellek = { s, l: suYerleri(this) };
    return this.kiyiBellek.l;
  }
  private kiyiBellek: { s: string; l: SuYeri[] } | null = null;
  private onlemBellek: { s: string; m: Map<string, SuOnlem> } = { s: '', m: new Map() };
  /** Yerin önlemleri ve riski (ağaç, süs, yapı ya da yol değişince yeniden). */
  suOnlem(y: SuYeri): SuOnlem {
    const v = this.version, s = `${v.roads}.${v.paths}.${v.terrain}.${v.trees}.${v.decor}.${v.buildings}`, a = y.kareler.join();
    if (this.onlemBellek.s !== s) this.onlemBellek = { s, m: new Map() };
    return this.onlemBellek.m.get(a) ?? this.onlemBellek.m.set(a, suOnlem(this, y)).get(a)!;
  }
  /** Önlemi yetmeyen yerler: fırtınada su basar. */
  private get suRiskli(): SuYeri[] { return this.suYerleri.filter((y) => this.suOnlem(y).risk > 0 && !this.kumHazir(y.no)); }
  private suYerBellek: { s: string; l: SuYeri[] } | null = null;
  /** Şu an su altında kalan ve oyuncunun kapattığı yol kareleri. */
  suda: ReadonlySet<number> | undefined = undefined;
  kapaliYol: ReadonlySet<number> | undefined = undefined;
  /** Görüntü bununla yenilenir. */
  suSurum = 0;
  /** Kararların ait olduğu fırtına (dilim), kapatılan yerler ve suda kalan arabalar [yer, kare] (kayıtta `suBasan`). */
  suBas = -1;
  suKapali = new Set<number>();
  /** SORULAR 295: kararın ait olduğu fırtına (dilim), durdurma isteği, durdurulan güller, arızalı güller (kare → bittiği tik), hasarı işlenen fırtına. */
  gulBas = -1;
  gulIstek = false;
  gulBagli = new Set<number>();
  gulAriza = new Map<number, number>();
  private gulVurdu = -1;
  /** Fırtına yüzünden şu an üretilmeyen elektrik. */
  gulKayip = 0;
  /** Elektrik yalnızca fırtına yüzünden mi yetmiyor (yeni kaynak kurmak gerekmez). */
  get elektrikFirtina(): boolean { const e = this.supply.elektrik; return this.gulKayip > 0 && e.uretim < e.tuketim && e.uretim + this.gulKayip >= e.tuketim; }
  private gulDonen(): number[] {
    const l: number[] = [];
    for (const [k, b] of this.buildings) if (b.service === 'ruzgar' && !this.gulBagli.has(k) && !this.gulAriza.has(k)) l.push(k);
    return l.sort((a, b) => a - b);
  }
  /** Uyarı kartı: kaç gül var, kaçı durdu, kaçı daha yetişir. Gül yoksa ya da fırtına sarıysa null. */
  gulBilgi(): { hepsi: number; durdu: number; yetisir: number; istek: boolean; yetmez: boolean } | null {
    const b = FIRTINA.gul.acik ? firtinaBilgi(this) : null, donen = b ? this.gulDonen() : [], durdu = this.gulBagli.size;
    if (!b || b.seviye === 'sari' || !(donen.length + durdu)) return null;
    const kalan = b.hal === 'geliyor' ? (b.bas - simdiki(this)) * HAVA.dilim - (this.hour % HAVA.dilim) : 0, yetisir = Math.min(donen.length, Math.floor((kalan + 1e-6) / FIRTINA.gul.saat));
    const guc = yetisir * HIZMETLER.ruzgar.uretim!.elektrik! * (this.elektrikUsta ? elektrikPayi('ruzgar', this.ay) : 1), e = this.supply.elektrik;
    return { hepsi: donen.length + durdu, durdu, yetisir, istek: this.gulIstek && this.gulBas === b.bas, yetmez: e.uretim - guc < e.tuketim };
  }
  /** Uyarı kartındaki düğme: gülleri fırtınadan önce durdur ya da vazgeç. */
  gulDurdur(on: boolean): boolean {
    const b = firtinaBilgi(this), g = this.gulBilgi();
    if (b?.hal !== 'geliyor' || !g || on === g.istek || (on && !g.yetisir)) return false;
    this.gulBas = b.bas; this.gulIstek = on;
    if (!on) this.gulBagli.clear();
    this.updateStats();
    return true;
  }
  /** Arızalı gülün onarımı 0..1 (SORULAR 300): fırtına sürerken 0, geçince ilerler. Arızalı değilse null. Ekip kendiliğinden onarır, tamirci binası gerekmez. */
  gulOnarim(key: number): number | null {
    const t = this.gulAriza.get(key);
    return t === undefined ? null : Math.max(0, Math.min(1, 1 - (t - this.tick) / (FIRTINA.gul.tamir * TICKS_PER_HOUR)));
  }
  private gulSaat(): void {
    const A = FIRTINA.gul;
    for (const [k, t] of this.gulAriza) if (t <= this.tick || this.buildings.get(k)?.service !== 'ruzgar') { this.gulAriza.delete(k); this.version.needs++; }
    for (const k of this.gulBagli) if (this.buildings.get(k)?.service !== 'ruzgar') this.gulBagli.delete(k);
    const f = A.acik && firtinaOlur(this) ? siradakiFirtina(this) : undefined;
    if (this.gulBas >= 0 && f?.bas !== this.gulBas) { this.gulBas = -1; this.gulIstek = false; this.gulBagli.clear(); }
    if (!f || ozelGun(this, f)) return;
    const kalan = Math.round(f.bas * HAVA.dilim - (this.day - 1) * 24 - this.hour);
    if (kalan > 0) {
      const d = this.gulIstek && this.gulBas === f.bas && kalan % A.saat === 0 ? this.gulDonen() : [];
      if (d.length && kalan <= d.length * A.saat) this.gulBagli.add(d[0]);
    } else if (kalan < 0 && this.gulVurdu !== f.bas && this.firtinaSon?.bas === f.bas) {
      this.gulVurdu = f.bas; // yalnızca duyurulmuş fırtına
      const d = this.gulDonen().sort((a, b) => hash2(a, f.bas, this.seed) - hash2(b, f.bas, this.seed)).slice(0, Math.ceil(this.gulDonen().length / A.pay));
      const bitis = this.tick + Math.round((f.son * HAVA.dilim - (this.day - 1) * 24 - this.hour + A.tamir) * TICKS_PER_HOUR);
      for (const k of d) this.gulAriza.set(k, bitis);
      if (d.length) this.version.needs++;
    }
  }
  /** Kum torbası dizilen yerler: yer → ekibin bitirdiği tik (SORULAR 295). */
  suKum = new Map<number, number>();
  private kumHazir(no: number): boolean { return this.tick >= (this.suKum.get(no) ?? Infinity); }
  /** Yaklaşan fırtınada bu yer için kum torbası: bitmesine kaç saat var, çağrılabilir mi, bedeli. Söz konusu değilse null. */
  kumBilgi(y: SuYeri): { hal: 'yok' | 'gec' | 'dizili'; saat: number; fiyat: number } | null {
    const K = FIRTINA.kum, b = K.acik ? firtinaBilgi(this) : null;
    if (!b || this.suOnlem(y).risk < 1) return null;
    const bitis = this.suKum.get(y.no), fiyat = y.kareler.length * K.fiyat;
    if (bitis !== undefined) return { hal: 'dizili', saat: Math.max(0, Math.ceil((bitis - this.tick) / TICKS_PER_HOUR)), fiyat };
    if (b.hal !== 'geliyor') return null;
    const kalan = (b.bas - simdiki(this)) * HAVA.dilim - (this.hour % HAVA.dilim), sira = Math.max(this.tick, ...this.suKum.values()) + K.saat * TICKS_PER_HOUR;
    return { hal: sira <= this.tick + kalan * TICKS_PER_HOUR + 1 ? 'yok' : 'gec', saat: Math.ceil((sira - this.tick) / TICKS_PER_HOUR), fiyat };
  }
  /** Uyarı kartındaki düğme: ekibi çağır. */
  kumDiz(no: number): 'tamam' | 'sirada' | 'para' | null {
    const y = this.suBilinen.find((x) => x.no === no), k = y && this.kumBilgi(y);
    if (!k || k.hal !== 'yok') return null;
    const sirada = [...this.suKum.values()].some((t) => t > this.tick);
    if (!this.pay(k.fiyat, 'cekici')) return 'para';
    this.suBas = firtinaBilgi(this)!.bas;
    this.suKum.set(no, this.tick + k.saat * TICKS_PER_HOUR);
    this.suKapali.delete(no); // yol açık kalabilir
    this.suSurum++;
    this.suHava();
    return sirada ? 'sirada' : 'tamam';
  }
  suKalan: [number, number][] = [];
  /** Biten fırtınanın özeti; kayda yazılmaz. */
  firtinaSonuc: FirtinaSonuc | null = null;
  private suIz = '';
  private suBildi = false;
  private suFirtina: (Firtina & { basar: boolean }) | null = null;

  /** Oyuncunun bildiği yerler: uydu ya da teknoloji merkezi önceden gösterir, yoksa fırtına başlayınca görülür. */
  get suBilinen(): SuYeri[] {
    const b = FIRTINA.su.acik ? firtinaBilgi(this) : null;
    return !b || b.kar || b.seviye === 'sari' || (b.hal === 'geliyor' && b.kaynak === 'yok') ? [] : this.suYerleri;
  }

  private suHava(): void {
    const f = firtinaOlur(this) ? siradakiFirtina(this) : undefined, S = FIRTINA.su, eski = this.suFirtina;
    if (eski?.bas !== f?.bas) {
      // Yalnızca zamanı gelip biten fırtınanın sonucu olur (ayar kapatılınca değil)
      if (eski && f && eski.son <= simdiki(this)) this.firtinaBitti(eski);
      this.suFirtina = f ? { ...f, basar: S.acik && !f.kar && !ozelGun(this, f) } : null;
      if (this.suBas !== f?.bas) { this.suBas = f?.bas ?? -1; this.suSecilen = null; this.suKapali.clear(); this.suKalan = []; if (this.suKum.size) { this.suKum.clear(); this.suSurum++; } }
      this.suBildi = false;
    }
    if (this.firtinaSonuc && (this.firtinaSonuc.bitis <= this.tick || this.firtinaSonuc.bitis > this.tick + S.sonucSaat * TICKS_PER_HOUR)) this.firtinaSonuc = null;
    const saat = (this.day - 1) * 24 + this.hour, g = this.suFirtina, basti = !!g?.basar && saat >= g.bas * HAVA.dilim + S.sonra;
    if (basti && this.tick % TICKS_PER_HOUR === 0 && this.firtinaSon?.bas === g!.bas) this.sudaKalan();
    const riskli = basti || this.suKapali.size ? this.suRiskli : [];
    const basan = basti ? riskli.filter((y) => this.suOnlem(y).risk > 1 || saat >= g!.bas * HAVA.dilim + S.sonra * FIRTINA.onlem.gec) : [];
    const iz = basti || this.suKapali.size ? `${basan.map((y) => y.no)}|${riskli.map((y) => y.no)}|${this.version.roads}.${this.version.terrain}|${[...this.suKapali]}|${this.suKalan.length}` : '';
    if (iz === this.suIz) return;
    this.suIz = iz;
    this.suSurum++;
    const kapali = riskli.filter((y) => this.suKapali.has(y.no)).flatMap((y) => y.kareler), once = [...(this.kapaliYol ?? [])].join();
    this.suda = basan.length ? new Set(basan.flatMap((y) => y.kareler)) : undefined;
    this.kapaliYol = kapali.length ? new Set(kapali) : undefined;
    if (once !== kapali.join()) this.traffic.yolKapandi();
  }

  /** Saatte bir: açık bırakılan yerde o an sudan geçen bir araba kalır. */
  private sudaKalan(): void {
    for (const y of this.suRiskli) {
      const cok = this.suOnlem(y).risk > 1 ? FIRTINA.su.kalan : FIRTINA.onlem.ortaKalan;
      if (this.suKapali.has(y.no) || !this.suda?.has(y.kareler[0]) || this.suKalan.filter(([n]) => n === y.no).length >= cok) continue;
      const c = this.traffic.cars.find((x) => x.durak === undefined && x.dugun === undefined && !GOREV_ARACI(x.kind) && y.kareler.includes(x.path[x.k]));
      if (c) this.suKalan.push([y.no, c.path[c.k]]);
    }
  }

  private firtinaBitti(f: Firtina & { basar: boolean }): void {
    const S = FIRTINA.su, riskli = f.basar ? this.suRiskli : [], yer = riskli.length, korunan = f.basar ? this.suYerleri.length - yer : 0, kalan = this.suKalan.length;
    const vapur = !this.firtinaVapur ? undefined : this.vapurDur === f.bas ? 'onceden' as const : this.islakBitis > this.tick ? 'kaptan' as const : undefined;
    const kum = f.basar ? this.suYerleri.filter((y) => this.suOnlem(y).risk > 0 && this.kumHazir(y.no)).length : 0;
    let gider = 0;
    if (kalan && yer) {
      gider = Math.max(0, Math.min(this.money, Math.floor(this.budgetPerDay().gelir * S.gider * kalan / (S.kalan * S.yer) / 10) * 10));
      if (!this.pay(gider, 'cekici')) gider = 0;
    }
    const G = FIRTINA.gul, bagli = this.gulBas === f.bas ? this.gulBagli.size : 0, ariza = this.gulVurdu === f.bas ? this.gulAriza.size : 0;
    let onarim = 0;
    if (ariza) {
      onarim = Math.max(0, Math.min(this.money, ariza * G.onarim, Math.floor(this.budgetPerDay().gelir * G.gider / 10) * 10));
      if (!this.pay(onarim, 'cekici')) onarim = 0;
    }
    if (yer || korunan || vapur || bagli || ariza) this.firtinaSonuc = { bas: f.bas, kar: f.kar, ...(vapur ? { vapur } : {}), yer, korunan, ...(kum ? { kum } : {}), ...(bagli || ariza ? { gul: { bagli, ariza, onarim } } : {}), kapatilan: riskli.filter((y) => this.suKapali.has(y.no)).length, kalan, gider, bitis: this.tick + S.sonucSaat * TICKS_PER_HOUR };
  }

  /** Uyarı kartındaki düğme: su basabilecek (ya da basan) yolu kapat, aç. */
  suKapat(no: number, on: boolean): boolean {
    if (this.suKum.has(no) || !this.suBilinen.some((y) => y.no === no && this.suOnlem(y).risk > 0)) return false;
    if (on) this.suKapali.add(no); else this.suKapali.delete(no);
    this.suBas = firtinaBilgi(this)!.bas;
    this.suHava();
    return true;
  }

  /** Uyarı kartındaki düğme: yaklaşan fırtına için seferleri durdur ya da yeniden başlat. */
  vapurDurdur(on: boolean): boolean {
    const b = this.firtinaVapur ? firtinaBilgi(this) : null;
    if (b?.hal !== 'geliyor') return false;
    this.vapurDur = on ? b.bas : -1;
    this.vapurHava();
    return true;
  }

  /** Geri al: fırtınayla ilgili her şey saat gibi yerinde kalır. */
  firtinaDevral(o: World): void {
    this.vapurKapali = o.vapurKapali; this.vapurDur = o.vapurDur; this.islakBitis = o.islakBitis; this.vapurBilinir = o.vapurBilinir;
    this.firtinaSon = o.firtinaSon; this.havaKapali = o.havaKapali;
    this.vapurSefer.devral(o.vapurSefer);
    this.suBas = o.suBas; this.suSecilen = o.suSecilen; this.suYerBellek = null; this.suKapali = new Set(o.suKapali); this.suKum = new Map(o.suKum);
    this.gulBas = o.gulBas; this.gulIstek = o.gulIstek; this.gulBagli = new Set(o.gulBagli); this.gulAriza = new Map(o.gulAriza); this.gulVurdu = o.gulVurdu; this.suKalan = [...o.suKalan]; this.suFirtina = o.suFirtina; this.suBildi = o.suBildi; this.firtinaSonuc = o.firtinaSonuc;
  }

  /** Son duyurulan fırtına (kayda yazılmaz; n 1 bekleniyor, 2 başladı). Yüklemeden sonraki ilk saat olanı bilinir sayar. */
  private firtinaSon: { bas: number; n: number } | null | undefined = undefined;
  /** SORULAR 262: fırtına yaklaşınca, başlayınca ve geçince birer haber; başka haber varken bekler. */
  private firtinaSaat(): void {
    const b = firtinaBilgi(this), s = this.firtinaSon, n = b?.hal === 'suruyor' ? 2 : 1;
    if (s === undefined || !firtinaOlur(this)) { this.firtinaSon = b ? { bas: b.bas, n } : null; return; }
    const sus = this.mesgul || this.events.sakin > 0 || this.events.news.length > 0;
    if (s?.n === 2 && b?.bas !== s.bas) {
      if (sus) return;
      this.firtinaSon = null;
      this.events.news.push({ text: [FIRTINA_METIN.bitti, ...(this.firtinaVapur ? [FIRTINA_METIN.vapur.acildi] : []), ...(this.firtinaSonuc?.bas === s.bas && this.firtinaSonuc.kalan ? [FIRTINA_METIN.su.cekici] : [])].join(' '), i: -1, j: -1 });
      this.gunlugeYaz(FIRTINA_KART.ikon, FIRTINA_KART.gunluk);
      return;
    }
    if (!b) { this.firtinaSon = null; return; }
    if (!sus && s?.n === 2 && s.bas === b.bas && this.suda && !this.suBildi) {
      this.suBildi = true;
      const basan = this.suRiskli.filter((y) => this.suda!.has(y.kareler[0])), acik = basan.find((y) => !this.suKapali.has(y.no)), k = (acik ?? basan[0]).kareler[0];
      this.events.news.push({ text: acik ? FIRTINA_METIN.su.basti : FIRTINA_METIN.su.bastiKapali, i: k % this.size, j: Math.floor(k / this.size) });
      return;
    }
    if (sus || (s && s.bas === b.bas && s.n >= n)) return;
    this.firtinaSon = { bas: b.bas, n };
    const M = FIRTINA_METIN, V = !this.firtinaVapur ? '' : this.vapurDur === b.bas ? M.vapur.onceden : this.islakBitis > this.tick ? M.vapur.kaptan : '';
    this.events.news.push({ text: n === 2 ? (V ? `${b.kar ? M.olduKar : M.oldu} ${V}` : b.kar ? M.basladiKar : M.basladi) : (b.kar ? M.geliyorKar : M.geliyor)[b.kaynak], i: -1, j: -1 });
  }

  private gocHaber: [number, number] | null = null;
  /** Son leylek haberinin gösterdiği kare (kayda yazılmaz). */
  gocYeri(): [number, number] | null { return this.gocHaber; }

  /** SORULAR 190: yılda iki haber (Ağustos gidiş, Mart dönüş); ilk ayda haber yok, yeni oyuncu bölünmesin. */
  private gocSaat(): void {
    if (this.day <= 1 || (this.ay !== 0 && this.ay !== 5)) return;
    const y = gocYolu(this);
    if (!y || Math.round(this.hour) !== gocHaberSaati(y)) return;
    const git = y.yon > 0, [i, j] = (this.gocHaber = [Math.floor(y.x), Math.floor(y.z)]);
    this.events.news.push({ text: git ? GOC_METIN.haberGit : GOC_METIN.haberDon, i, j });
    this.gunlugeYaz(GOC_METIN.ikon, git ? GOC_METIN.gunlukGit : GOC_METIN.gunlukDon);
  }

  /** Oyuncu ilk adımlarda, turda ya da derste (main yazar): konvoy bölmesin. */
  mesgul = false;
  /** Son düğün konvoyunun günü (kayıtta `dugun`): aynı ay ikincisi çıkmasın. */
  dugunGun = -1;
  /** SORULAR 208: ilkbahar ve yazın ayda en çok bir konvoy. Bayram, arabasız gün, sakin açılış ve başka haber varken çıkmaz. */
  private dugunSaat(): void {
    if (this.mesgul) return;
    if (this.day <= 1 || this.dugunGun === this.day) return;
    const saat = dugunSaatleri(this), h = Math.round(this.hour); // saat başında çağrılır; 19.00 ondalıkta 18,9999 çıkabiliyor
    if (!saat || h < saat[0] || h >= saat[1]) return;
    if (hash2(this.day, 208, this.seed) >= DUGUN.sans || this.arabasizGun || this.events.sakin > 0 || this.events.news.length || this.traffic.dugun.surer) return;
    this.dugunBaslat();
  }
  /** Konvoyu yola çıkar (tur bulunamazsa false; sonraki saatte yeniden denenir). */
  dugunBaslat(): boolean {
    const yol = dugunTuru(this, Math.floor(hash2(this.day, Math.floor(this.hour), this.seed) * 1e9));
    if (!yol || !this.traffic.dugun.basla(yol)) return false;
    this.dugunGun = this.day;
    this.events.news.push({ text: DUGUN_METIN.haber, i: yol[0] % this.size, j: Math.floor(yol[0] / this.size) });
    this.gunlugeYaz(DUGUN_METIN.ikon, DUGUN_METIN.gunluk);
    return true;
  }

  /** Not 84: açık havuz mevsimi (mayıs-eylül). */
  get yazAcik(): boolean {
    return YAZ.aylar.includes(this.ay);
  }
  /** SORULAR 193: semt pazarının tezgâhları kurulu mu. */
  get pazarAcik(): boolean {
    return this.hour >= PAZAR.saat[0] && this.hour < PAZAR.saat[1];
  }
  private yazSon: boolean | null = null;

  /** Turist kalan oteller (trafik: turist arabaları buradan da çıkar). */
  doluOteller(): Building[] {
    return [...oteller(this)].filter(([, d]) => d === 'dolu').map(([b]) => b);
  }

  /** Not 84: havuz açılınca ve kapanınca haber (şehirde açık havuz varsa). */
  private yazSaat(): void {
    const acik = this.yazAcik;
    if (this.yazSon !== null && acik !== this.yazSon) {
      const h = [...this.buildings.values()].find((b) => b.service && HIZMETLER[b.service].yaz && this.serviceConnected(b));
      if (h) this.events.news.push({ text: acik ? YAZ_METIN.acildi : YAZ_METIN.kapandi, i: h.i, j: h.j });
    }
    this.yazSon = acik;
  }

  /** Not 82: komşuya yardım edildi. Çevre bir gün daha mutlu; bütçeli modda bağış gelir (geldiyse true). */
  komsuSevinci(i: number, j: number): number {
    this.sevincEkle(i, j);
    if (this.mode === 'serbest') return 0;
    // Not 145: bağış şehirle büyür
    const tutar = Math.round(Math.min(KOMSU.bagisEnCok, Math.max(KOMSU.bagisEnAz, this.budgetPerDay().vergi * KOMSU.bagisPay)) / 10) * 10;
    this.money += tutar;
    this.ledger.gelir += tutar;
    defterYaz(this.butce, 'bagis', tutar);
    this.paraIzleri.push({ i, j, tutar });
    return tutar;
  }

  /** Çevredeki evler bir gün daha mutlu (parasız). */
  sevincEkle(i: number, j: number): void {
    this.sevincler.push({ i, j, bitis: this.tick + Math.round(KOMSU.sevincGun * GUN.saniye * TICKS_PER_SECOND) });
    this.sevincSurum++;
  }

  /** Orada sevinç zaten sürüyor mu (üst üste binmesin). */
  sevincVar(i: number, j: number): boolean {
    return this.sevincler.some((s) => s.i === i && s.j === j && s.bitis > this.tick);
  }

  /** Toplam yapım harcaması sayacı: görüntü iki okuma arasındaki farkı uçurur (kayda girmez). */
  harcanan = 0;
  /** Haritada uçuşacak para sayıları (görüntü okur ve boşaltır; kayda girmez). */
  nufusIzleri: { i: number; j: number; kisi: number }[] = [];
  paraIzleri: { i: number; j: number; tutar: number }[] = [];

  private sevincUygula(): void {
    const N = this.size, R = KOMSU.sevincYaricap, mut = this.coverage.mutluluk;
    for (const s of this.sevincler)
      for (let j = Math.max(0, s.j - R); j <= Math.min(N - 1, s.j + R); j++)
        for (let i = Math.max(0, s.i - R); i <= Math.min(N - 1, s.i + R); i++) {
          const d = Math.hypot(i - s.i, j - s.j) / (R + 0.5);
          if (d < 1) mut[j * N + i] = Math.min(1, mut[j * N + i] + KOMSU.sevincGuc * (1 - d * 0.5));
        }
  }

  /** Süslerin katkısı toplanır (sınırlı) ve hizmetinkinin üstüne eklenir: süslü park daha mutlu. */
  private addDecorCoverage(): void {
    const N = this.size;
    const extra = {} as Record<Kapsam, Float32Array>;
    const lampV = SUS_SIRASI.indexOf('yolLambasi') + 1;
    for (let k = 0; k < this.decor.length * 4; k++) {
      const v = k < N * N ? this.decor[k] : k < 2 * N * N ? this.ground[k - N * N] : k >= 3 * N * N ? this.ek[k - 3 * N * N] : this.lamps[k - 2 * N * N] && this.roads[k - 2 * N * N] ? lampV : 0;
      if (!v) continue;
      const def = SUSLAR[SUS_SIRASI[v - 1]];
      const kk = k % (N * N), ci = kk % N, cj = (kk - ci) / N;
      for (const [kind, [r, power]] of Object.entries(def.kapsam) as [Kapsam, [number, number]][]) {
        const grid = (extra[kind] ??= new Float32Array(N * N));
        for (let j = Math.max(0, cj - r); j <= Math.min(N - 1, cj + r); j++)
          for (let i = Math.max(0, ci - r); i <= Math.min(N - 1, ci + r); i++) {
            const d = Math.hypot(i - ci, j - cj) / (r + 0.5);
            if (d < 1) grid[j * N + i] += power * (1 - d * 0.5);
          }
      }
    }
    for (const kind of Object.keys(extra) as Kapsam[]) {
      const add = extra[kind], grid = this.coverage[kind], cap = SUS_SINIR[kind] ?? 0.2;
      for (let k = 0; k < grid.length; k++) if (add[k]) grid[k] = Math.min(1, grid[k] + Math.min(cap, add[k]));
    }
  }

  // ---------- Süsler (Peyzaj 5b) ----------

  decorAt(i: number, j: number): SusId | null {
    if (!this.inBounds(i, j)) return null;
    const v = this.decor[this.idx(i, j)];
    return v ? SUS_SIRASI[v - 1] : null;
  }

  /** Karenin zemin kaplaması (meydan, kıyı, plaj). */
  groundAt(i: number, j: number): SusId | null {
    if (!this.inBounds(i, j)) return null;
    const v = this.ground[this.idx(i, j)];
    return v ? SUS_SIRASI[v - 1] : null;
  }

  hasCrossing(i: number, j: number): boolean {
    return this.inBounds(i, j) && this.crossings[this.idx(i, j)] !== 0;
  }

  /** Suya ya da dereye bitişik kara karesi: kıyı seti buraya kurulur. */
  kiyiKaresi(k: number): boolean {
    const N = this.size, t = this.terrain, i = k % N, j = Math.floor(k / N);
    return t.tiles[k] !== Tile.Water && !t.streams[k] && DIRS.some(([di, dj]) => this.inBounds(i + di, j + dj) && (t.tiles[k + di + dj * N] === Tile.Water || !!t.streams[k + di + dj * N]));
  }

  /** Suya bitişik mi (kıyı ve plaj için). */
  nearWater(i: number, j: number): boolean {
    return DIRS.some(([di, dj]) => this.inBounds(i + di, j + dj) && tileAt(this.terrain, i + di, j + dj) === Tile.Water);
  }

  /**
   * Süs konabilir mi. Tek karelik süs: boş kara (yol, bina, bölge yok; lamba ve bank patikaya da).
   * Zemin: aynı kurallar, üstündeki süse dokunmaz; kıyı ve plaj suya bitişik olmalı. Yaya geçidi: düz yol karesi.
   */
  canDecor(i: number, j: number, id: SusId): boolean {
    if (!this.inBounds(i, j) || this.satildi(i, j)) return false;
    const k = this.idx(i, j), def = SUSLAR[id];
    if (!susHaritada(id, this.map)) return false;
    if (id === 'balikEkmek') return !tekneRed(this, i, j);
    const g = tileAt(this.terrain, i, j);
    if (def.katman === 'kaldirim') return this.surfaceRoad(i, j) && !this.lamps[k] && !this.otobus[k] && !this.yayaUst[k] && this.junctions[k] !== 3;
    if (def.katman === 'set') return !this.setler[k] && this.kiyiKaresi(k);
    if (def.katman === 'yol') {
      if (!this.roads[k] || this.crossings[k] || this.yayaUst[k] || this.otobus[k] || g === Tile.Water) return false;
      const m = this.roadMask(i, j);
      return (m & 0b1010) === 0 || (m & 0b0101) === 0; // kavşak ve dönemeç değil
    }
    if (this.roads[k] || this.zones[k] || this.buildingAt(i, j) || this.terrain.streams[k] || this.railBlocks(i, j)) return false;
    if (g === Tile.Water || g === Tile.Rock || g === Tile.Snow) return false;
    const egim = tileSlope(this.terrain, i, j), teras = this.ground[k] === TERAS_NO;
    // Teras yamaca yapılır; basamağına yalnızca küçük süs ve bitki sığar
    if (id === 'teras' ? egim < TERAS.egim || (!!this.decor[k] && !this.terasaSigar(SUS_SIRASI[this.decor[k] - 1])) : teras && def.katman !== 'zemin' && !this.terasaSigar(id)) return false;
    if (egim > MAX_ROAD_SLOPE && id !== 'teras' && !(teras && def.katman !== 'zemin')) return false; // dik yamaca süs ve plaj olmaz
    // Kordon dar bir yürüyüş yoludur: çay bahçesi, çit ve duvar orayı kapatmasın
    if (id === 'cayBahcesi' || citMi(id) ? this.ground[k] === KORDON_NO : (id === 'kordon' || id === 'kordonSade') && (this.decor[k] === CAY_NO || citVar(this, k))) return false;
    if (def.katman === 'zemin') {
      if (this.paths[k] || this.ground[k] === SUS_SIRASI.indexOf(id) + 1) return false;
      return !def.kiyida || this.nearWater(i, j);
    }
    // Çiçek ve süs ağacı: aynı kareye dokundukça öbek eklenir
    if (this.decor[k]) return (!!def.obek && this.decor[k] === SUS_SIRASI.indexOf(id) + 1 && this.clumps(k) < obekSiniri(def)) || !!this.arayaYer(k, id);
    return !this.paths[k] || !!def.yolda;
  }

  private terasaSigar(id: SusId): boolean { return kucukSus(id) || bitkiSus(id); }

  /** Karede bu süs var mı (kendi başına ya da bitkinin yanında). */
  susta(k: number, id: SusId): boolean {
    const no = SUS_SIRASI.indexOf(id) + 1;
    return this.decor[k] === no || this.ek[k] === no;
  }

  /** Dolu kareye araya konur mu (SORULAR 279): 'yan' bitkinin yanına küçük süs, 'alt' küçük süsün yanına bitki. Patikada ve kordonda yer dar. */
  private arayaYer(k: number, id: SusId): 'yan' | 'alt' | null {
    const v = this.decor[k];
    if (!ARAYA.acik || !v || this.ek[k] || this.paths[k] || this.ground[k] === KORDON_NO) return null;
    const var_ = SUS_SIRASI[v - 1];
    if (kucukSus(id) && bitkiSus(var_)) return 'yan';
    return bitkiSus(id) && kucukSus(var_) && this.clumps(k) === 1 ? 'alt' : null;
  }

  /** Süsü kareye yerleştir (kural ve para önceden bakıldı): boş kareye, bitkinin yanına ya da küçük süsün yanına. */
  private susKoy(i: number, j: number, id: SusId, n: number, rot = 0): void {
    const k = this.idx(i, j), no = SUS_SIRASI.indexOf(id) + 1, yer = this.arayaYer(k, id);
    if (yer === 'yan') { this.ek[k] = no; this.ekRot[k] = rot; return; }
    if (yer === 'alt') { this.ek[k] = this.decor[k]; this.ekRot[k] = this.decorRot[k]; }
    if (this.decor[k] !== no) this.decorRot[k] = rot;
    this.decor[k] = no; this.decorN[k] = n;
    if (ARAYA.acik && kucukSus(id) ? agacAc(this.terrain, i, j, cizgiSus(id)) : clearTrees(this.terrain, i, j)) this.version.trees++;
  }

  /** Küçük süsü kaldır; bitki kalır. */
  private ekSil(k: number): void { this.ek[k] = 0; this.ekRot[k] = 0; this.version.decor++; }

  /** Kayıt karede ağaç olup olmadığını tutar, hangilerinin kaldığını tutmaz: yükleyince küçük süslerin yeri yeniden açılır. */
  private yerleriAc(): void {
    const dolu = new Set(this.terrain.trees.map((a) => Math.floor(a.z) * this.size + Math.floor(a.x)));
    for (const k of dolu) { const id = this.decor[k] ? SUS_SIRASI[this.decor[k] - 1] : null; if (kucukSus(id) && !this.paths[k]) agacAc(this.terrain, k % this.size, Math.floor(k / this.size), cizgiSus(id)); }
  }

  /** Karedeki öbek sayısı (süs varsa en az 1). */
  clumps(k: number): number {
    return this.decor[k] ? Math.max(1, this.decorN[k]) : 0;
  }

  /**
   * Bu kareye kaç öbek eklenir. sik: 0 tek tek (+1), 1 seyrek alan (karelerin yarısına 1-2), 2 sık alan (3).
   * Öbek olmayan süslerde 1.
   */
  private clumpAdd(i: number, j: number, id: SusId, sik: number): number {
    const k = this.idx(i, j), ayni = this.decor[k] === SUS_SIRASI.indexOf(id) + 1;
    if (!SUSLAR[id].obek || sik === 0) return 1;
    if (kucukSus(id) && this.decor[k] && !ayni) return sik === 1 && hash2(i, j, this.seed + 401) >= SUS_FIRCA.seyrekPay ? 0 : 1; // bitkinin yanına tek bank
    const have = ayni ? this.clumps(k) : 0;
    if (sik === 1) {
      const h = hash2(i, j, this.seed + 401);
      return h < SUS_FIRCA.seyrekPay && have === 0 ? (h < SUS_FIRCA.seyrekPay / 2 ? 2 : 1) : 0;
    }
    return Math.max(0, Math.min(obekSiniri(SUSLAR[id]), SUS_FIRCA.sik) - have);
  }

  /** Sürüklenen hat ya da alan üzerinde konacak kareler (lambalar aralıklı; seyrek fırçada rastgele boşluklu). */
  decorTiles(tiles: [number, number][], id: SusId, sik = 0): [number, number][] {
    const step = SUSLAR[id].aralik ?? 1;
    return tiles.filter((t, n) => n % step === 0 && this.canDecor(t[0], t[1], id) && this.clumpAdd(t[0], t[1], id, sik) > 0);
  }

  decorCost(tiles: [number, number][], id: SusId, sik = 0): number {
    return this.decorTiles(tiles, id, sik).reduce((c, [i, j]) => c + this.clumpAdd(i, j, id, sik) * SUSLAR[id].fiyat, 0);
  }

  placeDecor(tiles: [number, number][], id: SusId, sik = 0): number {
    const list = this.decorTiles(tiles, id, sik);
    if (!list.length || !this.pay(this.decorCost(tiles, id, sik))) return 0;
    const v = SUS_SIRASI.indexOf(id) + 1, layer = SUSLAR[id].katman;
    for (const [i, j] of list) {
      const k = this.idx(i, j);
      if (layer === 'yol') { this.crossings[k] = 1; continue; }
      if (layer === 'kaldirim') { this.lamps[k] = 1; continue; }
      if (layer === 'set') { this.setler[k] = 1; continue; }
      if (layer !== 'zemin') {
        this.susKoy(i, j, id, SUSLAR[id].obek ? Math.min(obekSiniri(SUSLAR[id]), (this.decor[k] === v ? this.clumps(k) : 0) + this.clumpAdd(i, j, id, sik)) : this.decorN[k]);
        continue;
      }
      this.ground[k] = v;
      if (clearTrees(this.terrain, i, j)) this.version.trees++;
    }
    this.version.decor++;
    return list.length;
  }

  /** Kordonun parası: yalnızca yeni konacak taşlar ve süsler (SORULAR 267). */
  kordonFiyat(p: KordonPlani): number {
    return p.tas.reduce((c, k) => c + (this.ground[k] === KORDON_NO ? 0 : SUSLAR.kordon.fiyat), 0) + p.sus.reduce((c, [, id]) => c + SUSLAR[id].fiyat, 0);
  }
  /** Kordonu tek seferde kur. Döner: yeni taş ve süs sayısı (0: para yetmedi ya da yer yok). */
  placeKordon(bas: [number, number], son: [number, number], sade = false): number {
    const p = kordonPlani(this, bas, son, sade), yeni = p.tas.filter((k) => this.ground[k] !== KORDON_NO), N = this.size;
    if (!(yeni.length + p.sus.length) || !this.pay(this.kordonFiyat(p))) return 0;
    for (const k of yeni) {
      this.ground[k] = KORDON_NO;
      if (clearTrees(this.terrain, k % N, Math.floor(k / N))) this.version.trees++;
    }
    for (const [k, id] of p.sus) { this.decor[k] = SUS_SIRASI.indexOf(id) + 1; this.decorRot[k] = 0; this.decorN[k] = 1; }
    this.version.decor++;
    return yeni.length + p.sus.length;
  }

  /** Karedeki süsü ve zemini kaldır (patikada kalabilen süsler kalır). */
  private clearDecor(k: number, onPath = false): void {
    const v = this.decor[k];
    if (this.ground[k]) { this.ground[k] = 0; this.version.decor++; }
    if (!v || (onPath && SUSLAR[SUS_SIRASI[v - 1]].yolda)) return;
    // Patika çizilince bitki kalkar, yanındaki bank ya da fener patikada kalır
    if (this.ek[k]) {
      const e = this.ek[k], rot = this.ekRot[k];
      this.ekSil(k);
      if (onPath && SUSLAR[SUS_SIRASI[e - 1]].yolda) { this.decor[k] = e; this.decorRot[k] = rot; this.decorN[k] = 1; return; }
    }
    this.decor[k] = 0;
    this.decorRot[k] = 0;
    this.decorN[k] = 0;
    this.version.decor++;
  }

  /** Bu karede döndürülebilir bir şey var mı: süs ya da hizmet binası (seçim kartı için). */
  rotatable(i: number, j: number): { kind: 'sus'; id: SusId } | { kind: 'hizmet'; b: Building } | null {
    const d = this.decorAt(i, j), e = d && this.ek[this.idx(i, j)];
    if (d) return { kind: 'sus', id: e ? SUS_SIRASI[e - 1] : d }; // önce yanındaki küçük süs
    const b = this.buildingAt(i, j);
    return b?.service ? { kind: 'hizmet', b } : null;
  }

  /** Çeyrek tur döndür (kare olmayan yapı yarım tur: çeyrek dönse yandaki kareye taşar). Hizmet binası artık kendiliğinden yola dönmez (oyuncunun seçimi). */
  rotateAt(i: number, j: number): boolean {
    const r = this.rotatable(i, j);
    if (!r || this.kalkisKilit(i, j) || this.golluMu(r)) return false;
    if (r.kind === 'sus') {
      const k = this.idx(i, j);
      const rot = this.ek[k] ? this.ekRot : this.decorRot;
      rot[k] = (rot[k] + 1) % 4;
      this.version.decor++;
    } else {
      // Tren garının sırtı rayda kalır: öbür yanda da uygun ray yoksa dönmez
      if (HIZMETLER[r.b.service!].rayYani && !this.garKareleri(r.b.i, r.b.j, r.b.w ?? 1, r.b.d ?? 1, 'sirt', (r.b.facing + 2) % 4).length) return false;
      r.b.facing = (r.b.facing + ((r.b.w ?? 1) === (r.b.d ?? 1) ? 1 : 2)) % 4;
      r.b.turned = true;
      this.version.buildings++;
    }
    return true;
  }

  /** Bu türden süslü kare sayısı (komşu ricaları için). */
  susSay(id: SusId): number {
    const v = SUS_SIRASI.indexOf(id) + 1;
    let n = 0;
    for (let k = 0; k < this.decor.length; k++) if (this.decor[k] === v || this.ek[k] === v) n++;
    return n;
  }

  /** İsimli komşular: saatte en çok bir söz; o saat başka haber varsa bekler (balon tek haber gösterir). */
  private komsuSaatlik(): void {
    if (this.events.news.length || this.events.sakin > 0) return;
    if (OLAY_SAAT.acik && !saatte(OLAY_SAAT.komsular, this.hour)) return; // gece konuşmazlar (SORULAR 259)
    const s = komsuSaat(this, this.komsular, TICKS_PER_HOUR);
    if (!s) return;
    const [i, j] = this.komsuYeri(s.komsu.id);
    this.events.news.push({ text: `${s.komsu.ikon} ${s.komsu.kisa}: ${s.metin}`, i, j, kim: s.komsu.sesi, soz: s.metin });
    if (s.tur === 'tesekkur') {
      const h = s.komsu.istekler[this.komsular.get(s.komsu.id)!.adim - 1].hatira;
      this.gunlugeYaz(s.komsu.ikon, GUNLUK_METIN.hatira(s.komsu.kisa, h.ikon, h.kisa));
    } else if (s.tur === 'tanisma') this.gunlugeYaz(s.komsu.ikon, GUNLUK_METIN.tanisti(s.komsu.kisa));
  }

  /** Su dersi bitince su ekibi sızıntıyı çabuk bulur (Not 94). */
  get suEkibi(): boolean { return this.akademi.has('su'); }

  /** Akademi dersi bitti (Not 94): kaydedilir, günlüğe yazılır; ilk kez bittiyse true. */
  akademiBitir(id: AkademiId): boolean {
    if (this.akademi.has(id)) return false;
    this.akademi.add(id);
    this.gunlugeYaz(AKADEMI[id].ikon, AKADEMI[id].gunluk);
    return true;
  }
  gunlugeYaz(ikon: string, metin: string): void {
    if (this.gunluk) gunlugeYaz(this.gunluk, [ikon, metin]);
  }

  /** Yıl özeti için bugünkü sayılar. */
  yilAni(): YilAni {
    let hatira = 0;
    for (const d of this.komsular.values()) hatira += d.adim;
    return { yil: this.year, nufus: this.population, rozet: this.rozetToplam, gorev: this.missions.index, hatira };
  }

  /** SORULAR 203: çalışan sporcular; kurulan takımın haberi sırası gelince (sakin açılışta ve başka haber varken bekler). */
  private takimSaatlik(): void {
    for (const s of takimSaat(this)) this.gunlugeYaz(SPORLAR[s].ikon, TAKIM_KART.gunluk(TAKIM_ADLARI[this.takimlar.get(s)!.ad - 1]));
    for (const m of macSaat(this)) {
      const t = this.takimlar.get(m.spor)!;
      this.gunlugeYaz(SPORLAR[m.spor].ikon, `${TAKIM_ADLARI[t.ad - 1]} ${TAKIM_KART.macGunluk[m.sonuc]}`);
      if (!t.haber && macHaberi(this, m)) t.haber = 2;
      if (m.sonuc === 'g') { this.takimNese = this.tick + TAKIM_NESE.saat * TICKS_PER_HOUR; this.takimKutlama = { i: m.tesis.i, j: m.tesis.j, kupa: false }; }
      this.takimPara(m.para, m.tesis);
    }
    for (const s of kupaSaat(this)) {
      this.gunlugeYaz('🏆', `${TAKIM_ADLARI[this.takimlar.get(s)!.ad - 1]} ${TAKIM_KART.kupaGunluk}`);
      this.takimPara(SPORLAR[s].mac.kupaPara, [...this.buildings.values()].find((x) => sporOf(x) === s));
    }
    if (this.events.news.length || this.events.sakin > 0) return;
    const s = SPOR_SIRASI.find((x) => this.takimlar.get(x)?.haber === 3) ?? SPOR_SIRASI.find((x) => this.takimlar.get(x)?.haber);
    if (!s) return;
    const t = this.takimlar.get(s)!, text = `${SPORLAR[s].ikon} ${takimHaberi(this, s)}`, b = [...this.buildings.values()].find((x) => sporOf(x) === s);
    if (t.haber === 3) {
      for (const x of this.takimlar.values()) if (x.haber === 3) x.haber = 0; // tek haberde bütün kupalar
      if (b) this.takimKutlama = { i: b.i, j: b.j, kupa: true };
      this.takimNese = this.tick + TAKIM_NESE.saat * TICKS_PER_HOUR;
    }
    t.haber = 0;
    this.events.news.push({ text, i: b?.i ?? -1, j: b?.j ?? -1 });
  }

  /** SORULAR 207: süren aşama; biten aşamanın haberi takımlarınki gibi sırasını bekler. */
  private uzaySaatlik(): void {
    const bitti = uzaySaat(this);
    if (bitti) this.gunlugeYaz('🛰️', UZAY_KART.gunluk[bitti]);
    if (this.events.news.length || this.events.sakin > 0) return;
    // Uydu kurak yazı bir ay önceden görür (su kullanan şehirde, merkez ayaktayken)
    if (this.uzay.kurakGun !== this.day && kurakTahmini(this) && this.supply.su.tuketim > 0 && merkezOf(this)) {
      this.uzay.kurakGun = this.day;
      this.events.news.push({ text: `🛰️ ${UZAY_METIN.kurak}`, i: -1, j: -1 });
      return;
    }
    if (!this.uzay.haber) return;
    const b = (this.uzay.asama >= 3 && rampaOlan(this)) || merkezOf(this);
    if (!b) return;
    this.events.news.push({ text: `🛰️ ${uzayHaberi(this)}`, i: b.i, j: b.j });
    this.uzay.haber = 0;
  }

  /** Bilet, galibiyet ve kupa parası (yalnızca bütçeli oyunda). */
  private takimPara(para: number, b: Building | undefined): void {
    if (this.mode === 'serbest') return;
    this.money += para; this.ledger.gelir += para;
    defterYaz(this.butce, 'takim', para);
    if (b) this.paraIzleri.push({ i: b.i, j: b.j, tutar: para });
  }

  /** Şehir Günlüğü: ay dönünce geçen ay saklanır, çözülen olaylar günlüğe yazılır. */
  private gunlukSaatlik(): void {
    if (!this.gunluk) this.gunluk = yeniGunluk(this.day, this.ay, this.yilAni());
    else gunlukSaat(this.gunluk, this.day, this.ay, OCAK, this.yilAni());
    for (const [ikon, metin] of this.events.gunluk.splice(0)) this.gunlugeYaz(ikon, metin);
  }

  /** Komşunun evi ya da işi: geldiği hizmet binası; nine için ilk ev. Yoksa -1. */
  komsuYeri(id: KomsuId): [number, number] {
    const komsu = KOMSULAR.find((k) => k.id === id)!, g = komsu.gelis, d = this.komsular.get(id);
    // Not 92: açık ricanın kendi yeri varsa (okul yolu, park) oraya
    const ist = d?.duyuruldu ? komsu.istekler[d.adim] : undefined;
    const b = ist?.yer && 'sus' in ist.kosul ? enSussuz(this, ist.yer, ist.kosul.sus) : null;
    if (b) return [b.i, b.j];
    for (const b of this.buildings.values()) {
      if ('hizmet' in g ? b.service === g.hizmet : b.zone === 1) return [b.i, b.j];
    }
    return [-1, -1];
  }

  /** Kaç süs var (görev için): süsler, zemin kareleri, yaya geçitleri. */
  get decorCount(): number {
    let n = 0;
    for (let k = 0; k < this.decor.length; k++) n += (this.decor[k] ? 1 : 0) + (this.ek[k] ? 1 : 0) + (this.ground[k] ? 1 : 0) + this.crossings[k] + this.lamps[k] + this.setler[k];
    return n;
  }

  private istekKayit(): Pick<SaveData, 'istek'> {
    const m = this.missions, d = m.problem?.durum ?? m.istekYarim;
    return m.istekler.length || m.istekSira || d ? { istek: { l: [...m.istekler], ...(m.istekSira ? { s: 1 as const } : {}), ...(d ? { d: { ...d } } : {}) } } : {};
  }

  /** Ev, dükkân ya da fabrikayı boya (Not 18; 0: kendi rengi). Değiştiyse true. Yalnızca görüntü, bedava. */
  boyaBina(i: number, j: number, renk: number): boolean {
    const b = this.buildingAt(i, j);
    if (!b || b.service || !b.zone || (b.renk ?? 0) === renk || (renk && !BINA_RENK[renk - 1])) return false;
    if (renk) b.renk = renk; else delete b.renk;
    this.version.buildings++;
    return true;
  }

  /** Kayda girecek kamyonet ayarları: yalnızca hâlâ duran depolar. */
  private kamyonetKayit(): [number, number][] {
    return [...this.kamyonet].filter(([k]) => this.buildings.get(k)?.service === 'kargo');
  }

  /** Deponun kamyonet sayısı (Not 37). */
  kamyonetOf(key: number): number {
    return this.kamyonet.get(key) ?? KARGO.baslangic;
  }

  /** Kamyonet ekle (+1) ya da azalt (−1). Sınırda değişmezse false. */
  kamyonetAyarla(key: number, d: number): boolean {
    const b = this.buildings.get(key);
    if (!b || b.service !== 'kargo') return false;
    const n = Math.max(KARGO.enAz, Math.min(KARGO.enCok, this.kamyonetOf(key) + d));
    if (n === this.kamyonetOf(key)) return false;
    if (n === KARGO.baslangic) this.kamyonet.delete(key); else this.kamyonet.set(key, n);
    this.kargoHesap();
    // Paketi gelen binanın simgesi beklemeden kalksın (yoksa sonraki ihtiyaç hesabını beklerdi)
    for (const [k, ne] of this.blocked) if (ne === 'paket' && !this.paketBekleyen.has(k)) this.blocked.delete(k);
    this.version.needs++;
    return true;
  }

  /**
   * Kargo dağıtımı (Not 37): her paket isteyen bina en yakın (yola bağlı) depoya gider.
   * Depo kapasitesi kamyonet × `KARGO.kamyonetBasi`; önce yakındakiler alır, kalanlar bekler. Saf hesap, kararlı sıra.
   */
  kargoHesap(): void {
    const depolar = [...this.buildings.entries()].filter(([, b]) => b.service === 'kargo' && this.serviceConnected(b));
    const durum = new Map<number, { istek: number; kapasite: number; bekleyen: number }>();
    const liste = new Map<number, { k: number; d: number; n: number; sira: number[] }[]>(), kalanlar = new Map<number, number>();
    for (const [k] of depolar) { durum.set(k, { istek: 0, kapasite: this.kamyonetOf(k) * KARGO.kamyonetBasi, bekleyen: 0 }); liste.set(k, []); }
    const bekleyen = new Set<number>();
    this.paketDepo.clear();
    let istek = 0, teslim = 0, uzak = 0;
    for (const [k, b] of this.buildings) {
      if (b.zone !== Zone.Residential && b.zone !== Zone.Commercial) continue;
      const n = (b.zone === Zone.Commercial ? KARGO.istek.ticaret : KARGO.istek.konut)[b.level - 1];
      if (!n) continue;
      istek += n;
      // SORULAR 298: menzil deponun kenarına ölçülür (ortasına değil); yeşil halkaya değen depo yetişir
      const yakin: { dk: number; d: number; orta: number }[] = [];
      for (const [dk, d] of depolar) {
        const w = d.w ?? 1, h = d.d ?? w, x = b.i + 0.5, z = b.j + 0.5;
        const dist = Math.hypot(Math.max(d.i - x, 0, x - d.i - w), Math.max(d.j - z, 0, z - d.j - h));
        if (dist <= KARGO.yaricap) yakin.push({ dk, d: dist, orta: Math.hypot(x - d.i - w / 2, z - d.j - h / 2) });
      }
      if (!yakin.length) { bekleyen.add(k); uzak++; continue; }
      yakin.sort((a, c) => a.orta - c.orta);
      const best = yakin[0].dk;
      liste.get(best)!.push({ k, d: yakin[0].orta, n, sira: yakin.map((x) => x.dk) });
      durum.get(best)!.istek += n;
    }
    const tasan: { k: number; n: number; sira: number[] }[] = [];
    for (const [dk, l] of liste) {
      let kalan = durum.get(dk)!.kapasite;
      l.sort((a, b) => a.d - b.d || a.k - b.k);
      for (const x of l) {
        if (kalan >= x.n) { kalan -= x.n; teslim += x.n; } else tasan.push(x);
      }
      kalanlar.set(dk, kalan);
    }
    // SORULAR 298: en yakın depo doluysa menzildeki boş depo getirir; o da yoksa kamyonet eklenebilecek depo gösterilir
    for (const x of tasan) {
      const ilk = x.sira[0], bos = x.sira.find((dk) => kalanlar.get(dk)! >= x.n);
      if (bos !== undefined) {
        kalanlar.set(bos, kalanlar.get(bos)! - x.n); teslim += x.n;
        durum.get(ilk)!.istek -= x.n; durum.get(bos)!.istek += x.n;
        continue;
      }
      const dk = x.sira.find((q) => this.kamyonetOf(q) < KARGO.enCok) ?? ilk;
      if (dk !== ilk) { durum.get(ilk)!.istek -= x.n; durum.get(dk)!.istek += x.n; }
      bekleyen.add(x.k); this.paketDepo.set(x.k, dk); durum.get(dk)!.bekleyen++;
    }
    this.kargo = { istek, teslim, uzak, depolar: durum };
    if (bekleyen.size !== this.paketBekleyen.size || [...bekleyen].some((k) => !this.paketBekleyen.has(k))) this.version.needs++;
    this.paketBekleyen = bekleyen;
  }

  /** Binanın bir üst seviyeye çıkması için eksik olan ilk hizmet; yoksa null. */
  missingNeed(b: Building): Ihtiyac | null {
    if (!b.zone || b.level >= this.levelCap(this.idx(b.i, b.j))) return null; // yoğunluk tavanı (Not 31)
    for (const kind of ihtiyaclar(b.zone, (b.level + 1) as 2 | 3)) if (!this.needMet(b, kind)) return kind;
    return null;
  }

  /** Bu ihtiyaç bu şehirde aranıyor mu (ham madde zinciri yalnızca Sim yardımında zorunlu). */
  needApplies(kind: Ihtiyac): boolean {
    return this.zincirZor || (kind !== 'hammadde' && kind !== 'mal' && kind !== 'paket');
  }

  /** Binanın bu ihtiyacı karşılanıyor mu (büyüme kuralı ve Not 119 bina kartı aynı yerden sorar). */
  needMet(b: Building, kind: Ihtiyac): boolean {
    if (!this.needApplies(kind)) return true;
    if (kind === 'su' || kind === 'elektrik') return this.hasSupply(b, kind);
    if (kind === 'hammadde' || kind === 'mal') return this.hasGoods(b, kind);
    if (kind === 'paket') return !this.paketBekleyen.has(this.idx(b.i, b.j));
    if (kind === 'gida' && !this.hasFood(b)) return false;
    return this.coverageAt(b.i, b.j, kind) >= YETERLI;
  }

  /**
   * Üretim tüketimi karşılamıyorsa eksik oran kadar bina kaynaksız kalır.
   * Hangi binanın kalacağı kimliğinden belirlenir: her seferinde aynı binalar (titreme olmaz).
   */
  hasSupply(b: Building, kind: Kaynak): boolean {
    const s = this.supply[kind];
    if (s.uretim >= s.tuketim) return true;
    return hash2(b.id, kind === 'su' ? 1 : 2, 31) >= 1 - s.uretim / s.tuketim;
  }

  /** Ekmek yetmiyorsa eksik oran kadar ev ekmeksiz kalır (hasSupply gibi, aynı evler). */
  hasFood(b: Building): boolean {
    const g = this.gida;
    if (g.ekmek >= g.ihtiyac) return true;
    return hash2(b.id, 3, 31) >= 1 - g.ekmek / g.ihtiyac;
  }

  /** Ham madde ya da mal yetmiyorsa eksik oran kadar fabrika/dükkân bekler (hep aynıları). */
  hasGoods(b: Building, kind: 'hammadde' | 'mal'): boolean {
    const h = this.ham, var_ = kind === 'hammadde' ? h.hammadde : h.mal + h.ithal, gerek = kind === 'hammadde' ? h.fabrika : h.dukkan;
    if (var_ >= gerek) return true;
    return hash2(b.id, kind === 'hammadde' ? 4 : 5, 31) >= 1 - var_ / gerek;
  }

  /** Mal eksikse önce ham madde mi (ocak kur) yoksa fabrika mı (sanayi boya) eksik. */
  goodsNext(): 'tasocagi' | 'sanayi' {
    return this.ham.hammadde < this.ham.fabrika ? 'tasocagi' : 'sanayi';
  }

  /** Taş ocağı verimi: yakında (2 kare) kayalık varsa tam, yoksa düşük (Not 39 boyası işe yarar). */
  quarryYield(b: Building): number {
    if (b.service !== 'tasocagi') return 1;
    return this.nearRock(b.i, b.j, HIZMETLER.tasocagi.boyut, 2) ? 1 : HAM.duzVerim;
  }

  /** Alanın çevresinde kayalık ya da karlı kare var mı. */
  nearRock(i: number, j: number, n: number, r: number): boolean {
    for (let y = j - r; y < j + n + r; y++) for (let x = i - r; x < i + n + r; x++) {
      if (!this.inBounds(x, y)) continue;
      const g = tileAt(this.terrain, x, y);
      if (g === Tile.Rock || g === Tile.Snow) return true;
    }
    return false;
  }

  /** Gıda zincirinde ilk eksik halka: buğday yoksa tarla, ekmek yetmiyorsa fırın, yoksa market. */
  foodNext(): 'tarla' | 'firin' | 'market' {
    const g = this.gida;
    if (g.bugday < Math.max(1, g.ihtiyac) && g.ekmek >= g.bugday) return 'tarla';
    if (g.ekmek < g.ihtiyac) return 'firin';
    return 'market';
  }

  /** Buğday yalnızca kış yüzünden mi az: tarlalar kış dışında şehre yetiyor (bahar gelince düzelir). */
  yazinYeter(): boolean {
    return this.gidaHam / this.kisCarpan >= this.gida.ihtiyac;
  }

  /** 🍞 göstergesine dokununca hangi cümle: ekmek neden az, ne yapmalı (KOY_METIN anahtarı). */
  ekmekSoz(): EkmekSoz {
    const g = this.gida;
    if (!this.koyVar()) return 'ekmekKoyYok';
    if (g.ekmek >= g.ihtiyac) return 'ekmekYetiyor';
    if (this.foodNext() === 'firin') return 'ekmekFirin';
    if (this.kis && this.yazinYeter()) return this.ambarSayisi() ? 'ekmekKis' : 'ekmekKisAmbar';
    return 'ekmekKoyKucuk';
  }

  /** Tarla verimi: çöl karesi düşürür (Not 39 boyası oyunu etkiler). */
  fieldYield(b: Building): number {
    const n = b.w ?? 1;
    let col = 0;
    for (let dj = 0; dj < n; dj++) for (let di = 0; di < n; di++) if (this.terrain.tiles[this.idx(b.i + di, b.j + dj)] === Tile.Desert) col++;
    // Not 114: köyün dışında kalmış (eski kayıt) tarım yapısı yarı ürün verir
    return (1 - (col / (n * n)) * (1 - GIDA.colVerim)) * (this.koyde(b) ? 1 : KOY.disVerim) * (this.koyTamam.tarim.has(this.idx(b.i, b.j)) ? KOY.tamamVerim : 1);
  }

  /** Simge gösterilecek binaları güncelle: büyümeye hazır ama hizmet bekleyenler. */
  /** Yol sonradan yapılınca hizmet binası yeni yola dönsün (görünüm ve araç çıkışı). */
  private refreshServiceFacing(): void {
    for (const b of this.buildings.values()) {
      if (!b.service || b.turned || b.gol || HIZMETLER[b.service].denizeBak || HIZMETLER[b.service].rayYani) continue; // oyuncu kendisi döndürdüyse dokunma
      // Baktığı yanda bitişik yol yok ama başka yanda var: o yana dön
      const adj = this.binaKenar(b, b.facing, 1, (x, y) => this.binaYolu(x, y));
      // Uzun yapı (havalimanı) yalnızca uzun kenarlarından birine bakar
      if (adj && adj.d !== b.facing && (!HIZMETLER[b.service].uzun || adj.d % 2 === b.facing % 2)) { b.facing = adj.d; this.version.buildings++; }
    }
  }

  private updateBlocked(): void {
    let sig = 0;
    this.blocked.clear();
    for (const [key, b] of this.buildings) {
      if (!b.zone || b.level >= this.levelCap(key) || this.tick - b.bornTick < BUYUME.seviyeIcinYas) continue;
      const miss = this.missingNeed(b);
      if (miss) { this.blocked.set(key, miss); sig += key * (IHTIYAC_LISTESI.indexOf(miss) + 1); }
    }
    if (sig !== this.blockedSig) { this.blockedSig = sig; this.version.needs++; }
  }
  private blockedSig = 0;

  /** Bina koy (hazır şehir ve testler için; oyunda binalar kendiliğinden büyür). Bölgeli ve yola ulaşan kare gerekir. */
  placeBuilding(i: number, j: number, level: 1 | 2 | 3 = 1): boolean {
    if (!this.inBounds(i, j)) return false;
    const k = this.idx(i, j);
    const zone = this.zones[k] as 0 | 1 | 2 | 3;
    const facing = this.roadFacing(i, j);
    if (!zone || facing < 0 || this.buildingAt(i, j)) return false;
    if (clearTrees(this.terrain, i, j)) this.version.trees++;
    this.buildings.set(k, { id: this.nextId++, i, j, zone, level: Math.min(level, this.levelCap(k)) as 1 | 2 | 3, facing, variant: this.rng.int(0, 7), bornTick: this.tick - BUYUME.seviyeIcinYas });
    this.version.buildings++;
    return true;
  }

  private kalkisKilit(i: number, j: number): boolean { return this.kalkis && this.buildingAt(i, j)?.service === 'firlatma'; }

  canBulldoze(i: number, j: number): boolean {
    if (!this.inBounds(i, j) || this.kalkisKilit(i, j) || this.satildi(i, j)) return false;
    const k = this.idx(i, j);
    return this.roads[k] !== 0 || (this.setler[k] !== 0 && this.kiyiKaresi(k)) || this.zones[k] !== 0 || this.paths[k] !== 0 || this.decor[k] !== 0 || this.ground[k] !== 0 || !!this.buildingAt(i, j) || this.rails[k] !== 0 || this.metro[k] !== 0 || this.ucDurak(k) || this.agacVar(k);
  }

  /** Not 79: karede ağaç var mı (kare başına sayım, ağaç listesi değişince yenilenir). */
  agacVar(k: number): boolean {
    if (this.agacSurum !== this.version.trees || this.agacSay.length !== this.size * this.size) {
      this.agacSurum = this.version.trees;
      this.agacSay = new Uint8Array(this.size * this.size);
      for (const t of this.terrain.trees) {
        const i = Math.floor(t.x), j = Math.floor(t.z);
        if (this.inBounds(i, j)) this.agacSay[this.idx(i, j)] = 1;
      }
    }
    return this.agacSay[k] === 1;
  }
  private agacSurum = -1;
  private agacSay = new Uint8Array(0);

  /** Not 79: karedeki ağaçları kes (Yık); kayda geçer (hazır orman da). */
  private agacKes(i: number, j: number): void {
    if (clearTrees(this.terrain, i, j)) { this.version.trees++; this.treesEdited = true; }
  }

  // ---------- Katmanlı Yık ve Taşı (Not 25) ----------

  /** Karede en üstteki şey (Yık önce bunu kaldırır). */
  topLayer(i: number, j: number): Katman | null {
    if (!this.inBounds(i, j) || this.kalkisKilit(i, j) || this.satildi(i, j)) return null;
    const k = this.idx(i, j);
    if (this.metroStops[k]) return 'metroDurak';
    if (this.cableEnds.has(k)) return 'teleferik';
    if (this.iskeleUc.has(k)) return 'iskele';
    if (this.pisteAt[k]) return 'pist';
    if (this.tunnels[k]) return 'tunel';
    if (this.viaduct[k] || this.rampaOf(k) >= 0) return 'ustgecit';
    if (this.decor[k]) return 'sus';
    const b = this.buildingAt(i, j);
    if (b) return b.service ? 'hizmet' : 'bina';
    if (this.roads[k] && this.gise[k]) return 'gise';
    if (this.roads[k] && this.yayaUst[k]) return 'yayaUst';
    if (this.roads[k] && this.otobus[k]) return 'otobusDurak';
    if (this.roads[k] && this.lamps[k]) return 'lamba';
    if (this.roads[k] && this.crossings[k]) return 'gecit';
    if (this.bikes[k]) return 'bisiklet';
    if (this.setler[k] && this.kiyiKaresi(k)) return 'set';
    if (this.ground[k]) return 'zemin';
    if (this.zones[k]) return 'bolge';
    if (this.agacVar(k)) return 'agac';
    if (this.roads[k]) return this.rails[k] === Ray.Tramvay ? 'tramvay' : 'yol';
    if (this.paths[k]) return 'patika';
    if (this.rails[k] === Ray.Tren) return 'tren';
    if (this.metro[k]) return 'metro';
    return null;
  }

  /** Karedeki en üstteki şeyin adı ve simgesi (önizleme ve seçim kartı için). */
  layerInfo(i: number, j: number): { ikon: string; ad: string } | null {
    const kat = this.topLayer(i, j);
    if (!kat) return null;
    const k = this.idx(i, j);
    if (kat === 'sus') return SUSLAR[SUS_SIRASI[(this.ek[k] || this.decor[k]) - 1]];
    if (kat === 'zemin') return SUSLAR[SUS_SIRASI[this.ground[k] - 1]];
    if (kat === 'hizmet') return HIZMETLER[this.buildingAt(i, j)!.service!];
    if (kat === 'bina') return BINA_AD[this.buildingAt(i, j)!.zone as 1 | 2 | 3] ?? KATMAN_AD.bina;
    if (kat === 'lamba') return SUSLAR.yolLambasi;
    if (kat === 'gecit') return SUSLAR.gecit;
    return KATMAN_AD[kat];
  }

  /**
   * Üstteki katmanı yıkma planı: seçili karelerde en üstte olan katmanların en yükseği seçilir,
   * yalnızca o katman kalkar (bankı silerken patika kalır). adet: kaç öğe (çok kareli bina bir sayılır).
   */
  bulldozePlan(tiles: [number, number][]): { kat: Katman; tiles: [number, number][]; ikon: string; ad: string; adet: number } | null {
    let best = Infinity;
    for (const [i, j] of tiles) { const t = this.topLayer(i, j); if (t) best = Math.min(best, KATMAN_SIRA.indexOf(t)); }
    if (best === Infinity) return null;
    const kat = KATMAN_SIRA[best];
    let list = tiles.filter(([i, j]) => this.topLayer(i, j) === kat);
    // Not 106: üst geçit bir bütündür: bir karesine (ya da rampasına) dokununca hepsi seçilir
    if (kat === 'ustgecit') {
      const hepsi = new Set(list.flatMap(([i, j]) => this.ustGecitKareleri(this.idx(i, j))));
      list = [...hepsi].map((k) => [k % this.size, Math.floor(k / this.size)] as [number, number]);
    }
    const names = new Set(list.map(([i, j]) => this.layerInfo(i, j)!.ad));
    const info = names.size === 1 ? this.layerInfo(list[0][0], list[0][1])! : KATMAN_AD[kat];
    const things = new Set(list.map(([i, j]) => { const b = this.buildingAt(i, j); return b && (kat === 'hizmet' || kat === 'bina') ? -1 - b.id : kat === 'ustgecit' ? Math.min(...this.ustGecitKareleri(this.idx(i, j))) : this.idx(i, j); }));
    // Süste karedeki öbekler de sayılır (iki bank ×2)
    const adet = kat === 'sus' ? list.reduce((n, [i, j]) => n + (this.ek[this.idx(i, j)] ? 1 : this.clumps(this.idx(i, j))), 0) : things.size;
    return { kat, tiles: list, ikon: info.ikon, ad: info.ad, adet };
  }

  /** Yalnızca en üstteki katmanı kaldır (Yık 🎯). Kaldırılan kare sayısını döner. */
  bulldozeTop(tiles: [number, number][]): number {
    const plan = this.bulldozePlan(tiles);
    if (!plan || !this.pay(plan.tiles.length * EKONOMI.yikim)) return 0;
    for (const [i, j] of plan.tiles) this.removeLayer(i, j, plan.kat);
    if (['yol', 'tramvay', 'tunel', 'tren'].includes(plan.kat)) this.traffic.onRoadsChanged();
    return plan.tiles.length;
  }

  private removeLayer(i: number, j: number, kat: Katman): void {
    const k = this.idx(i, j), v = this.version;
    switch (kat) {
      case 'metroDurak': this.metroStops[k] = 0; v.rails++; break;
      case 'teleferik': this.removeCableAt(k); break;
      case 'iskele': this.removeVapurAt(k); break;
      case 'pist': if (this.pisteAt[k]) { this.pistes.splice(this.pisteAt[k] - 1, 1); this.rebuildPisteAt(); v.rails++; } break;
      case 'tunel': if (this.tunnels[k]) this.removeTunnelAt(k); break;
      case 'ustgecit': { const v = this.viaduct[k] ? k : this.rampaOf(k); if (v >= 0) this.removeViaductAt(v); break; }
      case 'sus': if (this.ek[k]) { this.ekSil(k); break; } this.decor[k] = 0; this.decorRot[k] = 0; this.decorN[k] = 0; v.decor++; break;
      case 'hizmet': this.removeBuildingAt(i, j); this.updateStats(); break;
      case 'bina': this.removeBuildingAt(i, j); this.zones[k] = 0; this.zonedDirty = true; v.zones++; this.updateStats(); break;
      case 'gise': this.gise[k] = 0; v.decor++; break;
      case 'yayaUst': this.yayaUstKaldir(k); break;
      case 'otobusDurak': this.otobusKaldir(k); break;
      case 'lamba': this.lamps[k] = 0; v.decor++; break;
      case 'gecit': this.crossings[k] = 0; v.decor++; break;
      case 'bisiklet': this.bikes[k] = 0; v.paths++; break;
      case 'set': this.setler[k] = 0; v.decor++; break;
      case 'zemin': this.ground[k] = 0; v.decor++; break;
      case 'bolge': this.zones[k] = 0; this.zonedDirty = true; v.zones++; break;
      case 'agac': this.agacKes(i, j); break;
      case 'tramvay': this.rails[k] = 0; this.stops[k] = 0; v.rails++; break;
      case 'yol':
        this.otobusKaldir(k); this.yayaUstKaldir(k);
        this.roads[k] = 0; this.junctions[k] = 0; this.bikes[k] = 0;
        if (this.crossings[k] || this.lamps[k] || this.gise[k]) { this.crossings[k] = 0; this.lamps[k] = 0; this.gise[k] = 0; v.decor++; }
        this.roadCount--; v.roads++; v.junctions++;
        break;
      case 'patika': this.paths[k] = 0; this.bikes[k] = 0; v.paths++; break;
      case 'tren': this.rails[k] = 0; this.stops[k] = 0; v.rails++; break;
      case 'metro': this.metro[k] = 0; v.rails++; break;
    }
  }

  /** Taşınabilir mi: süs ya da hizmet binası (seçim kartı ile aynı). */
  movable(i: number, j: number): boolean {
    const r = this.rotatable(i, j);
    return !!r && !this.golluMu(r);
  }
  /** Göllü baraj gölüyle birlikte durur: dönmez, taşınmaz (SORULAR 269). */
  private golluMu(r: { kind: 'sus' } | { kind: 'hizmet'; b: Building }): boolean { return r.kind === 'hizmet' && !!r.b.gol; }

  /**
   * Süsü ya da hizmet binasını başka yere taşı (✋ Taşı, ücretsiz). (fi, fj): tutulan kare, (ti, tj): bırakılan kare.
   * Hizmet binası tutulan karesiyle birlikte kayar. Yer uygun değilse hiçbir şey değişmez.
   */
  moveAt(fi: number, fj: number, ti: number, tj: number): boolean {
    const r = this.rotatable(fi, fj);
    if (!r || (fi === ti && fj === tj) || this.kalkisKilit(fi, fj) || this.golluMu(r)) return false;
    if (r.kind === 'sus') {
      const from = this.idx(fi, fj);
      if (r.id === 'balikEkmek') { [ti, tj] = tekneYeri(this, ti, tj); if (fi === ti && fj === tj) return false; }
      const n = this.susTasinir(from, ti, tj, r.id);
      if (!n) return false;
      const rot = this.ek[from] ? this.ekRot[from] : this.decorRot[from];
      if (this.ek[from]) this.ekSil(from); else { this.decor[from] = 0; this.decorRot[from] = 0; this.decorN[from] = 0; }
      this.susKoy(ti, tj, r.id, n, rot);
      this.version.decor++;
      return true;
    }
    const b = r.b, id = b.service!, yon = this.binaYon(b), [n, m] = this.hizmetEbat(id, yon);
    const ni = b.i + (ti - fi), nj = b.j + (tj - fj);
    const key = this.idx(b.i, b.j);
    // Kendi yerini boşaltıp dene; olmazsa geri koy
    this.buildings.delete(key);
    this.version.buildings++;
    const facing = this.inBounds(ni, nj) ? this.serviceFacing(ni, nj, id, yon) : -1;
    if (facing < 0) { this.buildings.set(key, b); this.version.buildings--; this.occupantVersion = -1; return false; }
    for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) {
      const k = this.idx(ni + di, nj + dj);
      this.clearDecor(k);
      if (this.zones[k]) { this.zones[k] = Zone.None; this.zonedDirty = true; this.version.zones++; }
      this.koyDamga(id, k);
      if (clearTrees(this.terrain, ni + di, nj + dj)) this.version.trees++;
    }
    b.i = ni; b.j = nj;
    if (!b.turned) b.facing = facing;
    this.buildings.set(this.idx(ni, nj), b);
    this.version.buildings++;
    if (GAR_TUR[id]) this.garDurakAc();
    this.updateStats();
    return true;
  }

  /** Süs bu kareye taşınabilir mi: taşınacak öbek sayısı, olmazsa 0. Aynı türden öbeğe eklenmez; bitkinin yanına iki bank sığmaz. */
  private susTasinir(from: number, ti: number, tj: number, id: SusId): number {
    if (!this.inBounds(ti, tj)) return 0;
    const n = this.ek[from] ? 1 : this.clumps(from), to = this.idx(ti, tj);
    if (this.decor[to] && (!this.arayaYer(to, id) || (n > 1 && kucukSus(id)))) return 0;
    // Hedefi kendi kurallarıyla dene (tekne kendi yerini dolu saymasın)
    const l = this.ek[from] ? this.ek : this.decor, v = l[from];
    l[from] = 0;
    const ok = this.canDecor(ti, tj, id);
    l[from] = v;
    return ok ? n : 0;
  }

  /** Taşıma önizlemesi: bırakılırsa uygun mu (görüntü değişmez). */
  canMove(fi: number, fj: number, ti: number, tj: number): boolean {
    const r = this.rotatable(fi, fj);
    if (!r || !this.inBounds(ti, tj) || this.golluMu(r)) return false;
    if (fi === ti && fj === tj) return true;
    if (r.kind === 'sus') {
      return this.susTasinir(this.idx(fi, fj), ti, tj, r.id) > 0;
    }
    const b = r.b, key = this.idx(b.i, b.j), ni = b.i + (ti - fi), nj = b.j + (tj - fj);
    // Geçici olarak kaldırıp dene; sürüm sayacı geri alınır (görüntü her sürüklemede yeniden çizilmesin)
    const v0 = this.version.buildings;
    this.buildings.delete(key); this.version.buildings++;
    const ok = this.inBounds(ni, nj) && this.serviceFacing(ni, nj, b.service!) >= 0;
    this.buildings.set(key, b); this.version.buildings = v0; this.occupantVersion = -1;
    return ok;
  }

  /** Yık: yol, bina ve bölgeyi kaldırır. */
  bulldoze(tiles: [number, number][]): number {
    if (!this.pay(this.bulldozeCost(tiles))) return 0;
    let n = 0;
    for (const [i, j] of tiles) {
      if (!this.canBulldoze(i, j)) continue;
      const k = this.idx(i, j);
      // Raylar: üstteki şey (yol, bina, bölge) önce kalkar. Metro istasyonu girişi ayrı yıkılır, tünel sonra.
      // Tramvay rayı yolla birlikte gider. Hemzemin geçitte önce yol, sonra ray.
      const r = this.rails[k];
      const surface = !!(this.roads[k] || this.zones[k] || this.paths[k] || this.decor[k] || this.ground[k] || this.buildingAt(i, j));
      if (this.metroStops[k]) { this.metroStops[k] = 0; this.version.rails++; n++; continue; }
      if (this.removeCableAt(k)) { n++; continue; }
      if (this.removeVapurAt(k)) { n++; continue; }
      if (this.tunnels[k]) { this.removeTunnelAt(k); n++; continue; }
      if (this.viaduct[k]) { this.removeViaductAt(k); n++; continue; }
      if (r === Ray.Tren && !surface) { this.rails[k] = 0; this.stops[k] = 0; this.version.rails++; n++; continue; }
      if (this.metro[k] && !r && !surface) { this.metro[k] = 0; this.version.rails++; n++; continue; }
      if (this.roads[k] && this.rails[k] === Ray.Tramvay) { this.rails[k] = 0; this.stops[k] = 0; this.version.rails++; }
      this.otobusKaldir(k); this.yayaUstKaldir(k);
      if (this.roads[k]) { this.roads[k] = 0; this.junctions[k] = 0; if (this.crossings[k] || this.lamps[k] || this.gise[k]) { this.crossings[k] = 0; this.lamps[k] = 0; this.gise[k] = 0; this.version.decor++; } this.roadCount--; this.version.roads++; this.version.junctions++; }
      if (this.zones[k]) { this.zones[k] = 0; this.zonedDirty = true; this.version.zones++; }
      if (this.paths[k]) { this.paths[k] = 0; this.version.paths++; }
      if (this.bikes[k]) { this.bikes[k] = 0; this.version.paths++; }
      this.clearDecor(k);
      if (this.setler[k]) { this.setler[k] = 0; this.version.decor++; }
      this.removeBuildingAt(i, j);
      if (this.agacVar(k)) this.agacKes(i, j); // Not 79: ağaçlar da
      n++;
    }
    if (n) this.traffic.onRoadsChanged();
    return n;
  }

  // ---------- Simülasyon ----------

  step(): void {
    this.tick++;
    if (this.tick % BUYUME.aralikTik === 0 && !this.merkez) this.grow(); // Görev Merkezi'nde şehir sabit
    if (this.tick % 20 === 0) this.updateBlocked();
    this.otobusTara();
    this.yayaUstTara();
    this.suHava();
    this.vapurHava();
    this.vapurSefer.adim();
    this.traffic.step(1 / TICKS_PER_SECOND, this.roadCount);
    this.railNet.step(1 / TICKS_PER_SECOND, (k) => this.traffic.carsOn(k) > 0);
    this.events.step(1 / TICKS_PER_SECOND);
    if (this.sevincler.length && this.sevincler[0].bitis <= this.tick) { this.sevincler = this.sevincler.filter((s) => s.bitis > this.tick); this.sevincSurum++; }
    this.gemi.adim(this, 1 / TICKS_PER_HOUR);
    this.acilir.yenile();
    if (this.acilir.acikliklar.length) {
      // Gemilerin bulunduğu ve az sonra gireceği kareler (açılır köprü önceden kalksın)
      const gk = new Set<number>();
      for (const g of this.gemi.gemiler) for (let s = Math.floor(g.d); s <= Math.floor(g.d) + ACILIR.gemiYakin && s < g.yol.length; s++) gk.add(g.yol[s]);
      this.acilir.adim(this.tick, TICKS_PER_HOUR, gk);
      if (!this.acilirHaber) {
        const a = this.acilir.acikliklar.find((x) => this.acilir.lift(x.no) > 0);
        if (a) { this.acilirHaber = true; const k = a.orta[0]; this.events.news.push({ text: KOPRU_METIN.acildi, i: k % this.size, j: Math.floor(k / this.size) }); }
      }
    }
    if (this.tick % TICKS_PER_HOUR === 0) { this.gemi.saat(this); this.ucusSaat(); this.economyHour(); this.renewEra(); this.suSaat(); this.ambarSaat(); this.hasatSaat(); oylamaSaat(this); this.rozetSaat(); this.organizeSaat(); this.koyKutla(); this.yazSaat(); this.takvimSaatlik(); this.mahyaSaat(); this.meydanSaat(); this.gocSaat(); this.bandoSaat(); this.firtinaSaat(); this.gulSaat(); this.takimSaatlik(); this.uzaySaatlik(); this.komsuSaatlik(); this.dugunSaat(); this.gunlukSaatlik(); this.evTalepEksi = this.demand.r <= 0 ? this.evTalepEksi + 1 : 0; }
    if (this.tick === this.gunBitis) {
      this.yolcuDostu++;
      this.events.news.push({ text: TOPLU_METIN.haberGunBitti, i: -1, j: -1 });
      this.traffic.rayPayiYenile();
    }
    if (this.tick === this.kampanyaBitis) { this.events.news.push({ text: SU_METIN.haberKampanyaBitti, i: -1, j: -1 }); this.updateStats(); }
    if (this.tick % TICKS_PER_SECOND === 0) { if (!this.merkez) this.checkMission(); if (this.zincirZor && this.cagHazir(true)) this.cagIlerle(); }
  }

  /** Sıradaki çağa geçilebilir mi (Not 2, 40). sim: Sim yardımı (nüfus ve gün şartı); yoksa Arcade (yalnızca nüfus). */
  cagHazir(sim: boolean): boolean {
    if (!sonrakiCag(this.cag)) return false;
    const e = CAG_GECIS.esik[this.cag];
    return sim ? this.population >= e.simNufus && this.day >= e.simGun : this.population >= e.arcadeNufus;
  }

  /** Sıradaki çağa geç: şehir yeni çağın kurallarına geçer, binalar eski görünümde kalır ve yavaş yavaş yenilenir. */
  cagIlerle(): boolean {
    const yeni = sonrakiCag(this.cag);
    if (!yeni) return false;
    const eski = this.cag;
    for (const b of this.buildings.values()) b.cag ??= eski;
    this.cag = yeni;
    this.cagGun = this.day;
    this.version.cag++;
    this.version.buildings++;
    this.gunlugeYaz(CAG_BILGI[yeni].ikon, GUNLUK_METIN.cag(CAG_BILGI[yeni].ad));
    this.events.news.push({ text: `${CAG_BILGI[yeni].ikon} Yeni çağ: ${CAG_BILGI[yeni].ad}! Binalar yavaş yavaş yenilenecek`, soz: SEHIR_HABER.cag, i: -1, j: -1 });
    return true;
  }

  /** Eski çağdan kalan binaların bir kısmını yenile (saatte bir). */
  renewEra(): void {
    const old = [...this.buildings.values()].filter((b) => b.cag && b.cag !== this.cag);
    if (!old.length) return;
    const n = Math.max(1, Math.round(old.length * CAG_GECIS.yenileOran));
    for (let k = 0; k < n; k++) {
      const at = this.rng.int(0, old.length - 1);
      const b = old[at];
      delete b.cag;
      old[at] = old[old.length - 1];
      old.pop();
    }
    this.version.buildings++;
  }

  /** Henüz yenilenmemiş eski bina sayısı. */
  get eskiBina(): number {
    let n = 0;
    for (const b of this.buildings.values()) if (b.cag && b.cag !== this.cag) n++;
    return n;
  }

  /** Görev tamamlandı mı (saniyede bir). Ödül yalnızca bütçeli modda. */
  private checkMission(): void {
    const g = this.missions.check(this, 1, (skip, intros) => findProblem(this, skip, intros), (son, eski) => findIstek(this, son, eski));
    if (!g) return;
    const pay = this.mode === 'simulasyon';
    if (pay) this.money += g.odul;
    this.gunlugeYaz('🎯', GUNLUK_METIN.gorev(g.metin));
    this.events.news.push({ text: `🎯 Görev tamam: ${g.metin}!${pay ? ` Ödül 🪙 ${g.odul.toLocaleString('tr-TR')}` : ' 👏'}`, soz: `${GOREV_TAMAM} ${cagaGore(g.soz ?? g.metin, this.cag)}`, i: -1, j: -1 });
  }

  /** Şehir içinde arazi düzenleme kuralı: yol, patika ve bina altındaki köşeler kilitli; ağaç yalnızca boş kareye. */
  readonly editGuard: EditGuard = {
    lockCorner: (x, y) => {
      for (let j = y - 1; j <= y; j++) for (let i = x - 1; i <= x; i++)
        if (this.inBounds(i, j) && (this.satildi(i, j) || this.isRoad(i, j) || this.isPath(i, j) || this.buildingAt(i, j) || this.railBlocks(i, j) || this.tekneVar(this.idx(i, j)))) return true;
      return false;
    },
    treeOk: (i, j) => this.inBounds(i, j) && !this.satildi(i, j) && !this.railBlocks(i, j) && !this.isRoad(i, j) && !this.isPath(i, j) && !this.buildingAt(i, j) && !this.zones[this.idx(i, j)] && !this.decor[this.idx(i, j)] && !this.ground[this.idx(i, j)],
    paintOk: (i, j, kurulur) => this.inBounds(i, j) && !this.satildi(i, j) && (kurulur || (!this.railBlocks(i, j) && !this.buildingAt(i, j) && !this.isRoad(i, j) && !this.isPath(i, j)
      && !this.zones[this.idx(i, j)] && !this.decor[this.idx(i, j)] && !this.ground[this.idx(i, j)] && !this.pisteAt[this.idx(i, j)])),
    streamOk: (i, j) => this.inBounds(i, j) && !this.satildi(i, j) && !this.railBlocks(i, j) && !this.buildingAt(i, j) && !this.zones[this.idx(i, j)] && !this.decor[this.idx(i, j)] && !this.ground[this.idx(i, j)],
  };

  /** Bu karede ince dere var mı? */
  isStream(i: number, j: number): boolean {
    return this.inBounds(i, j) && this.terrain.streams[this.idx(i, j)] !== 0;
  }

  /** Arazi düzenlemenin bedeli (serbest modda 0). */
  terraformCost(corners: number, planted: number): number {
    if (this.mode === 'serbest') return 0;
    return corners * EKONOMI.arazi.kose + planted * EKONOMI.arazi.agac;
  }

  /** Arazi değişti: su altında kalan bölge boyası silinir, görüntü sayaçları artar. */
  afterTerraform(trees: boolean): void {
    let z = false;
    for (let k = 0; k < this.zones.length; k++)
      if (this.zones[k] && this.terrain.tiles[k] === Tile.Water) { this.zones[k] = Zone.None; z = true; }
    if (z) { this.zonedDirty = true; this.version.zones++; }
    this.version.terrain++;
    if (trees) { this.version.trees++; this.treesEdited = true; }
  }

  /** Bu türden kaç hizmet binası var. */
  serviceCount(id: HizmetId): number {
    let n = 0;
    for (const b of this.buildings.values()) if (b.service === id) n++;
    return n;
  }

  /** Not 144: net üst üste kaç saattir eksi; neden haberinden sonra kaç saat susulur (kayda girmez). */
  private eksiSaat = 0;
  private nedenSus = 0;

  /** Gerçek ekonomi (SORULAR 255): Usta Başkan'da; oyuncu her an basit ekonomiye dönebilir. */
  ekoBasit = false;
  /** Yeni ekonominin gelmeye başladığı tik; null = daha başlamadı. */
  ekoBas: number | null = null;
  private ekoZorSoz = false;
  get ekoUstaMi(): boolean { return EKONOMI_USTA.acik && this.zincirZor && this.mode === 'simulasyon'; }
  get ekoUsta(): boolean { return this.ekoUstaMi && !this.ekoBasit; }
  /** Yeni kuralların gücü 0..1 (geçiş yılı); basit ekonomide 0. */
  get ekoGuc(): number {
    if (!this.ekoUsta || this.ekoBas === null) return 0;
    return Math.min(1, Math.max(0, (this.tick - this.ekoBas) / (EKONOMI_USTA.gecis.saat * TICKS_PER_HOUR)));
  }
  /** Ekonominin bu ayki etkisi: −1 durgun .. 1 canlı. */
  get ekoHava(): number { const g = this.ekoGuc; return g ? g * dalga(this.seed, this.day) : 0; }
  ekonomiSec(basit: boolean): boolean {
    if (!this.ekoUstaMi || basit === this.ekoBasit) return false;
    this.ekoBasit = basit;
    if (basit) this.yarisFarkli();
    this.ekoBas = null;
    if (!basit) this.ekoBasla();
    if (basit) { this.birikimBirak(); Object.assign(this.destek, { teklif: null, kabul: false, sonraki: 0 }); this.tesvik = null; }
    this.refahCache = null;
    this.updateStats();
    return true;
  }
  private ekoBasla(): void {
    const G = EKONOMI_USTA.gecis;
    this.ekoBas = this.population < G.nufus ? this.tick - G.saat * TICKS_PER_HOUR : this.tick;
  }
  /** Dış ticaret (2. adım): seçim, bekleyen mal. */
  ticaret: Ticaret = yeniTicaret();
  get ticaretVar(): boolean { return TICARET.acik && this.ekoUsta; }
  /** En ucuz taşıma; şehir dışına bağlantı yoksa null. Tren ve gemi, garı ya da limanı yola bağlıysa. */
  get tasima(): 'yol' | 'tren' | 'gemi' | null {
    let tren = false;
    for (const b of this.buildings.values()) {
      if (b.service === 'liman' && this.serviceConnected(b)) return 'gemi';
      if (b.service === 'trenGari' && this.serviceConnected(b)) tren = true;
    }
    return !this.traffic.connected ? null : tren ? 'tren' : 'yol';
  }
  private ithalMi(ne: TicaretMal): boolean { return this.ticaretVar && this.ticaret.al[ne] && this.tasima !== null; }
  get stokKapasite(): number { return this.population * TICARET.stok.kisi; }
  /** Dışarı giden yük aracı oranı: mal bekliyorsa yok, bekleyen satılıyorsa çok. */
  get disSevk(): number { const t = this.ticaret; return !this.ticaretVar ? 1 : t.bekle && t.stok < this.stokKapasite ? 0 : t.stok >= 1 ? 1.5 : 1; }
  get ithalVar(): boolean { return this.gida.ithal + this.ham.ithal > 0; }
  /** Birim fiyat (ay): dünya fiyatı ve taşıma. */
  ithalFiyat(ne: TicaretMal): number { return TICARET.alis[ne] * dunyaFiyat(this.seed, ne, this.day) * (1 + TICARET.tasima[this.tasima ?? 'yol']); }
  ticaretBekle(bekle: boolean): boolean {
    if (!this.ticaretVar || this.ticaret.bekle === bekle) return false;
    this.ticaret.bekle = bekle; this.stokDoldu = false;
    return true;
  }
  ticaretAl(ne: TicaretMal, al: boolean): boolean {
    if (!this.ticaretVar || this.ticaret.al[ne] === al || (al && !this.tasima)) return false;
    this.ticaret.al[ne] = al;
    this.updateStats();
    return true;
  }
  /** Geri al: seçim ve bekleyen mal saat gibi yerinde kalır. */
  ticaretDevral(o: World): void { this.ticaret = o.ticaret; this.updateStats(); }
  private stokDoldu = false;
  /** Saatlik: bekletilen mal birikir ya da satılır. Bütçe hesabından sonra, aynı saatin sayılarıyla. */
  private ticaretSaat(b: ButceGun): void {
    if (!this.ticaretVar) return;
    const t = this.ticaret, kap = this.stokKapasite, dis = sehirSatis(this).dis / 24;
    if (t.stok > 0) { const f = 1 - TICARET.stok.fire / 24; t.stok *= f; t.deger *= f; }
    if (b.eko.bekleyen > 0) {
      t.stok += dis; t.deger += b.eko.bekleyen / 24;
      if (t.stok >= kap && !this.stokDoldu) { this.stokDoldu = true; this.events.news.push({ text: EKONOMI_USTA_METIN.ticaret.haberDoldu, i: -1, j: -1 }); }
    } else if (!t.bekle && t.stok > 0) {
      const pay = Math.min(1, Math.max(1, kap) / (TICARET.stok.satisAy * 24 * t.stok));
      t.stok *= 1 - pay; t.deger *= 1 - pay;
      if (t.stok < 1) t.stok = t.deger = 0;
    }
    if (Math.round(this.hour) % 24 === 0 && (dis > 0 || t.stok >= 1)) {
      const p = dunyaFiyat(this.seed, 'mal', this.day), o = dunyaFiyat(this.seed, 'mal', this.day - 1), M = EKONOMI_USTA_METIN.ticaret;
      const text = p >= TICARET.yuksek && o < TICARET.yuksek ? M.haberYuksek : p <= TICARET.dusuk && o > TICARET.dusuk ? M.haberDusuk : null;
      if (text) this.events.news.push({ text, i: -1, j: -1 });
    }
  }
  /** Şehir karnesi (SORULAR 302): yalnızca Usta Başkan'da ölçülür, başka türe geçince bekler. */
  karne: Karne = yeniKarne();
  /** Karne yarışı (SORULAR 305); yoksa null. */
  yaris: Yaris | null = null;
  private yarisFarkli(): void { if (this.yaris && this.karne.yillar.length < this.yaris.sure) this.yaris.farkli = true; }
  get karneVar(): boolean { return KARNE.acik && this.zincirZor && this.mode === 'simulasyon'; }
  private karneSaat(): void {
    if (!this.karneVar) return;
    const h = Math.round(this.hour) % 24;
    if (h % KARNE.olcSaat === 0) karneOlc(this.karne, this);
    if (h === 0 && karneAy(this.karne, this.population)) this.events.news.push({ text: this.yaris?.sure === this.karne.yillar.length ? YARIS_METIN.bitti : KARNE_METIN.haber, i: -1, j: -1 });
  }
  hibe: Hibe = yeniHibe();
  /** Başarı hibesinin bugünkü koşulları. */
  hibeKosul(): HibeKosullar {
    const H = EKONOMI_USTA.hibe, s = this.supply, yeter = (k: 'su' | 'elektrik') => s[k].uretim >= s[k].tuketim;
    return { refah: this.refah.deger >= H.refah, kaynak: yeter('su') && yeter('elektrik'), trafik: this.traffic.cars.length < 5 || this.traffic.score > H.trafik, kasa: this.money >= 0 && !this.hibe.destek };
  }
  private hibeSaat(): void {
    const H = EKONOMI_USTA.hibe;
    if (!H.acik || Math.round(this.hour) !== H.saat) return;
    if (!hibeAy(this.hibe, Object.values(this.hibeKosul()).every((x) => x))) return;
    const b = this.budgetPerDay(), tutar = hibeTutar(b.gelir);
    this.money += tutar;
    this.ledger.gelir += tutar;
    defterYaz(this.butce, 'hibe', tutar);
    this.events.news.push({ text: EKONOMI_USTA_METIN.haberHibe, i: -1, j: -1 });
  }
  private ekoSaat(): void {
    if (!this.ekoUsta) return;
    if (this.ekoBas === null) {
      this.ekoBasla();
      if (this.ekoGuc < 1) this.events.news.push({ text: EKONOMI_USTA_METIN.haberGecis, i: -1, j: -1 });
    } else if (Math.round(this.hour) % 24 === 0 && this.population >= EKONOMI_USTA.gecis.nufus) {
      const h = dalgaHaber(this.seed, this.day);
      if (h) this.events.news.push({ text: EKONOMI_USTA_METIN[h], i: -1, j: -1 });
    }
    this.hibeSaat();
  }

  /** Bir oyun saatinin gelir ve gideri (günlük tutarın 1/24'ü). Gün dönünce defter kayar. */
  private economyHour(): void {
    if (this.mode === 'serbest') return;
    this.ekoSaat();
    const b = this.budgetPerDay();
    const gelir = (b.gelir - b.gemi - b.gise - b.takim) / 24, gider = b.gider / 24; // gemi ve gişe geliri geçişte, takımlarınki maç bitince gelir
    this.money += gelir - gider;
    this.ledger.gelir += gelir;
    this.ledger.gider += gider;
    // Not 142: aylık rapor defteri (gemi ve gişe geçişte yazılır)
    const D = this.butce;
    if (!D.gecmis.length && !Object.keys(D.acik.k).length) D.acik.ay = this.ay; // yeni şehir: ilk ayın adı doğru olsun
    defterYaz(D, 'calisan', b.calisan / 24); defterYaz(D, 'isyeri', b.isyeri / 24); defterYaz(D, 'alisveris', b.alisveris / 24);
    defterYaz(D, 'indirim', b.indirim / 24); defterYaz(D, 'turizm', b.turizm / 24); defterYaz(D, 'kargo', b.kargo / 24);
    defterYaz(D, 'ucus', b.ucus / 24); defterYaz(D, 'pazar', b.pazar / 24); defterYaz(D, 'yol', b.yol / 24); defterYaz(D, 'otobus', b.otobus / 24);
    this.ticaretSaat(b);
    defterYaz(D, 'disSatis', b.disSatis / 24); defterYaz(D, 'ithalat', b.ithalat / 24);
    this.arsaSaat(b.arsa); defterYaz(D, 'arsa', b.arsa / 24);
    defterYaz(D, 'devlet', b.devlet / 24); defterYaz(D, 'yenileme', b.yenileme / 24); defterYaz(D, 'yardim', b.yardim / 24); defterYaz(D, 'tesvik', b.tesvik / 24);
    for (const [k, v] of this.bakimKalemleri()) defterYaz(D, k, v / 24);
    // Not 144: net birkaç saat üst üste eksiyse en büyük neden bir kez haber olur (sonra bir süre susar)
    this.eksiSaat = b.neden ? this.eksiSaat + 1 : 0;
    if (this.nedenSus > 0) this.nedenSus--;
    if (b.neden && this.eksiSaat >= BUTCE_NEDEN.haberSaat && this.nedenSus <= 0) {
      this.nedenSus = BUTCE_NEDEN.haberAra;
      this.events.news.push({ text: `💡 ${BUTCE_NEDEN.soz[b.neden]}`, soz: BUTCE_NEDEN.soz[b.neden], i: -1, j: -1 });
    }
    this.birikimSaat();
    this.destekSaat();
    this.tesvikSaat(b);
    this.krediSaatlik();
    if (Math.round(this.hour) % 24 === 0) {
      ayKapat(D, this.ay);
      this.ledger.dunGelir = this.ledger.gelir; this.ledger.dunGider = this.ledger.gider;
      this.ledger.gelir = this.ledger.gider = 0;
      this.giseDun = this.giseBugun; this.giseBugun = 0;
    }
    // İflas yok: eksiye düşünce günde bir kez destek ve ipucu
    if (this.money < 0) this.birikimden(0);
    if (this.money < 0 && this.destekGun !== this.day) this.destekVer();
    this.karneSaat();
  }

  /** Arsa satışı (SORULAR 315): satılmış arsalar; `arsaKare` kare başına arsa numarası. */
  arsalar: Arsa[] = [];
  private arsaKare: Uint16Array | null = null;
  arsaYil = 0; arsaSay = 0; arsaSon = 0;
  /** Yapısı yeni biten arsa: haber verilince silinir (kayda girmez). */
  arsaKuruldu: Arsa | null = null;
  satildi(i: number, j: number): boolean { return this.arsaKare !== null && this.inBounds(i, j) && this.arsaKare[this.idx(i, j)] !== 0; }
  arsaAt(i: number, j: number): Arsa | null { return this.satildi(i, j) ? this.arsalar.find((a) => a.no === this.arsaKare![this.idx(i, j)]) ?? null : null; }
  /** Üstünde hiçbir şey olmayan, kurulabilir kare (boyalı olabilir). */
  arsaBos(i: number, j: number): boolean {
    const k = this.idx(i, j);
    return isBuildable(this.terrain, i, j) && !this.roads[k] && !this.paths[k] && !this.railBlocks(i, j) && !this.metroStops[k] && !this.ucDurak(k) && !this.buildingAt(i, j)
      && !this.decor[k] && !this.ground[k] && !this.setler[k] && !this.pisteAt[k] && !this.terrain.streams[k] && !this.isIskele(k) && !this.viaduct[k];
  }
  get arsaVar(): boolean { return ARSA.acik && this.ekoUsta && this.events.yas === 'buyuk'; }
  arsaDoldur(d: { yil: number; say: number; son: number; l: Arsa[] }): void {
    this.arsaYil = d.yil; this.arsaSay = d.say; this.arsaSon = d.son; this.arsalar = d.l;
    this.arsaKare = d.l.length ? new Uint16Array(this.size * this.size) : null;
    for (const a of d.l) for (const [i, j] of arsaKareleri(a)) this.arsaKare![this.idx(i, j)] = a.no;
  }
  /** Buradaki arsa neden satılamaz; satılabiliyorsa null. */
  arsaNeden(i: number, j: number, n: number): ArsaRed | null { return this.arsaSehirNeden() ?? arsaYerRed(this, i, j, n); }
  /** Şehrin koşulu (yer seçilmeden belli olan). */
  arsaSehirNeden(): ArsaRed | null {
    if (!this.arsaVar) return 'kapali';
    if (this.population < ARSA.nufus) return 'nufus';
    if (!this.belediyeVar) return 'belediye';
    if (this.arsaYil === this.year && this.arsaSay >= ARSA.yilda) return 'yil';
    return this.arsalar.length >= ARSA.enCok ? 'cok' : null;
  }
  arsaTeklif(i: number, j: number, n: number, bekleten: boolean): number {
    return Math.round(arsaFiyat(this, i, j, n).bedel * (bekleten ? ARSA.bekleten.kat + ARSA.bekleten.donem * this.ekoHava : 1));
  }
  arsaSat(i: number, j: number, n: number, bekleten = false): Arsa | null {
    if (this.arsaNeden(i, j, n)) return null;
    const { bolge } = arsaFiyat(this, i, j, n), bedel = this.arsaTeklif(i, j, n, bekleten), no = this.arsaSon + 1, [en, cok] = ARSA.bekle;
    const a: Arsa = { no, i, j, n, bolge, bekleten, gun: this.day, bedel, odenen: 0, kuruldu: false, bitis: this.day + (bekleten ? en + Math.floor(hash2(this.seed, no, 315) * (cok - en + 1)) : ARSA.insaat) };
    for (const [x, y] of arsaKareleri(a)) this.zones[this.idx(x, y)] = 0; // alıcı kurana kadar kendiliğinden bina çıkmaz
    this.zonedDirty = true; this.version.zones++;
    this.arsaDoldur({ yil: this.year, say: this.arsaYil === this.year ? this.arsaSay + 1 : 1, son: no, l: [...this.arsalar, a] });
    if (!bekleten) for (const [x, y] of arsaKareleri(a)) this.agacKes(x, y); // şantiye
    this.money += bedel;
    this.ledger.gelir += bedel;
    defterYaz(this.butce, 'arsaSatis', bedel);
    if (this.karneVar) this.karne.satis++;
    return a;
  }
  /** Kamulaştırma bedeli: bugünkü arsa + geri alma payı + üstündeki yapı. */
  arsaGeriBedel(a: Arsa): { arsa: number; pay: number; yapi: number; toplam: number } {
    const arsa = arsaFiyat(this, a.i, a.j, a.n, a.bolge).bedel, pay = Math.round(arsa * ARSA.geri.pay), yapi = a.kuruldu ? a.n * a.n * ARSA.geri.kare : 0;
    return { arsa, pay, yapi, toplam: arsa + pay + yapi };
  }
  arsaGeriNeden(a: Arsa): 'kapali' | 'erken' | 'para' | null {
    return !ARSA.geri.acik || !this.arsaVar || !this.arsalar.includes(a) ? 'kapali' : this.day < a.gun + ARSA.geri.ay ? 'erken' : this.money < this.arsaGeriBedel(a).toplam ? 'para' : null;
  }
  arsaGeriAl(a: Arsa): boolean {
    if (this.arsaGeriNeden(a)) return false;
    const { toplam } = this.arsaGeriBedel(a);
    this.money -= toplam;
    this.ledger.gider += toplam;
    defterYaz(this.butce, 'arsaAlis', toplam);
    this.arsaDoldur({ yil: this.arsaYil, say: this.arsaSay, son: this.arsaSon, l: this.arsalar.filter((x) => x !== a) });
    for (const [i, j] of arsaKareleri(a)) { this.removeBuildingAt(i, j); this.zones[this.idx(i, j)] = 0; }
    this.zonedDirty = true; this.version.zones++;
    this.traffic.onRoadsChanged();
    this.updateStats();
    return true;
  }
  /** Saatlik: süresi gelen alıcı yapısını kurar; ödenen altyapı payı arsalara bedelleri oranında yazılır. */
  private arsaSaat(pay: number): void {
    if (!this.arsalar.length) return;
    const yukte = (a: Arsa) => a.kuruldu || a.bekleten, top = this.arsalar.reduce((t, a) => t + (yukte(a) ? a.bedel : 0), 0);
    for (const a of this.arsalar) if (yukte(a)) a.odenen += (pay / 24) * a.bedel / top;
    for (const a of this.arsalar) if (!a.kuruldu && this.day >= a.bitis) {
      for (const [i, j] of arsaKareleri(a)) { const k = this.idx(i, j); this.zones[k] = a.bolge; this.density[k] = 0; this.zoneTick[k] = this.tick; this.placeBuilding(i, j, 3); }
      a.kuruldu = true; this.arsaKuruldu = a;
      this.zonedDirty = true; this.version.zones++;
      this.updateStats();
    }
  }
  /** Geri al: aynı arsalar duruyorsa üstlerindeki yapı ve ödenen para bugünkü hâliyle kalır. */
  arsaDevral(o: World): void {
    if (!o.arsalar.length && !o.arsaSon) return;
    for (const a of o.arsalar) for (const [i, j] of arsaKareleri(a)) {
      const k = this.idx(i, j), b = o.buildings.get(k);
      this.zones[k] = o.zones[k]; this.density[k] = o.density[k];
      if (b) { if (clearTrees(this.terrain, i, j)) this.version.trees++; this.buildings.set(k, { ...b, id: this.buildings.get(k)?.id ?? this.nextId++ }); }
    }
    this.arsaDoldur({ yil: o.arsaYil, say: o.arsaSay, son: o.arsaSon, l: o.arsalar.map((a) => ({ ...a })) });
    this.zonedDirty = true; this.version.zones++; this.version.buildings++;
    this.updateStats();
  }

  /** Teşvik (SORULAR 255, 5. adım): süren ve son biten. */
  tesvik: Tesvik | null = null;
  tesvikSon: Tesvik | null = null;
  get tesvikVar(): boolean { return TESVIK.acik && this.ekoUsta; }
  private tesvikAlani(k: number, alan: number): boolean { return !alan || this.plan.kare[k] === alan; }
  /** Bu karedeki iş yerinin vergi indirimi (0..1). */
  tesvikIndirim(k: number, zone: number): number { const t = this.tesvik; return t && this.tesvikVar && zone === t.sektor && this.tesvikAlani(k, t.alan) ? TESVIK.indirim : 0; }
  /** Seçilen yerdeki açık iş yerlerinin, türünün vergisindeki payı (bütçeyle aynı ağırlıklar). */
  tesvikPay(s: TesvikSektor, alan: number): number {
    if (!alan) return 1;
    const carsi = new Set(this.carsi.dukkanlar), org = this.organize.fabrikalar;
    let ic = 0, top = 0;
    for (const [k, b] of this.buildings) {
      if (b.zone !== s || b.service || this.events.kapali.has(k)) continue;
      const n = BINALAR[s][b.level - 1].kapasite * (1 + (s === 3 ? (org.has(k) ? ORGANIZE.gelir : 0) : carsi.has(k) ? CARSI.gelir : 0));
      top += n; if (this.tesvikAlani(k, alan)) ic += n;
    }
    return top ? ic / top : 0;
  }
  /** Yeni iş yeri gelebilecek boş kare sayısı. */
  tesvikBos(s: TesvikSektor, alan: number): number {
    let n = 0;
    this.zones.forEach((z, k) => { if (z === s && this.tesvikAlani(k, alan)) { const i = k % this.size, j = (k - i) / this.size; if (!this.buildingAt(i, j) && this.roadFacing(i, j) >= 0) n++; } });
    return n;
  }
  tesvikBasla(s: TesvikSektor, alan: number): boolean {
    if (!this.tesvikVar || this.tesvik || this.population < TESVIK.nufus || (alan && !this.plan.bolge(alan))) return false;
    this.tesvik = { sektor: s, alan, bas: this.day, tik: this.tick, son: this.day + TESVIK.ay, gelen: 0, olurdu: 0, maliyet: 0 };
    this.events.news.push({ text: EKONOMI_USTA_METIN.tesvik.haberBasladi, i: -1, j: -1 });
    return true;
  }
  private tesvikSaat(b: ButceGun): void {
    const t = this.tesvik;
    if (!t || !this.tesvikVar) return;
    t.maliyet += b.tesvik / 24;
    if (this.day < t.son) return;
    this.tesvikSon = t; this.tesvik = null;
    this.events.news.push({ text: EKONOMI_USTA_METIN.tesvik.haberBitti, i: -1, j: -1 });
  }
  /** Sosyal yardım ve şartlı destek (SORULAR 255, 4. adım). */
  destek: Destek = yeniDestek();
  get destekVar(): boolean { return DESTEK.acik && this.ekoUsta; }
  get issiz(): number { return this.destekVar ? issizSayisi(this.population, this.jobs, this.ekoHava) : 0; }
  yardimAyar(d: YardimDuzey): boolean {
    if (!this.destekVar || this.destek.yardim === d) return false;
    this.destek.yardim = d; this.refahCache = null;
    return true;
  }
  sartliCevap(kabul: boolean): boolean {
    const d = this.destek;
    if (!this.destekVar || !d.teklif || d.kabul) return false;
    if (kabul) { d.kabul = true; d.son = this.day + DESTEK.sartli.yapim; } else { d.teklif = null; d.sonraki = this.day + DESTEK.sartli.ara.gecti; }
    return true;
  }
  /** Ay başı: süresi biten teklif kalkar, zamanı gelince yenisi gelir. */
  private destekSaat(): void {
    if (!this.destekVar || Math.round(this.hour) % 24 !== 0) return;
    const d = this.destek, S = DESTEK.sartli, M = EKONOMI_USTA_METIN.destek, haber = (text: string) => this.events.news.push({ text, i: -1, j: -1 });
    if (d.teklif) {
      if (this.day < d.son) return;
      if (d.kabul) haber(M.haberGecti);
      d.sonraki = this.day + (d.kabul ? S.ara.tutulmadi : S.ara.gecti); d.teklif = null; d.kabul = false;
    } else if (!d.sonraki) d.sonraki = this.day + S.ilk;
    else if (this.day >= d.sonraki && this.population >= S.nufus) {
      const l = S.yapilar.filter((h) => this.isUnlocked('hizmet', h) && hizmetVar(h, this.cag, this.map));
      if (!l.length) return;
      d.teklif = l[Math.floor(hash2(this.day, 256, this.seed) * l.length)]; d.kabul = false; d.son = this.day + S.kabul;
      haber(M.haberTeklif);
    }
  }
  /** Söz verilen yapı kuruldu: ödenen fiyatın payı aynı anda geri gelir (geri alınca ikisi birlikte geri gider). */
  private sartliKur(id: HizmetId, i: number, j: number): void {
    const d = this.destek, S = DESTEK.sartli;
    if (!this.destekVar || !d.kabul || d.teklif !== id) return;
    const n = HIZMET_FIYAT[id].fiyat * S.pay;
    this.money += n; defterYaz(this.butce, 'sartli', n);
    d.teklif = null; d.kabul = false; d.sonraki = this.day + S.ara.oldu;
    this.events.news.push({ text: EKONOMI_USTA_METIN.destek.haberGeldi, i, j });
  }
  /** Geri al: seçimler yerinde kalır; geri alınan adım sözü tutan yapıysa söz de geri gelir. */
  destekDevral(o: World): void {
    this.tesvik = o.tesvik; this.tesvikSon = o.tesvikSon;
    if (!(this.destek.kabul && this.destek.son > o.day && !o.destek.teklif)) this.destek = o.destek; else this.destek.yardim = o.destek.yardim; }
  /** Birikim hesabı (SORULAR 255, 3. adım). */
  birikim: Birikim = yeniBirikim();
  get birikimVar(): boolean { return BIRIKIM.acik && this.ekoUsta; }
  /** Artı yatırır, eksi çeker; çekerken hesaptakinden çoğu istenirse hepsi gelir. */
  birikimOyna(n: number): boolean {
    const b = this.birikim;
    if (!this.birikimVar || (n > 0 ? this.money < n : b.tutar <= 0)) return false;
    const m = Math.max(n, -b.tutar);
    b.tutar += m; this.money -= m;
    b.taban = Math.min(b.taban, b.tutar);
    return true;
  }
  /** Basit ekonomide hesap yok: para kasaya döner. */
  private birikimBirak(): void { this.money += this.birikim.tutar; this.birikim = yeniBirikim(); }
  private birikimSaat(): void {
    const b = this.birikim;
    if (!this.birikimVar) { if (b.tutar > 0) this.birikimBirak(); return; }
    if (Math.round(this.hour) % 24 !== 0) return;
    const faiz = b.taban * BIRIKIM.faiz;
    if (faiz > 0) { b.tutar += faiz; defterYaz(this.butce, 'faiz', faiz); }
    b.taban = b.tutar;
  }
  private birikimSus = -99;
  /** Kasada `gerek` kadar yoksa eksik birikimden tamamlanır. */
  private birikimden(gerek: number): void {
    const b = this.birikim;
    if (this.money >= gerek || b.tutar <= 0) return;
    const m = Math.min(b.tutar, gerek - this.money + BIRIKIM.tampon);
    b.tutar -= m; b.taban = Math.min(b.taban, b.tutar); this.money += m;
    if (this.day - this.birikimSus >= BIRIKIM.haberAra) { this.birikimSus = this.day; this.events.news.push({ text: EKONOMI_USTA_METIN.birikim.haberEksik, i: -1, j: -1 }); }
  }
  private get belediyeVar(): boolean {
    for (const x of this.buildings.values()) if (x.service === 'belediye' && this.serviceConnected(x)) return true;
    return false;
  }
  /** Gerçek ekonominin kredi teklifleri: her tutar için her vade. */
  krediTeklifler(b = this.budgetPerDay()): KrediTeklif[][] {
    const d = { gelir: b.gelir, net: b.gelir - b.gider, durgun: this.ekoHava < -0.3, belediye: this.belediyeVar, destek: this.destekYil === this.year && this.destekSayi > 0, var: !!this.kredi };
    return BIRIKIM.kredi.tutar.map((t) => BIRIKIM.kredi.vade.map((v) => krediTeklif(t, v, d)));
  }
  ustaKrediAl(t: number, v: number): boolean {
    const k = this.birikimVar ? this.krediTeklifler()[t]?.[v] : undefined;
    if (!k || k.red) return false;
    this.krediYaz({ tur: 'usta', kalan: k.ay, saat: 24, kosul: { tutar: k.tutar, ay: k.ay, oran: k.oran, taksit: k.taksit } });
    this.events.news.push({ text: KREDI_METIN.haberAldi, i: -1, j: -1 });
    return true;
  }
  private krediYaz(k: Kredi): void {
    const { tutar } = krediBilgi(k);
    this.kredi = k; this.money += tutar;
    defterYaz(this.butce, 'kredi', tutar);
  }
  /** Süren belediye kredisi (SORULAR 150; yalnızca bütçeli oyun). */
  kredi: Kredi | null = null;
  /** Bu kredi şimdi neden verilmez (null = verilir). */
  krediNeden(id: KrediId): KrediRed | null {
    const b = this.budgetPerDay();
    return krediRed(id, { kredi: this.kredi, belediye: this.belediyeVar, nufus: this.population, net: b.gelir - b.gider });
  }
  krediAl(id: KrediId): boolean {
    if (this.mode === 'serbest' || this.krediNeden(id)) return false;
    this.krediYaz(krediAc(id));
    this.events.news.push({ text: KREDI_METIN.haberAldi, i: -1, j: -1 });
    return true;
  }
  /** Erken ödeme: kalan ana para; para yetmezse hiçbir şey olmaz. */
  krediKapat(): boolean {
    if (!this.kredi) return false;
    const tutar = kalanAna(this.kredi);
    if (this.money < tutar) return false;
    this.krediOde(tutar);
    const text = this.kredi.tur === 'usta' ? EKONOMI_USTA_METIN.birikim.haberErken : KREDI_METIN.haberErken;
    this.kredi = null;
    this.events.news.push({ text, i: -1, j: -1 });
    return true;
  }
  private krediOde(tutar: number): void {
    this.money -= tutar;
    this.ledger.gider += tutar;
    defterYaz(this.butce, 'taksit', tutar);
  }
  /** Eksideki kasaya destek (SORULAR 150, 3. adım): kural `destekTuru`. */
  private destekVer(): void {
    this.destekGun = this.day;
    this.hibe.destek = true;
    if (this.karneVar) this.karne.buAy = true;
    if (this.destekYil !== this.year) { this.destekYil = this.year; this.destekSayi = 0; }
    const tur = destekTuru(this.zincirZor, this.destekSayi, this.kredi, this.ekoUsta ? EKONOMI_USTA.hediyeDestek : undefined), M = KREDI_METIN;
    if (tur === 'kredi') {
      this.krediYaz(krediAc('kucuk'));
    } else {
      const hedef = tur === 'kapat' ? KREDI.azDestek : EKONOMI.destek;
      defterYaz(this.butce, 'destek', hedef - this.money);
      this.money = hedef;
      if (this.zincirZor && tur !== 'kapat') this.destekSayi++;
    }
    if (tur === 'kapat') { if (this.zorAy) return; this.zorAy = true; } // art arda aynı haber gelmesin
    const text = { hediye: M.destek, sonHediye: M.destekSon, kredi: M.destekKredi, kapat: M.destekKapat }[tur];
    this.events.news.push({ text, i: -1, j: -1 });
    if (this.ekoUsta && !this.ekoZorSoz) { this.ekoZorSoz = true; this.events.news.push({ text: EKONOMI_USTA_METIN.haberZor, i: -1, j: -1 }); }
  }
  /** Taksit ödenene kadar destek ve erteleme haberi bir kez (kayda yazılmaz). */
  private zorAy = false;
  private erteleSus = false;
  private krediSaatlik(): void {
    if (!this.kredi) return;
    if (this.kredi.saat <= 1) this.birikimden(krediBilgi(this.kredi).taksit);
    const r = krediSaat(this.kredi, this.money);
    if (r.ode) this.krediOde(r.ode);
    if (r.olay === 'bitti') this.kredi = null;
    if (r.ode) this.zorAy = this.erteleSus = false;
    if (r.olay === 'ertelendi') { if (this.erteleSus) return; this.erteleSus = true; }
    if (r.olay === 'bitti' || r.olay === 'ertelendi') this.events.news.push({ text: r.olay === 'bitti' ? KREDI_METIN.haberBitti : KREDI_METIN.haberErteledi, i: -1, j: -1 });
  }

  /**
   * Not 78: serbest şehirden bütçeli oyuna geçiş. Başlangıç parası verilir; kilitler şehrin bugünkü nüfusuna göre açık
   * (kurulmuş olan her şey yerinde kalır). Serbeste geçmeden önce bütçeliyse saklanan kasadan sürer (SORULAR 211).
   */
  butceliyeGec(): boolean {
    if (this.population >= KASABA.bas) this.gelis = null; // kurulu şehir yavaşlamaz (SORULAR 294)
    if (this.mode !== 'serbest') return false;
    this.mode = 'simulasyon';
    this.rekor = Math.max(this.rekor, this.population);
    if (this.duran === 1) {
      this.duran = 2;
      if (this.butce.acik.ay !== this.ay) { const yeni = this.butce.yeni; ayKapat(this.butce, this.ay); this.butce.yeni = yeni; }
      return true;
    }
    this.money = EKONOMI.baslangic;
    this.ledger.gelir = this.ledger.gider = 0;
    this.butce = yeniDefter(this.ay);
    return true;
  }

  /** SORULAR 211: 0 = hiç dönülmedi, 1 = kasa, kredi ve defter donduruldu, 2 = bütçeliye geri dönüldü. */
  duran: 0 | 1 | 2 = 0;
  /** Bütçeliden serbeste: şehir aynı kalır, para donar (gidip gelmek ne bedava para ne de borçtan kurtuluş olsun). */
  serbesteGec(): boolean {
    if (this.mode === 'serbest') return false;
    this.mode = 'serbest';
    this.yarisFarkli();
    this.duran = 1;
    this.eksiSaat = 0;
    // Yalnızca parayla biten görev serbestte tamamlanamaz: kalkar
    const p = this.missions.problem;
    if (p && (p.tur === 'butce' || p.durum?.id === 'yonButce')) this.missions.gec();
    return true;
  }

  /** Not 77: çalışan (yola bağlı) havalimanları. */
  havalimanlari(): Building[] {
    return [...this.buildings.values()].filter((b) => b.service === 'havalimani' && this.serviceConnected(b));
  }

  /** Not 117: ormana yakın karelerde hava temiz, mutluluk biraz artar. */
  private ormanHavasiUygula(): void {
    const N = this.size, mut = this.coverage.mutluluk, temiz = temizHava(this);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (temiz(i, j)) mut[j * N + i] = Math.min(1, mut[j * N + i] + SU.orman.hava.mutluluk);
  }

  /** Not 77: uçak sesi: havalimanı çevresinde (HAVALIMANI.sesYaricap) mutluluk kapsamı biraz azalır. */
  private ucakSesiUygula(): void {
    const N = this.size, R = HAVALIMANI.sesYaricap, mut = this.coverage.mutluluk;
    this.ucakSesi = new Uint8Array(N * N);
    for (const b of this.havalimanlari()) {
      const w = b.w ?? 1, d = b.d ?? 1;
      for (let j = Math.max(0, b.j - R); j < Math.min(N, b.j + d + R); j++)
        for (let i = Math.max(0, b.i - R); i < Math.min(N, b.i + w + R); i++) {
          const k = j * N + i;
          if (this.ucakSesi[k]) continue;
          this.ucakSesi[k] = 1;
          mut[k] = Math.max(0, mut[k] - HAVALIMANI.sesEksi);
        }
    }
  }

  /** Bu karede uçak sesi var mı (ihtiyaç açıklaması). */
  ucakSesiVar(i: number, j: number): boolean {
    if (this.coverageVersion !== this.coverageKey()) this.buildCoverage();
    return this.inBounds(i, j) && this.ucakSesi[this.idx(i, j)] === 1;
  }

  /** Not 77: saatlik: ilk çalışan havalimanında haber (1900'de zeplin). */
  private ucusSaat(): void {
    if (this.ucusHaber || !this.buildings.size) return;
    if (!this.havalimanlari().length) return;
    this.ucusHaber = true;
    this.events.news.push({ text: this.cag === '1900' ? HAVALIMANI_METIN.haberIlkZeplin : HAVALIMANI_METIN.haberIlk, i: -1, j: -1 });
  }

  // ---------- Otobüs durağı (SORULAR 169) ----------

  /** Duraklı kareler (küçükten büyüğe). */
  otobusDuraklari(): number[] {
    const out: number[] = [];
    for (let k = this.otobus.indexOf(1); k >= 0; k = this.otobus.indexOf(1, k + 1)) out.push(k);
    return out;
  }

  /** Birbirine yolla bağlı durakların turları (sırayla gezilir). */
  otobusTurlari(): number[][] {
    const N = this.size;
    // Kapalı yoldaki durak fırtına boyunca atlanır
    const kapali = this.kapaliYol, duraklar = kapali ? this.otobus.map((v, k) => (kapali.has(k) ? 0 : v)) : this.otobus;
    return durakTurlari(N, duraklar, this.roads, (a, b) => this.stepOk(a, Math.abs(b - a) === N ? 0 : 1, b));
  }

  /** "Ben yöneteyim" otobüs sayısı (SORULAR 233); null: kendiliğinden. Kayıtta `otobusSayi`. */
  otobusSayi: number | null = null;
  /** Otobüsleri oyuncu yönetsin (bugünkü sayıyla başlar) ya da yeniden kendiliğinden. */
  otobusYonet(ben: boolean): void { this.otobusSayi = ben ? this.traffic.otobusKendi : null; }
  /** Otobüs ekle (+1) ya da azalt (−1); sınırda ya da kendiliğindense false. */
  otobusAyarla(d: number): boolean {
    const n = this.traffic.otobusSecilen;
    if (n === null || n + d < OTOBUSLERIM.enAz || n + d > this.traffic.otobusEnCok) return false;
    this.otobusSayi = n + d;
    return true;
  }

  /** Durak koy; 1 ya da 0. */
  placeOtobus(i: number, j: number): number {
    if (!this.unlocked('yol', OTOBUS.tur) || otobusRed(this, i, j) || !this.pay(EKONOMI.yol[OTOBUS.tur])) return 0;
    this.otobus[this.idx(i, j)] = 1;
    this.version.decor++;
    return 1;
  }

  /** Durağı kaldır, parasını geri ver. */
  private otobusKaldir(k: number): boolean {
    if (!this.otobus[k]) return false;
    this.otobus[k] = 0;
    this.version.decor++;
    if (this.duran !== 2) this.refund(EKONOMI.yol[OTOBUS.tur]); // serbestte bedava kurulan durak paraya çevrilmesin (SORULAR 211)
    return true;
  }

  /** Altındaki yol değişen (kavşak, otoyol, üst geçit olan) durakları kaldırır ve haber verir. */
  otobusTara(): void {
    const v = this.version, key = `${v.roads}.${v.rails}.${v.junctions}`;
    if (key === this.otobusSurum) return;
    this.otobusSurum = key;
    let yer = -1;
    for (const k of this.otobusDuraklari()) if (otobusRed(this, k % this.size, Math.floor(k / this.size), true) && this.otobusKaldir(k)) yer = k;
    if (yer >= 0) this.events.news.push({ text: OTOBUS_METIN.haberKalkti, i: yer % this.size, j: Math.floor(yer / this.size) });
  }
  private otobusSurum = '';

  // ---------- Yaya üst geçidi (SORULAR 230) ----------

  yayaUstleri(): number[] {
    const out: number[] = [];
    this.yayaUst.forEach((x, k) => { if (x) out.push(k); });
    return out;
  }

  /** Geçit kur, geçit varsa asansör ekle; 1 ya da 0. Otoyolda merdivenlerin indiği iki kareye patika kendiliğinden gelir. */
  placeYayaUst(i: number, j: number): number {
    if (!YAYA_UST.acik || !YAYA_UST.caglar.includes(this.cag) || !this.unlocked('yol', YAYA_UST.tur) || yayaUstRed(this, i, j)) return 0;
    const var_ = this.yayaUst[this.idx(i, j)];
    if (!this.pay(var_ ? EKONOMI.asansor : EKONOMI.yol[YAYA_UST.tur])) return 0;
    if (var_) { this.yayaUst[this.idx(i, j)] = 2; this.version.decor++; return 1; }
    if (this.roads[this.idx(i, j)] === OTOYOL.tur) for (const y of yanlar(this, i, j)) {
      if (y && !this.traffic.yurunur(this.idx(...y))) this.patikaYap(this.idx(...y));
    }
    if (this.crossings[this.idx(i, j)]) { // yaya geçidinin yerine: üstünde yürüyen havaya sıçramasın
      this.traffic.gecitKalkti(this.idx(i, j));
      this.crossings[this.idx(i, j)] = 0;
    }
    this.yayaUst[this.idx(i, j)] = 1;
    this.version.decor++;
    return 1;
  }

  /** Geçidi kaldır, parasını geri ver (patikalar kalır). */
  private yayaUstKaldir(k: number): boolean {
    if (!this.yayaUst[k]) return false;
    this.traffic.gecitKalkti(k);
    const asansor = this.yayaUst[k] === 2 ? EKONOMI.asansor : 0;
    this.yayaUst[k] = 0;
    this.version.decor++;
    if (this.duran !== 2) this.refund(EKONOMI.yol[YAYA_UST.tur] + asansor);
    return true;
  }

  /** Altındaki yol ya da merdivenin indiği patika değişen geçitleri kaldırır ve haber verir. */
  private yayaUstTara(): void {
    const v = this.version, key = `${v.roads}.${v.rails}.${v.junctions}.${v.paths}.${v.decor}`;
    if (key === this.yayaUstSurum) return;
    let yer = -1;
    for (const k of this.yayaUstleri()) if (yayaUstRed(this, k % this.size, Math.floor(k / this.size), true) && this.yayaUstKaldir(k)) yer = k;
    this.yayaUstSurum = `${v.roads}.${v.rails}.${v.junctions}.${v.paths}.${v.decor}`;
    if (yer >= 0) this.events.news.push({ text: YAYA_UST_METIN.haberKalkti, i: yer % this.size, j: Math.floor(yer / this.size) });
  }
  private yayaUstSurum = '';

  // ---------- Ücret gişesi (Not 103, 3. parça) ----------

  /** Gişe konur mu: otoyolun düz, kavşak olmayan karesi (tünel, üst geçit, yaya geçidi değil). */
  canGise(i: number, j: number): boolean {
    return this.giseRed(i, j) === null;
  }

  /** Gişe buraya neden konamaz (null: konur). Yan yana iki otoyolda her kare kavşak sayılır, bu ayrı söylenir. */
  giseRed(i: number, j: number): GiseRed | null {
    const oto = (x: number, y: number) => this.inBounds(x, y) && this.roads[this.idx(x, y)] === OTOYOL.tur;
    if (!oto(i, j)) return 'otoyol';
    const k = this.idx(i, j), m = this.roadMask(i, j);
    if (this.gise[k]) return 'var';
    if (this.tunnels[k] || this.viaduct[k] || this.crossings[k] || this.yayaUst[k]) return 'ust';
    if (m !== 0 && straight(m) && !this.isJunction(i, j)) return null;
    for (const a of [1, -1]) for (const b of [1, -1]) if (oto(i + a, j) && oto(i, j + b) && oto(i + a, j + b)) return 'yanYana';
    return 'duz';
  }

  /** Gişe kur; kurulan sayı. */
  placeGise(tiles: [number, number][]): number {
    if (!this.unlocked('yol', 9)) return 0;
    const ok = tiles.filter(([i, j]) => this.canGise(i, j));
    if (!ok.length || !this.pay(ok.length * EKONOMI.yol[9])) return 0;
    for (const [i, j] of ok) this.gise[this.idx(i, j)] = 1;
    this.version.decor++;
    return ok.length;
  }

  /** Sürücünün gözünde gişe ücretinin süre karşılığı (rota maliyeti). */
  giseSure(): number {
    return GISE.sure[this.giseKademe];
  }

  /** Bir araç gişeden geçti: para (bütçeli oyunda) ve ilk geçişte haber. */
  giseGecti(): void {
    const p = GISE.ucret[this.giseKademe];
    if (this.mode !== 'serbest') { this.money += p; this.ledger.gelir += p; this.giseBugun += p; defterYaz(this.butce, 'gise', p); }
    if (!this.giseHaber) { this.giseHaber = true; this.events.news.push({ text: GISE_METIN.haberIlk, i: -1, j: -1 }); }
  }

  giseAyarla(k: number): void {
    this.giseKademe = Math.max(0, Math.min(GISE.ucret.length - 1, k));
  }

  /** Gemi yolun sonuna vardı (Not 74): para ve ilk geçişte haber. */
  gemiGelir(para: number, liman: boolean): void {
    if (this.mode !== 'serbest') { this.money += para; this.ledger.gelir += para; defterYaz(this.butce, 'gemi', para); }
    if (liman && !this.gemiHaber.liman) { this.gemiHaber.liman = this.gemiHaber.ilk = true; this.events.news.push({ text: GEMI_METIN.haberIlkLiman, i: -1, j: -1 }); }
    else if (!this.gemiHaber.ilk) { this.gemiHaber.ilk = true; this.events.news.push({ text: GEMI_METIN.haberIlk, i: -1, j: -1 }); }
  }

  private refahCache: { tick: number; tax: number; v: Refah } | null = null;

  /** Şehrin refahı (Not 26), iki saniyede bir yeniden hesaplanır. */
  /** SORULAR 289: nüfus hedefini değiştiren paylar (gerçek ekonomide). */
  get cekim(): ReturnType<typeof cekim> {
    const g = this.ekoGuc;
    if (!g || this.population <= CEKIM.bas) return { refah: 0, kaynak: 0, hizmet: 0, vergi: 0, toplam: 0 };
    const c = this.hizmetCache;
    if (!c || this.tick < c.tick || this.tick - c.tick >= 50) this.hizmetCache = { tick: this.tick, v: hizmetOrani(this) };
    return cekim(this.refah.deger, kaynakOrani(this), this.hizmetCache!.v, this.tax, this.population, g);
  }
  private hizmetCache: { tick: number; v: number } | null = null;
  /** SORULAR 289: iş yeri hedefine eklenen pay; küçük şehirde ve gerçek ekonomi dışında 0. */
  private isEki(pay: number): number {
    return CEKIM.acik ? pay * this.ekoGuc * Math.max(0, Math.min(1, (this.population - CEKIM.bas) / (CEKIM.son - CEKIM.bas))) : 0;
  }
  /** Teşvikin istek payı: sabit ek ve şehrin büyüklüğüyle orantılı pay. */
  private tesvikIstek(zone: number): number {
    return TESVIK.istek + this.isEki(CEKIM.is.tesvik) * this.population * (zone === Zone.Commercial ? 0.35 : 0.45) / 40;
  }
  private isCache: { tick: number; guc: number; v: Map<Building, number> } | null = null;
  /** Hizmet yapılarının çalıştırdığı kişi (SORULAR 289); kısa süre saklanır. */
  get hizmetIsi(): Map<Building, number> {
    const c = this.isCache, g = this.ekoGuc;
    if (!c || (c.guc === 0) !== (g === 0) || this.tick < c.tick || (g && this.tick - c.tick >= 50)) this.isCache = { tick: this.tick, guc: g, v: g ? hizmetIsleri(this, this.population, g) : new Map() };
    return this.isCache!.v;
  }

  get refah(): Refah {
    if (!this.refahCache || this.tick - this.refahCache.tick >= 20 || this.tick < this.refahCache.tick || this.refahCache.tax !== this.tax) this.refahCache = { tick: this.tick, tax: this.tax, v: hesaplaRefah(this) };
    return this.refahCache.v;
  }

  /** Not 142: hizmet bakımı rapor kalemlerine bölünmüş (günlük; toplamı budgetPerDay().bakim). */
  bakimKalemleri(): Map<KalemId, number> {
    const m = new Map<KalemId, number>();
    for (const [k, b] of this.buildings) {
      if (!b.service) continue;
      const v = HIZMET_FIYAT[b.service].bakim + (b.service === 'kargo' ? this.kamyonetOf(k) * KARGO.kamyonetBakim : 0);
      const id = bakimKalemi(b.service);
      m.set(id, (m.get(id) ?? 0) + v);
    }
    return m;
  }

  private koyTamamBellek: { key: string; v: TamamKoyler } | null = null;
  /** Tamamlanmış köyler; şehir değişince ve saatte bir (kilit, kapsam) yeniden hesaplanır. */
  get koyTamam(): TamamKoyler {
    const v = this.version, key = `${v.buildings}.${v.zones}.${v.roads}.${v.paths}.${v.rails}.${Math.floor(this.tick / TICKS_PER_HOUR)}`;
    if (this.koyTamamBellek?.key !== key) this.koyTamamBellek = { key, v: tamamKoyler(this) };
    return this.koyTamamBellek!.v;
  }

  /** Köyü yeni tamamlanan muhtarlık: görüntü kutlar ve boşaltır. */
  koyKutlama: [number, number] | null = null;
  /** Köy tamamlanınca muhtarlık başına bir kez haber ve kutlama. */
  private koyKutla(): void {
    for (const k of this.koyTamam.muhtar) {
      const b = this.buildings.get(k)!;
      if (b.kutlandi) continue;
      b.kutlandi = SAGLIK_OCAGI.acik ? 2 : 1;
      this.koyKutlama = [b.i, b.j];
      this.events.news.push({ text: KOY_METIN.tamamlandi, i: b.i, j: b.j });
      this.gunlugeYaz('🎉', GUNLUK_METIN.koyTamam);
    }
  }

  private organizeBellek: { b: number; r: number; p: number; v: Organize } | null = null;
  /** Organize sanayi bölgeleri (SORULAR 176); bina, yol ya da plan değişince yeniden hesaplanır. */
  get organize(): Organize {
    const c = this.organizeBellek, v = this.version;
    if (c && c.b === v.buildings && c.r === v.roads && c.p === this.plan.surum) return c.v;
    const yeni = organizeHesap(this);
    this.organizeBellek = { b: v.buildings, r: v.roads, p: this.plan.surum, v: yeni };
    return yeni;
  }

  private carsiBellek: { b: number; r: number; p: number; v: Carsi } | null = null;
  /** Çarşılar (Merkez planı); organize gibi önbellekli. */
  get carsi(): Carsi {
    const c = this.carsiBellek, v = this.version;
    if (c && c.b === v.buildings && c.r === v.roads && c.p === this.plan.surum) return c.v;
    const yeni = carsiHesap(this);
    this.carsiBellek = { b: v.buildings, r: v.roads, p: this.plan.surum, v: yeni };
    return yeni;
  }

  private boruBellek: { b: number; r: number; y: number; v: BoruAgi } | null = null;
  /** Yer altı boruları (SORULAR 94): yalnızca görünüm okur, su kuralını etkilemez. */
  get boru(): BoruAgi {
    const c = this.boruBellek, v = this.version;
    if (c && c.b === v.buildings && c.r === v.roads && c.y === v.paths) return c.v;
    const yeni = boruHesap(this);
    this.boruBellek = { b: v.buildings, r: v.roads, y: v.paths, v: yeni };
    return yeni;
  }

  private okulYoluBellek: { b: number; r: number; y: number; p: number; v: OkulYolu } | null = null;
  /** Yürünen okullar (Okul mahallesi planı); bina, yol, patika ya da plan değişince yeniden hesaplanır. */
  get okulYolu(): OkulYolu {
    const c = this.okulYoluBellek, v = this.version;
    if (c && c.b === v.buildings && c.r === v.roads && c.y === v.paths && c.p === this.plan.surum) return c.v;
    const yeni = okulYoluHesap(this, Traffic.WALK_RANGE);
    this.okulYoluBellek = { b: v.buildings, r: v.roads, y: v.paths, p: this.plan.surum, v: yeni };
    return yeni;
  }

  private eglenceBellek: { b: number; r: number; y: number; p: number; v: EglenceSemti } | null = null;
  /** Eğlence semtleri (Eğlence planı); yürünen okul gibi önbellekli. */
  get eglenceSemti(): EglenceSemti {
    const c = this.eglenceBellek, v = this.version;
    if (c && c.b === v.buildings && c.r === v.roads && c.y === v.paths && c.p === this.plan.surum) return c.v;
    const yeni = eglenceSemtiHesap(this);
    this.eglenceBellek = { b: v.buildings, r: v.roads, y: v.paths, p: this.plan.surum, v: yeni };
    return yeni;
  }

  private kordonBellek: { d: number; t: number; v: KordonEgri } | null = null;
  /** Yayanın kordon karesinde bastığı yer: eğrinin o karedeki noktası (SORULAR 267). Kordon değilse undefined. */
  kordonYer(k: number): KordonDugum | undefined {
    if (this.ground[k] !== KORDON_NO || this.paths[k] || this.roads[k]) return undefined;
    const v = this.version;
    if (this.kordonBellek?.d !== v.decor || this.kordonBellek.t !== v.terrain) this.kordonBellek = { d: v.decor, t: v.terrain, v: kordonEgri(this) };
    return this.kordonBellek!.v.dugum.get(k);
  }
  /** Yayanın bastığı taşın yüksekliği: kordon ya da rıhtım (SORULAR 280). Taş değilse undefined. */
  tasKot(k: number): number | undefined {
    return this.kordonYer(k)?.y ?? (KIYI_CIZIM.acik && this.ground[k] === KIYI_NO && !this.paths[k] && !this.roads[k] ? this.terrain.waterLevel + KORDON.sudan : undefined);
  }
  private geziBellek: { b: number; r: number; y: number; d: number; v: KordonGezi } | null = null;
  /** Kordon ve kıyı taşı yürüyüşü; bina, yol, patika ya da süs değişince yeniden hesaplanır. */
  get kordonGezi(): KordonGezi {
    const c = this.geziBellek, v = this.version;
    if (c && c.b === v.buildings && c.r === v.roads && c.y === v.paths && c.d === v.decor) return c.v;
    this.geziBellek = { b: v.buildings, r: v.roads, y: v.paths, d: v.decor, v: kordonGezi(this) };
    return this.geziBellek.v;
  }

  private korulukBellek: { b: number; r: number; y: number; a: number; p: number; v: Koruluk } | null = null;
  /** Koruluklar (Doğa planı); bina, yol, patika, ağaç ya da plan değişince yeniden hesaplanır. */
  get koruluk(): Koruluk {
    const c = this.korulukBellek, v = this.version;
    if (c && c.b === v.buildings && c.r === v.roads && c.y === v.paths && c.a === v.trees && c.p === this.plan.surum) return c.v;
    const yeni = korulukHesap(this);
    this.korulukBellek = { b: v.buildings, r: v.roads, y: v.paths, a: v.trees, p: this.plan.surum, v: yeni };
    return yeni;
  }

  /**
   * Bölge organize sanayi, çarşı, yürünen okul, eğlence semti ya da koruluk olunca bir kez haber verilir. Saatte bir haber:
   * ekran aynı anda yalnızca birini gösterir, öbürü kaybolmasın.
   */
  private organizeSaat(): void {
    const sim = this.mode === 'simulasyon';
    for (const no of this.plan.numaralar) {
      const b = this.plan.bolge(no)!;
      if (b.org) continue;
      const soz = this.organize.bolgeler.has(no) ? ORGANIZE_METIN.oldu + (sim ? ` ${ORGANIZE_METIN.kazanc}` : '')
        : this.carsi.durum.get(no)?.oldu ? CARSI_METIN.oldu + (sim && this.carsi.kazanan === no ? ` ${CARSI_METIN.kazanc}` : '')
        : this.okulYolu.durum.get(no)?.oldu ? OKUL_YOLU_METIN.oldu
        : this.eglenceSemti.durum.get(no)?.oldu ? EGLENCE_SEMTI_METIN.oldu
        : this.koruluk.durum.get(no)?.oldu ? KORULUK_METIN.oldu : '';
      if (!soz) continue;
      b.org = true;
      const m = this.plan.merkez(no)!;
      this.events.news.push({ text: soz, i: Math.floor(m.x), j: Math.floor(m.z) });
      return;
    }
  }

  /** Günlük bütçe tahmini (şimdiki şehirle). Bütçe paneli de bunu gösterir. */
  /** `ek`: şehirde bu kadar kişi, dükkân işi ve fabrika işi daha olsaydı (arsa kartının karşılaştırması). */
  budgetPerDay(ek = [0, 0, 0]): ButceGun {
    let [res, com, ind] = ek, srv = 0, bakimHam = 0, kapC = 0, kapI = 0;
    // Turizm (Not 29): şehir dışı bağlantısı şart, aynı türde azalan getiri, çeşit bonusu
    const eg = this.ekoGuc, eh = this.ekoHava, E = EKONOMI_USTA;
    const turizmHam = turizmHesap(this).gelir, turizm = turizmHam * (1 + E.etki.turizm * eh);
    for (const [k, b] of this.buildings) {
      if (b.service) {
        bakimHam += HIZMET_FIYAT[b.service].bakim + (b.service === 'kargo' ? this.kamyonetOf(k) * KARGO.kamyonetBakim : 0);
        srv += this.hizmetIsi.get(b) ?? HIZMETLER[b.service].calisan;
        continue;
      }
      if (!b.zone) continue;
      const cap = BINALAR[b.zone][b.level - 1].kapasite;
      if (this.events.kapali.has(k)) { if (b.zone === Zone.Commercial) kapC += cap; else if (b.zone === Zone.Industrial) kapI += cap; } // SORULAR 164
      if (b.zone === Zone.Residential) res += cap; else if (b.zone === Zone.Commercial) com += cap; else ind += cap;
    }
    // SORULAR 176: organize sanayideki açık fabrikalar biraz daha çok kazandırır
    let ekI = 0;
    for (const k of this.organize.fabrikalar) if (!this.events.kapali.has(k)) ekI += BINALAR[3][this.buildings.get(k)!.level - 1].kapasite * ORGANIZE.gelir;
    // Çarşıdaki açık dükkânlar da (docs/plan-bolge-etki.md)
    let ekC = 0;
    for (const k of this.carsi.dukkanlar) if (!this.events.kapali.has(k)) ekC += BINALAR[2][this.buildings.get(k)!.level - 1].kapasite * CARSI.gelir;
    // Not 144: üç kalemli vergi (çalışan, iş yeri, alışveriş) ve küçük kasaba indirimi
    // SORULAR 170: satılamayan mal fabrikaların kazancını azaltır (yalnızca Sim yardımı ve bütçeli oyun)
    const kayip = this.zincirZor && this.mode !== 'serbest' ? depoKaybi(sehirSatis(this).depo, this.ham.mal) : 0;
    const vk = vergiKalemleri(res, com, ind, srv, EKONOMI.vergiKademe[this.tax].carpan, kapC, kapI, ekI, kayip, ekC);
    // SORULAR 255: vergilerin bir kısmının yerine devlet payı gelir, dalga gelirleri değiştirir
    const kendi = 1 - E.devlet.pay * eg;
    const eko = { calisan: kendi * (1 + E.etki.calisan * eh), isyeri: kendi * (1 + E.etki.isyeri * eh), alisveris: kendi * (1 + E.etki.alisveris * eh), fabrika: 1, bekleyen: 0 };
    // 4. adım: sosyal yardımın bir kısmı dükkânlarda harcanır
    const yardim = this.destekVar && this.destek.yardim ? this.issiz * DESTEK.yardim.kisi[this.destek.yardim] : 0, yardimDonus = com > 0 ? yardim * DESTEK.yardim.donus : 0;
    const dalgasiz = vk.toplam * kendi + turizmHam;
    const sektor = { 2: (vk.isyeri - vk.fabrika) * eko.isyeri, 3: vk.fabrika * eko.isyeri };
    vk.calisan *= eko.calisan; vk.isyeri *= eko.isyeri; vk.depo *= eko.isyeri; vk.alisveris = vk.alisveris * eko.alisveris + yardimDonus;
    // 2. adım: dışarı satılan malın vergisi dünya fiyatıyla değişir; bekletilen malınki satılınca gelir
    let disSatis = 0, stokSatis = 0, ithalat = 0;
    if (eg && this.ticaretVar) {
      const t = this.ticaret, kap = this.stokKapasite, dis = this.ham.mal > 0 ? sehirSatis(this).dis / this.ham.mal : 0, ham = vk.fabrika * eko.isyeri * dis;
      const T = TICARET, c = Math.max(0.1, 1 + eg * (T.kazanc * (dunyaFiyat(this.seed, 'mal', this.day) - 1) + T.tasima.yol - T.tasima[this.tasima ?? 'yol']));
      const bekle = t.bekle && t.stok < kap;
      vk.isyeri -= ham;
      if (bekle) eko.bekleyen = ham; else disSatis = ham * c;
      if (!t.bekle && t.stok > 0) stokSatis = t.deger * Math.min(24, Math.max(1, kap) / (T.stok.satisAy * t.stok)) * c;
      eko.fabrika = 1 - dis + (bekle ? 0 : dis * c);
      disSatis += stokSatis;
    }
    if (this.ticaretVar) ithalat = this.gida.ithal * this.ithalFiyat('ekmek') + this.ham.ithal * this.ithalFiyat('mal');
    sektor[3] *= eko.fabrika;
    const tesvik = this.tesvik && this.tesvikVar ? sektor[this.tesvik.sektor] * this.tesvikPay(this.tesvik.sektor, this.tesvik.alan) * TESVIK.indirim : 0;
    vk.toplam = vk.calisan + vk.isyeri + vk.alisveris + disSatis;
    const devletHam = eg ? devletPayi(res, this.refah.deger / 100) * eg : 0, devlet = devletHam * (1 + E.etki.devlet * eh);
    const indirimOran = this.mode === 'serbest' ? 0 : kasabaIndirimi(res);
    const indirim = bakimHam * indirimOran;
    const yol = this.roadCount * EKONOMI.yolBakim;
    // Not 37: dağıtılan paketin geliri (kamyonet bakımı yukarıda, binanın bakımına eklendi)
    const kargo = this.kargo.teslim * KARGO.paketGelir;
    // Not 74: ticaret gemileri (tahmin; para her geçişte `gemiGelir` ile gelir)
    const gemi = this.mode === 'serbest' ? 0 : this.gemi.gunluk(this);
    // Not 77: uçuşlar (yola bağlı havalimanı başına)
    const ucus = this.mode === 'serbest' ? 0 : this.havalimanlari().length * HAVALIMANI.gunlukUcus * HAVALIMANI.ucusGelir;
    // Not 103: gişe (tahmin = dünkü gelir, ilk gün bugünkü; para her geçişte `giseGecti` ile gelir)
    const giseVar = this.gise.some((x) => x);
    const gise = this.mode === 'serbest' || !giseVar ? 0 : this.giseDun || this.giseBugun;
    const pazar = this.mode === 'serbest' ? 0 : pazarGelir(this);
    // SORULAR 203: takımlar (tahmin; para maç bitince gelir)
    const takim = this.mode === 'serbest' ? 0 : takimGelir(this);
    const yenileme = eg ? yenilemePayi(bakimHam, yol, res) * eg : 0;
    // SORULAR 315: satılan arsaların altyapı payı ve boş bekleyenlerin çevresinden eksilen vergi
    const birim = [res ? (vk.calisan + devlet) / res : 0, com ? (sektor[2] + vk.alisveris) / com : 0, ind ? sektor[3] / ind : 0], mrk = this.arsalar.length ? sehirMerkezi(this) : undefined, zor = this.arsalar.length ? zorlanma(this) : 0;
    let arsa = 0;
    for (const a of this.arsalar) {
      if (!a.kuruldu) { if (a.bekleten) arsa += bosKaybi(this, a, birim); continue; }
      arsa += arsaYuku(this, a, mrk, zor);
    }
    const gelir = vk.toplam + devlet + turizm + kargo + gemi + ucus + gise + pazar + takim, otobus = this.mode === 'serbest' ? 0 : otobusGider(this), gider = bakimHam - indirim + yol + otobus + yenileme + ithalat + yardim + tesvik + arsa;
    const net = gelir - gider, kayipDalga = dalgasiz + devletHam - vk.toplam - turizm - devlet;
    return {
      gelir, gider, vergi: vk.toplam, calisan: vk.calisan, isyeri: vk.isyeri, alisveris: vk.alisveris, depo: vk.depo,
      turizm, bakim: bakimHam, indirim, indirimOran, yol, otobus, kargo, gemi, ucus, pazar, takim, gise, giseKademe: giseVar ? this.giseKademe : -1,
      doluluk: vk.doluluk, kayip, isAlisveris: com > 0 ? vk.alisveris / com : 0, devlet, yenileme, eko, disSatis, stokSatis, ithalat, yardim, yardimDonus, sektor, tesvik, arsa, birim,
      neden: net < 0 && net + kayipDalga >= 0 ? 'durgunluk' : net < 0 && yardim > 0 && net + yardim >= 0 ? 'yardim' : net < 0 && tesvik > 0 && net + tesvik >= 0 ? 'tesvik' : net < 0 && net + yenileme >= 0 ? 'yenileme' : cekimNeden(butceNedeni(net, res, com, ind, srv), this.cekim.toplam),
    };
  }

  /**
   * Binanın araç çıkışı (garaj): ROAD_REACH içinde düz hatta en yakın araç yolu karesi; yoksa -1.
   * Önce binanın baktığı yön denenir. Yalnızca patikaya bakan binaların arabası yoksa -1 (yürüyerek yaşarlar).
   */
  roadAccess(b: Building): number {
    // Hizmet binası yalnızca ana yol ağındaki yolu sayar (Not 34): kopuk tek kare yol yetmez.
    const anaYol = (i: number, j: number) => this.binaYolu(i, j) && this.onMainRoad(this.idx(i, j));
    // Not 116: köydeki hizmet binasına ana ağa bağlanan köy patikası da yol sayılır (önce gerçek yol denenir)
    const koyde = b.service && this.kirsalda(b.i, b.j, b.w ?? 1, b.d ?? b.w ?? 1);
    const ok = !b.service ? (i: number, j: number) => this.binaYolu(i, j) : anaYol;
    if (koyde && !this.binaKenar(b, b.facing, ROAD_REACH, ok)) {
      const p = this.binaKenar(b, b.facing, 1, (i, j) => { const k = this.idx(i, j); return this.koyPatikasi(k) && this.onMainPath(k); });
      if (p) return p.k;
    }
    const direct = this.binaKenar(b, b.facing, ROAD_REACH, ok)?.k ?? -1;
    // Denizdeki yapı (Kız Kulesi, Not 68): kıyı eğri olabilir, düz çizgide değil çevrede ara (kayıkla geçilir)
    if (direct < 0 && b.service && HIZMETLER[b.service].ada) return this.yakinYol(b.i, b.j, ROAD_REACH + ADA.uzak, ok);
    if (direct >= 0 || !b.service || !this.cables.length) return direct;
    // Yolu yoksa teleferikle: yakındaki (çapraz da olur) istasyonun öbür ucunun ana yolu.
    const N = this.size;
    for (const st of this.cableStationsNear(b)) {
      const other = this.cableEnds.get(st)!;
      const r = this.edgeScan(other % N, Math.floor(other / N), 1, 0, ROAD_REACH, ok);
      if (r) return r.k;
    }
    return -1;
  }

  /** Bu bina yola teleferikle mi bağlı (doğrudan ana yolu yok). */
  viaCable(b: Building): boolean {
    if (!b.service || !this.cables.length) return false;
    const direct = this.binaKenar(b, b.facing, ROAD_REACH, (i, j) => this.binaYolu(i, j) && this.onMainRoad(this.idx(i, j)));
    return direct === null && this.roadAccess(b) >= 0;
  }

  /**
   * Binanın yürüme mesafesindeki teleferik istasyonları (Not 34): her yönde, çapraz dahil,
   * binanın kenarından en çok TELEFERIK.yakin kare. Yakından uzağa sıralı.
   */
  cableStationsNear(b: Building): number[] {
    const n = b.w ?? 1, r = TELEFERIK.yakin, out: { k: number; d: number }[] = [];
    for (let j = b.j - r; j < b.j + n + r; j++) for (let i = b.i - r; i < b.i + n + r; i++) {
      if (!this.inBounds(i, j)) continue;
      const k = this.idx(i, j);
      if (!this.cableEnds.has(k)) continue;
      const dx = Math.max(b.i - i, 0, i - (b.i + n - 1)), dz = Math.max(b.j - j, 0, j - (b.j + n - 1));
      out.push({ k, d: Math.max(dx, dz) });
    }
    return out.sort((a, c) => a.d - c.d).map((o) => o.k);
  }

  /** İstasyonun bağladığı alan (görünür alan, Not 34): istasyon çevresinde TELEFERIK.yakin kare. */
  cableReach(): Set<number> {
    const out = new Set<number>(), r = TELEFERIK.yakin, N = this.size;
    for (const k of this.cableEnds.keys()) {
      const ci = k % N, cj = Math.floor(k / N);
      for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) if (this.inBounds(i, j)) out.add(this.idx(i, j));
    }
    return out;
  }

  /**
   * Ana yol ağı (Not 34): şehir dışına (harita kenarına) çıkan yol ağları; hiçbiri yoksa en büyük ağ.
   * Yol değişince bir kez taranır (taşkın doldurma), sonra her soru tek bakış.
   */
  onMainRoad(k: number): boolean {
    if (this.mainSeen !== this.mainKey()) this.scanMainRoads();
    return this.mainNet[k] === 1;
  }
  private mainSeen = -1;
  private mainNet = new Uint8Array(0);
  private scanMainRoads(): void {
    const N = this.size, S = N * N;
    // SORULAR 158: dönüşsüz katlı karede iki kat ayrı düğüm (k kuzey-güney, S + k doğu-batı)
    const kat = new Int32Array(S * 2).fill(-1);
    const duz = new Uint8Array(S);
    for (let k = 0; k < S; k++) if (this.roads[k] && this.junctions[k] === Junction.Katli && this.katliDuzMu(k)) duz[k] = 1;
    const sizes: number[] = [], edge: boolean[] = [];
    const stack: number[] = [];
    for (let s = 0; s < S * 2; s++) {
      if (kat[s] !== -1 || !this.roads[s % S] || (s >= S && !duz[s - S])) continue;
      const c = sizes.length;
      sizes.push(0); edge.push(false);
      kat[s] = c; stack.push(s);
      while (stack.length) {
        const dugum = stack.pop()!, k = dugum % S, i = k % N, j = (k - i) / N;
        sizes[c]++;
        if (i === 0 || j === 0 || i === N - 1 || j === N - 1) edge[c] = true;
        for (const [di, dj] of DIRS) {
          const ni = i + di, nj = j + dj;
          if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
          const nk = nj * N + ni, ax = di !== 0 ? 1 : 0;
          if (!this.roads[nk] || (duz[k] && ax !== (dugum >= S ? 1 : 0))) continue;
          const m = duz[nk] && ax === 1 ? nk + S : nk;
          // SORULAR 296: tek yönlü sokak ağı bölmez (hangi yönden tarandığına göre itfaiye "bağlı değil" sayılıyordu)
          if (kat[m] === -1 && (this.stepOk(k, ax, nk) || this.stepOk(nk, ax, k))) { kat[m] = c; stack.push(m); }
        }
      }
    }
    // Karenin parçası: iki katlıysa yüzeydeki yolunki
    const comp = kat.slice(0, S);
    for (let k = 0; k < S; k++) if (duz[k] && this.katliAlt(k) === 1) comp[k] = kat[S + k];
    // Not 76: vapur hattı iki iskelenin çevresindeki yolları birleştirir (adadaki yol karşı kıyıdaki ana yola bağlanır)
    const kok = sizes.map((_, c) => c);
    const bul = (c: number): number => (kok[c] === c ? c : (kok[c] = bul(kok[c])));
    for (const [a, b] of this.vapurlar) {
      const ca = this.iskeleYollari(a, comp), cb = this.iskeleYollari(b, comp);
      const hepsi = [...ca, ...cb];
      if (!ca.length || !cb.length) continue;
      for (const c of hepsi) kok[bul(c)] = bul(hepsi[0]);
    }
    const ana = new Set<number>();
    edge.forEach((e, c) => { if (e) ana.add(bul(c)); });
    if (!ana.size && sizes.length) ana.add(bul(sizes.indexOf(Math.max(...sizes))));
    this.mainNet = new Uint8Array(N * N);
    for (let k = 0; k < N * N; k++) if (comp[k] >= 0 && ana.has(bul(comp[k]))) this.mainNet[k] = 1;
    this.mainSeen = this.mainKey();
  }

  /** Ana yol ağının anahtarı: yollar ve vapur hatları (raylar sayacı). */
  private mainKey(): number {
    return this.version.roads * 1000003 + this.version.rails + this.version.junctions * 1009;
  }

  /** İskele karesinin çevresindeki (VAPUR.yolUzak kare, çapraz da) yol parçalarının numaraları. */
  private iskeleYollari(k: number, comp: Int32Array): number[] {
    const N = this.size, i = k % N, j = (k - i) / N, R = VAPUR.yolUzak, out = new Set<number>();
    for (let y = j - R; y <= j + R; y++) for (let x = i - R; x <= i + R; x++)
      if (this.inBounds(x, y) && comp[this.idx(x, y)] >= 0) out.add(comp[this.idx(x, y)]);
    return [...out];
  }

  /**
   * Binanın kenarlarından dışarı doğru düz hatta en fazla `reach` kare bak; koşulu tutan ilk kare.
   * Önce yakın, aynı uzaklıkta önce bakış yönü. Çok kareli binalarda her kenar karesinden bakılır.
   */
  edgeScan(i: number, j: number, n: number, first: number, reach: number, ok: (i: number, j: number) => boolean, m = n): { k: number; d: number; r: number; s: number } | null {
    const order = [first, (first + 1) % 4, (first + 3) % 4, (first + 2) % 4];
    for (let r = 1; r <= reach; r++)
      for (const d of order) {
        const [di, dj] = DIRS[d];
        for (let s = 0; s < (di === 0 ? n : m); s++) {
          const x = di === 0 ? i + s : di > 0 ? i + n - 1 + r : i - r;
          const y = dj === 0 ? j + s : dj > 0 ? j + m - 1 + r : j - r;
          if (this.inBounds(x, y) && ok(x, y)) return { k: this.idx(x, y), d, r, s };
        }
      }
    return null;
  }

  /** Binanın kenarlarından tarama (uzun yapı da: w × d). */
  binaKenar(b: Building, first: number, reach: number, ok: (i: number, j: number) => boolean): { k: number; d: number; r: number; s: number } | null {
    return this.edgeScan(b.i, b.j, b.w ?? 1, first, reach, ok, b.d ?? b.w ?? 1);
  }

  /**
   * Hizmet binası çalışıyor mu: yola bağlı. Park, cami, anıt gibi yaya yapılarına bitişik patika yeter (YAYA_YETER);
   * araç çıkarmayan öteki yapılara ana yola bağlanan patika ağı yeter (Not 72). Tesis üretimi bundan bağımsız.
   */
  serviceConnected(b: Building): boolean {
    if (this.roadAccess(b) >= 0) return true;
    if (!b.service || ARAC_ISTER.has(b.service)) return false;
    if (YAYA_YETER.has(b.service) && this.binaKenar(b, b.facing, 1, (i, j) => this.isPath(i, j))) return true;
    return this.binaKenar(b, b.facing, 1, (i, j) => this.isPath(i, j) && this.onMainPath(this.idx(i, j))) !== null;
  }

  /**
   * Not 72: patika karesi ana yola bağlanan bir patika ağında mı (ağdaki bir patika ana yol ağındaki bir yola bitişik).
   * Yol ya da patika değişince bir kez taranır.
   */
  onMainPath(k: number): boolean {
    const key = this.mainKey() * 1009 + this.version.paths;
    if (this.pathSeen !== key) this.scanMainPaths(key);
    return this.pathNet[k] === 1;
  }
  private pathSeen = -1;
  private pathNet = new Uint8Array(0);
  private scanMainPaths(key: number): void {
    const N = this.size, comp = new Int32Array(N * N).fill(-1), main: boolean[] = [], stack: number[] = [];
    for (let s = 0; s < N * N; s++) {
      if (comp[s] !== -1 || !this.paths[s]) continue;
      const c = main.length;
      main.push(false);
      comp[s] = c; stack.push(s);
      while (stack.length) {
        const k = stack.pop()!, i = k % N, j = (k - i) / N;
        for (const [di, dj] of DIRS) {
          const ni = i + di, nj = j + dj;
          if (ni < 0 || nj < 0 || ni >= N || nj >= N) continue;
          const nk = nj * N + ni;
          if (this.paths[nk]) { if (comp[nk] === -1) { comp[nk] = c; stack.push(nk); } }
          else if (!main[c] && this.binaYolu(ni, nj) && this.onMainRoad(nk)) main[c] = true;
        }
      }
    }
    this.pathNet = new Uint8Array(N * N);
    for (let k = 0; k < N * N; k++) if (comp[k] >= 0 && main[comp[k]]) this.pathNet[k] = 1;
    this.pathSeen = key;
  }


  /** Yayanın binaya girip çıktığı kare: bitişik patika ya da araç çıkışı. */
  walkAccess(b: Building): number {
    const p = this.binaKenar(b, b.facing, 1, (i, j) => this.isPath(i, j));
    return p ? p.k : this.roadAccess(b);
  }


  /** Binanın yüzünü döneceği yön: ROAD_REACH içinde düz hatta yol, yoksa bitişik patika; ikisi de yoksa -1. */
  roadFacing(i: number, j: number): number {
    for (let r = 1; r <= ROAD_REACH; r++)
      for (let d = 0; d < 4; d++) if (this.binaYolu(i + DIRS[d][0] * r, j + DIRS[d][1] * r)) return d;
    for (let d = 0; d < 4; d++) if (this.isPath(i + DIRS[d][0], j + DIRS[d][1])) return d;
    return -1;
  }

  /** SORULAR 274: su yönetiminde üretim tesislerin toplamı değil, o saat şehre gerçekten ulaşabilen sudur. */
  private suYenile(): void {
    const kap = suKapasite(this.depoSayisi), usta = this.suUsta;
    // Yeni baraj ya da depo yarı dolu katılır; ötekilerin suyu değişmez
    if (usta && this.suKap >= 0 && kap > this.suKap) this.baraj = (this.baraj * this.suKap + SU_YONETIM.yeni * (kap - this.suKap)) / kap;
    this.suKap = kap;
    this.suHesabi = usta ? suHesap({ ...this.suTesis(true), depo: depoToplama(this, true) }, kap, this.baraj, this.supply.su.tuketim, this.ay, this.kurak) : null;
    if (this.suHesabi) this.supply.su.uretim = this.suHesabi.uretim;
  }

  /** Geri alınca su da saat gibi ilerlemiş kalır: yoksa boşalan baraj bedavaya dolardı (SORULAR 274). */
  suDevral(o: World): void {
    this.elkGecis = o.elkGecis;
    this.suGecis = o.suGecis; this.suKis = o.suKis; this.suHaber = o.suHaber;
    if (!o.suUsta) return;
    this.baraj = o.baraj;
    this.updateStats();
  }

  private updateStats(): void {
    let pop = 0, jobsC = 0, jobsI = 0;
    const meslek: Record<string, number> = {};
    let jobsS = 0;
    const isler = this.hizmetIsi, elkUsta = this.elektrikUsta, ay = this.ay;
    let gulKayip = 0;
    for (const k of KAYNAKLAR) this.supply[k].uretim = this.supply[k].tuketim = 0;
    let bugday = 0, firin = 0, hammadde = 0;
    this.suGuc = 0;
    const taze = { sut: 0, meyve: 0, balik: 0 };
    for (const [key, b] of this.buildings) {
      if (b.service) {
        const def = HIZMETLER[b.service];
        if (def.zincir && this.serviceConnected(b) && !this.events?.broken(key)) {
          bugday += (def.zincir.bugday ?? 0) * (def.zincir.bugday ? this.fieldYield(b) : 0) * this.kisCarpan * (this.hasat ? KOY.hasatCarpan : 1);
          firin += def.zincir.ekmek ?? 0;
          hammadde += (def.zincir.hammadde ?? 0) * (def.zincir.hammadde ? this.quarryYield(b) : 0);
          // Sofra: çiftlik ve bahçe çölde yarı verir (tarla gibi)
          taze.sut += (def.zincir.sut ?? 0) * (def.zincir.sut ? this.fieldYield(b) : 0) * this.kisCarpan;
          taze.meyve += (def.zincir.meyve ?? 0) * (def.zincir.meyve ? this.fieldYield(b) : 0) * this.kisCarpan;
          taze.balik += def.zincir.balik ?? 0;
        }
        const n = isler.get(b) ?? def.calisan; // SORULAR 289: çok benzer yapı işi paylaşır
        jobsS += n;
        meslek[def.meslek] = (meslek[def.meslek] ?? 0) + n;
        if (def.uretim && !this.events?.broken(key)) {
          // SORULAR 274: su yönetiminde bu dört yapının suyu aşağıda birlikte hesaplanır
          this.suGuc += def.uretim.su ?? 0;
          const c = def.birikinti ? this.barajCarpan : 1; // Not 57
          const durdu = this.gulBagli.has(key) || this.gulAriza.has(key);
          for (const k of KAYNAKLAR) {
            const v = (def.uretim[k] ?? 0) * c * (k === 'elektrik' && elkUsta ? elektrikPayi(b.service, ay) : 1);
            if (durdu && k === 'elektrik') gulKayip += v; else this.supply[k].uretim += v;
          }
        }
        for (const k of KAYNAKLAR) this.supply[k].tuketim += def.calisan;
        continue;
      }
      if (!b.zone) continue;
      const cap = BINALAR[b.zone][b.level - 1].kapasite;
      for (const k of KAYNAKLAR) this.supply[k].tuketim += cap * TUKETIM[b.zone][k];
      if (b.zone === Zone.Residential) pop += cap;
      else if (b.zone === Zone.Commercial) jobsC += cap;
      else jobsI += cap;
    }
    // Not 56: kurak yazda üretim azalır, kampanyada tüketim
    if (this.kurak) this.supply.su.uretim *= SU.kurak.uretim;
    this.suIstek = this.supply.su.tuketim;
    if (this.suKisinti) this.supply.su.tuketim *= 1 - SU_YONETIM.kisinti[this.suKisinti].azalt;
    if (this.kampanya) this.supply.su.tuketim *= 1 - SU.kampanya.tasarruf;
    const siz = this.sizintiSayisi;
    if (siz) this.supply.su.tuketim *= 1 + SU.sizinti * siz * (this.suEkibi ? SU.ekip : 1);
    this.gulKayip = gulKayip;
    this.suYenile();
    this.population = pop;
    this.gidaHam = bugday;
    bugday += this.ambarDestek;
    this.gida.bugday = Math.round(bugday);
    this.gida.ekmek = Math.round(Math.min(bugday, firin));
    this.gida.ihtiyac = Math.round(pop * GIDA.kisiBasi);
    this.gida.ithal = this.ithalMi('ekmek') ? Math.max(0, this.gida.ihtiyac - this.gida.ekmek) : 0;
    this.gida.ekmek += this.gida.ithal;
    for (const t of TAZE.turler) this.taze[t] = Math.round(taze[t]);
    this.taze.ihtiyac = Math.round(pop * TAZE.kisiBasi);
    this.ham.hammadde = Math.round(hammadde);
    this.ham.fabrika = Math.round(jobsI * HAM.fabrikaIhtiyac);
    this.ham.mal = Math.round(Math.min(hammadde, this.ham.fabrika) * HAM.malBasina + (this.gemi.malSaat > 0 ? GEMI.limanMal : 0));
    this.ham.dukkan = Math.round(jobsC * HAM.dukkanIhtiyac);
    this.ham.ithal = this.ithalMi('mal') ? Math.max(0, this.ham.dukkan - this.ham.mal) : 0;
    if (pop > this.rekor) {
      // Yeni açılanları haber ver (bütçeli mod)
      if (this.mode === 'simulasyon') for (const k of KILITLER) if (k.nufus > this.rekor && k.nufus <= pop) {
        const names = [...(k.hizmet ?? []).filter((h) => hizmetVar(h, this.cag, this.map)).map((h) => HZ[h].ad), ...(k.yol ?? []).map(() => 'Bulvar'), ...(k.kavsak ?? []).map(() => 'Göbek')];
        if (!names.length) continue; // hepsi başka haritanın yapısı
        this.events.news.push({ text: `🎉 ${k.nufus} kişi oldunuz! Yeni: ${names.join(', ')}`, soz: `${SEHIR_HABER.acildi} ${names.map((x) => `${x}.`).join(' ')}`, i: -1, j: -1 });
        this.gunlugeYaz('🎉', GUNLUK_METIN.acildi(names.join(', ')));
      }
      this.rekor = pop;
    }
    this.jobs = jobsC + jobsI + jobsS;
    this.meslekler = meslek;
    // Talep: -1 (fazla) .. 1 (çok isteniyor). Konut işe, iş yerleri nüfusa bağlı.
    // Trafik kötüyse insanlar bu şehre taşınmak istemez.
    const trafficPenalty = (1 - this.traffic.score) * 0.8;
    // Şehir dışına bağlı yol: ziyaretçi ve ihracat talebi artırır.
    const link = this.traffic.connected ? 1 : 0;
    let otogar = 0;
    if (link) for (const b of this.buildings.values()) if (b.service === 'otogar') { otogar = 1; break; }
    const vt = this.mode === 'simulasyon' ? EKONOMI.vergiKademe[this.tax].talep : 0;
    // SORULAR 289: gerçek ekonomide refah, su-elektrik ve vergi ev isteğini şehrin büyüklüğüyle orantılı değiştirir
    const ck = this.cekim, hamR = (this.jobs + 40 - pop) / 80, jr = (this.jobs * (1 + ck.toplam) + 40 - pop) / 80, isEk = this.isEki(CEKIM.is.dalga * this.ekoHava + CEKIM.is.vergi[this.tax]), hamC = (pop * 0.35 - jobsC + 8) / 40, hamI = (pop * 0.45 - jobsI + 12) / 40, jc = hamC + isEk * pop * 0.35 / 40, ji = hamI + isEk * pop * 0.45 / 40;
    // Nedenler: talebi en çok etkileyen önce. Görüntü bunları çocuğa anlatır (Not 23).
    const why = { r: [] as TalepNeden[], c: [] as TalepNeden[], i: [] as TalepNeden[] };
    why.r.push(hamR >= 0 ? 'isVar' : 'isYok');
    if (trafficPenalty > 0.15) why.r.splice(hamR >= 0 ? 1 : 0, 0, 'trafik');
    if (ck.kaynak < -CEKIM.belli) why.r.push('kaynakAz');
    if (ck.hizmet < -CEKIM.belli) why.r.push('hizmetUzak');
    if (Math.abs(ck.refah) >= CEKIM.belli) why.r.push(ck.refah < 0 ? 'refahDusuk' : 'refahYuksek');
    // İş var ama çekicilik isteği eksiye düşürdüyse "iş var, geliyorlar" denmez; asıl neden görünür
    if (hamR >= 0 && jr < 0) why.r.splice(why.r.indexOf('isVar'), 1);
    if (otogar) why.r.push('otogar');
    why.c.push(hamC >= 0 ? 'alisveris' : 'dukkanBol');
    if (link) why.c.push('disBaglanti');
    why.i.push(hamI >= 0 ? 'isArayan' : 'fabrikaBol');
    if (link) why.i.push('disBaglanti');
    if (vt < 0) for (const z of [why.r, why.c, why.i]) z.push('vergiYuksek');
    else if (vt > 0) for (const z of [why.r, why.c, why.i]) z.push('vergiDusuk');
    // SORULAR 255: durgun dönemde dükkân ve fabrika isteği azalır, canlı dönemde artar
    const et = EKONOMI_USTA.etki.talep * this.ekoHava;
    if (Math.abs(et) > 0.05) for (const z of [why.c, why.i]) z.push(et < 0 ? 'durgun' : 'canli');
    this.demand = {
      r: vt + clamp(jr - trafficPenalty + otogar * OTOGAR.talepKonut, -1, 1),
      c: vt + et + clamp(jc + link * DIS.talepTicaret + otogar * OTOGAR.talepTicaret, -1, 1),
      i: vt + et + clamp(ji + link * DIS.talepSanayi, -1, 1),
      why,
    };
    if (this.ailelerYolda) why.r.unshift('yolda');
  }

  /** Kasaba dönemi (SORULAR 294): gelebilecek kişi hakkı ve bu ay taşınanlar; null = sınır yok (eski şehir ya da hızlı başlangıç). Kayıtta. */
  gelis: { hak: number; ay: number; geldi: number } | null = null;
  /** Gösterilen durak kartı sayısı (SORULAR 294, 2. adım). Kayıtta. */
  durakGoren = 0;
  /** Sırası gelen durak kartı (0 gelir, 1 bakım, 2 denge); yoksa -1. Yalnızca kasabadan başlayan şehirde. */
  get kasabaDurak(): number {
    const D = KASABA.durak, n = this.durakGoren;
    return KASABA.acik && D.acik && this.gelis !== null && this.mode === 'simulasyon' && this.events.yas !== 'kucuk' && !this.merkez && n < D.nufus.length && this.rekor >= D.nufus[n] ? n : -1;
  }
  /** Aileler şu an sırayla mı taşınıyor. */
  get gelisSinirli(): boolean {
    return KASABA.acik && this.gelis !== null && this.mode === 'simulasyon' && this.events.yas !== 'kucuk' && !this.merkez && this.rekor < KASABA.bitis && this.population >= KASABA.bas;
  }
  private get gelisHiz(): number { return KASABA.taban + KASABA.oran * this.population; }
  private bosEvBellek = { iz: '', n: 0 };
  /** Yolu olan boş ev arsası. */
  private get bosEv(): number {
    const v = this.version, iz = `${v.zones}.${v.buildings}.${v.roads}`;
    if (iz !== this.bosEvBellek.iz) {
      let n = 0;
      this.zones.forEach((z, k) => { const i = k % this.size, j = Math.floor(k / this.size); if (z === Zone.Residential && !this.buildingAt(i, j) && this.roadFacing(i, j) >= 0) n++; });
      this.bosEvBellek = { iz, n };
    }
    return this.bosEvBellek.n;
  }
  /** Bu ay kaç kişi geldi, kaç kişi daha gelebilir, boyanmış arsa onlara yetiyor mu. Sınır yoksa null. */
  gelisBilgi(): { geldi: number; kalan: number; yer: boolean } | null {
    if (!this.gelisSinirli) return null;
    const ay = 24 * TICKS_PER_HOUR, kalan = Math.max(0, Math.round(Math.max(0, this.gelis!.hak) + this.gelisHiz * (1 - (this.tick % ay) / ay)));
    return { geldi: this.gelis!.ay === Math.floor(this.tick / ay) ? this.gelis!.geldi : 0, kalan, yer: this.bosEv * BINALAR[Zone.Residential][0].kapasite >= kalan };
  }
  /** Ev istekliyken aileler yolda ve arsa da yetiyorsa: yeni arsa boyamak işe yaramaz. */
  get ailelerYolda(): boolean { return this.demand.r > 0 && !!this.gelisBilgi()?.yer; }
  private gelisDus(kisi: number): void { this.gelis!.hak -= kisi; this.gelis!.geldi += kisi; }
  /** Geri al: geri alınan adımdan sonra taşınanlar yeniden gelebilsin. */
  gelisDevral(o: World): void {
    if (!o.gelis) { this.gelis = null; return; }
    const giden = o.gelisSinirli ? Math.max(0, o.population - this.population) : 0;
    this.gelis = { ...o.gelis, hak: o.gelis.hak + giden, geldi: Math.max(0, o.gelis.geldi - giden) };
  }

  private demandFor(zone: number): number {
    return zone === Zone.Residential ? this.demand.r : zone === Zone.Commercial ? this.demand.c : this.demand.i;
  }

  /**
   * Not 59: bu bölgede neden yeni bina çıkmıyor? Talep artıdaysa null.
   * Ev: en önemli eksi neden (trafik, iş yok, vergi). Dükkân/fabrika: önce nüfus (ev) gerek.
   */
  talepEngel(zone: number): BosNeden | null {
    if (this.demandFor(zone) > 0) return null;
    const why = this.demand.why;
    if (zone === Zone.Residential) {
      const r = why?.r ?? [];
      return r.includes('trafik') && (r[0] === 'trafik' || !r.includes('isYok')) ? 'trafik'
        : r.includes('isYok') ? 'isYok' : r.includes('kaynakAz') ? 'kaynakAz' : r.includes('hizmetUzak') ? 'hizmetUzak' : r.includes('refahDusuk') ? 'refahDusuk' : r.includes('vergiYuksek') ? 'vergiYuksek' : 'isYok';
    }
    const z = zone === Zone.Commercial ? why?.c : why?.i;
    if (z?.includes('vergiYuksek') && !z.includes(zone === Zone.Commercial ? 'dukkanBol' : 'fabrikaBol')) return 'vergiYuksek';
    if (z?.includes('durgun') && !z.includes(zone === Zone.Commercial ? 'dukkanBol' : 'fabrikaBol')) return 'durgun';
    return zone === Zone.Commercial ? 'dukkanBol' : 'fabrikaBol';
  }

  /** Not 59: boş bölge karesinde neden bina çıkmıyor (yol uzak önce). Bina varsa ya da çıkabilirse null. */
  bosNeden(i: number, j: number): BosNeden | null {
    const z = this.zones[this.idx(i, j)];
    if (!z || this.buildingAt(i, j)) return null;
    if (this.roadFacing(i, j) < 0) return 'yolUzak';
    if (this.tesvikIndirim(this.idx(i, j), z) && this.demandFor(z) + this.tesvikIstek(z) > 0) return null;
    return this.talepEngel(z) ?? (z === Zone.Residential && this.ailelerYolda ? 'yolda' : null);
  }

  /** Bölgelerde binaların belirmesi ve büyümesi. */
  private grow(): void {
    if (this.zonedDirty) {
      this.zoned = [];
      this.zones.forEach((z, k) => { if (z) this.zoned.push(k); });
      this.zonedDirty = false;
    }
    this.updateStats();
    this.kargoHesap();
    const sinirli = this.gelisSinirli;
    if (sinirli) {
      const g = this.gelis!, ay = Math.floor(this.tick / (24 * TICKS_PER_HOUR));
      if (g.ay !== ay) { g.ay = ay; g.geldi = 0; }
      if (g.hak < KASABA.birik) g.hak = Math.min(KASABA.birik, g.hak + this.gelisHiz * BUYUME.aralikTik / (24 * TICKS_PER_HOUR));
    }
    if (!this.zoned.length) return;
    const tries = 1 + Math.floor(this.zoned.length / 30);
    for (let n = 0; n < tries; n++) {
      const k = this.zoned[Math.floor(this.rng.next() * this.zoned.length)];
      const i = k % this.size, j = Math.floor(k / this.size);
      const zone = this.zones[k] as 1 | 2 | 3;
      const demand = this.demandFor(zone);
      const b = this.buildingAt(i, j);
      if (b && b.zone !== zone) continue; // başka tür (ör. hizmet) bina kaplıyor
      if (!b) {
        const facing = this.roadFacing(i, j);
        if (sinirli && zone === Zone.Residential && this.gelis!.hak < BINALAR[zone][0].kapasite) continue; // aile daha yolda
        const ts = this.tesvikIndirim(k, zone) ? this.tesvik : null;
        if (facing < 0 || demand + (ts ? this.tesvikIstek(zone) : 0) <= 0) continue;
        if (ts) {
          const d = tesvikDene(this.rng.next(), demand, this.tesvikIstek(zone), (ts.gelen - ts.olurdu) * BINALAR[zone][0].kapasite);
          if (d.olur) ts.gelen++;
          if (d.olurdu && ts.olurdu < ts.gelen) ts.olurdu++;
          if (!d.olur) continue;
        } else if (!this.rng.chance(0.3 + demand * 0.5)) continue;
        if (clearTrees(this.terrain, i, j)) this.version.trees++;
        const nb: Building = { id: this.nextId++, i, j, zone, level: 1, facing, variant: this.rng.int(0, 7), bornTick: this.tick };
        this.buildings.set(k, nb);
        if (sinirli && zone === Zone.Residential) this.gelisDus(BINALAR[zone][0].kapasite);
        this.traffic.construction(nb);
        this.version.buildings++;
      } else if (b.level < this.levelCap(k) && demand > 0.3 && this.tick - b.bornTick > BUYUME.seviyeIcinYas && !this.missingNeed(b)) {
        const ek = zone === Zone.Residential ? BINALAR[zone][b.level].kapasite - BINALAR[zone][b.level - 1].kapasite : 0;
        if (sinirli && ek && this.gelis!.hak < Math.min(ek, KASABA.birik / 2)) continue;
        if (!this.rng.chance(0.08 * demand)) continue;
        if (sinirli && ek) this.gelisDus(ek);
        b.level = (b.level + 1) as 2 | 3;
        if (zone === Zone.Residential) { // Not 147: büyüyen evin üstünde uçan sayı
          this.nufusIzleri.push({ i, j, kisi: BINALAR[zone][b.level - 1].kapasite - BINALAR[zone][b.level - 2].kapasite });
          if (this.nufusIzleri.length > 12) this.nufusIzleri.shift(); // okuyan yoksa birikmesin
        }
        b.bornTick = this.tick;
        delete b.cag; // büyüyen bina yeni çağın biçimini alır
        this.traffic.construction(b);
        this.version.buildings++;
      }
    }
  }
}
