import { KASABA_KART } from '../data/kasaba';
import { ELEKTRIK_KART } from '../data/elektrik';
import { elektrikPayi } from '../sim/elektrik';
import { EKONOMI_USTA_KART, EKONOMI_USTA_METIN, type TesvikSektor, type TicaretMal, type YardimDuzey } from '../data/ekonomiUsta';
import { ekonomiHtml, ekonomiSoz, type EkonomiGorunum, type EkoSekme, type KrediSecim, type TesvikSecim } from './ekonomiKart';
import { suGerekHtml, suGerekSoz, suUstaKart } from './suKart';
import type { SuKarti } from '../sim/suTahmin';
import { KORDON } from '../data/kordon';
import { FIRTINA_KART } from '../data/firtina';
import { ANMA_EKRAN } from '../data/anma';
import { KISI_GUN_KART } from '../data/kisiGun';
import { GUC_SIRASI, SPORLAR, TAKIM_ADLARI, TAKIM_DESTEK, TAKIM_KART, TAKIM_METIN } from '../data/takim';
import { rampaHtml, uzayHtml } from './uzayKart';
import type { RampaBilgi, UzayBilgi } from '../sim/uzay';
import { gucAraci, type TakimBilgi, type TakimKartBilgi } from '../sim/takim';
import { KOY, KOY_HIZMET_AD, KOY_KART, type KoyIhtiyacId } from '../data/koy';
import type { KasabaSonuc, KoyBilgi } from '../sim/koy';
import { IHTIYAC_ACIKLAMA } from '../data/ihtiyac';
import { BINA_RENK, BINA_RENK_METIN, BINA_KART } from '../data/binaKart';
import type { BinaBilgi } from '../sim/binaBilgi';
import { KOPRU_METIN, KOPRU_SIRA, KOPRU_TUR, KOPRU_YOL, type KopruTur } from '../data/kopruler';
import { GOREV_GEC } from '../data/gorevler';
import { AKADEMI_METIN, type AkademiId } from '../data/akademi';
import { OGREN_KART } from '../data/ogren';
import { cekmeceKapanir, hizmetGrubu, gorunurGrup, fiyatParcasi } from './cekmece';
import { GEMI_METIN } from '../data/gemi';
import { GISE_METIN } from '../data/gise';
import { YAYA_UST } from '../data/yayaUst';
import { HAVALIMANI_METIN } from '../data/havalimani';
import { MOD_METIN } from '../data/mod';
import { TUR_METIN, turOf } from '../data/oyunTuru';
import type { MapType } from '../data/haritalar';
import { AYLAR, MEVSIM, SEHIR_ADI_UZUNLUK } from '../data/zaman';
import type { OkuTur } from '../data/ses';
import { FOTO_KART } from '../data/foto';
import type { MissionView } from '../sim/missions';
import { T } from '../data/metinler';
import type { ToolId } from './tools';
import type { Demand } from '../sim/world';
import { cagaGore, hizmetAd, hizmetIkon, hizmetIpucu, hizmetVar, type HizmetId } from '../data/hizmetler';
import { CAG_BILGI, type Cag } from '../data/binalar';
import { BRUSHES, type Brush } from '../sim/mapEdit';
import { EKONOMI, HIZMET_FIYAT } from '../data/ekonomi';
import { SUSLAR, SUS_GRUPLARI, susVar, TOPLAN_KART, type SusId } from '../data/suslar';
import type { Yas } from '../data/yas';
import { PIST, RAYLAR, TELEFERIK, VAPUR } from '../data/raylar';
import { BINA_AD, YIK_MODLARI } from '../data/katmanlar';
import { BILGI, type BilgiBolum, type BilgiSira } from '../data/bilgi';
import type { DigerBilgi } from '../sim/bilgiDiger';
import { bilgiAyrinti, bilgiListe, bilgiSekme, digerAyrinti, digerListe, kapatDugme, type BilgiVeri } from './bilgiKart';
import { CETELE_BOLGE, CETELE_METIN, type CeteleTur } from '../data/cetele';
import { karneHtml, karneSoz, type KarneGorunum } from './karneKart';
import { KARNE_KART, YARIS, YARIS_KART, YARIS_METIN } from '../data/karne';
import { yarisDavetHtml, yarisGirisHtml, yarisHtml, yarisKurHtml, yarisSoz } from './yarisKart';
import type { YarisDosyasi } from '../sim/yaris';
import { ERISIM_METIN, REFAH, REFAH_METIN } from '../data/refah';
import { MOLA_METIN } from '../data/mola';
import { SU_METIN } from '../data/su';
import { SU_YONETIM_KART, SU_YONETIM_METIN, type SuOneri } from '../data/suYonetim';
import { BORU_KART } from '../data/boru';
import { MAHALLE_METIN, MAHALLE_OLCUT, MAHALLE_SIRASI } from '../data/mahalle';
import type { Mahalle } from '../sim/mahalle';
import { PLAN, PLAN_HAZIR, PLAN_METIN, type PlanHazirId } from '../data/plan';
import { planAdi } from '../sim/plan';
import { ROZETLER, ROZET_KADEME, ROZET_METIN, ROZET_SIRASI } from '../data/rozetler';
import { KOMSULAR, KOMSULAR_METIN } from '../data/komsular';
import { GUNLUK_METIN } from '../data/gunluk';
import type { KomsuKart } from '../sim/komsular';
import type { KaynakBilgi, KaynakId } from '../sim/kaynak';
import { KAYNAK_KART } from '../data/kaynak';
import type { ErisimHedef, Refah } from '../sim/refah';
import { ERISIM_SUS } from '../sim/refah';
import { YOGUNLUK } from '../data/binalar';
import { ARSA, ARSA_KART } from '../data/arsa';
import { ALT_CUBUK, ETIKET_METIN, ETIKET_IPUCU_SURE, GOREV_KAPAN, GRUPLAR, HIZMET_GRUPLARI, grupOf, type GrupId } from '../data/menu';
import { EKIPLER, EKIP_METIN, KOMSU_METIN } from '../data/olaylar';
import { ISTEK_YERI, ISTEK_YERI_KART, type IstekBolge } from '../data/istekYeri';
import { OYLAMA_KART, OYLAMA_METIN, VERGI_METIN } from '../data/vatandas';
import { REFAH_EYLEM, YARDIM_METIN, type Eylem, type Yardim } from '../data/eylem';
import { KARGO, KARGO_METIN } from '../data/kargo';
import { TAKIP_METIN } from '../data/takip';
import { KUMBARA_METIN } from '../data/neden';
import { BUTCE_NEDEN, KALEMLER, RAPOR_METIN } from '../data/butceRapor';
import { KREDI, KREDI_METIN, type KrediId, type KrediRed } from '../data/kredi';
import type { ButceGun } from '../sim/vergi';
import { kumbara } from '../sim/kumbara';
import type { TakipKart } from '../sim/takip';

/** Refah puanına göre yüz. */
const refahDuzey = (v: number) => (v >= REFAH.yuz[0] ? 0 : v >= REFAH.yuz[1] ? 1 : v >= REFAH.yuz[2] ? 2 : 3);
const refahYuz = (v: number) => ['😄', '🙂', '😐', '😟'][refahDuzey(v)];

/** Su kartının durumu (Not 56). Saatler kalan oyun saati (0 = yok). */
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Not 142: aylık raporun kartta görünen hâli (main hazırlar). */
export interface RaporGorunum {
  /** Ay adı (ekranda). */
  ay: string;
  /** Açık ay mı (henüz kapanmış rapor yok: şimdiye kadar). */
  acik: boolean;
  kalemler: { ikon: string; ad: string; tutar: number; gider: boolean }[];
  /** Son aylar: kısa ay adı ve kalan (net). */
  son: { ad: string; net: number }[];
  /** Ekranda ve sesli: sabit, sayısız cümleler. */
  cumle: string;
}

/** Kredi bölümü (SORULAR 150): süren kredi ya da iki seçeneğin durumu. */
export interface KrediGorunum {
  aktif: { ikon: string; ad: string; ay: number; taksit: number; oran?: number; kalan: number; ana: number; yeter: boolean } | null;
  red: Record<KrediId, KrediRed | null>;
}

export interface SuDurum {
  uretim: number; tuketim: number; kurak: boolean; kampanyaSaat: number; bekleSaat: number; baraj?: number; sizinti: number;
  /** Not 108, 117: yağmuru tutan yapı sayısı, orman payı (0..1) ve eşiği geçiyor mu. */
  depo?: number; orman?: number; ormanVar?: boolean;
  /** Kolay modlarda: şehir çok su kullanıyor, baraj hızlı boşalıyor (SORULAR 274). */
  cokKullanim?: boolean;
  /** Su dersi bitti: su ekibi var (Not 94). */
  ekip?: boolean;
  /** Su yönetimi (SORULAR 274, yalnızca Usta Başkan): başladı mı, kalan ay, kuyu ve dere durumu, işe yarayan yapı. */
  usta?: { basladi: boolean; kalanAy: number; kuyuDolu: boolean; dereAz: boolean; oner: SuOneri; kart?: SuKarti };
}

/** Mahalle oylaması kartı (Not 56). saat: bitmesine; gun: kazananı kurmaya kalan. */
/** Şehir Günlüğü kartı (Yaşayan şehir C): main hazırlar. */
export interface GunlukGorunum {
  baslik: string;
  /** Okunan selam; boşsa atlanır (SORULAR 225). */
  selam: string;
  gecen: { ay: string; nufusBas: number; nufusSon: number; satirlar: [string, string][] } | null;
  buAy: { ikon: string; kisa: string } | null;
  mevsim: string;
  komsu: { ikon: string; ad: string; rica: string; sesi: 'rehber' | 'haber' } | null;
  yil: { yil: number; nufus: number; nufusSon: number; rozetYeni: number; gorevYeni: number; hatiraYeni: number } | null;
}
export interface OyDurum { secenek: { ikon: string; ad: string }[]; oy: number[]; cocuk?: number; kazanan?: number; saat: number; gun: number; /** Oy veren mahalle (SORULAR 277). */ mahalle?: { ad: string; ev: number } }
/** Vergi kalemi (Not 56): bakım giderinin payı. */
export interface VergiSatir { ikon: string; ad: string; renk: string; pay: number }

export interface HudActions {
  /** Not 112: Planla aracı (bölge seç, silgi, yeni bölge kartı). */
  planSec(no: number): void;
  planSilgi(): void;
  planYeni(): void;
  planOlustur(ad: string, renk: number, hazir?: PlanHazirId): void;
  planVazgec(): void;
  /** SORULAR 195: Binalarım çetelesi; seçilen tür şehirde parlar, aynı tür ya da null söndürür. */
  cetele(): void;
  ceteleSec(t: CeteleTur | null): void;
  /** "Ne kazandırır?" sekmesinin verisi (SORULAR 319). */
  bilgi(t?: CeteleTur | null): BilgiVeri;
  /** Yollar, raylar ya da peyzaj (3. adım). */
  bilgiDiger(b: Exclude<BilgiBolum, 'yapi'>): { ogeler: DigerBilgi[]; sozlu: boolean; yol: { toplam: number; adet: number } };
  bilgiAd(t: CeteleTur): void;
  bilgiDigerAd(ad: string): void;
  /** Not 112, 2. adım: Bölgelerim kartı. */
  bolgelerim(): void;
  bolgeKapat(): void;
  bolgeAc(no: number): void;
  bolgeGit(no: number): void;
  bolgeAd(no: number, ad: string): void;
  bolgeSil(no: number): void;
  bolgeGoster(): void;
  /** Not 82: 📍 düğmesi, sıradaki yardım bekleyen olaya git. */
  olayaGit(): void;
  /** SORULAR 277: oy veren mahalleyi ya da kazananın kurulacağı yeri göster. */
  oyYer: () => void;
  /** Su kartı (SORULAR 274, 3. adım): kısıntı basamağı ve 📍 baraj yeri. */
  suKisinti: (k: 0 | 1 | 2) => void;
  suYer: () => void;
  /** Kart açılırken tahmin hesaplanır; kapalıyken hesaplanmaz. */
  suKartiAl: () => SuKarti | undefined;
  /** İstek kartında 📍 Nereye? */
  nereye: (b: IstekBolge) => void;
  /** Mahalle oylamasında çocuğun oyu (Not 56). */
  oyVer(k: number): void;
  /** Vergim nereye gidiyor (Not 56): yalnızca kart açıkken sorulur. */
  vergiNereye(): VergiSatir[];
  /** Not 142: aylık bütçe raporu (kart açılınca; null = bütçeli değil). Açılınca rapor görüldü sayılır. */
  butceRapor(): RaporGorunum | null;
  /** Şehir karnesi (SORULAR 302); null = bu oyun türünde yok. */
  karne(): KarneGorunum | null;
  karneGit(): void;
  /** Karne yarışı (SORULAR 305). */
  yarisBasla(sure: number, harita: MapType): void;
  yarisKatil(d: YarisDosyasi): void;
  yarisGonder(): void;
  yarisDosya(): void;
  yarisSakla(): void;
  /** Belediye kredisi (SORULAR 150): durum, al, kalanı öde. */
  kredi(): KrediGorunum;
  krediAl(id: KrediId): void;
  /** SORULAR 255: ekonomi kartı; yalnızca Usta Başkan'da dolu. */
  ekonomi(): EkonomiGorunum | null;
  ekonomiSec(basit: boolean): void;
  ticaretBekle(bekle: boolean): void;
  ticaretAl(ne: TicaretMal, al: boolean): void;
  birikimOyna(n: number): void;
  yardimAyar(d: YardimDuzey): void;
  tesvikBasla(s: TesvikSektor, alan: number): void;
  sartliCevap(kabul: boolean): void;
  ustaKrediAl(t: number, v: number): void;
  krediKapat(): void;
  /** Çağ atla (Not 2, 40; Arcade düğmesi). */
  cagIlerle(): void;
  /** Not 78: serbest şehirden bütçeli oyuna geç (onaydan sonra). */
  butceliOyna(): void;
  serbestOyna(): void;
  /** Su tasarrufu kampanyası başlat (Not 56). */
  suKampanya(): void;
  /** SORULAR 94: yerin altı görünümü. */
  borular(): void;
  rotateLeft(): void;
  rotateRight(): void;
  zoomIn(): void;
  zoomOut(): void;
  openMenu(): void;
  /** Not 60: ⚙️ Ayarlar paneli. */
  openAyar(): void;
  selectTool(tool: ToolId): void;
  /** Not 101: içindeki seçimler ipucunu okutmaz (menü açılışı, Götür: çocuk öğeye dokunmadı). */
  sessiz(f: () => void): void;
  selectRoad(type: number): void;
  selectJunction(type: number): void;
  selectRail(mode: number): void;
  selectService(id: HizmetId): void;
  selectDecor(id: SusId): void;
  selectDecorSize(k: number): void;
  rotateSel(): void;
  /** Seçili kargo deposunda kamyonet ekle (+1) / azalt (−1) (Not 37). */
  kamyonet(d: number): void;
  deleteSel(): void;
  /** Seçim kartında 🔀 Taşı: sonraki dokunuş öğeyi oraya götürür (sürüklemesiz, erişilebilir). */
  moveSel(): void;
  tatbikat(): void;
  closeSel(): void;
  /** Not 18: seçili binanın renk sırasını aç/kapat; rengi ver (0: kendi rengi). */
  boyaAc(): void;
  boya(renk: number): void;
  /** Muhtarlık kartı: 📍 Köyüm ve eksiğe dokunma. */
  /** SORULAR 203: takım kartı; eksik şarta götür, ad listesini aç, ad seç. */
  takim(ne: 'git' | 'ad' | 'destek', no?: number): void;
  /** SORULAR 207: teknoloji merkezi kartı. */
  uzay(ne: 'basla' | 'renk' | 'git' | 'firlat' | 'foto', no?: number): void;
  koyum(): void;
  /** Köyü kasaba yap: sor, yap ya da köy kalsın. */
  kasaba(ne: 'sor' | 'yap' | 'kalsin'): void;
  koyEksik(id: KoyIhtiyacId): void;
  /** Not 92: seçim kartında aynı türden sıradaki binaya git. */
  bulSel(): void;
  /** Not 92: seçili hizmetin kurulu olanlarını sırayla göster. */
  bulHizmet(): void;
  /** Not 131: ikonik yapının gerçek yerini haritada göster. */
  gercekYer(): void;
  selectYik(mode: number): void;
  selectYogunluk(k: number): void;
  selectArsaBoy(n: number): void;
  selectParca(k: number): void;
  /** Not 125: köprü türü (data/kopruler.ts). */
  selectKopru(k: number): void;
  /** Akademi dersini aç (Not 94; köy 5. aşama: tarim). */
  akademi(id: AkademiId): void;
  toggleTraffic(): void;
  toggleXray(): void;
  /** Son kurma ya da silme adımını geri al (Not 38). */
  undoCity(): void;
  /** Şehrin adını değiştir (Not 54). */
  renameCity(ad: string): void;
  selectTerraBrush(b: Brush): void;
  selectTerraSize(k: number): void;
  setSpeed(speed: number): void;
  selectBrush(b: Brush | null): void;
  selectBrushSize(k: number): void;
  undo(): void;
  finishMap(): void;
  setTax(k: number): void;
  /** Not 103: gişe ücret kademesi. */
  setGise(k: number): void;
}

const TOOLS: { id: ToolId; icon: string; cls?: string }[] = [
  { id: 'gez', icon: '✋' },
  { id: 'yol', icon: '🛣️' },
  { id: 'patika', icon: '🚶' },
  { id: 'kavsak', icon: '🚦' },
  { id: 'ray', icon: '🚆' },
  { id: 'hizmet', icon: '🏛️' },
  { id: 'konut', icon: '🏠', cls: 'z1' },
  { id: 'ticaret', icon: '🏪', cls: 'z2' },
  { id: 'sanayi', icon: '🏭', cls: 'z3' },
  { id: 'arazi', icon: '⛰️' },
  { id: 'sus', icon: '🌷' },
  { id: 'tasi', icon: '🔀' },
  { id: 'yik', icon: '🚜' },
  { id: 'plan', icon: '✏️' },
  { id: 'arsa', icon: '🏷️' },
];

/**
 * Fare imleci (Not 46): Gez'de el, kurma araçlarında artı nişan + aracın simgesi.
 * Böylece oyuncu kurma modunda olduğunu imleçten görür. Simge yüklenemezse artı imleç kalır.
 */
export function toolCursor(id: ToolId): string {
  if (id === 'gez') return 'grab';
  const icon = TOOLS.find((t) => t.id === id)?.icon ?? '';
  const ring = id === 'yik' ? '#e8412c' : '#24506a';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><circle cx="7" cy="7" r="5" fill="none" stroke="#fff" stroke-width="4"/><circle cx="7" cy="7" r="5" fill="none" stroke="${ring}" stroke-width="2"/><circle cx="7" cy="7" r="1.3" fill="${ring}"/><circle cx="29" cy="29" r="14" fill="#fff" fill-opacity=".92" stroke="${ring}" stroke-width="2"/><text x="29" y="35.5" font-size="17" text-anchor="middle">${icon}</text></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 7 7, crosshair`;
}

/** Ekrandaki büyük, dokunmaya uygun düğmeler ve göstergeler. */
const SAG_MENU_KEY = 'minik-sehir-sag-menu';
/** Kilitli değilken sağ şerit son dokunuştan bu kadar sonra kapanır (ms). */
const SAG_MENU_KAPAN = 6000;

export class Hud {
  private seedEl: HTMLElement;
  private nameEl: HTMLButtonElement;
  private cityName = '';
  private debugEl: HTMLElement;
  private popEl: HTMLElement;
  private hintEl: HTMLElement;
  private bars: HTMLElement[];
  private toolBtns: HTMLButtonElement[];
  private roadBtns: HTMLButtonElement[];
  private roadBar: HTMLElement;
  private junctionBar: HTMLElement;
  private railBar: HTMLElement;
  private railBtns: HTMLButtonElement[];
  private rail = 1;
  private junctionBtns: HTMLButtonElement[];
  private junction = 1;
  private serviceBar: HTMLElement;
  private serviceBtns: HTMLButtonElement[];
  private service: HizmetId = 'okul';
  private faceEl: HTMLElement;
  private clockIcon: HTMLElement;
  private clockTime: HTMLElement;
  private clockDay: HTMLElement;
  private speedBtns: HTMLButtonElement[];
  private trafficBtn: HTMLElement;
  private tool: ToolId = 'gez';
  private road = 1;

  constructor(private root: HTMLElement, private a: HudActions) {
    root.innerHTML = `
      <div class="yildizlar"></div>
      <div class="title"><button class="name" title="${T.sehirAdi.degistir}" aria-label="${T.sehirAdi.degistir}">${T.baslik}</button><span class="seed"></span></div>
      <div class="stats" title="${T.talep}">
        <div class="clock" title="${T.saat}"><span class="ci">☀️</span><b>07:00</b><small></small></div>
        <div class="speed">${[0, 1, 3].map((v) => `<button data-speed="${v}" aria-label="${T.hiz[v]}" title="${T.hiz[v]}">${['⏸', '▶', '⏩'][[0, 1, 3].indexOf(v)]}</button>`).join('')}</div>
        <div class="pop">👥 <b>0</b></div>
        <button class="money" hidden aria-label="${T.butce.baslik}"><b>🪙 0</b><small></small></button>
        <button class="statsmore" aria-label="${T.gostergeler}" title="${T.gostergeler}">📊</button>
        <div class="util" data-k="su"><span>💧</span><i><b></b></i></div>
        <div class="util" data-k="elektrik"><span>⚡</span><i><b></b></i></div>
        <div class="util" data-k="ekmek" hidden><span>🍞</span><i><b></b></i></div>
        <div class="util" data-k="hammadde" hidden><span>🪨</span><i><b></b></i></div>
        <div class="util" data-k="mal" hidden><span>📦</span><i><b></b></i></div>
        <div class="tface" title="${T.trafik}">🚗 <span>🙂</span></div>
        <button class="olaybtn" hidden aria-label="${KOMSU_METIN.dugme}" title="${KOMSU_METIN.dugme}">📍<b>0</b></button>
        <button class="oybtn" hidden aria-label="${OYLAMA_METIN.baslik}" title="${OYLAMA_METIN.baslik}">🗳️</button>
        <button class="firbtn" hidden aria-label="${FIRTINA_KART.dugme}" title="${FIRTINA_KART.dugme}">⛈️</button>
        <button class="refah" aria-label="${REFAH_METIN.baslik}" title="${REFAH_METIN.baslik}"><span>😐</span><b>0</b></button>
        <button class="karnebtn" hidden aria-label="${KARNE_KART.baslik}" title="${KARNE_KART.baslik}">🎓</button>
        <button class="demand" aria-label="${T.talep}" title="${T.talep}">
          ${(['r', 'c', 'i'] as const).map((z, k) => `<span class="dcol"><span class="bar z${k + 1}"><i></i></span><small>${T.talepKart.bolge[z].ikon}</small></span>`).join('')}
        </button>
      </div>
      <button class="cevir" hidden>📱↻ <span>${T.cevir}</span></button>
      <div class="mission" hidden><button class="mspeak" aria-label="Dinle" title="Dinle">🔈</button><button class="mspeak mgo" aria-label="Yerini göster" title="Yerini göster" hidden>📍</button><button class="mspeak mdo" aria-label="${YARDIM_METIN.gotur}" title="${YARDIM_METIN.gotur}" hidden>👉</button><button class="mspeak mgec" aria-label="${GOREV_GEC.ad}" title="${GOREV_GEC.ad}" hidden>${GOREV_GEC.ikon}</button><small></small><div class="mt"><span></span><b></b></div><p class="mneden" hidden></p><div class="mbar"><i></i></div><em></em><button class="mcag" hidden></button></div>
      <div class="debug" hidden></div>
      <div class="hint"></div>
      <div class="ketiket" hidden><button class="kad" aria-label="${ETIKET_METIN.degistir}"></button><button data-a="undoCity" class="cundo gal" aria-label="${T.geriAlBtn}" title="${T.geriAlBtn}" disabled><span>↩️</span><small>${T.atolye.geriAl}</small></button><button data-a="bulHizmet" class="hbul" hidden aria-label="${T.bul.kurulan}"><span>🔍</span><small>${T.bul.kurulan}</small><b></b></button><button data-a="gercekYer" class="hbul yer" hidden aria-label="${T.bul.gercek}"><span>💡</span><small>${T.bul.gercek}</small></button><button class="kx" aria-label="${ETIKET_METIN.birak}" title="${ETIKET_METIN.birak}">✕</button></div><div class="hbulkap"><button data-a="undoCity" class="cundo gal" aria-label="${T.geriAlBtn}" title="${T.geriAlBtn}" disabled><span>↩️</span><small>${T.atolye.geriAl}</small></button><button data-a="bulHizmet" class="hbul" hidden aria-label="${T.bul.kurulan}"><span>🔍</span><small>${T.bul.kurulan}</small><b></b></button><button data-a="gercekYer" class="hbul yer" hidden aria-label="${T.bul.gercek}"><span>💡</span><small>${T.bul.gercek}</small></button></div>
      <div class="news" hidden></div>
      <button class="hush" hidden aria-label="${T.sustur}" title="${T.sustur}">⏹ <small>${T.sustur}</small></button>
      <div class="budget" hidden></div>
      <div class="dcard" hidden></div>
      <div class="dcard rcard" hidden></div>
      <div class="dcard scard" hidden></div>
      <div class="dcard kcard" hidden></div>
      <div class="dcard ocard" hidden></div>
      <div class="dcard acard" hidden></div>
      <div class="dcard gcard" hidden></div>
      <div class="dcard ccard" hidden></div>
      <div class="dcard krcard" hidden></div>
      <button class="parlak" hidden aria-label="${CETELE_METIN.sondur}" title="${CETELE_METIN.sondur}"></button>
      <div class="evcard" hidden><span class="ei"></span><b>${EKIP_METIN.soru}</b>
        <div class="ek">${EKIPLER.map((e) => `<button data-ekip="${e.hizmet}"><span>${e.ikon}</span><small>${e.ad}</small></button>`).join('')}</div>
        <button class="x" data-evx aria-label="${T.secim.kapat}">✖</button></div>
      <div class="tkcard" hidden></div><div class="tkisaret" hidden>▼</div><div class="tkcard brcard" hidden></div><div class="damla" hidden>💧</div><div class="yetiket" hidden></div><div class="gsayim" hidden></div><div class="anma" role="img" hidden></div><div class="planetiketler"></div><div class="dcard pcard" hidden></div><div class="dcard bcard" hidden></div><div class="gozisaret" hidden></div><div class="molakart" hidden></div>
      <div class="selcard" hidden><span class="si"></span><b></b><span class="sc" hidden></span>
        <div class="kgo" hidden><div class="kr"><button data-kamyonet="-1" aria-label="${KARGO_METIN.azalt}">➖</button><span class="kn"></span><button data-kamyonet="1" aria-label="${KARGO_METIN.artir}">➕</button></div><small class="kd"></small></div>
        <small class="sdepo" hidden></small>
        <div class="koyk" hidden></div><div class="koyk takimk" hidden></div><div class="koyk takimk uzayk" hidden></div>
        <button data-a="koyum" class="rot koyum" hidden aria-label="${KOY_KART.koyum}">📍 <small>${KOY_KART.koyum}</small></button>
        <button data-a="rotateSel" class="rot" aria-label="${T.secim.dondur}">↻ <small>${T.secim.dondur}</small></button>
        <button data-a="deleteSel" class="rot del" aria-label="${T.secim.sil}">🗑️ <small>${T.secim.sil}</small></button>
        <button data-a="moveSel" class="rot tas" aria-label="${T.secim.tasi}">🔀 <small>${T.secim.tasi}</small></button>
        <button data-a="tatbikat" class="rot tatb" hidden aria-label="${TOPLAN_KART.dugme}">${TOPLAN_KART.ikon} <small>${TOPLAN_KART.dugme}</small></button>
        <button data-a="bulSel" class="rot bul" hidden aria-label="${T.bul.sonraki}">🔍 <small></small></button>
        <small class="stas">👆 ${T.secim.tasiyor}</small>
        <button data-a="closeSel" class="x" aria-label="${T.secim.kapat}">✖</button></div>
      <div class="selcard bkart" hidden></div>
      <div class="roadbar" hidden>
        ${[1, 2, 3, 8].map((r) => `<button data-road="${r}" class="r${r}"><i></i><small>${T.yolTurleri[r]}</small></button>`).join('')}
        ${KORDON.sahil.acik ? `<button data-road="13" class="r13"><span>🌊</span><small>${T.yolTurleri[13]}</small></button>` : ''}
        <button data-road="4" class="r4"><span>🚸</span><small>${SUSLAR.gecit.ad}</small></button>
        ${YAYA_UST.acik ? `<button data-road="12" class="r12"><span>🚶</span><small>${T.yolTurleri[12]}</small></button>` : ''}
        <button data-road="11" class="r11"><span>🚏</span><small>${T.yolTurleri[11]}</small></button>
        <button data-road="5" class="r5"><span>⛰️</span><small>${T.yolTurleri[5]}</small></button>
        <button data-road="6" class="r6"><span>🌉</span><small>${T.yolTurleri[6]}</small></button>
        <button data-road="7" class="r7"><span>🚲</span><small>${T.yolTurleri[7]}</small></button>
        <button data-road="9" class="r9"><span>🎫</span><small>${GISE_METIN.ad}</small></button>
        <button data-road="10" class="r10"><span>⬆️</span><small>${T.yolTurleri[10]}</small></button>
        <h5>${T.parca.baslik}</h5>
        ${[0, 1, 2, 3, 4, 5].map((k) => `<button data-parca="${k}"><span>${T.parca.ikon[k]}</span><small>${T.parca.ad[k]}</small></button>`).join('')}
        <button data-akademi="trafik"><span>🎓</span><small>${AKADEMI_METIN.dugme}</small></button>
        <h5>${KOPRU_METIN.baslik}</h5>
        ${KOPRU_SIRA.map((k) => `<button data-kopru="${k}"${k ? '' : ' class="active"'}><span>${KOPRU_TUR[k].ikon}</span><small>${KOPRU_TUR[k].ad}</small></button>`).join('')}
      </div>
      <div class="roadbar junctionbar" hidden>
        ${[0, 1, 5, 2, 4, 3].map((r) => `<button data-junction="${r}"><span>${['⚠️', '🚦', '⭕', '🌉', '↗️', '📷'][r]}</span><small>${T.kavsakTurleri[r]}</small></button>`).join('')}
        <button data-akademi="sinyal"><span>🎓</span><small>${AKADEMI_METIN.dugme}</small></button>
      </div>
      <div class="roadbar railbar" hidden>
        ${[1, 2, 3, 5, 6, 7, 4].map((r) => `<button data-rail="${r}"><span>${T.rayIkon[r]}</span><small>${T.rayModlari[r]}</small>${r < 4 ? `<small class="price" hidden>🪙${RAYLAR[r as 1].fiyat} / kare</small>` : r === 4 ? `<small class="price" hidden>🪙${Math.min(...[1, 2, 3].map((x) => RAYLAR[x as 1].istasyon))}+</small>` : r === TELEFERIK.mod ? `<small class="price" hidden>🪙${TELEFERIK.istasyon * 2}+</small>` : r === PIST.mod ? `<small class="price" hidden>🪙${PIST.fiyat} / kare</small>` : r === VAPUR.mod ? `<small class="price" hidden>🪙${VAPUR.iskele * 2}+</small>` : ''}</button>`).join('')}
      </div>
      <div class="roadbar servicebar" hidden>
        <div class="gsekme">${HIZMET_GRUPLARI.map((g, k) => `<button data-hgrup="${k}"><span>${g.ad.split(' ')[0]}</span><small>${g.kisa}</small><i></i></button>`).join('')}</div>
        <div class="gogeler">${HIZMET_GRUPLARI.map((g, k) => `<h5 data-hg="${k}">${g.ad}</h5>` + g.idler.map((id) => `<button data-service="${id}" data-hg="${k}"><span>${hizmetIkon(id, 'gunumuz')}</span><small class="sad">${hizmetAd(id, 'gunumuz')}</small><small class="price" hidden>🪙${HIZMET_FIYAT[id].fiyat.toLocaleString('tr-TR')}</small></button>`).join('') + (['tarla', 'sukulesi'] as const).filter((x) => g.idler.includes(x)).map((x) => `<button data-akademi="${x === 'tarla' ? 'tarim' : 'su'}" data-hg="${k}"><span>🎓</span><small>${AKADEMI_METIN.dugme}</small></button>`).join('')).join('')}</div>
      </div>
      <div class="roadbar decorbar" hidden>
        <div class="gsekme">${SUS_GRUPLARI.map((g, k) => `<button data-dgrup="${k}"><span>${g.ad.split(' ')[0]}</span><small>${g.kisa}</small><i></i></button>`).join('')}</div>
        <div class="gogeler"><div class="sizes dsizes" data-hg="0">${[0, 1, 2].map((k) => `<button data-dsize="${k}" aria-label="${T.susFirca[k]}" title="${T.susFirca[k]}"><i style="width:${8 + k * 7}px;height:${8 + k * 7}px"></i></button>`).join('')}</div>
        ${SUS_GRUPLARI.map((g, k) => (k ? `<h5 data-hg="${k}">${g.ad}</h5>` : '') + g.idler.map((id) => `<button data-decor="${id}" data-hg="${k}"><span>${SUSLAR[id].ikon}</span><small>${SUSLAR[id].ad}</small><small class="price" hidden>🪙${SUSLAR[id].fiyat}</small></button>`).join('')).join('')}</div>
      </div>
      <div class="roadbar zonebar" hidden>
        ${YOGUNLUK.map((y, k) => `<button data-yog="${k}" class="${k === 0 ? 'active' : ''}"><span>${y.ikon}</span><small>${y.ad}</small></button>`).join('')}
      </div>
      <div class="roadbar yikbar" hidden>
        ${YIK_MODLARI.map((m, k) => `<button data-yik="${k}"><span>${m.ikon}</span><small>${m.ad}</small></button>`).join('')}
      </div>
      <div class="roadbar planbar" hidden></div>
      <div class="roadbar zonebar arsabar" hidden>${ARSA.boy.map((n) => `<button data-arsaboy="${n}" class="${n === 3 ? 'active' : ''}"><span>🏷️</span><small>${ARSA_KART.boy(n)} arsa</small></button>`).join('')}</div>
      <div class="roadbar terrabar" hidden>
        <div class="sizes">${[0, 1, 2].map((k) => `<button data-tsize="${k}" aria-label="${T.atolye.boyut[k]}" title="${T.atolye.boyut[k]}"><i style="width:${8 + k * 7}px;height:${8 + k * 7}px"></i></button>`).join('')}</div>
        ${BRUSHES.map((b) => `<button data-tbrush="${b}" aria-label="${T.atolye.firca[b]}"><span>${T.atolye.ikon[b]}</span><small>${T.atolye.firca[b]}</small></button>`).join('')}
        <button data-akademi="orman"><span>🎓</span><small>${AKADEMI_METIN.dugme}</small></button>
      </div>
      <div class="editbar" hidden>
        <div class="row">
        <div class="sizes">${[0, 1, 2].map((k) => `<button data-size="${k}" aria-label="${T.atolye.boyut[k]}" title="${T.atolye.boyut[k]}"><i style="width:${8 + k * 7}px;height:${8 + k * 7}px"></i></button>`).join('')}</div>
        <div class="brushes">
          <button data-brush="" aria-label="${T.atolye.gez}"><span>✋</span><small>${T.atolye.gez}</small></button>
          ${BRUSHES.map((b) => `<button data-brush="${b}" aria-label="${T.atolye.firca[b]}"><span>${T.atolye.ikon[b]}</span><small>${T.atolye.firca[b]}</small></button>`).join('')}
          <button data-a="undo" class="undo" aria-label="${T.atolye.geriAl}"><span>↩️</span><small>${T.atolye.geriAl}</small></button>
        </div>
        </div>
        <button data-a="finishMap" class="finish">🏙️ ${T.atolye.kur}</button>
      </div>
      <nav class="rail">
        ${GRUPLAR.map((g) => `<button data-grup="${g.id}" aria-label="${g.ad}"><span>${g.ikon}</span><small>${g.ad}</small></button>`).join('')}
      </nav>
      <div class="drawer" hidden>
        <div class="dust"><div class="dtools">${GRUPLAR.flatMap((g) => g.araclar).filter((id) => id !== 'gez').map((id) => TOOLS.find((t) => t.id === id)!).map((t) => `<button data-tool="${t.id}" data-g="${grupOf(t.id)}" class="${t.cls ?? ''}" aria-label="${T.araclar[t.id]}"><span>${t.icon}</span><small>${T.araclar[t.id]}</small></button>`).join('')}</div><b class="dad"></b><button data-a="undoCity" class="cundo gal" aria-label="${T.geriAlBtn}" title="${T.geriAlBtn}" disabled><span>↩️</span><small>${T.atolye.geriAl}</small></button></div>
      </div>
      <div class="controls">
        <div class="chead"><button class="ctoggle" data-c="toggle"></button><button class="cpin" data-c="pin">📌</button></div>
        <button data-a="rotateLeft" aria-label="${T.solaDondur}" title="${T.solaDondur}">⟲</button>
        <button data-a="rotateRight" aria-label="${T.sagaDondur}" title="${T.sagaDondur}">⟳</button>
        <button data-a="zoomIn" aria-label="${T.yakinlas}" title="${T.yakinlas}">＋</button>
        <button data-a="zoomOut" aria-label="${T.uzaklas}" title="${T.uzaklas}">－</button>
        <button data-a="toggleTraffic" class="traffic" aria-label="${T.trafikHaritasi}" title="${T.trafikHaritasi}">🗺️</button>
        <button data-a="toggleXray" class="xray" aria-label="${T.binaGizle}" title="${T.binaGizle}">🏢</button>
        <button data-a="cetele" class="cetelebtn" aria-label="${CETELE_METIN.dugme}" title="${CETELE_METIN.dugme}">🔎</button>
        <button data-a="bolgelerim" class="bolgebtn" aria-label="${PLAN_METIN.kartBaslik.slice(3)}" title="${PLAN_METIN.kartBaslik.slice(3)}" hidden>🧩</button>
        <button data-a="undoCity" class="cundo" aria-label="${T.geriAlBtn}" title="${T.geriAlBtn}" disabled>↩️</button>
        <button data-a="openMenu" class="menubtn" aria-label="${T.sehrim}" title="${T.sehrim}">📁</button>
        <button data-a="openAyar" class="ayarbtn" aria-label="${T.ayarlar}" title="${T.ayarlar}">⚙️</button>
      </div>`;
    // Kartın içi sonradan yazılır: aşağıdaki data-a dinleyicisi bu ✖'i görmez (SORULAR 179)
    root.querySelector('.bkart')!.addEventListener('click', (e) => { 
      const t = e.target as HTMLElement, r = t.closest<HTMLElement>('[data-renk]');
      if (t.closest('.x')) a.closeSel(); else if (r) a.boya(Number(r.dataset.renk)); else if (t.closest('[data-boya]')) a.boyaAc();
    });
    root.querySelector('.selcard .uzayk')!.addEventListener('click', (e) => { const d = (e.target as HTMLElement).closest<HTMLElement>('[data-uzay]')?.dataset; if (d) a.uzay(d.uzay as 'basla' | 'renk' | 'git' | 'firlat' | 'foto', d.no ? Number(d.no) : undefined); });
    root.querySelector('.selcard .takimk')!.addEventListener('click', (e) => { const d = (e.target as HTMLElement).closest<HTMLElement>('[data-takim]')?.dataset; if (d) a.takim(d.takim as 'git' | 'ad' | 'destek', d.no ? Number(d.no) : undefined); });
    root.querySelector('.selcard .koyk')!.addEventListener('click', (e) => { const id = (e.target as HTMLElement).closest<HTMLElement>('[data-koy]')?.dataset.koy; if (id) a.koyEksik(id as KoyIhtiyacId); const ks = (e.target as HTMLElement).closest<HTMLElement>('[data-kasaba]')?.dataset.kasaba; if (ks) a.kasaba(ks as 'sor' | 'yap' | 'kalsin'); });
    root.querySelectorAll<HTMLButtonElement>('button[data-kamyonet]').forEach((b) => b.addEventListener('click', () => a.kamyonet(Number(b.dataset.kamyonet))));
    root.querySelectorAll<HTMLButtonElement>('button[data-a]').forEach((b) => {
      b.addEventListener('click', () => (a as unknown as Record<string, () => void>)[b.dataset.a!]());
    });
    this.evCard = root.querySelector('.evcard')!;
    this.evCard.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.evx !== undefined) { this.showTeams(null); return; }
      if (b.dataset.ekip) this.onTeam(b.dataset.ekip as HizmetId);
    });
    this.drawer = root.querySelector('.drawer')!;
    root.querySelectorAll('.roadbar').forEach((b) => this.drawer.append(b));
    // Not 126: son seçimden sonra çekmece kapanır (düğmenin kendi işi önce çalışır: olay kabarcıkla buraya gelir)
    this.drawer.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b || !this.drawerOpen) return;
      this.onOge();
      const alt = [...this.drawer.querySelectorAll<HTMLElement>('.roadbar')].some((x) => !x.hidden);
      if (cekmeceKapanir(Object.keys(b.dataset), b.classList.contains('locked'), alt)) this.openDrawer(false);
    });
    this.grupBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-grup]')];
    this.grupBtns.forEach((b) => b.addEventListener('click', () => {
      const g = b.dataset.grup as GrupId;
      if (g === 'gez') { this.drawerOpen = false; a.selectTool('gez'); this.onGez(b); return; }
      if (grupOf(this.tool) === g) { this.drawerOpen = !this.drawerOpen; this.setTool(this.tool); if (this.acikMenu) this.onMenu(g); return; }
      this.drawerOpen = true;
      // Not 101: son kullanılan öğe seçili gelir ama okunmaz; açıklama öğeye dokununca
      a.sessiz(() => a.selectTool(this.lastOf[g] ?? GRUPLAR.find((x) => x.id === g)!.araclar[0]));
      if (this.acikMenu) this.onMenu(g);
    }));
    this.toolBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-tool]')];
    this.toolBtns.forEach((b) => b.addEventListener('click', () => a.selectTool(b.dataset.tool as ToolId)));
    this.roadBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-road]')];
    this.roadBtns.forEach((b) => b.addEventListener('click', () => a.selectRoad(Number(b.dataset.road))));
    this.roadBar = root.querySelector('.roadbar:not(.junctionbar):not(.servicebar):not(.decorbar):not(.terrabar):not(.railbar):not(.yikbar):not(.zonebar):not(.planbar):not(.arsabar)')!;
    this.yikBar = root.querySelector('.yikbar')!;
    this.planBar = root.querySelector('.planbar')!;
    this.planBar.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.planno) a.planSec(Number(b.dataset.planno));
      else if (b.dataset.plansil !== undefined) a.planSilgi();
      else if (b.dataset.planyeni !== undefined) a.planYeni();
    });
    this.pcard = root.querySelector('.pcard')!;
    this.pcard.addEventListener('keydown', (e) => {
      if (!(e.target instanceof HTMLInputElement)) return;
      e.stopPropagation(); // oyun kısayolları (Esc, K) yazarken çalışmasın
      if (e.key === 'Enter') this.pcard.querySelector<HTMLButtonElement>('[data-ptamam]')?.click();
    });
    this.pcard.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      const P = this.planTaslak;
      if (b.dataset.phazir) {
        const h = PLAN_HAZIR.find((x) => x.id === b.dataset.phazir)!;
        P.hazir = h.id; P.renk = h.renk; P.kendi = false;
      } else if (b.dataset.pkendi !== undefined) { P.kendi = true; P.hazir = undefined; }
      else if (b.dataset.prenk) P.renk = Number(b.dataset.prenk);
      else if (b.dataset.ptamam !== undefined) {
        const ad = P.kendi ? this.pcard.querySelector<HTMLInputElement>('input')!.value : '';
        if (!P.kendi && !P.hazir) return;
        if (P.kendi && !planAdi(ad)) { this.pcard.querySelector<HTMLInputElement>('input')!.focus(); return; }
        this.pcard.hidden = true;
        a.planOlustur(ad, P.renk, P.kendi ? undefined : P.hazir);
        return;
      } else if (b.dataset.pvaz !== undefined || b.classList.contains('x')) { this.pcard.hidden = true; a.planVazgec(); return; }
      this.renderPlanKart();
    });
    this.bcard = root.querySelector('.bcard')!;
    this.bcard.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('button, .bsatir');
      if (!b || b instanceof HTMLInputElement) return;
      const d = b.dataset;
      if (b.classList.contains('x')) a.bolgeKapat();
      else if (d.bhepsi !== undefined) a.bolgeGoster();
      else if (d.bgit) a.bolgeGit(Number(d.bgit));
      else if (d.bsil) a.bolgeSil(Number(d.bsil));
      else if (d.bad) this.bolgeAdYaz(Number(d.bad));
      else if (d.bsatir) a.bolgeAc(Number(d.bsatir));
    });
    this.krcard = root.querySelector('.krcard')!;
    this.krcard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) this.krcard.hidden = true;
      else if (t.closest('[data-krgit]')) { this.krcard.hidden = true; a.karneGit(); }
      else if (t.closest('[data-krkur]')) { this.krYer = 'kur'; this.krCiz(true); }
      else if (t.closest('[data-krgeri]')) { this.krYer = null; if (this.a.karne()) this.krCiz(true); else this.krcard.hidden = true; }
      else if (t.closest('[data-krsure]')) { this.krSure = Number(t.closest<HTMLElement>('[data-krsure]')!.dataset.krsure); this.krCiz(); }
      else if (t.closest('[data-krac]')) a.yarisDosya();
      else if (t.closest('[data-krgonder]')) a.yarisGonder();
      else if (t.closest('[data-krsakla]')) a.yarisSakla();
      else if (t.closest('[data-krbasla]')) { this.krcard.hidden = true; a.yarisBasla(this.krSure, this.krHarita); }
      else if (t.closest('[data-krkatil]') && typeof this.krYer === 'object' && this.krYer) { this.krcard.hidden = true; a.yarisKatil(this.krYer); }
    });
    this.krcard.addEventListener('change', (e) => { const s = (e.target as HTMLElement).closest<HTMLSelectElement>('[data-krharita]'); if (s) this.krHarita = s.value as MapType; });
    root.querySelector('.stats .karnebtn')!.addEventListener('click', () => this.karneAc());
    this.ccard = root.querySelector('.ccard')!;
    this.ccard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement, b = t.closest<HTMLElement>('[data-ct]');
      const bv = (ad: string) => t.closest<HTMLElement>(`[data-${ad}]`)?.dataset[ad];
      if (t.closest('.x')) this.ccard.hidden = true;
      else if (bv('bsekme')) { if (bv('bsekme') === '1') this.bilgiAc(null); else { this.ccard.hidden = true; a.cetele(); } }
      else if (bv('bsira')) { this.bilgiSira = bv('bsira') as BilgiSira; this.bilgiAc(null); }
      else if (bv('bbolum')) { this.bilgiBolum = bv('bbolum') as BilgiBolum; this.bilgiAc(null); }
      else if (bv('bd')) { this.bilgiKaydir = this.ccard.scrollTop; const o = this.digerBul(bv('bd')!); if (o) a.bilgiDigerAd(o.ad); this.bilgiAc(null, bv('bd')); }
      else if (bv('bkurd')) { const o = this.digerBul(bv('bkurd')!); this.ccard.hidden = true; if (o) this.goTo(o.eylem); }
      else if (bv('bt')) { this.bilgiKaydir = this.ccard.scrollTop; a.bilgiAd(bv('bt') as CeteleTur); this.bilgiAc(bv('bt') as CeteleTur); }
      else if (t.closest('[data-bgeri]')) { this.bilgiAc(null); this.ccard.scrollTop = this.bilgiKaydir; }
      else if (bv('bkur')) { const k = bv('bkur') as CeteleTur, z = CETELE_BOLGE.indexOf(k as 'z1'); this.ccard.hidden = true; this.goTo(z < 0 ? { arac: 'hizmet', hizmet: k as HizmetId } : { arac: (['konut', 'ticaret', 'sanayi'] as const)[z] }); }
      else if (b) { this.ccard.hidden = true; a.ceteleSec(b.dataset.ct as CeteleTur); }
    });
    root.querySelector('.parlak')!.addEventListener('click', () => a.ceteleSec(null));
    this.zoneBar = root.querySelector('.zonebar:not(.arsabar)')!;
    root.querySelectorAll<HTMLButtonElement>('button[data-yog]').forEach((b) => b.addEventListener('click', () => a.selectYogunluk(Number(b.dataset.yog))));
    root.querySelectorAll<HTMLButtonElement>('button[data-parca]').forEach((b) => b.addEventListener('click', () => a.selectParca(Number(b.dataset.parca))));
    root.querySelectorAll<HTMLButtonElement>('button[data-kopru]').forEach((b) => b.addEventListener('click', () => a.selectKopru(Number(b.dataset.kopru))));
    root.querySelectorAll<HTMLButtonElement>('button[data-akademi]').forEach((b) => b.addEventListener('click', () => a.akademi(b.dataset.akademi as AkademiId)));
    this.arsaBar = root.querySelector('.arsabar')!;
    root.querySelectorAll<HTMLButtonElement>('button[data-arsaboy]').forEach((b) => b.addEventListener('click', () => a.selectArsaBoy(Number(b.dataset.arsaboy))));
    this.kcard = root.querySelector('.kcard')!;
    for (const el of root.querySelectorAll<HTMLElement>('.util:not([data-k="su"])')) el.addEventListener('click', () => this.kaynakAc(el.dataset.k as KaynakId));
    this.kcard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) this.kcard.hidden = true;
      else if (t.closest('[data-kur]')) this.kaynakKur(this.kaynakId);
    });
    root.querySelectorAll<HTMLButtonElement>('button[data-yik]').forEach((b) => {
      b.addEventListener('click', () => a.selectYik(Number(b.dataset.yik)));
      b.classList.toggle('active', b.dataset.yik === '0');
    });
    this.railBar = root.querySelector('.railbar')!;
    this.railBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-rail]')];
    this.railBtns.forEach((b) => b.addEventListener('click', () => a.selectRail(Number(b.dataset.rail))));
    this.decorBar = root.querySelector('.decorbar')!;
    root.querySelectorAll<HTMLButtonElement>('button[data-dsize]').forEach((b) => b.addEventListener('click', () => a.selectDecorSize(Number(b.dataset.dsize))));
    root.querySelectorAll<HTMLButtonElement>('button[data-decor]').forEach((b) => b.addEventListener('click', () => a.selectDecor(b.dataset.decor as SusId)));
    this.serviceBar = root.querySelector('.servicebar')!;
    this.serviceBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-service]')];
    this.serviceBtns.forEach((b) => b.addEventListener('click', () => a.selectService(b.dataset.service as HizmetId)));
    this.serviceBar.querySelectorAll<HTMLButtonElement>('[data-hgrup]').forEach((b) => b.addEventListener('click', () => this.hizmetSekme(Number(b.dataset.hgrup))));
    this.hizmetSekme(0);
    root.querySelectorAll<HTMLButtonElement>('[data-dgrup]').forEach((b) => b.addEventListener('click', () => this.susSekme(Number(b.dataset.dgrup))));
    this.susSekme(0);
    this.junctionBar = root.querySelector('.junctionbar')!;
    this.junctionBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-junction]')];
    this.junctionBtns.forEach((b) => b.addEventListener('click', () => a.selectJunction(Number(b.dataset.junction))));
    this.faceEl = root.querySelector('.tface span')!;
    this.clockIcon = root.querySelector('.clock .ci')!;
    this.clockTime = root.querySelector('.clock b')!;
    this.clockDay = root.querySelector('.clock small')!;
    this.speedBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-speed]')];
    this.speedBtns.forEach((b) => b.addEventListener('click', () => a.setSpeed(Number(b.dataset.speed))));
    this.trafficBtn = root.querySelector('.controls .traffic')!;
    this.initControls(root.querySelector<HTMLElement>('.controls')!);
    this.seedEl = root.querySelector('.seed')!;
    this.nameEl = root.querySelector('.title .name')!;
    this.nameEl.addEventListener('click', () => this.editName());
    this.debugEl = root.querySelector('.debug')!;
    this.popEl = root.querySelector('.pop b')!;
    this.hintEl = root.querySelector('.hint')!;
    this.etiketEl = root.querySelector('.ketiket')!;
    this.etiketEl.querySelector('.kad')!.addEventListener('click', () => this.openDrawer(true));
    this.etiketEl.querySelector('.kx')!.addEventListener('click', () => this.goGez());
    this.bars = [...root.querySelectorAll<HTMLElement>('.bar i')];
    this.brushBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-brush]')];
    this.brushBtns.forEach((b) => b.addEventListener('click', () => a.selectBrush((b.dataset.brush || null) as Brush | null)));
    this.sizeBtns = [...root.querySelectorAll<HTMLButtonElement>('button[data-size]')];
    this.sizeBtns.forEach((b) => b.addEventListener('click', () => a.selectBrushSize(Number(b.dataset.size))));
    this.editBar = root.querySelector('.editbar')!;
    this.terraBar = root.querySelector('.terrabar')!;
    root.querySelectorAll<HTMLButtonElement>('button[data-tbrush]').forEach((b) => b.addEventListener('click', () => a.selectTerraBrush(b.dataset.tbrush as Brush)));
    root.querySelectorAll<HTMLButtonElement>('button[data-tsize]').forEach((b) => b.addEventListener('click', () => a.selectTerraSize(Number(b.dataset.tsize))));
    this.initTelefon(root);
    root.querySelector('.mission .mspeak')!.addEventListener('click', () => this.onSpeak(this.missionText, true));
    root.querySelector('.mission .mgo')!.addEventListener('click', () => { if (this.missionYer) this.onLocate(...this.missionYer); });
    root.querySelector('.mission .mgec')!.addEventListener('click', () => this.onGorevGec());
    root.querySelector('.mission .mcag')!.addEventListener('click', () => this.a.cagIlerle());
    root.querySelector('.mission .mdo')!.addEventListener('click', () => { if (this.missionEylem) this.goTo({ ...this.missionEylem, yer: this.missionYer ?? this.missionEylem.yer }); });
    root.querySelector('.hush')!.addEventListener('click', () => this.onHush());
    root.querySelector('.news')!.addEventListener('click', () => {
      if (this.newsEylem) { const e = this.newsEylem; this.newsEylem = undefined; this.root.querySelector<HTMLElement>('.news')!.hidden = true; this.goTo(e); return; }
      // Not 141: ekrandaki metni değil okunan hâli (soz) ve aynı konuşmacıyı kullan; yoksa kayıt bulunmaz, tarayıcı sesi okur
      this.onSpeak(this.newsSoz, true, this.newsKim);
      // Yeri olan haber (maç, olay): dokununca kamera oraya gider
      if (this.newsAt) this.onLocate(...this.newsAt);
    });
    this.moneyEl = root.querySelector('.money')!;
    this.budgetEl = root.querySelector('.budget')!;
    this.demandBtn = root.querySelector('.demand')!;
    this.dcard = root.querySelector('.dcard:not(.rcard):not(.scard):not(.acard):not(.ocard):not(.gcard)')!;
    this.ocard = root.querySelector('.ocard')!;
    this.gcard = root.querySelector('.gcard')!;
    this.tkcard = root.querySelector('.tkcard')!;
    this.tkcard.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('[data-tkbirak]')) this.onTakipBirak();
      else if ((e.target as HTMLElement).closest('[data-tkgun]')) this.onGunuIzle();
      else if (this.takipMetin) this.onSpeak(this.takipMetin, true);
    });
    this.gcard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) { this.gcard.hidden = true; return; }
      if (t.closest('[data-gkomsu]') && this.gunluk?.komsu) this.onSpeak(this.gunluk.komsu.rica, true, this.gunluk.komsu.sesi);
    });
    const saat = root.querySelector<HTMLElement>('.clock')!;
    saat.addEventListener('click', () => { if (this.gcard.hidden) this.onGunluk(); else this.gcard.hidden = true; });
    this.oyBtn = root.querySelector('.oybtn')!;
    this.olayBtn = root.querySelector('.olaybtn')!;
    this.olayBtn.addEventListener('click', () => a.olayaGit());
    this.oyBtn.addEventListener('click', () => {
      this.ocard.hidden = !this.ocard.hidden;
      this.dcard.hidden = this.rcard.hidden = this.scard.hidden = this.acard.hidden = true;
      if (!this.ocard.hidden) { this.renderOy(); this.onSpeak(this.oySpeech(), true); }
    });
    this.ocard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const b = t.closest<HTMLElement>('[data-oy]');
      if (t.closest('.x')) this.ocard.hidden = true;
      else if (t.closest('[data-oyyer]')) { this.ocard.hidden = true; a.oyYer(); }
      else if (b) { a.oyVer(Number(b.dataset.oy)); this.say(OYLAMA_METIN.cocukOy, -1, -1, null); }
    });
    this.acard = root.querySelector('.acard')!;
    this.acard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) { this.acard.hidden = true; return; }
      const ft = t.closest<HTMLElement>('[data-foto]')?.dataset.foto;
      if (ft) { this.acard.hidden = true; this.onFoto(ft === 'cek' ? 'cek' : Number(ft)); return; }
      if (t.closest('[data-ogren]')) { this.acard.hidden = true; this.onOgren(); return; }
      if (t.closest('[data-mgoster]')) { const ac = !this.yildizAcik; if (ac) this.acard.hidden = true; this.onYildizlar(ac); if (!ac) this.renderAlbum(); return; }
      const mah = t.closest<HTMLElement>('[data-mah]');
      if (mah) {
        const m = this.mahalleListe[Number(mah.dataset.mah)];
        if (!m) return;
        if (t.closest('[data-myer]')) { this.acard.hidden = true; this.onLocate(m.i, m.j); return; }
        const eksik = MAHALLE_SIRASI.find((o) => !m.gecen.includes(o));
        this.onSpeak(eksik ? MAHALLE_OLCUT[eksik].eksik : MAHALLE_METIN.tam, true);
        return;
      }
      const tk = this.takimListe[Number(t.closest<HTMLElement>('[data-tk]')?.dataset.tk ?? -1)];
      if (tk) {
        if (t.closest('[data-tkyer]') && tk.yer) { this.acard.hidden = true; this.onLocate(...tk.yer); }
        else this.onSpeak(`${tk.ad}.`, true);
        return;
      }
      const yer = t.closest<HTMLElement>('[data-kyer]');
      const k = this.komsular.find((x) => x.id === (yer ?? t.closest<HTMLElement>('[data-komsu]'))?.dataset[yer ? 'kyer' : 'komsu']);
      if (!k) return;
      if (yer) { if (k.yer[0] >= 0) { this.acard.hidden = true; this.onLocate(...k.yer); } return; }
      this.onSpeak(k.rica ?? (k.bitti ? KOMSULAR_METIN.tamam : KOMSULAR_METIN.sonra), true, k.sesi);
    });
    this.scard = root.querySelector('.scard')!;
    root.querySelector('.util[data-k="su"]')!.addEventListener('click', () => {
      this.scard.hidden = !this.scard.hidden;
      this.dcard.hidden = this.rcard.hidden = this.ocard.hidden = true;
      if (!this.scard.hidden) { if (this.su?.usta) this.su.usta.kart = this.a.suKartiAl(); this.renderSu(); this.onSpeak(this.suSpeech(), true); }
    });
    this.scard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) this.scard.hidden = true;
      else if (t.closest('[data-kur]')) this.kaynakKur('su');
      else if (t.closest('[data-kis]')) this.a.suKisinti(Number(t.closest<HTMLElement>('[data-kis]')!.dataset.kis) as 0 | 1 | 2);
      else if (t.closest('[data-suyer]')) { this.scard.hidden = true; this.a.suYer(); }
      else if (t.closest('[data-suders]')) { this.scard.hidden = true; this.a.akademi('su'); }
      else if (t.closest('[data-boru]')) { this.scard.hidden = true; this.a.borular(); }
      else if (t.closest('[data-kampanya]')) { this.a.suKampanya(); this.renderSu(); }
    });
    this.rcard = root.querySelector('.rcard')!;
    this.refahBtn = root.querySelector('.refah')!;
    this.refahBtn.addEventListener('click', () => {
      this.rcard.hidden = !this.rcard.hidden;
      this.dcard.hidden = this.scard.hidden = this.ocard.hidden = true;
      if (!this.rcard.hidden) { this.renderRefah(); this.onSpeak(this.refahSpeech(), true); }
    });
    this.rcard.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) this.rcard.hidden = true;
      else if (t.closest('[data-karne]')) { this.rcard.hidden = true; this.karneAc(); }
      else if (t.closest('[data-album]')) { this.rcard.hidden = true; this.openAlbum(); }
      else if (t.closest('[data-komsular]')) { this.rcard.hidden = true; this.openAlbum(true); }
      else if (t.closest('[data-go]') && this.refahEylem) { this.rcard.hidden = true; this.goTo(this.refahEylem); if (this.refahEylem.yer && this.lastRefah?.erisimHedef) this.onErisim(this.lastRefah.erisimHedef, true); }
      else if (t.closest('[data-erisim]') && this.lastRefah?.erisimHedef) { this.rcard.hidden = true; this.onErisim(this.lastRefah.erisimHedef); }
    });
    this.demandBtn.addEventListener('click', () => {
      this.dcard.hidden = !this.dcard.hidden;
      this.rcard.hidden = this.scard.hidden = this.ocard.hidden = true;
      if (!this.dcard.hidden) { this.renderDemand(); this.onSpeak(this.demandSpeech(), true); }
    });
    this.dcard.addEventListener('click', (e) => {
      const z = (e.target as HTMLElement).closest<HTMLElement>('[data-paint]')?.dataset.paint as ToolId | undefined;
      const nereye = (e.target as HTMLElement).closest<HTMLElement>('[data-nereye]')?.dataset.nereye as IstekBolge | undefined;
      if (nereye) { this.dcard.hidden = true; a.nereye(nereye); }
      else if (z) { this.dcard.hidden = true; a.selectTool(z); }
      else if ((e.target as HTMLElement).closest('.x')) this.dcard.hidden = true;
    });
    this.moneyEl.addEventListener('click', () => {
      this.budgetEl.hidden = !this.budgetEl.hidden;
      this.modOnay = this.ekoAcik = false;
      if (this.economy) { this.renderBudget(); if (!this.budgetEl.hidden && this.budget) { const b = this.budget.b, kr = this.a.kredi().aktif; this.onSpeak(`${KUMBARA_METIN[kumbara(b.gelir, b.gider + (kr?.taksit ?? 0)).durum]}${b.neden ? ` ${BUTCE_NEDEN.soz[b.neden]}` : ''}`, true); } }
      else { this.renderSerbest(); if (!this.budgetEl.hidden) this.onSpeak(MOD_METIN.aciklama, true); }
    });
    this.budgetEl.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('.x')) { this.budgetEl.hidden = true; this.modOnay = false; return; }
      // Not 78: serbest kartı: geçiş düğmesi önce onay sorar
      if (t.closest('[data-mod="sor"]')) { this.modOnay = true; this.renderSerbest(); this.onSpeak(this.economy ? MOD_METIN.serbestOnay : MOD_METIN.onay, true); return; }
      if (t.closest('[data-mod="vazgec"]')) { this.modOnay = false; if (this.economy) this.renderBudget(); else this.renderSerbest(); return; }
      if (t.closest('[data-mod="evet"]')) { this.modOnay = false; this.budgetEl.hidden = true; if (this.economy) a.serbestOyna(); else a.butceliOyna(); return; }
      if (t.closest('[data-eko]')) { this.ekoAcik = true; this.ekoSekme = 'durum'; this.renderBudget(); this.budgetEl.scrollTop = 0; const e = a.ekonomi(); if (e) this.onSpeak(ekonomiSoz(e), true); return; }
      if (t.closest('[data-eko-geri]')) { this.ekoAcik = false; this.renderBudget(); this.budgetEl.scrollTop = 0; return; }
      const sk = t.closest<HTMLElement>('[data-eko-sekme]')?.dataset.ekoSekme as EkoSekme | undefined;
      if (sk) { this.ekoSekme = sk; this.renderBudget(); this.budgetEl.scrollTop = 0; const e = a.ekonomi(); if (e) this.onSpeak(ekonomiSoz(e, sk), true); return; }
      const br = t.closest<HTMLElement>('[data-eko-birikim]')?.dataset.ekoBirikim, kt = t.closest<HTMLElement>('[data-eko-tutar]')?.dataset.ekoTutar, kv = t.closest<HTMLElement>('[data-eko-vade]')?.dataset.ekoVade;
      if (br) { a.birikimOyna(Number(br)); this.renderBudget(); return; }
      if (kt || kv) { if (kt) this.krediSecim.t = Number(kt); else this.krediSecim.v = Number(kv); this.renderBudget(); return; }
      if (t.closest('[data-eko-kredi]')) {
        const s = this.krediSecim, red = a.ekonomi()?.birikim?.teklif[s.t][s.v].red, neden = this.budget?.b.neden;
        if (red) this.onSpeak(`${EKONOMI_USTA_METIN.birikim.red[red]}${red === 'eksi' && neden ? ` ${BUTCE_NEDEN.soz[neden]}` : ''}`, true); else a.ustaKrediAl(s.t, s.v);
        this.renderBudget(); return;
      }
      if (t.closest('[data-eko-ode]')) { if (a.kredi().aktif?.yeter) a.krediKapat(); else this.onSpeak(KREDI_METIN.yetmez, true); this.renderBudget(); return; }
      const yd = t.closest<HTMLElement>('[data-eko-yardim]')?.dataset.ekoYardim, tk2 = t.closest<HTMLElement>('[data-eko-teklif]')?.dataset.ekoTeklif;
      const ts = t.closest<HTMLElement>('[data-eko-sektor]')?.dataset.ekoSektor, ta = t.closest<HTMLElement>('[data-eko-alan]')?.dataset.ekoAlan, tb = t.closest<HTMLElement>('[data-eko-tesvik]')?.dataset.ekoTesvik;
      if (ts) { this.tesvikSecim = { s: Number(ts) as TesvikSektor, a: 0 }; this.renderBudget(); return; }
      if (ta) { this.tesvikSecim.a = Number(ta); this.renderBudget(); return; }
      if (tb) { a.tesvikBasla(this.tesvikSecim.s, Number(tb)); this.renderBudget(); return; }
      if (yd) { a.yardimAyar(Number(yd) as YardimDuzey); this.renderBudget(); return; }
      if (tk2) { a.sartliCevap(tk2 === '1'); this.renderBudget(); return; }
      const bk = t.closest<HTMLElement>('[data-eko-bekle]')?.dataset.ekoBekle, al2 = t.closest<HTMLElement>('[data-eko-al]')?.dataset.ekoAl;
      if (bk) { a.ticaretBekle(bk === '1'); this.renderBudget(); return; }
      if (al2) { const [ne, on] = al2.split(':'); a.ticaretAl(ne as TicaretMal, on === '1'); this.renderBudget(); return; }
      if (t.closest('[data-eko-terim]')) { this.ekoTerim = !this.ekoTerim; this.renderBudget(); return; }
      const es = t.closest<HTMLElement>('[data-eko-sec]')?.dataset.ekoSec;
      if (es) { a.ekonomiSec(es === '1'); this.renderBudget(); return; }
      const b = t.closest<HTMLButtonElement>('button[data-tax]');
      const g = t.closest<HTMLButtonElement>('button[data-gise]');
      if (g) { a.setGise(Number(g.dataset.gise)); this.onSpeak(GISE_METIN.kademeIpucu[Number(g.dataset.gise)], true); return; }
      const al = t.closest<HTMLElement>('[data-kredi-al]')?.dataset.krediAl as KrediId | undefined;
      if (al) {
        const red = a.kredi().red[al], neden = this.budget?.b.neden;
        if (red) this.onSpeak(`${KREDI_METIN.red[red]}${red === 'eksi' && neden ? ` ${BUTCE_NEDEN.soz[neden]}` : ''}`, true);
        else a.krediAl(al); // haberi balonda okunur
        return;
      }
      if (t.closest('[data-kredi-ode]')) { if (a.kredi().aktif?.yeter) a.krediKapat(); else this.onSpeak(KREDI_METIN.yetmez, true); return; }
      if (t.closest('[data-kredi]')) {
        const e = a.ekonomi();
        if (e?.birikim && !e.basit) { this.ekoAcik = true; this.ekoSekme = 'birikim'; this.renderBudget(); this.budgetEl.querySelector('.ekredi')?.scrollIntoView({ block: 'nearest' }); this.onSpeak(a.kredi().aktif ? KREDI_METIN.surerken : EKONOMI_USTA_METIN.birikim.vade, true); return; } // SORULAR 255: tek kredi yeri
        this.krediAcik = !this.krediAcik;
        this.renderBudget();
        if (this.krediAcik) {
          this.budgetEl.querySelector('.vnereye.kredi')?.scrollIntoView({ block: 'nearest' });
          this.onSpeak(a.kredi().aktif ? KREDI_METIN.surerken : KREDI_METIN.aciklama, true);
        }
        return;
      }
      if (b) a.setTax(Number(b.dataset.tax));
      else if (t.closest('[data-rapor]')) {
        this.raporAcik = !this.raporAcik;
        if (this.raporAcik) this.vergiAcik = false;
        this.renderBudget();
        if (this.raporAcik) {
          this.budgetEl.querySelector('.vnereye.rapor')?.scrollIntoView({ block: 'start' });
          this.onSpeak(this.raporSon?.cumle || RAPOR_METIN.bos, true);
        }
      }
      else if ((e.target as HTMLElement).closest('[data-vergi]')) {
        if (!this.vergiAcik) this.raporAcik = false;
        this.vergiAcik = !this.vergiAcik;
        this.renderBudget();
        if (this.vergiAcik) this.onSpeak(this.vergiSpeech(), true);
      }
    });
    this.setTool('gez');
  }

  /** Not 131: 💡 Gerçek yeri düğmesi görünsün mü, açık mı. */
  setGercek(var_: boolean, acik: boolean): void {
    for (const el of this.root.querySelectorAll<HTMLElement>('.hbul.yer')) { el.hidden = !var_; el.classList.toggle('active', acik); }
  }

  private bulAnahtar = '';
  /** Not 92: "🔍 Kurduklarım": seçili hizmetten kaç tane var (0: gizli). Çekmece öğe seçilince kapandığı için ipucunun üstünde, telefonda kurma etiketinin içinde. Yalnızca değişince yazılır. */
  setBul(adet: number, sira: number): void {
    const key = `${adet}|${sira}`;
    if (key === this.bulAnahtar) return;
    this.bulAnahtar = key;
    for (const el of this.root.querySelectorAll<HTMLElement>('.hbul:not(.yer)')) {
      el.hidden = !adet;
      el.querySelector('b')!.textContent = sira ? `${sira}/${adet}` : String(adet);
    }
  }

  private decorBar!: HTMLElement;
  private decor: SusId = 'cicek';

  /** Seçim kartı (Gez aracıyla dokunulan süs ya da hizmet binası). null: kapat. */
  /** Not 119: ev, dükkân, fabrika kartı (null: kapat). Aynı içerik yeniden çizilmez. */
  showBina(b: BinaBilgi | null, boya = false): void {
    const el = this.root.querySelector<HTMLElement>('.bkart')!, E = BINA_KART.ekran;
    el.hidden = !b;
    if (!b) return;
    el.classList.toggle('boya', boya);
    // SORULAR 199: parçalar tek tek yuvarlanır, yazan toplam onların toplamıdır
    const z = b.kazanc, pay = z ? ([[E.isyeri, z.isyeri], [E.calisan, z.calisan], [E.alisveris, z.alisveris]] as [(n: number) => string, number][]).map(([f, n]) => [f, Math.round(n)] as const).filter((p) => p[1] > 0) : [];
    const html = `<span class="si">${b.ikon}</span><b>${b.ad}</b><span class="yl" aria-label="${b.seviye}">${'⭐'.repeat(b.seviye)}</span>`
      + `<button class="bb${boya ? ' on' : ''}" data-boya aria-label="${BINA_RENK_METIN.dugme}" aria-expanded="${boya}">🎨</button>`
      + `<button class="x" aria-label="${T.secim.kapat}">✖</button>`
      + (boya ? `<div class="br">${BINA_RENK.map((r, k) => `<button data-renk="${k + 1}" class="${b.renk === k + 1 ? 'on' : ''}" style="background:${r.renk}" aria-label="${r.ad}"></button>`).join('')}<button data-renk="0" class="kendi${b.renk ? '' : ' on'}" aria-label="${BINA_RENK_METIN.kendi}">↩️</button></div>` : '')
      + `<div class="bs">${b.bolge === 1 ? E.kisi(b.kisi) : E.is(b.kisi) + (z && z.dolu < b.kisi ? E.dolu(z.dolu) : '')}</div>`
      + (z ? `<div class="bk"><strong>${E.kazanc(pay.reduce((t, p) => t + p[1], 0))}</strong><small>${pay.map(([f, n]) => f(n)).join(' + ')}</small>${z.neden ? `<small class="bn">${BINA_KART.kazancSoz[z.neden]}</small>` : ''}</div>` : '')
      + (b.sonra !== null ? `<div class="bg"><span>${E.sonra(b.bolge, b.sonra)}</span>${b.gerek.map((g) => `<i class="${g.tamam ? 'ok' : 'yok'}">${(g.ne === 'paket' ? IHTIYAC_ACIKLAMA.paketAz : IHTIYAC_ACIKLAMA[g.ne]).split(' ')[0]}<sup>${g.tamam ? '✓' : '!'}</sup></i>`).join('')}</div>` : '')
      + (b.durum === 'eksik' ? '' : `<small class="bd">${BINA_KART.soz[b.durum]}</small>`);
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
  }

  /** Açık seçim kartının bilgi satırını yerinde tazeler. */
  secimSatir(yazi?: string): void {
    const s = this.root.querySelector<HTMLElement>('.selcard .sdepo')!;
    if (s.hidden === !yazi && s.textContent === (yazi ?? '')) return;
    s.hidden = !yazi; s.textContent = yazi ?? '';
  }

  showSelection(sel: { sabit?: boolean; tatbikat?: boolean; ikon: string; ad: string; calisan?: number; kargo?: { n: number; durum: string }; depo?: string; tasiyor?: boolean; bul?: { sira: number; adet: number }; koy?: KoyBilgi | null; takim?: TakimBilgi | null; uzay?: UzayBilgi | RampaBilgi | null } | null): void {
    const el = this.root.querySelector<HTMLElement>('.selcard')!;
    el.hidden = !sel;
    if (!sel) return;
    el.querySelector('.si')!.textContent = sel.ikon;
    el.querySelector('b')!.textContent = sel.ad;
    el.classList.toggle('tasiyor', !!sel.tasiyor);
    el.querySelectorAll<HTMLElement>('[data-a="rotateSel"], [data-a="moveSel"]').forEach((d) => { d.hidden = !!sel.sabit; }); // göllü baraj dönmez, taşınmaz
    el.querySelector<HTMLElement>('.tatb')!.hidden = !sel.tatbikat || !!sel.tasiyor;
    const sc = el.querySelector<HTMLElement>('.sc')!;
    sc.hidden = !sel.calisan || !!sel.tasiyor;
    sc.textContent = `👷 ${sel.calisan ?? 0}`; // Not 119: kaç kişi çalışıyor
    const bul = el.querySelector<HTMLElement>('.bul')!;
    bul.hidden = !sel.bul || sel.bul.adet < 2;
    if (sel.bul) bul.querySelector('small')!.textContent = `${sel.bul.sira}/${sel.bul.adet}`;
    const sd = el.querySelector<HTMLElement>('.sdepo')!;
    sd.hidden = !sel.depo || !!sel.tasiyor;
    sd.textContent = sel.depo ?? '';
    this.koyKart(sel.koy ?? null);
    this.takimKart(sel.takim ?? null);
    this.uzayKart(sel.uzay ?? null);
    // Kargo deposu (Not 37): kamyonet sayısı ➖ n ➕ ve durum satırı
    const k = el.querySelector<HTMLElement>('.kgo')!;
    k.hidden = !sel.kargo;
    if (!sel.kargo) return;
    k.querySelector('.kn')!.textContent = `🚚 ${sel.kargo.n}`;
    k.querySelector('.kd')!.textContent = sel.kargo.durum;
    k.querySelector<HTMLButtonElement>('[data-kamyonet="-1"]')!.disabled = sel.kargo.n <= KARGO.enAz;
    k.querySelector<HTMLButtonElement>('[data-kamyonet="1"]')!.disabled = sel.kargo.n >= KARGO.enCok;
  }

  /** Tören sürerken saat tam 09:05 gösterir (saat normalde çeyrek adımlıdır). */
  anmaSaat(): void { this.clockTime.textContent = ANMA_EKRAN.saat; }
  /** 10 Kasım yazısı (null: gizle). Üst şeridin sağında yer yoksa altına, sağ düğmelerin soluna iner. */
  anma(durus: boolean | null): void {
    const el = this.root.querySelector<HTMLElement>('.anma')!;
    el.hidden = durus === null;
    if (durus === null) return;
    const h = `<b>${ANMA_EKRAN.yil}</b>${durus ? `<small>${ANMA_EKRAN.durus}</small>` : ''}`;
    if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; el.setAttribute('aria-label', ANMA_EKRAN.etiket); }
    const s = this.root.querySelector('.stats')!.getBoundingClientRect(), c = this.root.querySelector('.controls')!.getBoundingClientRect(), W = innerWidth;
    const yanda = W - s.right > el.offsetWidth + 28;
    el.style.top = `${Math.round(yanda ? s.top : s.bottom + 8)}px`;
    el.style.right = `${Math.round(c.top > (yanda ? s.top : s.bottom + 8) + el.offsetHeight ? 12 : W - c.left + 10)}px`;
  }

  /** Kalkışın geri sayımı (null: gizle). */
  geriSayim(metin: string | null): void {
    const el = this.root.querySelector<HTMLElement>('.gsayim')!;
    el.hidden = metin === null;
    if (metin === null || el.dataset.h === metin) return;
    el.dataset.h = metin;
    el.innerHTML = `<b class="${metin.length > 1 ? 'uzun' : ''}">${metin}</b>`; // yeni öğe: canlandırma baştan başlar
  }

  /** SORULAR 207: teknoloji merkezinin uydu bölümü (null: gizle). */
  uzayKart(g: UzayBilgi | RampaBilgi | null): void {
    const el = this.root.querySelector<HTMLElement>('.selcard:not(.bkart)')!, k = el.querySelector<HTMLElement>('.uzayk')!;
    el.classList.toggle('uzay', !!g);
    k.hidden = !g;
    if (!g) return;
    const gotur = this.yardim === 'arcade' ? YARDIM_METIN.gotur : null, html = 'rampa' in g ? rampaHtml(g, gotur) : uzayHtml(g, gotur);
    if (k.dataset.h !== html) { k.dataset.h = html; k.innerHTML = html; }
  }

  /** SORULAR 203: spor tesisinin takım bölümü (null: gizle). `adSec`: ad listesi açık. */
  takimKart(g: TakimBilgi | null, adSec = false): void {
    const el = this.root.querySelector<HTMLElement>('.selcard:not(.bkart)')!, k = el.querySelector<HTMLElement>('.takimk')!, E = TAKIM_KART;
    el.classList.toggle('takim', !!g);
    k.hidden = !g;
    if (!g) return;
    const S = SPORLAR[g.spor], sart = (ok: boolean, ikon: string, ad: string) => `<i class="${ok ? 'ok' : 'yok'}">${ikon} <small>${ad}</small> ${ok ? '✓' : '!'}</i>`;
    const bas = `<strong>${S.ikon} ${g.ad ?? E.ad[g.spor]}</strong>`;
    // Beş yıldızlıya ya da maç yapamayana destek gerekmez
    const destek = g.destek ? `<button data-takim="destek" class="tds on">${E.desteklendi}</button>`
      : g.yildiz < 5 && g.macBuAy !== null ? `<button data-takim="destek" class="tds">${E.destek(this.economy ? TAKIM_DESTEK.bedel : 0)}</button>` : '';
    const html = (g.ad && !adSec ? '' : bas)
      + (g.ad ? (adSec ? `<div class="kp">${TAKIM_ADLARI.map((ad, i) => `<button data-takim="ad" data-no="${i + 1}" class="${g.adNo === i + 1 ? 'on' : ''}" ${g.dolu.includes(i + 1) ? 'disabled' : ''}>${ad}</button>`).join('')}</div>`
        : `<div class="tsat">${bas}<button data-takim="ad" class="tad" aria-label="${E.adDegis}">✏️</button>${destek}</div>`
          + `<div class="kp"><i class="yildiz">${E.yildiz(g.yildiz)}</i><i class="yildiz" title="${E.kupaYoluAd(S.mac.kupa)}">${E.kupaYolu(g.yil, S.mac.kupa)}</i>${GUC_SIRASI.map((x) => sart(!g.eksik.includes(x), ...E.guc[x])).join('')}</div>`
          + `<span class="tay tson">${g.son.length ? `${E.son}: ${g.son.map((x) => E.sonuc[x]).join(' ')}` : E.macYok}${g.macBuAy === null ? '' : ` · ${g.taraftar ? E.taraftar(g.taraftar) : E.siradaki(g.macBuAy)}`}</span>`
          + `<div class="tne">${g.ogut}</div>`
          + (gucAraci(g) && this.yardim === 'arcade' ? `<button data-takim="git" class="tgit">${YARDIM_METIN.gotur}</button>` : ''))
      : `<div class="kp">${sart(g.tesis, hizmetIkon(S.tesis, this.cag), E.tesis)}${sart(g.sporcu, '👪', E.sporcu(g.kisi, g.gereken))}${sart(g.okul, S.okul ? '🎒' : '🏫', S.okul ? E.lise : E.okul)}</div>`
        + `<div class="tbar"><i style="width:${Math.round(g.ilerleme * 100)}%"></i></div><span class="tay">${E.calisma(g.ay, g.hedef)}</span>`
        + `<div class="tne">${g.engel ? TAKIM_METIN.engel[g.engel] : TAKIM_METIN.calisiyor}</div>`
        + (g.engel && g.engel !== 'kis' && this.yardim === 'arcade' ? `<button data-takim="git" class="tgit">${YARDIM_METIN.gotur}</button>` : ''));
    if (k.dataset.h !== html) { k.dataset.h = html; k.innerHTML = html; }
  }

  /** Muhtarlık kartının köy bölümü (null: gizle). Aynı içerik yeniden çizilmez. */
  koyKart(g: KoyBilgi | null, sonuc: KasabaSonuc | null = null): void {
    const el = this.root.querySelector<HTMLElement>('.selcard:not(.bkart)')!, k = el.querySelector<HTMLElement>('.koyk')!;
    el.classList.toggle('koy', !!g);
    el.classList.toggle('kasabasor', !!g && !!sonuc);
    k.hidden = !g;
    el.querySelector<HTMLElement>('.koyum')!.hidden = !g;
    if (!g) return;
    const E = KOY_KART, isaret = { var: '✓', yolsuz: '🛣️', kilitli: '🔒', yok: '!' };
    const parca = [E.kisi(g.kisi), ...g.tarim.map((t) => `${hizmetIkon(t.id, this.cag)} ${t.adet}`), ...(g.ambar === null ? [] : [`${hizmetIkon('ambar', this.cag)} ${E.ambar[g.ambar]}`])];
    const ad = (id: HizmetId) => `${hizmetIkon(id, this.cag)} ${KOY_HIZMET_AD[id] ?? hizmetAd(id, this.cag)}`;
    const html = sonuc ? `<strong>${E.kasabaSor}</strong><ul>${[E.kasabaEv, E.kasabaMuhtar,
      ...(sonuc.tarim.length ? [E.kasabaTarim(sonuc.tarim.map((t) => `${hizmetIkon(t.id, this.cag)} ${t.adet}`).join(' · '))] : []),
      ...(sonuc.kopuk.length ? [E.kasabaKopuk(sonuc.kopuk.map(ad).join(', '))] : []),
      ...(sonuc.odul ? [E.kasabaOdul] : [])].map((x) => `<li>${x}</li>`).join('')}</ul>
      <div class="kd2"><button data-kasaba="kalsin" class="kal">${E.kalsin}</button><button data-kasaba="yap">${E.yap}</button></div>`
      : `<div class="kp">${parca.map((x) => `<span>${x}</span>`).join('')}</div><small>${g.tamam ? `${E.tamam}<br>${E.verim(Math.round((KOY.tamamVerim - 1) * 100))}` : E.ihtiyac}</small>`
      + `<div class="ki">${g.ihtiyac.map((x) => {
        const ad = (x.durum !== 'var' || x.bina) && KOY_HIZMET_AD[x.id] || hizmetAd(x.id, this.cag); // şehirdeki yetişiyorsa şehirdeki adı
        return `<button data-koy="${x.id}" class="${x.oneri ? 'oneri' : x.durum}">${hizmetIkon(x.id, this.cag)} <small>${ad}</small><i>${x.oneri ? '+' : isaret[x.durum]}</i></button>`;
      }).join('')}</div><button data-kasaba="sor" class="kasabasec">${E.kasaba}</button>`;
    if (k.dataset.h !== html) { k.dataset.h = html; k.innerHTML = html; }
  }

  /** Süs çubuğunun grubu: telefonda sekme, bilgisayarda hepsi başlıkla görünür. */
  private susSekme(k: number): void {
    const bar = this.root.querySelector<HTMLElement>('.decorbar')!;
    bar.querySelectorAll<HTMLElement>('[data-dgrup]').forEach((t) => t.classList.toggle('active', Number(t.dataset.dgrup) === k));
    bar.querySelectorAll<HTMLElement>('.gogeler [data-hg]').forEach((b) => b.classList.toggle('gdisi', Number(b.dataset.hg) !== k));
    bar.querySelector<HTMLElement>('.gogeler')!.scrollLeft = 0;
  }

  setDecor(id: SusId): void {
    const g = hizmetGrubu(SUS_GRUPLARI, id);
    if (g >= 0 && (id !== this.decor || this.decorIlk)) this.susSekme(g);
    this.decorIlk = false;
    this.decor = id;
    this.root.querySelectorAll<HTMLButtonElement>('button[data-decor]').forEach((b) => b.classList.toggle('active', b.dataset.decor === id));
    // Boyut seçici yalnızca çiçek ve süs ağacında
    this.root.querySelector<HTMLElement>('.dsizes')!.hidden = !SUSLAR[id].obek;
    this.setTool(this.tool);
  }

  private decorIlk = true;
  private decorSize = 0;
  setDecorSize(k: number): void {
    this.decorSize = k;
    this.root.querySelectorAll<HTMLButtonElement>('button[data-dsize]').forEach((b) => b.classList.toggle('active', Number(b.dataset.dsize) === k));
    this.setTool(this.tool);
  }

  private moneyEl: HTMLButtonElement;
  private budgetEl: HTMLElement;
  private budget: { money: number; tax: number; b: ButceGun } | null = null;

  /** Simülasyon modu: para göstergesi ve fiyatlar; serbest modda gizli. */
  private economy = false;
  /** Kilitli şeyin açılacağı nüfus (0: açık). main doldurur. */
  lockOf: (kind: 'hizmet' | 'yol' | 'kavsak' | 'ray', id: HizmetId | number) => number = () => 0;
  /** Not 107: hazır kavşak parçaları Ulaşım Akademisi trafik dersinden sonra açılır. */
  akademiKilit: (id: AkademiId) => boolean = () => true;

  /** Kilit simgelerini güncelle (nüfus değişince). */
  private cag: Cag = 'gunumuz';
  /** Şehrin çağı: hizmet düğmelerinin adı ve simgesi ona göre; o çağda olmayanlar gizlenir. */
  setCag(cag: Cag, map?: MapType, yas?: Yas): void {
    this.root.querySelectorAll<HTMLButtonElement>('button[data-kopru]').forEach((b) => { b.hidden = !KOPRU_TUR[Number(b.dataset.kopru) as KopruTur].caglar.includes(cag); });
    this.root.querySelectorAll<HTMLButtonElement>('button[data-road="12"]').forEach((b) => { b.hidden = !YAYA_UST.caglar.includes(cag); });
    // Akıllı ışık ve dersi yalnızca günümüzde
    this.root.querySelectorAll<HTMLButtonElement>('button[data-junction="5"], button[data-akademi="sinyal"]').forEach((b) => { b.hidden = cag === '1900' || cag === '1950'; });
    this.cag = cag;
    // Süs grupları: öğesi görünmeyen grup gizlenir; tek grup kalınca sekme de başlık da yok (eski düzen)
    const bar = this.root.querySelector<HTMLElement>('.decorbar')!;
    bar.querySelectorAll<HTMLButtonElement>('[data-decor]').forEach((b) => { b.hidden = !susVar(b.dataset.decor as SusId, map, yas, cag); });
    const say = SUS_GRUPLARI.map((x) => x.idler.filter((id) => susVar(id, map, yas, cag)).length), cok = say.filter(Boolean).length > 1;
    say.forEach((n, k) => {
      const t = bar.querySelector<HTMLElement>(`[data-dgrup="${k}"]`)!;
      t.hidden = !n; t.querySelector('i')!.textContent = String(n);
      const h = bar.querySelector<HTMLElement>(`h5[data-hg="${k}"]`);
      if (h) h.hidden = !n;
    });
    bar.classList.toggle('sekmeli', cok);
    if (!cok) this.susSekme(0);
    this.serviceBtns.forEach((b) => {
      const id = b.dataset.service as HizmetId;
      b.hidden = !hizmetVar(id, cag, map);
      b.querySelector('span')!.textContent = hizmetIkon(id, cag);
      b.querySelector('.sad')!.textContent = hizmetAd(id, cag);
    });
    // Bütün düğmeleri gizli grubun başlığı da gizlenir (İstanbul grubu yalnızca İstanbul haritasında).
    this.root.querySelectorAll<HTMLElement>('.servicebar h5').forEach((h) => {
      let el = h.nextElementSibling as HTMLElement | null, gor = false;
      while (el && el.tagName !== 'H5') { if (!el.hidden) gor = true; el = el.nextElementSibling as HTMLElement | null; }
      h.hidden = !gor;
    });
    // Telefon sekmeleri: boş grubun sekmesi gizlenir, köşede görünen bina sayısı
    const gorunur = HIZMET_GRUPLARI.map((_, k) => {
      const n = this.serviceBtns.filter((b) => Number(b.dataset.hg) === k && !b.hidden).length;
      const t = this.serviceBar.querySelector<HTMLElement>(`[data-hgrup="${k}"]`)!;
      t.hidden = n === 0; t.querySelector('i')!.textContent = String(n);
      return n > 0;
    });
    this.hizmetSekme(gorunurGrup(this.hGrup, gorunur));
    this.missionKey = '';
  }

  refreshLocks(): void {
    const mark = (b: HTMLButtonElement, n: number) => {
      b.classList.toggle('locked', n > 0);
      let tag = b.querySelector<HTMLElement>('.lock');
      if (n > 0 && !tag) { tag = document.createElement('small'); tag.className = 'lock'; b.appendChild(tag); }
      if (tag) { tag.hidden = n === 0; tag.textContent = `🔒 ${n}`; }
    };
    this.serviceBtns.forEach((b) => mark(b, this.lockOf('hizmet', b.dataset.service as HizmetId)));
    this.roadBtns.forEach((b) => mark(b, this.lockOf('yol', Number(b.dataset.road))));
    this.junctionBtns.forEach((b) => mark(b, this.lockOf('kavsak', Number(b.dataset.junction))));
    this.railBtns.forEach((b) => mark(b, Number(b.dataset.rail) !== 4 ? this.lockOf('ray', Number(b.dataset.rail)) : 0));
    this.root.querySelectorAll<HTMLButtonElement>('button[data-parca], button[data-junction="5"]').forEach((b) => {
      if (b.dataset.parca && Number(b.dataset.parca) < 3) return;
      const ak = this.akademiKilit(b.dataset.parca ? 'trafik' : 'sinyal');
      b.classList.toggle('locked', ak);
      let tag = b.querySelector<HTMLElement>('.lock');
      if (ak && !tag) { tag = document.createElement('small'); tag.className = 'lock'; b.appendChild(tag); }
      if (tag) { tag.hidden = !ak; tag.textContent = '🔒 🎓'; }
    });
    this.setTool(this.tool);
  }
  setEconomy(on: boolean): void {
    this.economy = on;
    // Not 78: serbest modda gösterge gizlenmez: "🎨 Serbest" yazar, dokununca açıklar
    this.moneyEl.hidden = false;
    this.moneyEl.classList.toggle('serbest', !on);
    if (!on) { this.moneyEl.querySelector('b')!.textContent = '🎨'; const sm = this.moneyEl.querySelector('small')!; sm.textContent = MOD_METIN.kisa; sm.className = ''; this.moneyEl.classList.remove('low'); }
    this.setTool(this.tool);
    this.budgetEl.hidden = true;
    this.budgetHtml = '';
    this.root.querySelectorAll<HTMLElement>('.servicebar .price, .decorbar .price, .railbar .price').forEach((p) => { p.hidden = !on; });
  }

  setMoney(money: number, tax: number, b: ButceGun): void {
    const f = (n: number) => Math.round(n).toLocaleString('tr-TR');
    this.moneyEl.querySelector('b')!.textContent = `🪙 ${f(money)}`;
    const net = b.gelir - b.gider;
    const sm = this.moneyEl.querySelector('small')!;
    sm.textContent = `${net >= 0 ? '+' : '−'}${f(Math.abs(net))} / ${T.butce.gunluk.toLowerCase()}`;
    sm.className = net >= 0 ? 'up' : 'down';
    this.moneyEl.classList.toggle('low', money < 500);
    this.budget = { money, tax, b };
    if (!this.budgetEl.hidden) this.renderBudget();
  }

  private renderBudget(): void {
    if (!this.budget || this.modOnay) return; // geçiş onayı açıkken kart yenilenip onayı silmesin
    const { tax, b } = this.budget, B = T.butce, eko = this.a.ekonomi();
    this.budgetEl.classList.toggle('ekoda', this.ekoAcik && !!eko);
    if (this.ekoAcik && eko) {
      const html = `<button class="x" aria-label="${T.secim.kapat}">✖</button>${ekonomiHtml(eko, this.ekoTerim, this.ekoSekme, this.krediSecim, this.tesvikSecim)}`;
      if (html !== this.budgetHtml) { this.budgetHtml = html; this.budgetEl.innerHTML = html; }
      return;
    }
    const f = (n: number) => Math.round(n).toLocaleString('tr-TR');
    const kredi = this.a.kredi(), taksit = kredi.aktif?.taksit ?? 0;
    const net = b.gelir - b.gider - taksit;
    const html = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${B.baslik} <small>(${B.gunluk.toLowerCase()})</small></h4>${this.kumbaraHtml(b.gelir, b.gider + taksit)}<table>
      ${(['calisan', 'isyeri', 'alisveris'] as const).map((k) => `<tr><td>${KALEMLER[k].ikon} ${KALEMLER[k].ad}</td><td>${f(b[k] + (k === 'isyeri' && b.depo >= 1 ? b.depo : 0))}</td></tr>${k === 'isyeri' && b.depo >= 1 ? `<tr class="depo"><td>${KAYNAK_KART.butce}</td><td>−${f(b.depo)}</td></tr>` : ''}`).join('')}
      ${b.disSatis >= 1 ? `<tr><td>${KALEMLER.disSatis.ikon} ${KALEMLER.disSatis.ad}</td><td>${f(b.disSatis)}</td></tr>` : ''}
      ${b.devlet >= 1 ? `<tr><td>${KALEMLER.devlet.ikon} ${KALEMLER.devlet.ad}</td><td>${f(b.devlet)}</td></tr>` : ''}
      ${b.turizm ? `<tr><td>➕ ${B.turizm}</td><td>${f(b.turizm)}</td></tr>` : ''}
      ${b.kargo ? `<tr><td>➕ ${B.kargo}</td><td>${f(b.kargo)}</td></tr>` : ''}
      ${b.gemi ? `<tr><td>🚢 ${GEMI_METIN.butce}</td><td>${f(b.gemi)}</td></tr>` : ''}
      ${b.ucus ? `<tr><td>✈️ ${HAVALIMANI_METIN.butce}</td><td>${f(b.ucus)}</td></tr>` : ''}
      ${b.pazar ? `<tr><td>${KALEMLER.pazar.ikon} ${KALEMLER.pazar.ad}</td><td>${f(b.pazar)}</td></tr>` : ''}
      ${b.takim ? `<tr><td>${KALEMLER.takim.ikon} ${KALEMLER.takim.ad}</td><td>${f(b.takim)}</td></tr>` : ''}
      ${b.gise ? `<tr><td>🎫 ${GISE_METIN.butce}</td><td>${f(b.gise)}</td></tr>` : ''}
      <tr><td>➖ ${B.bakim}</td><td>${f(b.bakim)}</td></tr>
      ${b.indirim >= 1 ? `<tr class="indirim"><td>${KALEMLER.indirim.ikon} ${KALEMLER.indirim.ad}</td><td>−${f(b.indirim)}</td></tr>` : ''}
      <tr><td>➖ ${B.yol}</td><td>${f(b.yol)}</td></tr>
      ${b.ithalat >= 1 ? `<tr><td>${KALEMLER.ithalat.ikon} ${KALEMLER.ithalat.ad}</td><td>${f(b.ithalat)}</td></tr>` : ''}
      ${b.tesvik >= 1 ? `<tr><td>${KALEMLER.tesvik.ikon} ${KALEMLER.tesvik.ad}</td><td>${f(b.tesvik)}</td></tr>` : ''}
      ${b.yardim >= 1 ? `<tr><td>${KALEMLER.yardim.ikon} ${KALEMLER.yardim.ad}</td><td>${f(b.yardim)}</td></tr>` : ''}
      ${b.yenileme >= 1 ? `<tr><td>${KALEMLER.yenileme.ikon} ${KALEMLER.yenileme.ad}</td><td>${f(b.yenileme)}</td></tr>` : ''}
      ${b.otobus ? `<tr><td>➖ ${KALEMLER.otobus.ad}</td><td>${f(b.otobus)}</td></tr>` : ''}
      ${taksit ? `<tr><td>🏦 ${KREDI_METIN.taksitSatir}</td><td>${f(taksit)}</td></tr>` : ''}
      <tr class="sum"><td>${B.net}</td><td style="color:${net >= 0 ? '#2f9e5a' : '#d64532'}">${net >= 0 ? '+' : '−'}${f(Math.abs(net))}</td></tr></table>
      ${b.neden ? `<p class="bneden"><b>${BUTCE_NEDEN.baslik}</b> ${BUTCE_NEDEN.soz[b.neden]}</p>` : b.indirim >= 1 ? `<p class="bneden iyi">${KALEMLER.indirim.ikon} ${BUTCE_NEDEN.indirimSoz}</p>` : ''}
      ${eko ? `<button class="vergi ekodugme" data-eko>${EKONOMI_USTA_KART.dugme}</button>` : ''}
      <div class="taxes">${[0, 1, 2].map((k) => `<button data-tax="${k}" class="${k === tax ? 'active' : ''}">${B.kademe[k]}</button>`).join('')}</div>
      <p>${B.vergiDuzey}: ${B.kademeIpucu[tax]}</p>
      ${(b.giseKademe ?? -1) >= 0 ? `<h5>🎫 ${GISE_METIN.baslik}</h5><div class="taxes">${GISE_METIN.kademe.map((ad, k) => `<button data-gise="${k}" class="${k === b.giseKademe ? 'active' : ''}">${ad}</button>`).join('')}</div><p>${GISE_METIN.kademeIpucu[b.giseKademe!]}</p>` : ''}
      <button class="vergi ${this.krediAcik ? 'active' : ''}" data-kredi>${KREDI_METIN.dugme}</button>${this.krediAcik ? this.krediHtml(kredi) : ''}
      <button class="vergi rapor ${this.raporAcik ? 'active' : ''} ${this.raporYeni ? 'yeni' : ''}" data-rapor>${RAPOR_METIN.dugme}</button>${this.raporAcik ? this.raporHtml() : ''}
      <button class="vergi ${this.vergiAcik ? 'active' : ''}" data-vergi>${VERGI_METIN.dugme}</button>${this.vergiAcik ? this.vergiHtml() : ''}
      <button class="vergi" data-mod="sor">${MOD_METIN.serbestDugme}</button>`;
    // Yalnızca değişince yeniden çiz: aksi hâlde düğmeler tıklama sırasında yenilenir, dokunuş kaçar.
    if (html !== this.budgetHtml) { this.budgetHtml = html; this.budgetEl.innerHTML = html; }
  }
  /** Yaşayan şehir E: gelen ve giden para iki kavanozda (SVG); yükseklikler göreli, sayı yok. */
  private kumbaraHtml(gelir: number, gider: number): string {
    const k = kumbara(gelir, gider), M = KUMBARA_METIN;
    const kavanoz = (dolu: number, renk: string, ad: string, ikon: string) => {
      const h = Math.round(dolu * 46);
      const paralar = Array.from({ length: Math.max(0, Math.floor(h / 8)) }, (_, n) => `<ellipse cx="${22 + (n % 2 ? 3 : -3)}" cy="${60 - n * 8}" rx="9" ry="3.2" fill="#ffd166" stroke="#c9952b" stroke-width="1"/>`).join('');
      return `<figure><svg viewBox="0 0 44 72" width="52" height="84" aria-hidden="true">
        <rect x="4" y="14" width="36" height="54" rx="9" fill="#eef6fa" stroke="#9cc3d6" stroke-width="2"/>
        <rect x="6" y="${66 - h}" width="32" height="${h}" rx="7" fill="${renk}" opacity=".35"/>${paralar}
        <rect x="9" y="6" width="26" height="9" rx="3" fill="#9cc3d6"/></svg><figcaption>${ikon} ${ad}</figcaption></figure>`;
    };
    const LIRA = '<i class="lira" aria-hidden="true">₺</i>'; // SORULAR 209
    return `<div class="kumbara ${k.durum}">${kavanoz(k.gelen, '#4caf50', M.gelen, '➕')}<span class="ok">${k.durum === 'doluyor' ? LIRA + '⬆️' : k.durum === 'bosaliyor' ? LIRA + '⬇️' : LIRA}</span>${kavanoz(k.giden, '#e76f51', M.giden, '➖')}<p>${M[k.durum]}</p></div>`;
  }
  private ekoAcik = false;
  private ekoTerim = false;
  private ekoSekme: EkoSekme = 'durum';
  private tesvikSecim: TesvikSecim = { s: 2, a: 0 };
  private krediSecim: KrediSecim = { t: 0, v: 1 };
  private krediAcik = false;
  /** Kredi bölümü: süren kredide taksit noktaları, yoksa iki seçenek ve verilmiyorsa nedeni. */
  private krediHtml(k: KrediGorunum): string {
    const f = (n: number) => n.toLocaleString('tr-TR'), M = KREDI_METIN;
    if (k.aktif) {
      const t = k.aktif, biten = t.ay - k.aktif.kalan;
      return `<div class="vnereye kredi"><div class="ksec"><b>${t.ikon} ${t.ad}</b>
        <div class="knokta" aria-hidden="true">${Array.from({ length: t.ay }, (_, n) => `<i class="${n < biten ? 'on' : ''}"></i>`).join('')}</div>
        <p>${M.kaldi(biten, k.aktif.kalan)}</p>
        <button data-kredi-ode class="${k.aktif.yeter ? '' : 'kapali'}">${M.ode} (${f(k.aktif.ana)} 🪙)</button></div></div>`;
    }
    return `<div class="vnereye kredi"><p>${M.aciklama}</p>${(Object.keys(KREDI.tur) as KrediId[]).map((id) => {
      const t = KREDI.tur[id], red = k.red[id], top = t.taksit * t.ay;
      const satir = (ad: string, tutar: string) => `<div class="ksatir"><span>${ad}</span><em>${tutar} 🪙</em></div>`;
      return `<div class="ksec"><b>${t.ikon} ${t.ad}</b>${satir(M.alinan, `+${f(t.tutar)}`)}${satir(M.aylik(t.ay), `−${f(t.taksit)}`)}${satir(M.toplam, f(top))}${satir(`💛 ${M.pay}`, f(top - t.tutar))}
        ${red ? `<p class="kred">${M.red[red]}</p>` : ''}<button data-kredi-al="${id}" class="${red ? 'kapali' : ''}">${red === 'nufus' ? M.nufusKilit(t.nufus) : red ? `🔒 ${M.al}` : M.al}</button></div>`;
    }).join('')}</div>`;
  }
  private budgetHtml = '';
  private vergiAcik = false;
  private raporAcik = false;
  private raporYeni = false;
  private raporSon: RaporGorunum | null = null;

  /** Not 142: ay dönünce 📊 noktası (bütçe göstergesinde ve rapor düğmesinde). */
  setRaporYeni(on: boolean): void {
    if (on === this.raporYeni) return;
    this.raporYeni = on;
    this.moneyEl.classList.toggle('rapor-yeni', on);
    if (!this.budgetEl.hidden) this.renderBudget();
  }

  /** Aylık rapor: en büyük kalemler çubukla, son ayların kalanı sütunla, tek cümle. */
  private raporHtml(): string {
    const r = this.a.butceRapor(), M = RAPOR_METIN;
    this.raporSon = r;
    this.raporYeni = false;
    this.moneyEl.classList.remove('rapor-yeni');
    if (!r || !r.kalemler.length) return `<div class="vnereye rapor"><p>${M.bos}</p></div>`;
    const f = (n: number) => Math.round(n).toLocaleString('tr-TR');
    const enCok = Math.max(...r.kalemler.map((k) => k.tutar), 1);
    const satir = r.kalemler.map((k) => `<div class="rsatir"><span>${k.ikon}</span><small>${k.ad}</small><i><u style="width:${Math.max(4, Math.round((k.tutar / enCok) * 100))}%;background:${k.gider ? '#e76f51' : '#4caf50'}"></u></i><em>${k.gider ? '−' : '+'}${f(k.tutar)}</em></div>`).join('');
    // Sütunlar: sıfır çizgisi ortada değil, eksi varsa altta pay bırakılır
    const W = 248, Hh = 70, n = r.son.length, bw = n ? Math.min(18, (W - 4) / n - 3) : 0;
    const ust = Math.max(1, ...r.son.map((s) => s.net)), alt = Math.max(0, ...r.son.map((s) => -s.net));
    const sifir = Math.round(Hh * (ust / (ust + alt)));
    const sut = r.son.map((s, i) => {
      const x = 2 + i * ((W - 4) / Math.max(n, 1)), h = Math.max(2, Math.round((Math.abs(s.net) / (ust + alt)) * Hh));
      const y = s.net >= 0 ? sifir - h : sifir;
      return `<rect x="${x.toFixed(1)}" y="${y}" width="${bw.toFixed(1)}" height="${h}" rx="3" fill="${s.net >= 0 ? '#4caf50' : '#e76f51'}"/><text x="${(x + bw / 2).toFixed(1)}" y="${Hh + 12}" text-anchor="middle">${s.ad}</text>`;
    }).join('');
    const grafik = n ? `<h5>${M.son}</h5><svg class="rgrafik" viewBox="0 0 ${W} ${Hh + 16}" width="100%" aria-hidden="true"><line x1="0" x2="${W}" y1="${sifir}" y2="${sifir}" stroke="#cfe0ea"/>${sut}</svg><p class="rlejant">🟥 ${M.eksi} · 🟩 ${M.arti}</p>` : '';
    return `<div class="vnereye rapor"><b class="vcumle">📊 ${M.baslik}: ${r.ay}</b><p>${r.acik ? M.buAy : M.alt}</p><h5>${M.enCok}</h5>${satir}${grafik}<p class="rcumle">🌟 ${r.cumle}</p></div>`;
  }
  private modOnay = false;

  /** Not 78: serbest modda bütçe kartı yerine açıklama ve bütçeli oyuna geçiş. */
  private renderSerbest(): void {
    const M = MOD_METIN, dugme = this.economy ? M.serbestDugme : TUR_METIN.ol(turOf('simulasyon', this.yardim)!);
    this.budgetHtml = '';
    this.budgetEl.innerHTML = this.modOnay
      ? `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${dugme}</h4><p>${this.economy ? M.serbestOnay : M.onay}</p><div class="taxes"><button data-mod="evet">${M.evet}</button><button data-mod="vazgec">${M.vazgec}</button></div>`
      : `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${M.serbest}</h4><p>${M.aciklama}</p><button class="vergi" data-mod="sor">${dugme}</button>`;
  }

  /** Vergim nereye gidiyor (Not 56): kalem çubukları, en büyüğü cümleyle. */
  private vergiHtml(): string {
    const list = this.a.vergiNereye(), M = VERGI_METIN;
    if (!list.length) return `<div class="vnereye"><p>${M.bos}</p></div>`;
    const top = list[0];
    return `<div class="vnereye"><p>${M.ust}</p><b class="vcumle">${M.pay(Math.max(1, Math.round(top.pay * 10)), top.ikon, top.ad)}</b>`
      + list.map((v) => `<div class="vsatir"><span>${v.ikon}</span><small>${v.ad}</small><i><u style="width:${Math.max(3, Math.round(v.pay * 100))}%;background:${v.renk}"></u></i><em>%${Math.round(v.pay * 100)}</em></div>`).join('')
      + '</div>';
  }

  private vergiSpeech(): string {
    const list = this.a.vergiNereye();
    if (!list.length) return VERGI_METIN.bos;
    const t = list[0];
    return `${VERGI_METIN.ust} ${VERGI_METIN.paySoz} ${t.ad}.`;
  }

  private olayBtn!: HTMLButtonElement;
  /** Not 82: yardım bekleyen olay sayısı (0 ise düğme gizli). */
  setOlaylar(n: number): void {
    this.olayBtn.hidden = n === 0;
    this.olayBtn.querySelector('b')!.textContent = String(n);
  }

  private ocard!: HTMLElement;
  private oyBtn!: HTMLButtonElement;
  private oy: OyDurum | null = null;
  private oyKey = '';

  /** Mahalle oylaması (Not 56): düğme yalnızca oylama varken. main her yenilemede verir. */
  setOylama(d: OyDurum | null): void {
    this.oy = d;
    this.oyBtn.hidden = !d;
    this.oyBtn.classList.toggle('yeni', !!d && d.kazanan === undefined && d.cocuk === undefined);
    if (!d) { this.ocard.hidden = true; return; }
    if (!this.ocard.hidden) this.renderOy();
  }

  /**
   * Yapı (seçenekler, çocuğun oyu, kazanan) değişince baştan çizer; oylar ve süre yerinde güncellenir.
   * Aksi hâlde düğmeler dokunuş sırasında yenilenir, dokunuş kaçar.
   */
  private renderOy(): void {
    const d = this.oy, M = OYLAMA_METIN;
    if (!d) return;
    const key = JSON.stringify([d.secenek, d.cocuk, d.kazanan, d.gun, d.mahalle]);
    const top = Math.max(1, ...d.oy);
    if (key === this.oyKey && this.ocard.firstChild) {
      this.ocard.querySelectorAll<HTMLElement>('.osatir').forEach((el, k) => {
        el.querySelector<HTMLElement>('i u')!.style.width = `${Math.round((d.oy[k] / top) * 100)}%`;
        el.querySelector('em')!.textContent = M.oySayi(d.oy[k]);
      });
      const w = this.ocard.querySelector('.wait');
      if (w) w.textContent = M.sure(d.saat);
      return;
    }
    this.oyKey = key;
    const bitti = d.kazanan !== undefined;
    const satir = d.secenek.map((s, k) => {
      const kaz = bitti && d.kazanan === k;
      const btn = !bitti && d.cocuk === undefined ? `<button class="go" data-oy="${k}">${M.oyVer}</button>` : d.cocuk === k ? `<small class="oyum">${M.oyVerdin}</small>` : '';
      return `<div class="osatir ${kaz ? 'kazanan' : ''}"><span>${s.ikon}</span><b>${s.ad}</b><i><u style="width:${Math.round((d.oy[k] / top) * 100)}%"></u></i><em>${M.oySayi(d.oy[k])}</em>${btn}</div>`;
    }).join('');
    const alt = bitti ? `<p class="tip">${M.bekliyor(d.secenek[d.kazanan!].ikon, d.secenek[d.kazanan!].ad, d.gun)}</p>` : `<p class="wait">${M.sure(d.saat)}</p>`;
    this.ocard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${M.baslik}</h4>${d.mahalle ? `<p><b>${esc(OYLAMA_KART.soru(d.mahalle.ad))}</b></p><p class="oykim">${OYLAMA_KART.kim(d.mahalle.ev)}</p>` : `<p>${M.soru}</p>`}${satir}${alt}${d.mahalle ? `<p><button class="go" data-oyyer>${bitti ? OYLAMA_KART.kur : OYLAMA_KART.goster}</button></p>` : ''}<p class="ders">${M.ders}</p>`;
  }

  /** Oylama kartı açık mı (main haritada mahallenin çerçevesini yakar). */
  get oyKartAcik(): boolean { return !this.ocard.hidden; }

  private oySpeech(): string {
    const d = this.oy, M = OYLAMA_METIN;
    if (!d) return '';
    // Okunan hali sayısız (Not 83): her seçenek ayrı cümle, kendi ad kaydıyla
    if (d.kazanan !== undefined) return `${M.parca.kazanan}: ${d.secenek[d.kazanan].ad}. ${d.gun > 1 ? M.kurSoz.var : M.kurSoz.az}${d.mahalle ? `. ${M.cerceve}` : ''}`;
    return `${M.soru} ${d.secenek.map((s) => `${s.ad}.`).join(' ')} ${d.saat > 3 ? M.sureSoz.uzun : M.sureSoz.az}${d.mahalle ? `. ${M.yerSoz}` : ''}`;
  }

  private brushBtns: HTMLButtonElement[];
  private sizeBtns: HTMLButtonElement[];
  private editBar: HTMLElement;

  /** Harita atölyesi: kurma araçları ve şehir göstergeleri gizlenir, fırça çubuğu çıkar. */
  setEditing(on: boolean): void {

    this.root.classList.toggle('editing', on);
    this.editBar.hidden = !on;
    if (on) { this.roadBar.hidden = this.railBar.hidden = this.junctionBar.hidden = this.serviceBar.hidden = this.terraBar.hidden = this.decorBar.hidden = this.yikBar.hidden = this.zoneBar.hidden = this.arsaBar.hidden = true; }
    else this.setTool(this.tool);
  }

  setBrush(b: Brush | null): void {
    this.brushBtns.forEach((x) => x.classList.toggle('active', (x.dataset.brush || null) === b));
    this.hintEl.textContent = T.atolye.ipucu[b ?? 'gez'];
  }

  setBrushSize(k: number): void {
    this.sizeBtns.forEach((x) => x.classList.toggle('active', Number(x.dataset.size) === k));
  }

  private terraBar!: HTMLElement;
  private terraBrush: Brush = 'yukselt';

  /** Arazi aracının seçili fırçası ve boyutu. */
  setTerra(b: Brush, size: number): void {
    this.terraBrush = b;
    this.root.querySelectorAll<HTMLButtonElement>('button[data-tbrush]').forEach((x) => x.classList.toggle('active', x.dataset.tbrush === b));
    this.root.querySelectorAll<HTMLButtonElement>('button[data-tsize]').forEach((x) => x.classList.toggle('active', Number(x.dataset.tsize) === size));
    if (this.tool === 'arazi') this.setTool('arazi');
  }

  setUndo(can: boolean): void {
    this.root.querySelector<HTMLButtonElement>('.editbar .undo')!.disabled = !can;
  }

  /** Olaya ekip seçme kartı (Not 16). null: kapat. dogru: arcade'de yanlış seçimden sonra doğru düğme parlar. */
  private evCard!: HTMLElement;
  onTeam: (h: HizmetId) => void = () => {};
  showTeams(baslik: string | null, dogru?: HizmetId): void {
    this.evCard.hidden = baslik === null;
    if (baslik === null) return;
    this.evCard.querySelector('.ei')!.textContent = baslik;
    this.evCard.querySelectorAll<HTMLElement>('[data-ekip]').forEach((b) => b.classList.toggle('goster', !!dogru && this.yardim === 'arcade' && b.dataset.ekip === dogru));
  }

  /** Sol menü (Not 27): seçili grup, çekmece, grupta son kullanılan araç. */
  private drawer!: HTMLElement;
  /** Çocuk menü düğmesine basıp çekmeceyi açtı (👉 Götür değil) / çekmecede bir öğeye dokundu. */
  onMenu: (g: GrupId) => void = () => {};
  /** Gez düğmesine dokunuldu (SORULAR 206: fotoğraf seçenekleri). */
  onGez: (dugme: HTMLElement) => void = () => {};
  /** Fotoğraflar (main verir): albümün en üstündeki şerit. */
  fotoKaynak: () => readonly { id: number; veri: string }[] = () => [];
  onFoto: (id: number | 'cek') => void = () => {};
  onOge: () => void = () => {};
  /** Çekmecesi açık olan menü. */
  get acikMenu(): GrupId | null { return this.drawer.hidden ? null : grupOf(this.tool); }
  private grupBtns: HTMLButtonElement[] = [];
  private drawerOpen = false;
  private lastOf: Partial<Record<GrupId, ToolId>> = {};

  /** Çekmeceyi açık mı kapalı mı tutar (dışarıdan: Götür, atölye). */
  /** Üst bilgi kartları (Not 119): aynı anda biri açık olur, Esc kapatır. */
  /** Bütçe kartını aç (açıksa dokunma). */
  butceAc(): void { if (this.budgetEl.hidden) this.moneyEl.click(); }
  bilgiKartlari(): HTMLElement[] { return [this.budgetEl, this.dcard, this.rcard, this.scard, this.kcard, this.acard, this.gcard, this.ocard, this.ccard, this.krcard]; }

  openDrawer(on: boolean): void {
    this.drawerOpen = on;
    this.setTool(this.tool);
  }

  /** Gez aracına dön (Not 46: Esc, iki parmakla dokunma). Zaten Gez'deyse false. */
  goGez(): boolean {
    if (this.tool === 'gez' || this.root.classList.contains('editing')) return false;
    this.a.selectTool('gez');
    return true;
  }

  setTool(tool: ToolId): void {
    const once = this.tool;
    this.setToolIc(tool);
    this.kurmaEtiketi(tool !== once);
  }

  /** Not 88 2. parça: alt çubukta çekmece kapalıyken seçili öğe, fiyatı ve ✕ (Gez'e dön). */
  private etiketEl!: HTMLElement;
  private ipucuSaat = 0;
  private kurmaEtiketi(yeni = false): void {
    const r = this.root, alt = r.classList.contains('alt-cubuk');
    const on = alt && this.drawer.hidden && grupOf(this.tool) !== 'gez' && !r.classList.contains('editing');
    this.etiketEl.hidden = !on;
    if (alt && this.drawer.hidden === false && !this.ctl.kilit && this.ctl.acik) { this.ctl.acik = false; this.ctlSync(); }
    if (!on) { r.classList.remove('ipucu-sus'); return; }
    const arac = this.drawer.querySelector<HTMLElement>(`[data-tool="${this.tool}"]`);
    const alt2 = [...this.drawer.querySelectorAll<HTMLElement>('.roadbar:not([hidden]) button.active')]
      .find((b) => !b.closest('.sizes, .gsekme') && !b.dataset.size && !b.dataset.tsize);
    const ad = (b: HTMLElement | null | undefined) => b?.querySelector<HTMLElement>('small:not(.price):not(.lock)')?.textContent ?? '';
    const ikon = alt2?.querySelector('span')?.textContent || arac?.querySelector('span')?.textContent || '';
    const fiyat = fiyatParcasi(this.hintEl.textContent ?? '');
    const kilit = alt2?.classList.contains('locked') ? '🔒 ' : '';
    this.etiketEl.querySelector('.kad')!.innerHTML = `<span>${ikon}</span><b>${kilit}${ad(alt2) || ad(arac)}</b>${fiyat ? `<small>${fiyat}</small>` : ''}`;
    // İpucu seçimden sonra biraz görünür, sonra etiket yalnız kalır
    clearTimeout(this.ipucuSaat);
    if (yeni || !r.classList.contains('ipucu-sus')) {
      r.classList.remove('ipucu-sus');
      this.ipucuSaat = window.setTimeout(() => r.classList.add('ipucu-sus'), ETIKET_IPUCU_SURE);
    }
  }

  private setToolIc(tool: ToolId): void {
    const g = grupOf(tool);
    if (tool !== this.tool && g !== 'gez') this.drawerOpen = true;
    if (g === 'gez') this.drawerOpen = false;
    this.tool = tool;
    this.lastOf[g] = tool;
    this.grupBtns.forEach((b) => b.classList.toggle('active', b.dataset.grup === g));
    this.drawer.hidden = !this.drawerOpen || this.root.classList.contains('editing');
    this.drawer.dataset.g = g;
    this.root.classList.toggle('drawer-on', !this.drawer.hidden);
    this.toolBtns.forEach((b) => { b.hidden = b.dataset.g !== g || (b.dataset.tool === 'arsa' && !this.arsaVar); });
    const grup = GRUPLAR.find((x) => x.id === g)!, tek = grup.araclar.length < 2;
    this.drawer.querySelector<HTMLElement>('.dtools')!.hidden = tek;
    const dad = this.drawer.querySelector<HTMLElement>('.dad')!;
    dad.hidden = !tek; dad.textContent = `${grup.ikon} ${grup.ad}`;
    this.root.classList.toggle('kuruyor', g !== 'gez');
    this.toolBtns.forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    this.roadBar.hidden = tool !== 'yol';
    this.junctionBar.hidden = tool !== 'kavsak';
    this.railBar.hidden = tool !== 'ray';
    this.serviceBar.hidden = tool !== 'hizmet';
    this.terraBar.hidden = tool !== 'arazi';
    this.decorBar.hidden = tool !== 'sus';
    this.yikBar.hidden = tool !== 'yik';
    this.planBar.hidden = tool !== 'plan'; this.arsaBar.hidden = tool !== 'arsa';
    if (tool !== 'plan') this.pcard.hidden = true;
    if (tool === 'plan') { this.hintEl.textContent = this.planSilgi ? PLAN_METIN.silgiIpucu : T.ipucu.plan; return; }
    this.zoneBar.hidden = grupOf(tool) !== 'bolge' || tool === 'arsa';
    if (tool === 'arsa') { this.hintEl.textContent = this.arsaRed || T.ipucu.arsa; return; }
    if (grupOf(tool) === 'bolge') { this.hintEl.textContent = `${T.ipucu[tool]} · ${YOGUNLUK[this.yog].ipucu}`; return; }
    if (tool === 'yik') {
      this.hintEl.textContent = YIK_MODLARI[this.yik].ipucu + (this.economy ? ` · 🪙${EKONOMI.yikim} / kare` : '');
      return;
    }
    if (tool === 'ray') {
      const lk = this.rail !== 4 ? this.lockOf('ray', this.rail) : 0;
      const pr = !this.economy ? '' : this.rail < 4 ? ` · 🪙${RAYLAR[this.rail as 1].fiyat} / kare, durak 🪙${RAYLAR[this.rail as 1].istasyon}` : this.rail === 4 ? ` · ${[2, 1, 3].map((r) => `${RAYLAR[r as 1].ad} 🪙${RAYLAR[r as 1].istasyon}`).join(', ')}` : this.rail === TELEFERIK.mod ? ` · istasyon 🪙${TELEFERIK.istasyon}, halat 🪙${TELEFERIK.fiyat} / kare` : this.rail === PIST.mod ? ` · 🪙${PIST.fiyat} / kare` : this.rail === VAPUR.mod ? ` · iskele 🪙${VAPUR.iskele}, hat 🪙${VAPUR.fiyat} / kare` : '';
      this.hintEl.textContent = lk ? T.butce.kilitli(lk) : T.rayIpucu[this.rail] + pr;
      return;
    }
    if (tool === 'sus') {
      const size = SUSLAR[this.decor].obek && this.decorSize ? ` · ${T.susFirca[this.decorSize]}` : '';
      this.hintEl.textContent = SUSLAR[this.decor].ipucu + size + (this.economy ? ` · 🪙${SUSLAR[this.decor].fiyat}` : '');
      return;
    }
    if (tool === 'yol' && this.road === 4) { this.hintEl.textContent = SUSLAR.gecit.ipucu + (this.economy ? ` · 🪙${SUSLAR.gecit.fiyat}` : ''); return; }
    const price = !this.economy ? '' : tool === 'yol' && !EKONOMI.yol[this.road] ? '' : tool === 'yol' ? ` · 🪙${EKONOMI.yol[this.road]}${this.road === YAYA_UST.tur ? (YAYA_UST.asansor.acik && YAYA_UST.asansor.caglar.includes(this.cag) ? ` · asansör 🪙${EKONOMI.asansor}` : '') : this.road === 11 ? '' : ' / kare'}` : tool === 'patika' ? ` · 🪙${EKONOMI.patika} / kare`
      : tool === 'kavsak' && EKONOMI.kavsak[this.junction] ? ` · 🪙${EKONOMI.kavsak[this.junction]}` : tool === 'hizmet' ? ` · 🪙${HIZMET_FIYAT[this.service].fiyat.toLocaleString('tr-TR')}` : '';
    const lock = tool === 'yol' ? this.lockOf('yol', this.road) : tool === 'kavsak' ? this.lockOf('kavsak', this.junction) : tool === 'hizmet' ? this.lockOf('hizmet', this.service) : 0;
    if (lock) { this.hintEl.textContent = T.butce.kilitli(lock); return; }
    if (tool === 'arazi') { this.hintEl.textContent = T.atolye.ipucu[this.terraBrush] + (this.economy ? T.araziFiyat : ''); return; }
    if (tool === 'yol' && this.parca && this.road <= 3) { this.hintEl.textContent = T.parca.ipucu[this.parca] + price; return; }
    const kopru = tool === 'yol' && this.kopru && KOPRU_YOL.includes(this.road) ? ` · ${KOPRU_TUR[this.kopru as KopruTur].ipucu}` : '';
    this.hintEl.textContent = (tool === 'yol' ? T.yolIpucu[this.road] + kopru : tool === 'kavsak' ? T.kavsakIpucu[this.junction]
      : tool === 'hizmet' ? hizmetIpucu(this.service, this.cag) : T.ipucu[tool]) + price;
  }

  private yikBar!: HTMLElement;
  private planBar!: HTMLElement;
  private pcard!: HTMLElement;
  private planSilgi = false;
  private planHtml = '';
  private planTaslak: { hazir?: PlanHazirId; renk: number; kendi: boolean } = { renk: 0, kendi: false };

  /** Not 112: Planla çekmecesi: bölgeler (renk + ad), ➕ Yeni bölge, 🧽 Silgi. Yalnızca değişince yeniden çizilir. */
  setPlan(bolgeler: { no: number; ad: string; renk: number; ikon?: string }[], secili: number, silgi: boolean): void {
    const html = bolgeler.map((b) => `<button data-planno="${b.no}" class="${b.no === secili && !silgi ? 'active' : ''}"><span><i class="pnokta" style="background:${PLAN.renkler[b.renk]}"></i>${b.ikon ?? ''}</span><small>${esc(b.ad)}</small></button>`).join('')
      + `<button data-planyeni><span>➕</span><small>${PLAN_METIN.yeni}</small></button>`
      + `<button data-plansil class="${silgi ? 'active' : ''}"><span>🧽</span><small>${PLAN_METIN.silgi}</small></button>`;
    const silgiDegisti = silgi !== this.planSilgi;
    this.planSilgi = silgi;
    if (html !== this.planHtml) { this.planHtml = html; this.planBar.innerHTML = html; }
    if (silgiDegisti && this.tool === 'plan') this.setTool('plan');
  }

  /** Yeni bölge kartı: hazır adlar, kendi adım, renk. */
  planKartAc(): void {
    this.planTaslak = { renk: 0, kendi: false };
    this.pcard.hidden = false;
    this.renderPlanKart();
  }

  private renderPlanKart(): void {
    const P = this.planTaslak;
    const eskiAd = this.pcard.querySelector<HTMLInputElement>('input')?.value ?? '';
    this.pcard.innerHTML = `<button class="x">✕</button><h4>${PLAN_METIN.yeniBaslik}</h4>
      <div class="phazir">${PLAN_HAZIR.map((h) => `<button data-phazir="${h.id}" class="${P.hazir === h.id && !P.kendi ? 'active' : ''}">${h.ikon} ${h.ad}</button>`).join('')}<button data-pkendi class="${P.kendi ? 'active' : ''}">⌨️ ${PLAN_METIN.kendi}</button></div>
      ${P.kendi ? `<input maxlength="${PLAN.adUzunluk}" placeholder="${PLAN_METIN.kendiYer}" value="${esc(eskiAd)}">` : ''}
      <div class="prenk" aria-label="${PLAN_METIN.renk}">${PLAN.renkler.map((r, k) => `<button data-prenk="${k}" class="${k === P.renk ? 'active' : ''}" style="background:${r}" aria-label="${PLAN_METIN.renk} ${k + 1}"></button>`).join('')}</div>
      <div class="pdugme"><button data-pvaz>${PLAN_METIN.vazgec}</button><button data-ptamam class="tamam" ${!P.kendi && !P.hazir ? 'disabled' : ''}>${PLAN_METIN.tamam}</button></div>`;
    if (P.kendi) this.pcard.querySelector<HTMLInputElement>('input')!.focus();
  }

  private krcard!: HTMLElement;
  /** Şehir karnesi kartı: açıksa kapatır; açılınca en çok puan bekleyen yeri söyler. */
  private karneAc(): void {
    const g = this.krcard.hidden ? this.a.karne() : null;
    this.krcard.hidden = !g;
    this.krYer = null;
    if (g) this.krCiz(true);
  }
  /** Kartın yüzü: karne (null), yarış kurma ya da arkadaşın daveti. */
  private krYer: 'kur' | YarisDosyasi | null = null;
  private krSure = YARIS.sure;
  private krHarita: MapType = 'vadi';
  /** Kartı çiz; `soyle`: baştan göster ve cümlesini söyle. */
  private krCiz(soyle = false, not = ''): void {
    const y = this.krYer, g = y ? null : this.a.karne(), yaris = YARIS.acik ? g?.yaris : null;
    const ic = y === 'kur' ? yarisKurHtml(this.krSure, this.krHarita) : y ? yarisDavetHtml(y)
      : g ? karneHtml(g, yaris ? yarisHtml(yaris, g.yillar) : '', YARIS.acik && !yaris ? yarisGirisHtml() : '') : '';
    this.krcard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button>${not ? `<p class="tip krnot">${not}</p>` : ''}${ic}`;
    if (!soyle) return;
    this.krcard.scrollTop = 0;
    this.onSpeak(y === 'kur' ? YARIS_METIN.kur : y ? YARIS_METIN.davet : (yaris && g && yarisSoz(yaris, g.yillar)) || (g ? karneSoz(g) : ''), true);
  }
  /** Seçilen yarış dosyası: davet, bu yarışa ait karne (null) ya da neden açılamadığı. */
  yarisGeldi(d: YarisDosyasi | null, hata?: 'bozuk' | 'yeni'): void {
    this.krYer = d;
    this.krcard.hidden = false;
    this.krCiz(!hata, hata ? YARIS_KART.hata[hata] : '');
    this.krcard.scrollTop = 0;
  }
  /** Oyun türü ya da şehir değişince düğme ve kart. */
  setKarne(on: boolean): void {
    const b = this.root.querySelector<HTMLElement>('.stats .karnebtn')!;
    if (b.hidden !== on) return;
    b.hidden = !on;
    if (!on) this.krcard.hidden = true;
  }
  private ccard!: HTMLElement;
  private readonly ceteleAd = (t: CeteleTur): { ikon: string; ad: string } => {
    const z = CETELE_BOLGE.indexOf(t as 'z1') + 1;
    return z ? BINA_AD[z as 1 | 2 | 3] : { ikon: hizmetIkon(t as HizmetId, this.cag), ad: hizmetAd(t as HizmetId, this.cag) };
  };

  /** SORULAR 195: şehirdeki binaların çetelesi; satıra dokununca o tür parlar. Açıksa kapatır. */
  ceteleKart(say: Map<CeteleTur, number>, secili: CeteleTur | null): void {
    if (!this.ccard.hidden) { this.ccard.hidden = true; return; }
    const M = CETELE_METIN;
    const dugme = (t: CeteleTur) => { const n = this.ceteleAd(t); return `<button data-ct="${t}" class="${t === secili ? 'active' : ''}"><span>${n.ikon}</span><small>${n.ad}</small><b>${say.get(t)}</b></button>`; };
    const grup = (ad: string, l: CeteleTur[]) => { const v = l.filter((t) => say.get(t)); return v.length ? `${ad ? `<h5>${ad}</h5>` : ''}<div class="cizgi">${v.map(dugme).join('')}</div>` : ''; };
    this.ccard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${M.baslik}</h4>${bilgiSekme(0)}<p>${say.size ? M.ipucu : M.bos}</p>${grup('', [...CETELE_BOLGE])}${HIZMET_GRUPLARI.map((g) => grup(g.ad, g.idler)).join('')}`;
    this.ccard.classList.remove('bilgi'); delete this.ccard.dataset.h;
    this.ccard.scrollTop = 0;
    this.ccard.hidden = false;
  }

  private bilgiSira: BilgiSira = 'tur';
  private bilgiTur: CeteleTur | null = null;
  private bilgiKaydir = 0;
  private bilgiBolum: BilgiBolum = 'yapi';
  /** Ayrıntısı açık yol, ray ya da peyzaj ögesi. */
  private bilgiDiger: string | null = null;
  private digerBul(id: string): DigerBilgi | undefined { return this.bilgiBolum === 'yapi' ? undefined : this.a.bilgiDiger(this.bilgiBolum).ogeler.find((o) => o.id === id); }
  /** SORULAR 319: "Ne kazandırır?" sekmesi; `t` verilirse o ögenin ayrıntısı. */
  bilgiAc(t: CeteleTur | null, diger: string | null = null): void {
    if (!BILGI.acik) return;
    this.bilgiTur = t;
    this.bilgiDiger = diger;
    this.ccard.classList.add('bilgi');
    this.bilgiCiz();
    this.ccard.scrollTop = 0;
    this.ccard.hidden = false;
  }
  get bilgiAcik(): boolean { return !this.ccard.hidden && this.ccard.classList.contains('bilgi'); }
  /** Açık sekmeyi yerinde tazeler; aynı içerik yeniden çizilmez, kaydırma yeri kalır. */
  private bilgiIci(): string {
    if (this.bilgiBolum !== 'yapi') {
      const v = this.a.bilgiDiger(this.bilgiBolum), o = v.ogeler.find((x) => x.id === this.bilgiDiger);
      return o ? digerAyrinti(o, v.sozlu, v.yol) : digerListe(v.ogeler, this.bilgiBolum, v.sozlu);
    }
    const v = this.a.bilgi(this.bilgiTur);
    return this.bilgiTur ? bilgiAyrinti(v, this.ceteleAd, this.bilgiTur) : bilgiListe(v, this.ceteleAd, this.bilgiSira);
  }
  bilgiCiz(): void {
    const html = kapatDugme + this.bilgiIci();
    if (this.ccard.dataset.h === html) return;
    this.ccard.dataset.h = html;
    const y = this.ccard.scrollTop;
    this.ccard.innerHTML = html; this.ccard.scrollTop = y;
  }

  ceteleKapat(): void { this.ccard.hidden = true; }

  /** Parlayan türün etiketi: dokununca söner. */
  ceteleEtiket(t: CeteleTur | null, n = 0): void {
    const el = this.root.querySelector<HTMLElement>('.parlak')!;
    el.hidden = !t;
    this.root.querySelector('.cetelebtn')!.classList.toggle('on', !!t);
    if (!t) return;
    const a = this.ceteleAd(t), yazi = `${a.ikon} ${a.ad} ${n}  ✖`;
    if (el.textContent !== yazi) el.textContent = yazi;
  }

  private bcard!: HTMLElement;
  private bolgeHtml = '';
  private bolgeAcik = '';

  /** Not 112, 2. adım: 🧩 düğmesi yalnızca bölge varken görünür. */
  setBolgeDugme(gorunur: boolean): void {
    const b = this.root.querySelector<HTMLElement>('.bolgebtn')!;
    if (b.hidden === gorunur) b.hidden = !gorunur;
  }

  get bolgeKartAcik(): boolean { return !this.bcard.hidden; }

  /** Bölgelerim kartı: satır başına renk, ad, 📍 ✏️ 🗑️; açık satırda nüfus, iş, eksik hizmetler. null kapatır. */
  bolgeKart(k: { satirlar: { no: number; ad: string; renk: number; ikon: string; yildiz?: number; bilgi?: { ev: number; nufus: number; is: number; eksik: string[]; etki?: string } }[]; goster: boolean } | null): void {
    if (!k) { this.bcard.hidden = true; this.bolgeHtml = this.bolgeAcik = ''; return; }
    const M = PLAN_METIN;
    const satir = (s: (typeof k.satirlar)[number]) => `<div class="bsatir ${s.bilgi ? 'acik' : ''}" data-bsatir="${s.no}">
        <i class="pnokta" style="background:${PLAN.renkler[s.renk]}"></i><b data-ad="${esc(s.ad)}">${s.ikon} ${esc(s.ad)}</b>${s.yildiz !== undefined ? `<span class="myil">${MAHALLE_METIN.yildiz(s.yildiz)}</span>` : ''}
        <span class="bdug"><button data-bgit="${s.no}" title="${M.git}" aria-label="${M.git}">📍</button><button data-bad="${s.no}" title="${M.adDegis}" aria-label="${M.adDegis}">✏️</button><button data-bsil="${s.no}" title="${M.sil}" aria-label="${M.sil}">🗑️</button></span>
        ${s.bilgi ? `<div class="bbilgi">👥 ${M.nufus} ${s.bilgi.nufus} · 💼 ${M.is} ${s.bilgi.is}<br>${s.bilgi.etki ? s.bilgi.etki + (s.bilgi.ev ? '<br>' : '') : ''}${!s.bilgi.ev ? (s.bilgi.etki ? '' : M.evYok) : s.bilgi.eksik.length ? `${M.eksik}: ${s.bilgi.eksik.join(', ')}` : `✅ ${M.tamam2}`}</div>` : ''}
      </div>`;
    const html = `<button class="x">✕</button><h4>${M.kartBaslik}</h4>
      ${k.satirlar.length ? k.satirlar.map(satir).join('') : `<p>${M.bos}</p>`}
      ${k.satirlar.length ? `<button class="bhepsi ${k.goster ? 'active' : ''}" data-bhepsi>${k.goster ? M.gizle : M.hepsi}</button>` : ''}`;
    this.bcard.hidden = false;
    if (html !== this.bolgeHtml && !this.bcard.querySelector('input')) {
      this.bolgeHtml = html; this.bcard.innerHTML = html;
      // Alçak ekranda alttaki satırın açılan bilgisi kartın dışında kalmasın (yalnızca açılan satır değişince)
      const el = this.bcard.querySelector<HTMLElement>('.bsatir.acik'), no = el?.dataset.bsatir ?? '';
      if (el && no !== this.bolgeAcik) {
        const r = el.getBoundingClientRect(), k = this.bcard.getBoundingClientRect();
        if (r.bottom > k.bottom) this.bcard.scrollTop += Math.min(r.bottom - k.bottom + 8, r.top - k.top - 4);
      }
      this.bolgeAcik = no;
    }
  }

  /** ✏️: satırdaki adın yerine yazı kutusu (şehir adı gibi). */
  private bolgeAdYaz(no: number): void {
    const b = this.bcard.querySelector<HTMLElement>(`.bsatir[data-bsatir="${no}"] b`);
    if (!b) return;
    const input = document.createElement('input');
    input.maxLength = PLAN.adUzunluk;
    input.value = b.dataset.ad ?? '';
    input.placeholder = PLAN_METIN.kendiYer;
    input.setAttribute('aria-label', PLAN_METIN.kendiYer);
    let bitti = false;
    const bitir = (kaydet: boolean) => {
      if (bitti) return;
      bitti = true;
      input.remove();
      this.bolgeHtml = '';
      this.a.bolgeAd(no, kaydet ? input.value : ''); // boş ad değiştirmez, kart yeniden çizilir
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') bitir(true);
      else if (e.key === 'Escape') bitir(false);
    });
    input.addEventListener('click', (e) => e.stopPropagation());
    input.addEventListener('blur', () => bitir(true));
    b.replaceWith(input);
    input.focus();
    input.select();
  }

  /** Bölge adları haritada (ekran konumu main verir); boş liste gizler. */
  planEtiketleri(list: { ad: string; renk: number; x: number; y: number }[]): void {
    const kap = this.root.querySelector<HTMLElement>('.planetiketler')!;
    while (kap.children.length < list.length) kap.append(document.createElement('div'));
    [...kap.children].forEach((el, k) => {
      const e = el as HTMLElement, v = list[k];
      e.hidden = !v;
      if (!v) return;
      if (e.textContent !== v.ad) e.textContent = v.ad;
      e.style.borderColor = PLAN.renkler[v.renk];
      e.style.transform = `translate(${Math.round(v.x)}px, ${Math.round(v.y)}px) translate(-50%, -50%)`;
    });
  }
  private zoneBar!: HTMLElement;
  private arsaBar!: HTMLElement;
  private arsaVar = false;
  private arsaRed = '';
  /** SORULAR 315: arsa aracı görünür mü; `red`: şehir henüz satamıyorsa nedeni. */
  setArsa(on: boolean, red: string): void {
    if (on === this.arsaVar && red === this.arsaRed) return;
    this.arsaVar = on; this.arsaRed = red;
    if (!on) { if (this.lastOf.bolge === 'arsa') delete this.lastOf.bolge; if (this.tool === 'arsa') { this.goGez(); return; } }
    this.setTool(this.tool);
  }
  setArsaBoy(n: number): void {
    this.arsaBar.querySelectorAll<HTMLElement>('button').forEach((b) => b.classList.toggle('active', Number(b.dataset.arsaboy) === n));
    this.kurmaEtiketi(true);
  }
  private yog = 0;
  /** Bölge yoğunluğu seçici (Not 31). */
  /** Hazır yol parçası (Not 14): 0 serbest çizim. */
  private parca = 0;
  setParca(k: number): void {
    this.parca = k;
    this.root.querySelectorAll<HTMLButtonElement>('button[data-parca]').forEach((b) => b.classList.toggle('active', Number(b.dataset.parca) === k));
    this.setTool(this.tool);
  }

  /** Not 125: seçili köprü türü (0 kendiliğinden). */
  private kopru = 0;
  setKopru(k: number): void {
    this.kopru = k;
    this.root.querySelectorAll<HTMLButtonElement>('button[data-kopru]').forEach((b) => b.classList.toggle('active', Number(b.dataset.kopru) === k));
    this.setTool(this.tool);
  }

  setYogunluk(k: number): void {
    this.yog = k;
    this.root.querySelectorAll<HTMLButtonElement>('button[data-yog]').forEach((b) => b.classList.toggle('active', Number(b.dataset.yog) === k));
    this.setTool(this.tool);
  }
  private yik = 0;
  setYik(mode: number): void {
    this.yik = mode;
    this.root.querySelectorAll<HTMLButtonElement>('button[data-yik]').forEach((b) => b.classList.toggle('active', Number(b.dataset.yik) === mode));
    this.setTool(this.tool);
  }

  /** Geçici ipucu (ör. Yık önizlemesi: silinecek şeyin adı). null: aracın ipucuna dön. */
  setHint(text: string | null): void {
    this.root.classList.toggle('etiketli', text !== null); // telefonda susmuş ipucu, kurarken yeniden görünür
    if (text === null) this.setTool(this.tool);
    else this.hintEl.textContent = text;
  }

  setRoad(type: number): void {
    this.road = type;
    this.roadBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.road) === type));
    this.setTool(this.tool);
  }

  setRail(mode: number): void {
    this.rail = mode;
    this.railBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.rail) === mode));
    this.setTool(this.tool);
  }

  setJunction(type: number): void {
    this.junction = type;
    this.junctionBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.junction) === type));
    this.setTool(this.tool);
  }

  private sonYil = 0;

  setClock(hour: number, day: number, icon: string, year?: number, ay?: number, gun?: number): void {
    const h = Math.floor(hour), m = Math.floor((hour - h) * 4) * 15; // çeyrek saatlik adım: sayılar titremesin
    this.clockIcon.textContent = icon;
    this.clockTime.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    // Not 70: ay ve mevsim (bir gün bir ay); oyun günü sayısı üstüne gelince. SORULAR 251: önemli günde tarih
    const text = ay !== undefined && year ? `${MEVSIM[Math.floor(ay / 3)].ikon} ${gun ? `${gun} ` : ''}${AYLAR[ay]} ${year}` : year ? `${T.gun} ${day} · ${year}` : `${T.gun} ${day}`;
    if (this.clockDay.textContent !== text) { this.clockDay.textContent = text; this.clockDay.title = `${T.gun} ${day}`; }
    // Yaşayan şehir A: yeni yıla girince yıl büyüyüp küçülür
    if (year && this.sonYil && year > this.sonYil) { const el = this.clockDay; el.classList.remove('yilpop'); void el.offsetWidth; el.classList.add('yilpop'); }
    if (year) this.sonYil = year;
  }

  setSpeed(speed: number): void {
    this.speedBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.speed) === speed));
  }

  /** Telefon grup sekmesi (Not 88): yalnızca alt çubukta görünür; son açılan grup hatırlanır. */
  private hGrup = 0;
  private hizmetSekme(k: number): void {
    this.hGrup = k;
    this.serviceBar.querySelectorAll<HTMLElement>('[data-hgrup]').forEach((t) => t.classList.toggle('active', Number(t.dataset.hgrup) === k));
    this.serviceBar.querySelectorAll<HTMLElement>('.gogeler [data-hg]').forEach((b) => b.classList.toggle('gdisi', Number(b.dataset.hg) !== k));
    const og = this.serviceBar.querySelector<HTMLElement>('.gogeler');
    if (og) og.scrollLeft = 0;
  }

  setService(id: HizmetId): void {
    const g = hizmetGrubu(HIZMET_GRUPLARI, id);
    if (g >= 0 && g !== this.hGrup) this.hizmetSekme(g);
    this.service = id;
    this.serviceBtns.forEach((b) => b.classList.toggle('active', b.dataset.service === id));
    this.setTool(this.tool);
  }

  setTrafficMode(on: boolean): void {
    this.trafficBtn.classList.toggle('on', on);
  }

  /** Geri al düğmesi: geri alınacak adım yoksa soluk. */
  /**
   * Sağdaki düğme şeridi: aç/kapa (›) ve kilit (📌). Kilitli değilse son dokunuştan sonra kendiliğinden kapanır.
   * Varsayılan açık ve kilitli; tercih tarayıcıda saklanır.
   */
  private ctl = { acik: true, kilit: true, timer: 0 };
  private ctlSync: () => void = () => {};
  /** Albümdeki 🎓 Öğren düğmesi. */
  onOgren: () => void = () => {};
  private turOnce: boolean | null = null;
  /** Tur durağı: telefonda gizli duran göstergeleri ya da düğme şeridini açar; null eski hâline döndürür. */
  turHazirla(ne: 'gosterge' | 'dugme' | null): void {
    this.root.querySelector('.stats')!.classList.toggle('acik', ne === 'gosterge' && this.root.querySelector('.statsmore')!.getClientRects().length > 0);
    if (ne === 'dugme') {
      this.turOnce ??= this.ctl.acik;
      clearTimeout(this.ctl.timer);
      if (!this.ctl.acik) { this.ctl.acik = true; this.ctlSync(); }
    } else if (this.turOnce !== null) { this.ctl.acik = this.turOnce; this.turOnce = null; this.ctlSync(); }
    this.fitRail();
  }
  private initControls(el: HTMLElement): void {
    try { Object.assign(this.ctl, JSON.parse(localStorage.getItem(SAG_MENU_KEY) ?? '{}')); } catch { /* depo kapalı */ }
    const sync = () => {
      const M = T.sagMenu, c = this.ctl;
      el.classList.toggle('kapali', !c.acik);
      const tg = el.querySelector<HTMLButtonElement>('.ctoggle')!, pin = el.querySelector<HTMLButtonElement>('.cpin')!;
      tg.textContent = c.acik ? '›' : '‹';
      tg.title = tg.ariaLabel = c.acik ? M.kapat : M.ac;
      pin.classList.toggle('on', c.kilit);
      pin.title = pin.ariaLabel = c.kilit ? M.coz : M.kilitle;
      try { localStorage.setItem(SAG_MENU_KEY, JSON.stringify({ acik: c.acik, kilit: c.kilit })); } catch { /* depo kapalı */ }
    };
    const arm = () => {
      clearTimeout(this.ctl.timer);
      if (!this.ctl.kilit && this.ctl.acik) this.ctl.timer = window.setTimeout(() => { this.ctl.acik = false; sync(); }, SAG_MENU_KAPAN);
    };
    el.addEventListener('pointerdown', arm);
    this.ctlSync = sync;
    el.querySelector('.ctoggle')!.addEventListener('click', () => { this.ctl.acik = !this.ctl.acik; sync(); arm(); });
    el.querySelector('.cpin')!.addEventListener('click', () => { this.ctl.kilit = !this.ctl.kilit; sync(); arm(); });
    sync();
    arm();
  }

  setCityUndo(on: boolean): void {
    for (const b of this.root.querySelectorAll<HTMLButtonElement>('.cundo')) b.disabled = !on;
  }

  setXray(on: boolean): void {
    const b = this.root.querySelector<HTMLElement>('.controls .xray')!;
    b.classList.toggle('on', on);
    b.textContent = on ? '🏗️' : '🏢';
  }

  /** Şehrin adı (boşsa oyunun adı). */
  setCityName(ad: string): void {
    this.cityName = ad;
    this.nameEl.textContent = ad || T.baslik;
    this.nameEl.classList.toggle('uzun', ad.length > 11);
    this.nameEl.title = ad ? `${ad} (${T.sehirAdi.degistir})` : T.sehirAdi.degistir;
  }

  /** Ada dokununca yerinde yazı kutusu: Enter ya da dışarı dokunmak kaydeder, Esc vazgeçer. */
  private editName(): void {
    const input = document.createElement('input');
    input.className = 'name-edit';
    input.maxLength = SEHIR_ADI_UZUNLUK;
    input.value = this.cityName;
    input.placeholder = T.sehirAdi.ipucu;
    input.setAttribute('aria-label', T.sehirAdi.ipucu);
    let done = false;
    const finish = (save: boolean) => {
      if (done) return;
      done = true;
      if (save) this.a.renameCity(input.value);
      input.replaceWith(this.nameEl);
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation(); // oyun kısayolları (Esc, K) yazarken çalışmasın
      if (e.key === 'Enter') finish(true);
      else if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
    this.nameEl.replaceWith(input);
    input.focus();
    input.select();
  }

  setMap(name: string, seed: number): void {
    this.seedEl.textContent = `${name} #${seed}`;
  }

  /** Not 59: talep çubuğu birkaç saniye yanıp söner (boyanan bölgenin talebi yok). */
  flashDemand(k: 0 | 1 | 2): void {
    const col = this.bars[k].parentElement!.parentElement!;
    col.classList.remove('flash');
    void col.offsetWidth; // animasyonu baştan başlat
    col.classList.add('flash');
    setTimeout(() => col.classList.remove('flash'), 3200);
  }

  setStats(population: number, d: Demand, trafficScore = 1, cars = 0, waiting: { ikon: string; ad: string; n: number }[] = []): void {
    this.faceEl.textContent = cars < 5 || trafficScore > 0.75 ? '🙂' : trafficScore > 0.45 ? '😐' : '😣';
    this.popEl.textContent = population.toLocaleString('tr-TR');
    const vals = [d.r, d.c, d.i], top = Math.max(...vals);
    vals.forEach((v, k) => {
      const h = Math.max(0, v) * 100;
      this.bars[k].style.height = `${Math.max(6, h)}%`;
      this.bars[k].style.opacity = v > 0 ? '1' : '0.35';
      // En çok istenen hafifçe zıplar
      this.bars[k].parentElement!.parentElement!.classList.toggle('top', v === top && v > 0.3);
    });
    this.lastDemand = d;
    this.waiting = waiting;
    if (!this.dcard.hidden && ++this.dcardTick % 20 === 0) this.renderDemand();
  }

  private demandBtn!: HTMLButtonElement;
  private dcard!: HTMLElement;
  private dcardTick = 0;
  private lastDemand: Demand | null = null;
  /** Büyümek için bekleyen binalar (main doldurur). */
  private waiting: { ikon: string; ad: string; n: number }[] = [];

  /** "Ne istiyorlar?" kartı: her bölge için düzey, neden ve boyama düğmesi (Not 23). */
  private rcard!: HTMLElement;
  private refahBtn!: HTMLButtonElement;
  private lastRefah: Refah | null = null;

  /** Refah göstergesi (Not 26): yüz ve puan; kart açıksa yenilenir. */
  setRefah(r: Refah): void {
    const changed = this.lastRefah?.deger !== r.deger;
    this.lastRefah = r;
    if (changed) {
      this.refahBtn.querySelector('b')!.textContent = String(r.deger);
      this.refahBtn.querySelector('span')!.textContent = refahYuz(r.deger);
    }
    if (!this.rcard.hidden && ++this.rcardTick % 20 === 0) this.renderRefah();
  }
  private rcardTick = 0;

  private renderRefah(): void {
    const r = this.lastRefah;
    if (!r) return;
    const M = REFAH_METIN;
    const rows = r.parcalar.map((p) => {
      const neg = p.puan < 0, w = Math.round((Math.abs(p.puan) / Math.max(1, p.enCok)) * 100);
      return `<div class="rrow ${neg ? 'neg' : ''}"><span class="di">${p.ikon}</span><div><b>${p.ad}</b><i><u style="width:${w}%"></u></i>${p.altYazi ? `<small>${p.ogut}</small>` : ''}</div><em>${p.puan}${p.enCok && !neg ? ` / ${p.enCok}` : ''}</em></div>`;
    }).join('');
    const low = this.weakest(r);
    this.refahEylem = this.refahEylemOf(r, low);
    const tur = `<p class="wait">📷 ${r.turist ? M.turist(r.turist) : r.disBagli ? M.turistYok : M.disYok}</p>`
      + `<p class="wait">♿ ${M.erisim(Math.round(r.erisim * 100))}${r.erisimHedef ? ` <button class="go" data-erisim>${ERISIM_METIN.goster}</button>` : ''}</p>`
      + `<div class="abtns"><button class="albumbtn" data-komsular>${KOMSULAR_METIN.dugme} · ${this.komsular.length}/${KOMSULAR.length}</button>`
      + `<button class="albumbtn" data-album>${ROZET_METIN.dugme} · ${ROZET_METIN.sayi(this.rozetler.length, ROZET_SIRASI.length)}</button></div>`
      + (this.root.querySelector<HTMLElement>('.stats .karnebtn')!.hidden ? '' : `<button class="albumbtn" data-karne>${KARNE_KART.dugme}</button>`);
    this.rcard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${refahYuz(r.deger)} ${M.baslik}: ${r.deger}</h4>${rows}${tur}`
      + (low ? `<p class="tip">${M.enDusuk} ${low.ikon} ${low.ogut}${this.refahEylem && this.yardim === 'arcade' ? ` <button class="go" data-go>${YARDIM_METIN.gotur}</button>` : ''}</p>` : '');
  }

  /** "En çok buna bak" düğmesinin eylemi; erişimde eksik eve de gider (Not 95). */
  private refahEylemOf(r: Refah, low: Refah['parcalar'][number] | null): Eylem | undefined {
    if (!low) return undefined;
    if (low.id === 'turizm' && !r.disBagli) return { arac: 'yol', yol: 2 };
    const e = REFAH_EYLEM[low.id];
    if (low.id === 'erisim' && e && r.erisimHedef) return { ...e, sus: ERISIM_SUS[r.erisimHedef.konur[0] ?? r.erisimHedef.eksik[0]], yer: [r.erisimHedef.i, r.erisimHedef.j] };
    return e;
  }
  /** Refah kartında 📍 Eksik evi göster (Not 95). */
  onErisim: (h: ErisimHedef, sessiz?: boolean) => void = () => {};

  /** En çok puan kaybedilen parça (öğüt için). */
  private refahEylem: Eylem | undefined;
  private missionEylem: Eylem | undefined;
  private cagHazir: Cag | null = null;
  /** Arcade'de çağ atlama düğmesi (görev kartının altında): sıradaki çağ ya da null (gizli). */
  setCagHazir(next: Cag | null): void {
    if (next === this.cagHazir) return;
    this.cagHazir = next;
    const b = this.root.querySelector<HTMLButtonElement>('.mission .mcag')!;
    b.hidden = !next;
    if (next) b.textContent = `${CAG_BILGI[next].ikon} ${T.cagGec(CAG_BILGI[next].ad)}`;
    requestAnimationFrame(() => this.fitRail());
  }

  /** Yardım düzeyi (Not 30). Sim: "Götür" düğmeleri gizli. */
  yardim: Yardim = 'arcade';
  setYardim(y: Yardim): void {
    this.yardim = y;
    this.root.classList.toggle('yardim-sim', y === 'sim');
    this.missionKey = '';
    if (!this.rcard.hidden) this.renderRefah();
  }

  /** Arcade "Götür": aracı ve alt seçeneği aç, çekmecede düğmeyi parlat, yere git. */
  goTo(e: Eylem): void {
    const a = this.a;
    // Not 101: oyun seçiyor, ipucu okunmaz (yönlendirme cümlesi yeter)
    a.sessiz(() => {
      a.selectTool(e.arac);
      if (e.hizmet) a.selectService(e.hizmet);
      if (e.sus) a.selectDecor(e.sus);
      if (e.yol !== undefined) a.selectRoad(e.yol);
      if (e.kavsak !== undefined) a.selectJunction(e.kavsak);
      if (e.ray !== undefined) a.selectRail(e.ray);
      if (e.kopru !== undefined) a.selectKopru(e.kopru);
      if (e.yog !== undefined) a.selectYogunluk(e.yog);
      if (e.firca) a.selectTerraBrush(e.firca);
    });
    // Telefonda açık görev kartı çekmecenin üstünde kalmasın
    if (this.root.classList.contains('alt-cubuk')) this.root.querySelector('.mission')!.classList.remove('acik');
    this.openDrawer(e.arac !== 'gez');
    const sel = e.firca ? `[data-tbrush="${e.firca}"]` : e.kopru !== undefined ? `[data-kopru="${e.kopru}"]` : e.hizmet ? `[data-service="${e.hizmet}"]` : e.sus ? `[data-decor="${e.sus}"]` : e.yol !== undefined && e.arac === 'yol' ? `[data-road="${e.yol}"]`
      : e.kavsak !== undefined ? `[data-junction="${e.kavsak}"]` : e.ray !== undefined ? `[data-rail="${e.ray}"]` : e.yog !== undefined ? `[data-yog="${e.yog}"]` : `[data-tool="${e.arac}"]`;
    const b = this.drawer.querySelector<HTMLElement>(sel);
    this.drawer.querySelectorAll('.goster').forEach((x) => x.classList.remove('goster'));
    if (b) {
      b.classList.add('goster');
      b.scrollIntoView({ block: 'nearest' });
      setTimeout(() => b.classList.remove('goster'), 3500);
    }
    if (e.yer) this.onLocate(...e.yer);
    if (e.soz) this.say(e.soz, -1, -1, null);
  }

  private weakest(r: Refah): Refah['parcalar'][number] | null {
    let best: Refah['parcalar'][number] | null = null, lost = 0;
    for (const p of r.parcalar) {
      const l = p.puan < 0 ? -p.puan : p.enCok - p.puan;
      if (l > lost) { lost = l; best = p; }
    }
    return lost >= 2 ? best : null;
  }

  private refahSpeech(): string {
    const r = this.lastRefah;
    if (!r) return '';
    const low = this.weakest(r);
    this.refahEylem = this.refahEylemOf(r, low);
    return `${REFAH_METIN.duzey[refahDuzey(r.deger)]}. ${low ? `${REFAH_METIN.enDusuk} ${low.ogut}` : ''}`;
  }

  /** Kasaba dönemi (SORULAR 294): bu ay taşınanlar; yoksa null. */
  gelis: { geldi: number; kalan: number; yer: boolean } | null = null;

  private renderDemand(): void {
    const d = this.lastDemand;
    if (!d) return;
    const K = T.talepKart, tool = { r: 'konut', c: 'ticaret', i: 'sanayi' } as const;
    const rows = (['r', 'c', 'i'] as const).map((z) => {
      const v = d[z], b = K.bolge[z], why = (d.why?.[z] ?? []).slice(0, 2).map((n) => `<p>${K.neden[n]}</p>`).join('');
      const g = z === 'r' ? this.gelis : null, bekle = !!g?.yer && v > 0;
      const gs = g ? `<p class="dgelis">${KASABA_KART.baslik}<i><u style="width:${Math.round((g.geldi / Math.max(1, g.geldi + g.kalan)) * 100)}%"></u></i>${(g.yer ? KASABA_KART.satir : KASABA_KART.arsaYok)(g.geldi, g.kalan)}</p>` : '';
      return `<div class="drow ${v > 0.15 ? 'want' : ''}"><span class="di">${b.ikon}</span><div><b>${b.ad}: ${K.duzey(v)}</b>${why}${gs}</div>`
        + (v > 0.15 && !bekle ? `<div class="dbtn">${ISTEK_YERI.acik ? `<button data-nereye="${z}">${ISTEK_YERI_KART.dugme}</button>` : ''}<button data-paint="${tool[z]}">${b.boya}</button></div>` : '') + '</div>';
    }).join('');
    const wait = this.waiting.map((x) => `<p class="wait">${K.bekleyen(x.n, x.ikon, x.ad)}</p>`).join('');
    this.dcard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${T.talep}</h4>${rows}${wait}`;
  }

  /** Talep kartı açılınca okunan cümleler (testte de kullanılır). */
  demandSpeech(): string {
    const d = this.lastDemand;
    if (!d) return '';
    const K = T.talepKart;
    // Not 109: üç bölge de okunur (en çok istenen önce), sonra en çok istenenin nedeni. Hepsi kayıtlı sabit cümleler.
    const sira = (['r', 'c', 'i'] as const).slice().sort((a, b) => d[b] - d[a]);
    const first = d.why?.[sira[0]]?.[0];
    return `${sira.map((z) => K.sozler[z][K.duzeyAnahtar(d[z])]).join('. ')}. ${first ? K.neden[first] : ''}`;
  }

  /** Telefon düzeni (Not 88): dar ya da alçak ekranda üst şerit sadeleşir, görev kartı rozete döner. */
  static readonly TELEFON = '(max-width: 560px), (max-height: 460px)';
  private initTelefon(root: HTMLElement): void {
    const stats = root.querySelector<HTMLElement>('.stats')!, m = root.querySelector<HTMLElement>('.mission')!;
    root.querySelector('.statsmore')!.addEventListener('click', (e) => { e.stopPropagation(); stats.classList.toggle('acik'); this.fitRail(); });
    // Kart açıkken bir göstergeye dokunulunca kart kendi kartını açar; şerit kapanır
    stats.addEventListener('click', (e) => { if (stats.classList.contains('acik') && (e.target as HTMLElement).closest('.util, .tface, .refah, .demand, .karnebtn')) stats.classList.remove('acik'); });
    m.addEventListener('click', (e) => {
      if (!matchMedia(Hud.TELEFON).matches || (e.target as HTMLElement).closest('button')) return;
      m.classList.toggle('acik');
      m.classList.remove('yeni');
      // Alt çubukta açılan kart bir süre sonra kendiliğinden rozete döner (ekran şehre kalsın)
      clearTimeout(this.gorevSaat);
      if (m.classList.contains('acik') && root.classList.contains('alt-cubuk')) this.gorevSaat = window.setTimeout(() => { m.classList.remove('acik'); this.fitRail(); }, GOREV_KAPAN);
      requestAnimationFrame(() => this.fitRail());
    });
    const cevir = root.querySelector<HTMLButtonElement>('.cevir')!;
    let kapandi = false;
    cevir.addEventListener('click', () => { kapandi = true; cevir.hidden = true; });
    const bak = () => {
      // Not 88 2. adım: telefonda alt çubuk (bayrakla geri alınabilir); dikeyde artık çevir önerisi gerekmez
      const once = root.classList.contains('alt-cubuk');
      root.classList.toggle('alt-cubuk', ALT_CUBUK && matchMedia(Hud.TELEFON).matches);
      // Alt çubuğa geçince sağ düğmeler ⋯ içine katlanır (açınca 📌 ile açık tutulabilir)
      if (!once && root.classList.contains('alt-cubuk')) { this.ctl.acik = false; this.ctlSync(); }
      this.kurmaEtiketi();
      cevir.hidden = kapandi || ALT_CUBUK || !matchMedia('(max-width: 560px) and (orientation: portrait)').matches;
      this.fitRail();
    };
    addEventListener('resize', bak); bak();
    setTimeout(() => { kapandi = true; cevir.hidden = true; }, 12000);
  }

  /** Görev kartı uzarsa (neden satırı) sol menü kartın altına iner, üst üste binmez. */
  readonly railWatch = window.addEventListener('resize', () => this.fitRail());
  private fitRail(): void {
    const rail = this.root.querySelector<HTMLElement>('.rail'), m = this.root.querySelector<HTMLElement>('.mission');
    if (!rail || !m) return;
    rail.style.top = '';
    rail.style.maxHeight = '';
    // Görev kartı üst şeridin altında kalmasın (telefonda şerit iki satıra iner)
    const st = this.root.querySelector<HTMLElement>('.stats');
    if (m && st) {
      m.style.top = '';
      const a = m.getBoundingClientRect(), b = st.getBoundingClientRect();
      if (!m.hidden && a.left < b.right && b.left < a.right && a.top < b.bottom + 6) m.style.top = `${Math.round(b.bottom + 8)}px`;
    }
    if (this.root.classList.contains('alt-cubuk')) return; // alt çubukta sol menü yok: kartla çakışmaz
    if (!m.hidden) {
      const need = m.getBoundingClientRect().bottom + 10;
      if (rail.getBoundingClientRect().top < need) rail.style.top = `${Math.round(need)}px`;
    }
    // Alçak ekranda (telefon yatay) sol menü sığmazsa kaydırılır
    rail.style.maxHeight = `${Math.max(120, Math.round(innerHeight - rail.getBoundingClientRect().top - 12))}px`;
  }

  private missionKey = '';
  private gorevSaat = 0;
  private missionYer: [number, number] | undefined;
  /** Görevin yerine git (main kamerayı taşır). */
  onLocate: (i: number, j: number) => void = () => {};
  /** Not 130: ⏭️ tanıtım görevini geç. */
  onGorevGec: () => void = () => {};
  /** Görev kartı: sıradaki görev, ilerleme çubuğu ve ödül. null = hepsi bitti. */
  setMission(v: MissionView | null, odulVar: boolean): void {
    const el = this.root.querySelector<HTMLElement>('.mission')!;
    this.missionYer = v?.yer; // yer kayabilir (giden otobüs): kart aynı kalsa da yenilenir
    const key = v ? `${v.no}|${v.gorev.id}|${v.simdi}|${v.tutulan}|${odulVar}|${this.yardim}` : 'bitti';
    if (key === this.missionKey) return;
    this.missionKey = key;
    el.hidden = false;
    requestAnimationFrame(() => this.fitRail());
    // Yeni görev gelince sesli oku (ilk açılışta değil: ses henüz açık olmaz)
    const missionNo = v ? v.no * 1000 + (v.gorev.id.length % 997) : 0;
    this.missionEylem = v?.gorev.eylem;
    el.querySelector<HTMLElement>('.mgo')!.hidden = !v?.yer;
    el.querySelector<HTMLElement>('.mgec')!.hidden = !v?.gec;
    el.querySelector<HTMLElement>('.mdo')!.hidden = !v?.gorev.eylem || this.yardim === 'sim';
    const neden = v?.gorev.neden ? cagaGore(v.gorev.neden, this.cag) : undefined;
    const gm = v ? cagaGore(v.gorev.metin, this.cag) : '';
    const gs = v ? cagaGore(v.gorev.soz ?? v.gorev.metin, this.cag) : ''; // okunan hali (sayısız)
    const nEl = el.querySelector<HTMLElement>('.mneden')!;
    nEl.hidden = !neden; nEl.textContent = neden ?? '';
    el.classList.toggle('molada', !!v?.mola);
    this.missionText = v ? (v.mola ? `${gs}. ${neden ?? ''}` : `${T.gorev.oku} ${neden ? `${neden}. ` : ''}${gs}`) : T.gorev.bitti;
    // Telefonda kart rozet hâlindeyken yeni görev noktası (dokununca söner)
    if (this.missionNo >= 0 && missionNo !== this.missionNo && !el.classList.contains('acik')) el.classList.add('yeni');
    if (this.missionNo >= 0 && missionNo !== this.missionNo) this.onSpeak(v ? (v.mola ? this.missionText : `${T.gorev.yeni} ${neden ? `${neden}. ` : ''}${gs}`) : T.gorev.bitti, false, 'rehber', 'gorev');
    this.missionNo = missionNo;
    const [no, ikon, metin, bar, odul] = [el.querySelector('small')!, el.querySelector('.mt span')!, el.querySelector('.mt b')!, el.querySelector<HTMLElement>('.mbar i')!, el.querySelector('em')!];
    if (!v) {
      no.textContent = T.gorev.baslik; ikon.textContent = '🏆'; metin.textContent = T.gorev.bitti;
      bar.style.width = '100%'; odul.textContent = '';
      return;
    }
    const g = v.gorev;
    no.textContent = v.mola ? T.gorev.mola : v.toplam ? `${T.gorev.baslik} ${v.no}/${v.toplam}` : g.id.startsWith('istek-yon') ? T.gorev.yonetici : g.id.startsWith('istek-') ? T.gorev.istek : `${T.gorev.baslik} ${v.no}`;
    ikon.textContent = g.ikon;
    metin.textContent = gm;
    if (v.mola) { bar.style.width = `${Math.round(Math.min(1, v.simdi / g.hedef) * 100)}%`; odul.textContent = ''; return; }
    const r = g.tut ? v.tutulan / g.tut : v.simdi / g.hedef;
    bar.style.width = `${Math.round(Math.min(1, r) * 100)}%`;
    const f = (n: number) => n.toLocaleString('tr-TR');
    const ilerleme = g.tut ? `${v.tutulan}/${g.tut} sn` : g.yuzde ? `%${v.simdi}` : `${f(v.simdi)}/${f(g.hedef)}`;
    odul.textContent = odulVar ? `${ilerleme} · 🪙 ${f(g.odul)}` : ilerleme;
  }

  private acard!: HTMLElement;
  private rozetler: string[] = [];
  private rozetKat: Record<string, number> = {};
  private rozetAnahtar = '';
  /** Kazanılan rozetler (Not 56) ve katları (Not 96); albüm açıksa yenilenir. */
  setRozetler(ids: string[], katlar: Record<string, number> = {}): void {
    const anahtar = ids.map((id) => `${id}${katlar[id] ?? 1}`).join();
    if (anahtar === this.rozetAnahtar) return;
    this.rozetAnahtar = anahtar;
    this.rozetler = ids;
    this.rozetKat = katlar;
    if (!this.acard.hidden) this.renderAlbum();
  }

  private gcard!: HTMLElement;
  private tkcard!: HTMLElement;
  private takipAnahtar = '';
  private takipMetin = '';
  /** Takip kartında ✖ Bırak */
  onTakipBirak: () => void = () => {};
  /** Takip kartında ☀️ Gününü izle (SORULAR 231). */
  onGunuIzle: () => void = () => {};

  /** İzlenen aracın üstündeki işaret (ekran pikseli; null = gizle). */
  takipIsaret(x: number | null, y = 0): void {
    const el = this.root.querySelector<HTMLElement>('.tkisaret')!;
    el.hidden = x === null;
    if (x !== null) el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  /** Not 97: sağ üstte minik göz dinlendirme işareti; birkaç saniye sonra söner, oyunu kesmez. */
  gozIsaret(saniye: number): void {
    const el = this.root.querySelector<HTMLElement>('.gozisaret')!;
    el.textContent = MOLA_METIN.goz;
    el.hidden = false;
    clearTimeout(this.gozZaman);
    this.gozZaman = setTimeout(() => { el.hidden = true; }, saniye * 1000);
  }
  private gozZaman: ReturnType<typeof setTimeout> | undefined;

  /** Not 97: mola kartı (oyun durmuşken); Devam'a basınca kapanır. */
  molaKart(devam: () => void): void {
    const el = this.root.querySelector<HTMLElement>('.molakart')!;
    el.innerHTML = `<div><h4>${MOLA_METIN.baslik}</h4><p>${MOLA_METIN.mola}</p><button class="go">${MOLA_METIN.devam}</button></div>`;
    el.hidden = false;
    el.querySelector('button')!.addEventListener('click', () => { el.hidden = true; devam(); }, { once: true });
  }

  /** Haritadaki bir yerin üstünde kısa etiket (Not 95: eksik erişim öğeleri). null = gizle. */
  yerEtiketi(parca: { ikon: string; renk: string }[] | null, x = 0, y = 0): void {
    const el = this.root.querySelector<HTMLElement>('.yetiket')!;
    el.hidden = !parca;
    if (!parca) return;
    const html = parca.map((p) => `<span style="background:${p.renk}">${p.ikon}</span>`).join('');
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
  }

  /** Yerinde uçup kaybolan kısa yazı (Not 145, 147). */
  ucur(metin: string, tur: 'arti' | 'eksi' | 'kisi', x: number, y: number): void {
    const el = document.createElement('div');
    el.className = `paraucar ${tur}`;
    el.textContent = metin;
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
    el.addEventListener('animationend', () => el.remove());
    this.root.appendChild(el);
  }
  paraUcur(tutar: number, x: number, y: number): void {
    this.ucur(`${tutar > 0 ? '+' : '−'}${Math.round(Math.abs(tutar)).toLocaleString('tr-TR')} 🪙`, tutar > 0 ? 'arti' : 'eksi', x, y);
  }

  onBoruKapat: () => void = () => {};
  /** Yerin altı kartı (SORULAR 94); null = kapalı. Ses main'de. */
  boruKart(k: { baslik: string; metin: string } | null): void {
    const el = this.root.querySelector<HTMLElement>('.brcard')!;
    this.root.classList.toggle('boruda', !!k);
    el.hidden = !k;
    if (!k) return;
    el.innerHTML = `<div class="tkh"><span class="tki">💧</span><b>${k.baslik}</b><button class="x" aria-label="${BORU_KART.kapat}" title="${BORU_KART.kapat}">✖</button></div><p>${esc(k.metin)}</p>`;
    el.querySelector('.x')!.addEventListener('click', () => this.onBoruKapat());
  }

  /** Borudaki damla (ekran pikseli; null = gizle). */
  damla(x: number | null, y = 0): void {
    const el = this.root.querySelector<HTMLElement>('.damla')!;
    el.hidden = x === null;
    if (x !== null) el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  /** Takip modu kartı (Yaşayan şehir D). Metin değişince okunur; her karede çağrılabilir. */
  showTakip(k: TakipKart | null): void {
    this.root.classList.toggle('takipte', !!k);
    if (!k) { this.tkcard.hidden = true; this.takipAnahtar = this.takipMetin = ''; return; }
    const anahtar = `${k.ad}|${k.metin}|${k.zincir?.simdi ?? ''}|${k.ek ?? ''}|${k.not ?? ''}|${!!k.gunDugme}`;
    if (anahtar !== this.takipAnahtar) {
      const yeniMetin = k.metin !== this.takipMetin;
      this.takipAnahtar = anahtar;
      this.takipMetin = k.metin;
      const z = k.zincir ? `<div class="tkz">${k.zincir.adimlar.map((a, n) => `<span class="${n === k.zincir!.simdi ? 'on' : n < k.zincir!.simdi ? 'gecti' : ''}">${a}</span>`).join('<i>›</i>')}</div>` : '';
      this.tkcard.innerHTML = `<div class="tkh"><span class="tki">${k.ikon}</span><b>${k.ad}</b><small>${TAKIP_METIN.izliyor}</small>`
        + `<button data-tkbirak class="x" aria-label="${TAKIP_METIN.birak}">${TAKIP_METIN.birak}</button></div>`
        + `<p>${esc(k.metin)}</p>${z}${k.ek ?? k.not ? `<p class="tkek">${esc((k.ek ?? k.not)!)}</p>` : ''}${k.gunDugme ? `<button data-tkgun class="tkgun">${KISI_GUN_KART.dugme}</button>` : ''}<div class="tkbar"${k.ek ? ' hidden' : ''}><i></i></div>`;
      this.tkcard.classList.toggle('bitti', k.bitti);
      this.tkcard.classList.toggle('gunlu', !!k.gunlu);
      this.tkcard.hidden = false;
      if (yeniMetin) this.onSpeak(k.metin, false);
    }
    this.tkcard.querySelector<HTMLElement>('.tkbar i')!.style.width = `${Math.round(k.ilerleme * 100)}%`;
  }
  private gunluk: GunlukGorunum | null = null;
  /** Saate dokununca main günlüğü hazırlayıp openGunluk çağırır. */
  onGunluk: () => void = () => {};
  /** Yeni ay geldi, günlük henüz açılmadı: saatte nokta. */
  setGunlukYeni(on: boolean): void { this.root.querySelector('.clock')!.classList.toggle('yeni', on); }

  get gunlukAcik(): boolean { return !this.gcard.hidden; }
  gunlukKapat(): void { this.gcard.hidden = true; }

  openGunluk(v: GunlukGorunum): void {
    this.gunluk = v;
    this.dcard.hidden = this.rcard.hidden = this.scard.hidden = this.acard.hidden = this.ocard.hidden = true;
    const M = GUNLUK_METIN, f = (n: number) => n.toLocaleString('tr-TR');
    const g = v.gecen;
    const gecen = g ? `<h5>${M.gecenAy(g.ay)}</h5><p>${M.nufus(f(g.nufusBas), f(g.nufusSon))}</p>`
      + (g.satirlar.length ? `<ul>${g.satirlar.map(([ik, m]) => `<li><span>${ik}</span>${esc(m)}</li>`).join('')}</ul>` : `<p class="wait">${M.sakin}</p>`) : '';
    const y = v.yil;
    const yil = y ? `<div class="gyil"><h5>${M.yilOzeti(y.yil)}</h5><p>${M.yilNufus(f(y.nufus), f(y.nufusSon))}</p>`
      + (y.rozetYeni > 0 ? `<p>${M.yilRozet(y.rozetYeni)}</p>` : '') + (y.gorevYeni > 0 ? `<p>${M.yilGorev(y.gorevYeni)}</p>` : '')
      + (y.hatiraYeni > 0 ? `<p>${M.yilHatira(y.hatiraYeni)}</p>` : '') + '</div>' : '';
    const bu = `<h5>${M.buAy}</h5><p>${v.buAy ? `${v.buAy.ikon} ${v.buAy.kisa}` : v.mevsim}</p>`;
    const k = v.komsu ? `<h5>${M.komsundan}</h5><button class="gkomsu" data-gkomsu><span>${v.komsu.ikon}</span><b>${v.komsu.ad}</b> 💬 ${v.komsu.rica}</button>` : '';
    this.gcard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${M.baslik}</h4><small class="gtarih">${v.baslik}</small>${yil}${gecen}${bu}${k}`;
    this.gcard.hidden = false;
    this.setGunlukYeni(false);
    this.onSpeak(`${v.selam} ${y ? M.soz.yil : ''} ${v.buAy ? M.soz.ozelGun : v.mevsim}`, true);
    if (v.komsu) this.onSpeak(v.komsu.rica, false, v.komsu.sesi);
  }

  private komsular: KomsuKart[] = [];
  private komsuKey = '';
  /** İsimli komşular (Yaşayan şehir B): albümün ilk bölümü. */
  setKomsular(k: KomsuKart[]): void {
    const key = JSON.stringify(k);
    if (key === this.komsuKey) return;
    this.komsuKey = key;
    this.komsular = k;
    if (!this.acard.hidden) this.renderAlbum();
  }

  openAlbum(komsular = false): void {
    this.dcard.hidden = this.rcard.hidden = this.scard.hidden = true;
    this.acard.hidden = false;
    this.renderAlbum();
    if (komsular) { this.acard.scrollTop = 0; return; }
    const n = this.rozetler.length;
    // Not 135: okunan hâl sayısız, adlar ayrı cümle (virgülle birleşik liste tek cümle olur, kaydı yok)
    this.onSpeak(n ? `${ROZET_METIN.albumSoz} ${this.rozetler.map((id) => `${ROZETLER[id as keyof typeof ROZETLER].ad}.`).join(' ')}` : ROZET_METIN.albumBos, true);
  }

  /** Yıldız etiketleri haritada açık mı (Not 104); main yönetir. */
  yildizAcik = false;
  onYildizlar: (ac: boolean) => void = () => {};
  /** Mahalle yıldızları haritada (ekran konumu main verir); boş liste gizler. Dokunma haritadan gelir. */
  yildizEtiketleri(list: { yildiz: number; eksik?: string; kisa?: boolean; x: number; y: number }[]): void {
    const kap = this.root.querySelector<HTMLElement>('.yildizlar')!;
    while (kap.children.length < list.length) kap.append(document.createElement('div'));
    [...kap.children].forEach((el, k) => {
      const e = el as HTMLElement, v = list[k];
      e.hidden = !v;
      if (!v) return;
      const yildiz = (v.kisa ? MAHALLE_METIN.kisa : MAHALLE_METIN.yildiz)(v.yildiz), yazi = yildiz + (v.eksik ?? '');
      if (e.dataset.y !== yazi) { e.dataset.y = yazi; e.innerHTML = `<span>${yildiz}</span>${v.eksik ? `<i>${v.eksik}</i>` : ''}`; e.classList.toggle('tam', v.yildiz === 3); }
      e.style.transform = `translate(${Math.round(v.x)}px, ${Math.round(v.y)}px) translate(-50%, -50%)`;
    });
  }
  /** Albümü bu mahallenin satırında aç, ipucunu oku. */
  mahalleAc(m: Mahalle): void {
    this.openAlbum(true);
    const n = this.mahalleListe.findIndex((x) => x.i === m.i && x.j === m.j);
    const el = this.acard.querySelector<HTMLElement>(`[data-mah="${n}"]`);
    el?.scrollIntoView({ block: 'center' });
    el?.classList.add('secili');
    const eksik = MAHALLE_SIRASI.find((o) => !m.gecen.includes(o));
    this.onSpeak(eksik ? MAHALLE_OLCUT[eksik].eksik : MAHALLE_METIN.tam, true);
  }

  /** Mahalle puanları (Not 104); main verir, albüm açılınca okunur. */
  mahalleKaynak: () => Mahalle[] = () => [];
  /** Şehrin takımları (SORULAR 203); main verir, albüm açılınca okunur. */
  takimKaynak: () => TakimKartBilgi[] = () => [];
  private takimListe: TakimKartBilgi[] = [];
  /** Not 112: plan bölgesinin adı ve simgesi (main verir). */
  mahallePlanAd: (no: number) => { ad: string; ikon: string } | null = () => null;
  private mahalleListe: Mahalle[] = [];

  private mahalleHtml(): string {
    const MM = MAHALLE_METIN, l = (this.mahalleListe = this.mahalleKaynak());
    if (!l.length) return `<p class="asayi">${MM.bos}</p>`;
    const ornek = l.filter((m) => m.yildiz === 3).length;
    let parca = 0;
    return `<p class="asayi">${MM.sayi(ornek, l.length)}</p><button class="mgoster ${this.yildizAcik ? 'active' : ''}" data-mgoster>${this.yildizAcik ? MM.gizle : MM.goster}</button><div class="komsular">` + l.map((m, n) => {
      const pb = m.plan ? this.mahallePlanAd(m.plan) : null;
      const ad = pb ? esc(pb.ad) : MM.ad(++parca);
      const eksik = MAHALLE_SIRASI.find((o) => !m.gecen.includes(o));
      const olc = MAHALLE_SIRASI.map((o) => `<u class="${m.gecen.includes(o) ? 'ok' : ''}" title="${MAHALLE_OLCUT[o].ad}">${MAHALLE_OLCUT[o].ikon}</u>`).join('');
      return `<div class="komsu mah" data-mah="${n}"><span class="kik">${pb?.ikon || '🏘️'}</span><div><b>${ad}</b> <span class="myil">${MM.yildiz(m.yildiz)}</span>`
        + ` <button class="kyer" data-myer aria-label="📍">📍</button><i class="molc">${olc}</i>`
        + `<small>${eksik ? `💡 ${MAHALLE_OLCUT[eksik].eksik}` : MM.tam}</small></div></div>`;
    }).join('') + '</div>';
  }

  /** Albümde Takımlarım: ad, güç, kupalar; 📍 tesise götürür. */
  private takimHtml(): string {
    const E = TAKIM_KART, l = (this.takimListe = this.takimKaynak());
    if (!l.length) return `<p class="asayi">${E.albumBos}</p>`;
    return `<div class="komsular">${l.map((t, k) => `<div class="komsu" data-tk="${k}"><span class="kik">${SPORLAR[t.spor].ikon}</span><div><b>${t.ad}</b>${t.yer ? ` <button class="kyer" data-tkyer aria-label="📍">📍</button>` : ''}`
      + `<small>${E.ad[t.spor]}${t.yildiz ? ` · ${E.yildiz(t.yildiz)}` : ''}</small><small>${E.albumKupa(t.kupa)}</small></div></div>`).join('')}</div>`;
  }

  private fotoSerit(): string {
    const l = this.fotoKaynak();
    return l.length ? `<div class="fserit">${l.map((f) => `<button data-foto="${f.id}" aria-label="${FOTO_KART.album}"><img src="${esc(f.veri)}" alt=""></button>`).join('')}</div>` : '';
  }
  private renderAlbum(): void {
    const ad = this.root.querySelector('.title .name')?.textContent ?? '';
    const M = ROZET_METIN, var_ = new Set(this.rozetler);
    const kartlar = ROZET_SIRASI.map((id) => {
      const r = ROZETLER[id], ok = var_.has(id), k = ok ? this.rozetKat[id] ?? 1 : 0;
      const kat = k > 1 ? `<em class="rkat k${k}">${M.rozetKat(k)}</em>` : '';
      const alt = ok ? `${r.neden}<i>${k >= ROZET_KADEME ? M.enUst : M.sonraki}</i>` : r.ipucu;
      return `<div class="rozet ${ok ? 'ok' : ''}">${kat}<span>${r.ikon}</span><b>${r.ad}</b><small>${alt}</small></div>`;
    }).join('');
    const KM = KOMSULAR_METIN;
    const komsu = this.komsular.length ? this.komsular.map((k) => `<div class="komsu" data-komsu="${k.id}"><span class="kik">${k.ikon}</span>`
      + `<div><b>${k.ad}</b>${k.yer[0] >= 0 ? ` <button class="kyer" data-kyer="${k.id}" aria-label="📍">📍</button>` : ''}`
      + `<small>${k.rica ? `💬 ${k.rica}` : k.bitti ? `💛 ${KM.tamam}` : KM.sonra}</small>`
      + (k.hatiralar.length ? `<i>${k.hatiralar.map((h) => `<u title="${h.kisa}">${h.ikon}</u>`).join('')}</i>` : '') + `</div></div>`).join('')
      : `<p class="asayi">${KM.bos}</p>`;
    this.acard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${M.baslik(esc(ad))}</h4><button class="fcek" data-foto="cek">📷 ${FOTO_KART.cek}</button>${this.fotoSerit()}<button class="mgoster" data-ogren>${OGREN_KART.dugme}</button>`
      + `<h5>${KM.dugme}</h5><div class="komsular">${komsu}</div><h5>${MAHALLE_METIN.baslik}</h5>${this.mahalleHtml()}<h5>${TAKIM_KART.album}</h5>${this.takimHtml()}<h5>${ROZET_METIN.dugme}</h5>`
      + `<p class="asayi">${M.sayi(var_.size, ROZET_SIRASI.length)}</p><div class="rozetler">${kartlar}</div>`;
  }

  private scard!: HTMLElement;
  private su: SuDurum | null = null;
  /** Su kartı (Not 56): üretim, tüketim, kuraklık, kampanya. main her yenilemede verir. */
  get suAcik(): boolean { return !this.scard.hidden; }
  setSu(d: SuDurum): void {
    const prev = this.su;
    this.su = d;
    if (prev?.kurak !== d.kurak) this.root.querySelector('.util[data-k="su"]')!.classList.toggle('kurak', d.kurak);
    if (!this.scard.hidden && (!prev || prev.kurak !== d.kurak || JSON.stringify(prev.usta) !== JSON.stringify(d.usta) || prev.baraj !== d.baraj || prev.sizinti !== d.sizinti || prev.cokKullanim !== d.cokKullanim || prev.depo !== d.depo || prev.ormanVar !== d.ormanVar || prev.kampanyaSaat !== d.kampanyaSaat || prev.bekleSaat !== d.bekleSaat || Math.abs(prev.uretim - d.uretim) + Math.abs(prev.tuketim - d.tuketim) > 1)) this.renderSu();
  }

  /** Kaynak kartı (SORULAR 170): içerik main'den, `sim/kaynak.ts`. */
  kaynakOku: (id: KaynakId) => KaynakBilgi = (id) => ({ id, uretim: 0, istenen: 0, durum: 'yeter', soz: '' });
  private kcard!: HTMLElement;
  private kaynakId: KaynakId = 'elektrik';
  private kaynakHtml = '';

  /** Simgeye dokunuldu: aç, aynı simgeyse kapat, başkasıysa değiştir. */
  private kaynakAc(id: KaynakId): void {
    if (!this.kcard.hidden && this.kaynakId === id) { this.kcard.hidden = true; return; }
    this.kaynakId = id;
    this.kaynakHtml = '';
    this.kcard.hidden = false;
    this.kaynakYenile();
    this.onSpeak(this.kaynakOku(id).soz, true);
  }

  /** Açık kart şehirle birlikte yenilenir; göstergesi kalkan kaynağın kartı kapanır. */
  kaynakYenile(): void {
    if (this.kcard.hidden) return;
    if (this.root.querySelector<HTMLElement>(`.util[data-k="${this.kaynakId}"]`)!.hidden) { this.kcard.hidden = true; return; }
    const html = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${KAYNAK_KART.baslik[this.kaynakId]}</h4>${this.kaynakUst(this.kaynakOku(this.kaynakId))}`;
    if (html !== this.kaynakHtml) this.kcard.innerHTML = this.kaynakHtml = html;
  }

  private kaynakKur(id: KaynakId): void {
    const e = this.kaynakOku(id).eylem;
    if (!e) return;
    this.kcard.hidden = this.scard.hidden = true;
    this.goTo(e);
  }

  /** Beş kaynağın ortak bölümü: miktarlar, çubuk, durum, cümle ve (Arcade) kur düğmesi. */
  private kaynakUst(d: KaynakBilgi): string {
    const K = KAYNAK_KART, f = (n: number) => Math.round(n).toLocaleString('tr-TR');
    const satir = (ad: string, n: number) => `<div class="ks"><span>${ad}</span><b>${f(n)}</b></div>`;
    const alinan = d.istenen + (d.satis && d.durum !== 'az' ? d.satis.dis + d.satis.depo + (d.satis.bekle ?? 0) : 0);
    const oran = d.satis ? (d.satis.depo > 0 ? 1 : d.uretim / Math.max(1, alinan)) : d.istenen > 0 ? d.uretim / d.istenen : 1;
    const e = this.yardim === 'arcade' ? d.eylem : undefined;
    const kur = !e ? '' : e.hizmet ? K.kur(hizmetIkon(e.hizmet, this.cag), hizmetAd(e.hizmet, this.cag)) : e.yog === 2 ? K.koy : YARDIM_METIN.gotur;
    return `<div class="kic"><div>${satir(K.uretilen, d.uretim - (d.ithal ?? 0))}` + satir(K.istenen[d.id], d.istenen)
      + (d.satis?.dis ? satir(K.dis, d.satis.dis) : '') + (d.satis?.depo ? satir(K.depo, d.satis.depo) : '') + (d.satis?.bekle ? satir(K.bekle, d.satis.bekle) : '') + (d.ithal ? satir(K.ithal, d.ithal) : '')
      + `<i class="kbar ${d.durum}"><u style="width:${Math.round(Math.min(1, oran) * 100)}%"></u></i><p class="kdurum">${K.durum[d.durum]}</p></div><div>`
      + `<p class="knot ${d.durum}">${d.soz}</p>` + (d.yil ? this.elektrikYil(d.yil, d.istenen) : '')
      + (d.bosa ? `<p class="kbosa">${K.bosa(hizmetIkon(d.bosa.id, this.cag), d.bosa.adet, d.bosa.bakim)}</p>` : '')
      + (d.kayip ? `<p class="kbosa">${K.kayip(d.kayip)}</p>` : '')
      + (kur ? `<button class="kkur" data-kur>${kur}</button>` : '') + '</div></div>';
  }

  /** SORULAR 293: on iki ayın üretimi ve şehrin istediği çizgi. */
  private elektrikYil(y: NonNullable<KaynakBilgi['yil']>, istenen: number): string {
    const E = ELEKTRIK_KART, f = (n: number) => Math.round(n).toLocaleString('tr-TR'), W = 252, H = 74, en = Math.max(1, istenen, ...y.aylar) * 1.08, b = W / 12, yy = (v: number) => H - v / en * H;
    if (y.kalanAy !== undefined) return `<p class="kbosa">${E.gecis(y.kalanAy)}</p>`;
    const p = (id: 'gunes' | 'ruzgar') => `<span>${E.verim[id]} <b>%${Math.round(elektrikPayi(id, y.ay) * 100)}</b></span>`;
    return `<div class="kyil"><h5>${E.baslik}</h5><svg viewBox="0 -14 ${W} ${H + 32}" role="img" aria-label="${E.oku(AYLAR[y.enAzAy], f(y.aylar[y.enAzAy]), f(istenen))}">`
      + y.aylar.map((v, a) => `<rect x="${(a * b + 1).toFixed(1)}" y="${yy(v).toFixed(1)}" width="${(b - 2).toFixed(1)}" height="${(H - yy(v)).toFixed(1)}" rx="3" fill="#2a78d6" opacity="${a === y.ay ? 1 : 0.45}"><title>${AYLAR[a]}: ${f(v)}</title></rect><text x="${(a * b + b / 2).toFixed(1)}" y="${H + 14}" text-anchor="middle"${a === y.ay ? ' font-weight="800"' : ''}>${AYLAR[a][0]}</text>`).join('')
      + `<line x1="0" x2="${W}" y1="${yy(istenen).toFixed(1)}" y2="${yy(istenen).toFixed(1)}" stroke="#24506a" stroke-width="2"/><text x="0" y="-4">— ${E.istenen}: ${f(istenen)}</text></svg>`
      + `<p>${E.enAz(AYLAR[y.enAzAy], f(y.aylar[y.enAzAy]))}</p><p class="kver">${p('gunes')}${p('ruzgar')}</p></div>`;
  }

  private renderSu(): void {
    const d = this.su;
    if (!d) return;
    const M = SU_METIN;
    const yeter = d.uretim >= d.tuketim;
    const kamp = d.kampanyaSaat > 0 ? `<p class="tip">${M.kampanyaSuruyor(d.kampanyaSaat)}</p>`
      : d.bekleSaat > 0 ? `<p class="wait">${M.kampanyaBekle(d.bekleSaat)}</p>`
        : `<p class="tip">${M.kampanyaAciklama}</p><button class="go kampanya" data-kampanya>${M.kampanyaDugme}</button>`;
    const k = d.usta?.kart, usta = !!k && d.usta!.basladi;
    this.scard.classList.toggle('susta', usta);
    if (k && usta) {
      this.scard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${SU_YONETIM_KART.baslik} <small>${SU_YONETIM_KART.tur(AYLAR[k.ay])}</small></h4>`
        + suUstaKart(k, d) + (d.kurak ? `<p class="wait">${M.kurak}</p>` : '') + (d.sizinti ? `<p class="wait">${M.sizinti(d.sizinti)}</p>` : '') + kamp
        + `<div class="sualt"><button data-boru>${d.sizinti ? BORU_KART.kacakDugme : BORU_KART.dugme}</button>${d.ekip ? '' : `<button data-suders>${AKADEMI_METIN.suDugme}</button>`}</div>`;
      return;
    }
    this.scard.innerHTML = `<button class="x" aria-label="${T.secim.kapat}">✖</button><h4>${M.baslik}</h4>`
      + this.kaynakUst({ ...this.kaynakOku('su'), uretim: d.uretim, istenen: d.tuketim, durum: yeter ? 'yeter' : 'az', soz: yeter ? M.yetiyor : this.suYetmiyor(d) })
      + this.suUsta(d)
      + `<p class="${d.kurak ? 'wait' : ''}">${d.kurak ? M.kurak : M.kurakYok}</p>`
      + (d.baraj !== undefined ? `<p class="${d.baraj < 0.3 ? 'wait' : ''}">${M.baraj(Math.round(d.baraj * 100))}</p><i class="sbar"><u style="width:${Math.round(d.baraj * 100)}%"></u></i>${d.baraj < 0.3 ? `<p class="wait">${M.barajBos}</p>` : ''}` : '')
      + (d.depo !== undefined ? `<p>${M.depo(d.depo)}</p>` : '')
      + (d.orman !== undefined ? `<p class="${d.ormanVar ? '' : 'wait'}">${(d.ormanVar ? M.orman : M.ormanAz)(Math.round(d.orman * 100))}</p>` : '')
      + (d.sizinti ? `<p class="wait">${M.sizinti(d.sizinti)}</p>` : '')
      + (d.uretim > 0 ? `<button class="go kampanya boru" data-boru>${d.sizinti ? BORU_KART.kacakDugme : BORU_KART.dugme}</button>` : '')
      + this.suAzaltan(d) + (this.suOneri(d) ? `<p class="tip">${this.suOneri(d)}</p>` : '') + kamp
      + (d.ekip ? `<p>${M.ekip}</p>` : `<button class="go kampanya" data-suders>${AKADEMI_METIN.suDugme}</button>`);
  }

  private suYetmiyor(d: SuDurum): string {
    return d.usta?.basladi ? SU_YONETIM_METIN.yetmiyor : SU_METIN.yetmiyor;
  }

  /** SORULAR 274: geçiş yılı, dolu kuyular ve azalan dere. */
  private suUsta(d: SuDurum): string {
    const u = d.usta, M = SU_YONETIM_METIN;
    if (!u) return '';
    return (u.basladi ? '' : `<p class="tip">${M.gecisKart(u.kalanAy)}</p>`)
      + (u.kuyuDolu ? `<p class="wait">${M.kuyuDolu}</p>` : '')
      + (u.basladi && u.dereAz ? `<p class="wait">${M.dereAz}</p>` : '') + (u.kart ? suGerekHtml(u.kart) : '');
  }

  /** Not 110: suyu azaltan nedenler (yalnızca şu an etkili olanlar). */
  private suAzaltan(d: SuDurum): string {
    const A = SU_METIN.azaltan;
    const l = [d.kurak ? A.kurak : '', d.baraj !== undefined && d.baraj < 0.5 && !d.kurak ? (d.cokKullanim ? A.kullanim : A.baraj) : '', d.sizinti ? A.sizinti : '', d.uretim < d.tuketim ? A.nufus : ''].filter(Boolean);
    return l.length ? `<p class="sazb">${SU_METIN.azaltanBaslik}</p><ul class="saz">${l.map((x) => `<li>${x}</li>`).join('')}</ul>` : '';
  }

  /** Not 110: danışman önerisi, en önemli tek adım. */
  private suOneri(d: SuDurum): string {
    const O = SU_METIN.oneri;
    if (d.uretim < d.tuketim) return d.usta?.basladi ? `💡 ${SU_YONETIM_METIN.oner[d.usta.oner]}` : O.kaynak;
    if (d.sizinti) return O.tamir;
    const azalıyor = d.kurak || (d.baraj !== undefined && d.baraj < 0.5);
    if (!azalıyor) return '';
    if (d.baraj !== undefined && d.cokKullanim && !d.kurak) return O.dinlendir;
    if (d.baraj !== undefined && (d.depo ?? 0) < 3) return O.depo;
    if (d.orman !== undefined && !d.ormanVar) return O.orman;
    if (d.kampanyaSaat <= 0 && d.bekleSaat <= 0) return O.kampanya;
    return '';
  }

  private suSpeech(): string {
    const d = this.su;
    if (!d) return '';
    const M = SU_METIN;
    return [`${d.uretim >= d.tuketim ? M.yetiyor : this.suYetmiyor(d)}.`, d.usta?.basladi && d.usta.dereAz ? SU_YONETIM_METIN.dereAz + '.' : '', d.kurak ? M.kurak : '', d.kampanyaSaat > 0 ? M.kampanyaSuruyorSoz : '', d.usta?.kart && d.uretim >= d.tuketim ? `${suGerekSoz(d.usta.kart)}.` : this.suOneri(d).replace('💡 ', '')].filter(Boolean).join(' ');
  }

  /** Su ve elektrik göstergesi: dolu = yetiyor, kırmızı = yetmiyor (yeni tesis kur). */
  setSupply(supply: Record<string, { uretim: number; tuketim: number }>): void {
    for (const el of this.root.querySelectorAll<HTMLElement>('.util')) {
      const s = supply[el.dataset.k!];
      el.hidden = !s;
      if (!s) continue;
      const r = s.tuketim > 0 ? s.uretim / s.tuketim : 1;
      const bar = el.querySelector('b')!;
      bar.style.width = `${Math.round(Math.min(1, r) * 100)}%`;
      el.classList.toggle('short', r < 1);
      el.title = `${T[el.dataset.k as 'su' | 'elektrik' | 'ekmek' | 'hammadde' | 'mal']}: ${Math.round(s.uretim).toLocaleString('tr-TR')} / ${Math.round(s.tuketim).toLocaleString('tr-TR')}`;
    }
  }

  private newsTimer = 0;
  /** Seslendirme: metni sesli oku (interrupt: söyleneni kes). main.ts bağlar. */
  /** tur: kendiliğinden okumanın türü (Not 45, ayara bağlı); yoksa oyuncu istedi, hep okunur. */
  onSpeak: (text: string, interrupt?: boolean, kim?: 'rehber' | 'haber', tur?: OkuTur) => void = () => {};
  onHush: () => void = () => {};

  /** Konuşurken ⏹ Sustur düğmesi görünür (Not 11). */
  setSpeaking(on: boolean): void {
    this.root.querySelector<HTMLElement>('.hush')!.hidden = !on;
    this.root.classList.toggle('hushing', on);
  }
  /** Şu anki ipucu metni (araç seçilince okunur). */
  /** Okunan ipucu: " · " ile eklenen parçalar ayrı cümle olur, fiyat gibi sayılı parçalar okunmaz (kayıtlı sesler bulunsun). */
  get hintText(): string {
    return ipucuSozu(this.hintEl.textContent ?? '');
  }
  private missionText = '';
  private missionNo = -1;
  /** Kısa haber balonu (olay çözüldü, yardım ipucu). Sesli de okunur; balona dokununca yeniden okunur. */
  private newsAt: [number, number] | null = null;
  /** Balondaki haberin okunan hâli ve konuşmacısı (dokununca yeniden okunur). */
  private newsSoz = '';
  private newsKim: 'rehber' | 'haber' = 'haber';
  /** Öneri haberi: Arcade yardımda balona dokununca açılan araç. */
  private newsEylem: Eylem | undefined;

  /** Haber balonu; yeri varsa 📍 ile gösterilir ve dokununca kamera oraya gider. */
  /** tur: hangi ayara bağlı okunur (Not 45); null: oyuncunun dokunuşuna yanıt, hep okunur. */
  say(text: string, i = -1, j = -1, tur: OkuTur | null = 'haber', kim: 'rehber' | 'haber' = 'haber', soz = text, eylem?: Eylem): void {
    const el = this.root.querySelector<HTMLElement>('.news')!;
    this.newsEylem = this.yardim === 'arcade' ? eylem : undefined;
    this.newsAt = i >= 0 && j >= 0 ? [i, j] : null;
    this.newsSoz = soz; this.newsKim = kim;
    el.textContent = this.newsAt ? `${text} 📍` : this.newsEylem ? `${text} ${YARDIM_METIN.gotur}` : text;
    el.hidden = false;
    el.classList.toggle('uzun', text.length > 110);
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(this.newsTimer);
    this.newsTimer = window.setTimeout(() => { el.hidden = true; }, this.newsEylem ? 9000 : text.length > 110 ? 8000 : this.newsAt ? 5000 : 3200);
    this.onSpeak(soz, false, kim, tur ?? undefined);
  }

  setDebug(text: string | null): void {
    this.debugEl.hidden = text === null;
    if (text !== null) this.debugEl.textContent = text;
  }
}

/**
 * Ekrandaki ipucundan okunacak metin. Ekran "Evler için alan boya · Şehir: ..." ya da "... · 🪙300 / kare" gösterir;
 * birleşik hâlin kaydı olmaz (bütün metin tarayıcı sesine düşerdi). Parçalar ayrı cümle olur, sayılı parçalar atlanır.
 */
export function ipucuSozu(ekran: string): string {
  return ekran.split(' · ').map((p) => p.trim()).map((p) => (p.startsWith('🔒') ? T.butce.kilitliSoz : p)).filter((p) => p && !/\d/.test(p))
    .map((p) => (/[.!?…:]$/.test(p) ? p : `${p}.`)).join(' ');
}
