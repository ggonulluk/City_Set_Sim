import { DURGUN_IZ, TICARET } from '../data/ekonomiUsta';
import { FIRTINA } from '../data/firtina';
import { GAR } from '../data/gar';
import type { VapurSefer } from './vapur';
import type { Bacak } from './aktarma';
import { ETKI } from '../data/olaylar';
import { ORGANIZE } from '../data/organize';
import { AKTARMA, TOPLU } from '../data/topluTasima';
import { KARGO } from '../data/kargo';
import type { Rng } from './rng';
import { findGraphPath, findPath } from './pathfind';
import { clamp } from './math';
import { GISE } from '../data/gise';
import { YAYA_UST } from '../data/yayaUst';
import { ustBoy, ustNokta } from './yayaUst';
import { OTEL } from '../data/pazarOtel';
import { OTOBUS } from '../data/otobus';
import { OTOBUSLERIM } from '../data/otobuslerim';
import { karsilanan, onerilen, type TurOlcu } from './otobuslerim';
import { BANKET, OTOYOL, GECIS, KATLI, KAVSAK, RoadType, speedFactor, TRAFIK, YOLLAR, YURUME, BISIKLET, type YolTanimi } from '../data/yollar';
import { KOY } from '../data/koy';
import { hash2 } from './rng';
import { agirArac, yokusCarpani } from './yokus';
import { rampaAna } from './rampa';
import type { Building, World } from './world';
import { GUN, dilim, ETKINLIK, etkinlik, OKUL_TATIL } from '../data/zaman';
import { ARACLAR, AracTuru, DIS, GEZI, GOREV_ARACI, GUNDELIK, MAC, OTOGAR, YUK, YUK_ARACI } from '../data/araclar';
import { BINALAR } from '../data/binalar';
import { RAY, RAYLAR, VAPUR } from '../data/raylar';
import type { RailNet } from './rail';
import { HIZMETLER } from '../data/hizmetler';
import { SUS_SIRASI } from '../data/suslar';
import type { Organize } from './organize';
import type { OkulYolu } from './okulYolu';
import { OKUL_YOLU } from '../data/okulYolu';
import type { EglenceSemti } from './eglenceSemti';
import { EGLENCE_SEMTI } from '../data/eglenceSemti';
import type { Koruluk } from './koruluk';
import { CAY_NO, tasYurunur, type KordonDugum, type KordonGezi } from './kordon';
import { KORDON } from '../data/kordon';
import { KORULUK } from '../data/koruluk';
import type { GunYer } from '../data/kisiGun';
import { geziYeri, varisAmaci, type TakipAmac } from '../data/takip';
import { Dugun } from './dugun';
import { Taraftarlar } from './taraftar';
import { Toplanma } from './toplanma';
import type { KisiGun } from './kisiGun';
import type { SporId } from '../data/takim';
import { durakTuru, yolcuPose, Yolcular, durakAnahtar, ISKELE } from './yolcu';
import { DurakTalep } from './durakTalep';

/** Not 122: meydan taşı zemin değeri; yaya için patika gibi yürünür. */

/** Ağırlıklı seçim listesi: büyük binalar daha sık seçilir. */
class Weighted<T> {
  items: T[] = [];
  private cum: number[] = [];
  total = 0;
  add(x: T, w: number): void {
    if (w <= 0) return;
    this.total += w;
    this.items.push(x);
    this.cum.push(this.total);
  }
  get length(): number { return this.items.length; }
  /** r ∈ [0, 1) */
  pick(r: number): T | null {
    if (!this.items.length) return null;
    const x = r * this.total;
    let lo = 0, hi = this.cum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (this.cum[m] > x) hi = m; else lo = m + 1; }
    return this.items[lo];
  }
}

/** Trafiğin dünyadan ihtiyaç duyduğu kısım (döngüsel bağımlılığı önlemek için arayüz). */

/** Not 116: köy patikası araç için tek şeritli, yavaş bir sokaktır. */
const KOY_YOL: YolTanimi = { ...YOLLAR[1], ad: 'Köy patikası', hiz: YOLLAR[1].hiz * KOY.patikaHiz, kapasite: 1 };
/** Bir oyun saati kaç saniye (150 tik, saniyede 10). */
const SAAT_SN = 15;

export interface TrafficWorld {
  /** SORULAR 255: dışarı giden yükün oranı (1 olağan) ve dışarıdan mal geliyor mu. */
  readonly disSevk?: number;
  readonly ithalVar?: boolean;
  /** Ekonominin havası: −1 durgun .. 1 canlı. */
  readonly ekoHava?: number;
  readonly tick: number;
  /** Oyuncunun seçtiği otobüs sayısı (SORULAR 233); yoksa kendiliğinden. */
  readonly otobusSayi?: number | null;
  /** Garlı istasyonlar (SORULAR 236): yolcu alanı `GAR.yakin`. */
  readonly garDuraklar?: ReadonlyMap<number, Building>;
  /** Organize sanayi (SORULAR 176). */
  readonly organize: Organize;
  /** Yürünen okullar: çocukları yürür, servis çıkmaz. */
  readonly okulYolu: OkulYolu;
  /** Eğlence semtleri: gezmeye gelen çoğalır. */
  readonly eglenceSemti: EglenceSemti;
  /** Koruluklar: yürüyüşe gelinir. */
  readonly koruluk: Koruluk;
  /** Kordon ve kıyı taşı yürüyüşü (SORULAR 267). */
  readonly kordonGezi: KordonGezi;
  kordonYer(k: number): KordonDugum | undefined;
  tasKot(k: number): number | undefined;
  readonly hava: { firtina?: number };
  readonly size: number;
  readonly roads: Uint8Array;
  readonly junctions: Uint8Array;
  /** Yaya yolları (araç giremez). */
  readonly paths: Uint8Array;
  /** Bisiklet yolu (Not 41): yol ya da patika karesinde. */
  readonly bikes: Uint8Array;
  /** Yaya geçitleri: yürümeyi patika gibi kolaylaştırır. */
  readonly crossings: Uint8Array;
  /** Yaya üst geçitleri (SORULAR 230): yaya yolun üstünden geçer, araç durmaz. */
  readonly yayaUst: Uint8Array;
  /** Süsler (otoparklar için) ve tüneller (otopark girişi yüzeydeki yoldan). */
  readonly decor: Uint8Array;
  readonly ek: Uint8Array;
  readonly tunnels: Uint8Array;
  /** Üst geçit (Not 38): havadaki kareye yalnızca kendi ekseninde girilir. */
  readonly viaduct: Uint8Array;
  stepOk(a: number, axis: number, b: number): boolean;
  /** Not 90: tek yönlü yol (0 iki yön; sim/tekYon.ts). */
  readonly tekYon: Uint8Array;
  /** Not 111: dönüşsüz katlı kavşakta düz geçilir. */
  katliDuzMu(k: number): boolean;
  readonly katliDuz: Uint8Array;
  /** Dönüşsüz karede yüzeydeki yolun ekseni (SORULAR 158). */
  katliAlt(k: number): number;
  readonly buildings: Map<number, Building>;
  readonly version: { buildings: number; roads: number; paths: number; decor: number; rails: number; junctions: number };
  /** Raylı hatlar: hemzemin geçit bariyeri ve raylıya geçen yolculuklar. */
  readonly railNet: RailNet;
  /** Not 125: açılır köprü kanadı kalkıkken orta kareler kapalı. */
  readonly acilir: { kapali(k: number): boolean };
  /** Not 64: vapur hatları (iki iskele karesi). */
  readonly vapurlar: [number, number][];
  readonly vapurSefer: VapurSefer;
  /** Fırtına: vapurlar iskelede bekliyor (SORULAR 262). */
  readonly vapurKapali?: boolean;
  /** Fırtınada su basan ve oyuncunun kapattığı yol kareleri (SORULAR 262). */
  readonly suda?: ReadonlySet<number>;
  readonly kapaliYol?: ReadonlySet<number>;
  /** Not 122: zemin kaplaması (meydan taşı yürünür) ve yayaların yürüdüğü duraklar. */
  readonly ground: Uint8Array;
  yayaDuraklari(): number[];
  /** Not 116: köy patikası: araç yavaşça geçer. */
  koyPatikasi(k: number): boolean;
  population: number;
  /** Oyun saati 0-24. */
  readonly hour: number;
  /** SORULAR 193: pazar tezgâhları kurulu mu; turist kalan oteller. */
  readonly pazarAcik: boolean;
  doluOteller(): Building[];
  /** Yılın ayı (Mart = 0): yaz tatilinde okul yok. */
  readonly ay: number;
  /** Arabasız gün sürüyor (SORULAR 148). */
  readonly arabasizGun?: boolean;
  /** Trafik kazası olan yol kareleri (SORULAR 164): araçlar yavaş geçer. */
  readonly kazalar?: ReadonlySet<number>;
  readonly day: number;
  roadAccess(b: Building): number;
  walkAccess(b: Building): number;
  kamyonetOf(key: number): number;
  idx(i: number, j: number): number;
  /** Not 103: ücret gişesi kareleri, sürücünün gözündeki ek süre ve geçişte para. */
  readonly gise: Uint8Array;
  /** SORULAR 169: otobüs durakları ve birbirine bağlı durak turları. */
  readonly otobus: Uint8Array;
  otobusTurlari(): number[][];
  giseSure(): number;
  giseGecti(): void;
  /** Not 118: yol karesinin yüksekliği (yokuş); NaN düz sayılır. */
  yolYuksek(k: number): number;
}

/** Araç: evden işe (ya da tersi) bir rota izler. */
export interface Car {
  id: number;
  path: number[];
  /** Rotadaki şu anki kare indeksi. */
  k: number;
  /** Bu karede giriş kenarından çıkış kenarına ilerleme (0..1). */
  t: number;
  /** Son tikteki hız (t birimi / saniye); görüntüde yumuşatma için. */
  v: number;
  lane: number;
  color: number;
  kind: AracTuru;
  /** Yola çıkış zamanı (saniye) ve trafiksiz ideal süre. */
  born: number;
  ideal: number;
  waited: number;
  /** Görev aracı ise bağlı olduğu olayın kimliği (varınca olaya haber verilir). */
  task?: number;
  /** Maç günü: ayrılan otopark karesi (varınca araba orada park eder). */
  park?: number;
  /** Maç günü yer bulamadı: stadyum çevresinde kalan tur sayısı. */
  search?: number;
  /** Takip modu için yolculuğun amacı (yalnızca anlatım; simülasyonu etkilemez). */
  amac?: TakipAmac;
  /** Belediye otobüsü: gittiği durak ve durakta kalan bekleme (saniye). */
  durak?: number;
  dur?: number;
  /** Düğün konvoyundaki sırası (SORULAR 208); 0 gelin arabası. */
  dugun?: number;
}

/** İşe yarayan durak: kare, yürüme uzaklığı (kare, her eksende), evlerin binme payı. */
interface Durak { k: number; i: number; j: number; r: number; pay: number; vapur?: boolean; otobus?: boolean }

export interface DurakAgi { durak: number; oran: number; uzak: { i: number; j: number } | null }

/** Turistik yer başına saniyede turist arabası. */
const TURIST_ORAN = 1 / 15;

/** Stadyum yakınındaki otopark (Not 24). */
interface MatchPark { cap: number; used: number; door: number; stadium: Building }

/**
 * Yaya: bir binadan yakındaki başka bir binaya kaldırımdan yürür, varınca kaybolur.
 * Düğüm = kare × 4 + köşe (0 KB, 1 KD, 2 GB, 3 GD: x batı/doğu, z kuzey/güney).
 * Yol karesinde köşeler kaldırımdır; iki köşe arasında yol kolu varsa geçmek karşıya geçmektir.
 */
export interface Walker {
  id: number;
  nodes: number[];
  /** Şu anki bölüm: nodes[k] → nodes[k+1]; t bölüm içinde 0..1. */
  k: number;
  t: number;
  /** Şu anki kare (nodes[k] karesi). */
  cur: number;
  color: number;
  /** Karşıya geçmek için bekleme süresi (saniye). */
  wait: number;
  /** Şu an karşıya geçtiği kare, yoksa -1. */
  crossing: number;
  /** Takip modu için yürüyüşün amacı. */
  amac?: TakipAmac;
  /** Otobüs yolcusu (sim/yolcu.ts): gittiği durak, durumu, sabit yeri ve yürüdüğü nokta, sırası, evi. */
  durak?: number;
  hal?: 'sira' | 'bekle' | 'bin' | 'yuru' | 'seyir' | 'toplan';
  /** Toplanma (sim/toplanma.ts): tabelanın karesi, dönüyor mu, evden çıkış gecikmesi (sn), alana girdiği nokta, `ara` içindeki adımı, ailesinin ortası. */
  toplan?: number;
  doner?: boolean;
  gecik?: number;
  kapi?: [number, number];
  adim?: number;
  orta?: [number, number];
  /** Taraftar (sim/taraftar.ts): takımının sporu (dönüşte de durur), gittiği tesis, izlemeye başladığı gün. */
  taraftar?: SporId;
  mac?: Building;
  seyirGun?: number;
  yer?: Pose;
  /** İskelede (kare): yükseklik oradan; `ara` = hedeften sonra yürünecek noktalar (salonun çevresinden). */
  iskele?: number;
  /** Aktarmalı yolculuk (SORULAR 236): bütün binişler ve kaçıncıda olduğu (bitince uzunluk kadar). */
  rota?: Bacak[];
  bacak?: number;
  ara?: [number, number][];
  hedef?: [number, number];
  sira?: number;
  sure?: number;
  /** Yürüdüğü araç (otobüs kimliği, raylıda −tren kimliği) ve beklediği yan. */
  arac?: number;
  yan?: 1 | -1;
  /** Trenle başka şehre gidiyor (SORULAR 241). */
  disari?: boolean;
  /** Metroda yer altında: çizilmez. */
  gizli?: boolean;
  ev?: Building;
  /** Çıktığı ve gittiği bina (SORULAR 231: günü izlenebilsin). */
  cikis?: Building;
  varis?: Building;
  /** Okula yürüyen çocuk: küçük çizilir. */
  cocuk?: boolean;
}

/** ust: üst geçitte köprü yüksekliğinin payı (0-1), kare: o geçit (yalnızca yayada). */
export interface Pose { x: number; z: number; dx: number; dz: number; ust?: number; kare?: number; /** Kordonun üstünün yüksekliği ve payı (0 zeminde, 1 kordonda). */ kot?: number; kotPay?: number }

const DIR_OF = (size: number, a: number, b: number): number => {
  const d = b - a;
  return d === size ? 0 : d === 1 ? 1 : d === -size ? 2 : 3;
};

/**
 * Bir karenin içindeki konum: giriş kenarından çıkış kenarına yumuşak eğri (ikinci derece Bezier).
 * offset: yol ortasından sağa uzaklık (şerit ya da kaldırım). Dönüşlerde otomatik kavis verir.
 */
export function pose(size: number, prev: number, cur: number, next: number, t: number, offset: number, out: Pose, gobek = false): Pose {
  const cx = (cur % size) + 0.5, cz = Math.floor(cur / size) + 0.5;
  const unit = (a: number, b: number): [number, number] => {
    const d = b - a;
    return d === 1 ? [1, 0] : d === -1 ? [-1, 0] : d > 0 ? [0, 1] : [0, -1];
  };
  const din = prev >= 0 ? unit(prev, cur) : next >= 0 ? unit(cur, next) : [0, 1] as [number, number];
  const dout = next >= 0 ? unit(cur, next) : din;
  const rin = [-din[1] * offset, din[0] * offset];
  const rout = [-dout[1] * offset, dout[0] * offset];
  const p0x = prev >= 0 ? cx - din[0] * 0.5 + rin[0] : cx + rout[0];
  const p0z = prev >= 0 ? cz - din[1] * 0.5 + rin[1] : cz + rout[1];
  const p2x = next >= 0 ? cx + dout[0] * 0.5 + rout[0] : cx + rin[0];
  const p2z = next >= 0 ? cz + dout[1] * 0.5 + rout[1] : cz + rin[1];
  if (gobek && prev >= 0 && next >= 0) return gobekPose(cx, cz, din, dout, [p0x - cx, p0z - cz], [p2x - cx, p2z - cz], t, Math.max(KAVSAK.gobekYaricap, Math.abs(offset)), out);
  const straight = din[0] === dout[0] && din[1] === dout[1];
  const p1x = straight ? cx + rin[0] : cx + rin[0] + rout[0];
  const p1z = straight ? cz + rin[1] : cz + rin[1] + rout[1];
  const u = 1 - t;
  out.x = u * u * p0x + 2 * u * t * p1x + t * t * p2x;
  out.z = u * u * p0z + 2 * u * t * p1z + t * t * p2z;
  out.dx = 2 * u * (p1x - p0x) + 2 * t * (p2x - p1x);
  out.dz = 2 * u * (p1z - p0z) + 2 * t * (p2z - p1z);
  if (Math.abs(out.dx) + Math.abs(out.dz) < 1e-6) { out.dx = dout[0]; out.dz = dout[1]; }
  return out;
}

/** Kübik eğride konum ve yön; g: kare merkezine göre. */
function kubik(a: number[], b: number[], c: number[], d: number[], t: number): [number, number, number, number] {
  const u = 1 - t, k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t;
  const e0 = u * u, e1 = 2 * u * t, e2 = t * t;
  return [
    a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3,
    (b[0] - a[0]) * e0 + (c[0] - b[0]) * e1 + (d[0] - c[0]) * e2, (b[1] - a[1]) * e0 + (c[1] - b[1]) * e1 + (d[1] - c[1]) * e2,
  ];
}

/**
 * Göbekte konum (SORULAR 161): adayı solunda bırakıp çevresinden dolanır. Üç parça: kare kenarından halkaya
 * giriş eğrisi, halka yayı, çıkış eğrisi; ilerleme (t) yol uzunluğuna göre dağıtılır ki hız sabit görünsün.
 * a, b: giriş ve çıkış noktası (kare merkezine göre).
 */
function gobekPose(cx: number, cz: number, din: number[], dout: number[], a: [number, number], b: [number, number], t: number, R: number, out: Pose): Pose {
  const T = Math.PI * 2, a0 = Math.atan2(a[1], a[0]);
  const don = (((a0 - Math.atan2(b[1], b[0])) % T) + T) % T; // soldaki ada çevresinde açı hep azalır
  const pay = Math.min(don / 2, 0.8);
  const halka = (w: number): [number, number] => [Math.cos(w) * R, Math.sin(w) * R];
  const g = halka(a0 - pay), c = halka(a0 - don + pay);
  const kol1 = Math.hypot(g[0] - a[0], g[1] - a[1]), kol2 = Math.hypot(b[0] - c[0], b[1] - c[1]);
  const yay = Math.max(0, don - 2 * pay) * R, tum = kol1 + yay + kol2;
  let s = t * tum, r: [number, number, number, number];
  const el1 = kol1 * 0.4, el2 = kol2 * 0.4;
  if (s < kol1) r = kubik(a, [a[0] + din[0] * el1, a[1] + din[1] * el1], [g[0] - g[1] / R * el1, g[1] + g[0] / R * el1], g, s / kol1);
  else if ((s -= kol1) < yay) { const p = halka(a0 - pay - s / R); r = [p[0], p[1], p[1], -p[0]]; }
  else r = kubik(c, [c[0] + c[1] / R * el2, c[1] - c[0] / R * el2], [b[0] - dout[0] * el2, b[1] - dout[1] * el2], b, Math.min(1, (s - yay) / kol2));
  out.x = cx + r[0]; out.z = cz + r[1]; out.dx = r[2]; out.dz = r[3];
  return out;
}

/** Çay bahçesinin çevresinden dolaşan yayanın kare ortasına uzaklığı (seki 0,4). */
export const CAY_YAYA = 0.45;

/** Yaya konumu için gereken harita katmanları. */
export interface WalkMap { size: number; paths: Uint8Array; roads: Uint8Array; crossings: Uint8Array; yayaUst: Uint8Array; kordonYer?(k: number): KordonDugum | undefined; tasKot?(k: number): number | undefined; decor?: Uint8Array }

/**
 * Köşe düğümünün konumu: kare merkezine göre kaldırım ya da patika ofseti.
 * Yaya geçidi karesinde köşeler yol boyunca zebranın iki ucuna çekilir: karşıya çizgilerin üstünden geçilir.
 */
export function nodePos(m: WalkMap, n: number): [number, number] {
  const k = n >> 2, q = n & 3, N = m.size, i = k % N, kd = m.kordonYer?.(k);
  if (kd) { // kordon eğridir: yaya eğrinin üstünde, ama karesinden taşmaz (yandaki binanın duvarına girmesin)
    const sig = (v: number, m: number) => Math.max(m + 0.08, Math.min(m + 0.92, v));
    return [sig(kd.x + (q & 1 ? 0.24 : -0.24), i), sig(kd.z + (q >> 1 ? 0.24 : -0.24), Math.floor(k / N))];
  }
  // Meydandaki çay bahçesinin (SORULAR 272) içinden geçilmez, çevresinden dolaşılır
  const o = m.roads[k] ? TRAFIK.yayaOfset : m.paths[k] ? 0.12 : m.decor?.[k] === CAY_NO ? CAY_YAYA : 0.3;
  let ox = o, oz = o;
  if (m.yayaUst[k] && m.roads[k]) { // merdivenin dibi: bulvarda kaldırımın iç yanı, otoyolda patikanın ortası
    const oto = m.roads[k] === OTOYOL.tur, along = oto ? YAYA_UST.serit : o, across = oto ? YAYA_UST.otoyol.alt : YAYA_UST.bulvar.kaldirim;
    if (yolDogu(m, k)) { ox = along; oz = across; } else { ox = across; oz = along; }
  }
  if (m.crossings[k] && m.roads[k]) {
    const ew = (i + 1 < N && !!m.roads[k + 1]) || (i > 0 && !!m.roads[k - 1]);
    if (ew) ox = 0.1; else oz = 0.1;
  }
  return [i + 0.5 + (q & 1 ? ox : -ox), Math.floor(k / N) + 0.5 + (q >> 1 ? oz : -oz)];
}

const yolDogu = (m: WalkMap, k: number) => { const i = k % m.size; return (i + 1 < m.size && !!m.roads[k + 1]) || (i > 0 && !!m.roads[k - 1]); };

/** a → b üst geçitten mi geçiyor: gidilen yaka (1 ya da -1), değilse 0. */
export function ustGecis(m: WalkMap, a: number, b: number): number {
  const k = a >> 2;
  if (k !== b >> 2 || !m.yayaUst[k] || !m.roads[k]) return 0;
  const bit = yolDogu(m, k) ? 2 : 1;
  return (a ^ b) === bit ? (b & bit ? 1 : -1) : 0;
}

function segLen(m: WalkMap, a: number, b: number): number {
  if (ustGecis(m, a, b)) return ustBoy(m.roads[a >> 2] === OTOYOL.tur);
  const [ax, az] = nodePos(m, a), [bx, bz] = nodePos(m, b);
  return Math.max(0.05, Math.hypot(bx - ax, bz - az));
}

/** Yayanın konumu: iki köşe arasında düz çizgi. extra: bölüm içinde ek ilerleme (görüntü yumuşatma). */
export function walkerPose(m: WalkMap, p: Walker, extra: number, out: Pose): Pose {
  out.ust = 0; out.kotPay = 0;
  if (p.yer) return yolcuPose(p, extra, out);
  const a = p.nodes[p.k], b = p.nodes[Math.min(p.k + 1, p.nodes.length - 1)];
  const s = ustGecis(m, a, b);
  if (s) {
    const k = a >> 2, oto = m.roads[k] === OTOYOL.tur, u = ustNokta(oto, s, p.t + extra / ustBoy(oto), m.yayaUst[k] === 2 && p.id % YAYA_UST.asansor.her === 0);
    const x = k % m.size + 0.5, z = Math.floor(k / m.size) + 0.5, ew = yolDogu(m, k);
    out.x = x + u.p[ew ? 0 : 1]; out.z = z + u.p[ew ? 1 : 0];
    out.dx = u.d[ew ? 0 : 1] || 0.001; out.dz = u.d[ew ? 1 : 0];
    out.ust = u.p[2]; out.kare = k;
    return out;
  }
  const [ax, az] = nodePos(m, a), [bx, bz] = nodePos(m, b);
  const len = Math.max(0.05, Math.hypot(bx - ax, bz - az));
  const t = p.t === 0 && p.wait > 0 ? 0 : Math.min(1, p.t + extra / len);
  out.x = ax + (bx - ax) * t;
  out.z = az + (bz - az) * t;
  const ka = m.tasKot?.(a >> 2), kb = m.tasKot?.(b >> 2), va = ka !== undefined, vb = kb !== undefined;
  if (va || vb) { const p = ka ?? kb!; out.kot = p + ((kb ?? p) - p) * t; out.kotPay = va && vb ? 1 : va ? 1 - t : t; }
  out.dx = bx - ax || 0.001;
  out.dz = bz - az;
  return out;
}

/** Araç rotasındaki şerit ofseti. */
export function laneOffset(roadType: number, lane: number): number {
  const def = YOLLAR[(roadType || 1) as 1 | 2 | 3];
  if (lane >= def.serit) return -def.seritOfset[(lane - def.serit) % def.serit]; // tek yönde karşı şerit (Not 90)
  return def.seritOfset[lane % def.serit];
}

/** Aracın bu karedeki yanal kayması (görüntü ve takip; tek yönde iki yanı da kullanır). */
export function aracOfset(roadType: number, tekYon: boolean, c: { lane: number; id: number }): number {
  return laneOffset(roadType, aracSerit(c, YOLLAR[(roadType || 1) as 1 | 2 | 3].serit, tekYon));
}

/** Aracın bu karedeki şeridi: iki yönde 0..serit-1; tek yönde 0..2·serit-1 (üstü karşı yanın şeritleri). */
export function aracSerit(c: { lane: number; id: number }, serit: number, tekYon: boolean): number {
  return tekYon ? c.id % (2 * serit) : c.lane % serit;
}

/** Işık durumu. ph: 0/1 yeşil eksen, 2 yaya yeşili. son, sonra: yalnızca akıllı ışıkta (sarının bitişi, yaya yeşilinden sonraki eksen). */
interface Isik { ph: number; t: number; call: boolean; lastPed: number; son?: number; sonra?: number }
/** 1 düz ışık, 5 akıllı ışık (Junction). */
const isikliTur = (tur: number): boolean => tur === 1 || tur === 5;

/**
 * Trafik: yolculuk üretimi, rota bulma, kuyruk ve sıkışma, yayalar.
 * Her kare için yumuşatılmış doluluk (load) tutulur: trafik haritası ve rota maliyeti bundan gelir.
 */
export class Traffic {
  cars: Car[] = [];
  walkers: Walker[] = [];
  /** Kare başına yumuşatılmış doluluk: 0 boş, 1 kapasite dolu. */
  readonly load: Float32Array;
  /** Ortalama (gerçek süre / ideal süre). 1 = trafik yok. */
  delayRatio = 1;
  /** Ortalama yolculuk süresi (saniye). */
  avgTripTime = 0;
  tripsDone = 0;
  maxCars = 300;
  /** Uzun beklemeden vazgeçen araç sayısı (ölçüm ve test). */
  vazgecSay = 0;
  /** Şerit → üstündeki araçların toplam boyu; şerit → kavşaktaki araçların orada ayırdığı boy (kare). */
  private serit = new Map<number, number>();
  private ayrilan = new Map<number, number>();
  maxWalkers = 200;

  private occ: Uint16Array;
  /** Kare başına yol bağlantı sayısı (3+ = kavşak). */
  private links: Uint8Array;
  private seenRoads = -1;
  /** Kavşakta bulunan araçların eksenleri: bit0 = kuzey-güney, bit1 = doğu-batı. */
  private axisOcc = new Map<number, number>();
  private junctionCount = new Map<number, number>();
  /** Not 90b: rampa karesinde ya da ona yaklaşan ana yol araçlarının gidiş yönleri (bit: DIR_OF), her tik. */
  private rampaDolu = new Map<number, number>();
  private lights = new Map<number, Isik>();
  /** Akıllı ışığa yaklaşan araçlar, eksene göre (Not 94). */
  private yaklasan = new Map<number, [number, number]>();
  /** Yayaların şu an karşıya geçtiği kareler ve yaya geçidinde bekledikleri kareler. */
  private pedCross = new Set<number>();
  private zebraWait = new Set<number>();
  /** Yakınında (GECIS.gecitYakin) yaya geçidi olan yol kareleri. */
  private nearZebra: Uint8Array;
  private seenZebra = -1;
  time = 0;
  private spawnAcc = 0;
  private walkAcc = 0;
  private freightAcc = 0;
  /** Ağırlık: konut kişi × araç çarpanı, iş yerleri iş sayısı. */
  private homes = new Weighted<Building>();
  private jobs = new Weighted<Building>();
  private shops = new Weighted<Building>();
  private stations: Building[] = [];
  private stadiums: Building[] = [];
  private busAcc = 0;
  private schools: Building[] = [];
  private cityHalls: Building[] = [];
  private postOffices: Building[] = [];
  private cargoDepots: Building[] = [];
  /** Gıda zinciri (Not 8) */
  private fields: Building[] = [];
  /** Not 114, 3. aşama: ambar varsa fırına buğday ambardan kamyonla gider. */
  private ambars: Building[] = [];
  private bakeries: Building[] = [];
  private markets: Building[] = [];
  private quarries: Building[] = [];
  private routineAcc = { servis: 0, otobus: 0, cop: 0, posta: 0, kargo: 0, gida: 0, ham: 0 };
  /** İnşaat yerleri (bina anahtarı); beton mikseri gönderilir. */
  private sites: Building[] = [];

  /** Dünya haber verir: bina çıktı ya da seviye atladı. */
  construction(b: Building): void {
    if (this.sites.length < 8) this.sites.push(b);
  }
  /** Maç var mı (stadyum varsa belirli günlerin akşamı). */
  get matchOn(): boolean {
    const h = this.w.hour;
    return this.stadiums.length > 0 && this.w.day % MAC.gun === 0 && this.w.day > 0 && h >= MAC.bas && h < MAC.bit;
  }
  private factories = new Weighted<Building>();
  /** Turistik yerler (Not 29): gündüz şehir dışından turist arabası gelir. */
  private sights: Building[] = [];
  /** Gezilecek yerler (park, müze, saray, lunapark): çekim gücüyle (SORULAR 128). */
  private gezi = new Weighted<Building>();
  private touristAcc = 0;
  /** Maç günü otoparkları: otopark karesi → yer. Süs ya da bina değişince yenilenir (dolu yerler korunur). */
  private parks = new Map<number, MatchPark>();
  private seenParks = '';
  private leaveAcc = 0;
  private wasMatch = false;
  /** Otoparklardaki taraftar arabası sayısı değişince artar (görüntü yeniden çizer). */
  parkVersion = 0;
  /** Bu maçın özeti: otoparka giren ve yer bulamayıp dolaşan araba sayısı. */
  matchStats = { parked: 0, circled: 0 };
  /** Harita kenarındaki yol kareleri: şehir dışı bağlantısı. */
  edges: number[] = [];
  private seenBuildings = -1;
  private seenPaths = '';
  /** Çalışan otobüs turları (belediye varken; bina, yol ya da durak değişince yenilenir). */
  otobusTurlari: number[][] = [];
  /** Durağa yürüyen, bekleyen ve otobüsteki yolcular. */
  readonly yolcular: Yolcular;
  /** Durakların gerçek yolcu sayısı (SORULAR 233). */
  readonly durakTalep: DurakTalep;
  /** Düğün konvoyu (SORULAR 208). */
  readonly dugun: Dugun;
  readonly taraftar: Taraftarlar;
  /** SORULAR 270: sarsıntıdan sonra toplanma. */
  readonly toplanma: Toplanma;
  /** Oyuncunun gününü izlediği kişi (SORULAR 231); kayda yazılmaz. */
  kisi: KisiGun | null = null;
  get sonrakiKimlik(): number { return this.nextId; }
  yeniKimlik(): number { return this.nextId++; }
  /** Evlerin otobüs durağına yürüyen payı (belediye payına eklenir). */
  /** Otobüs durağının payı: evlere yakınlıktan gelen pay × karşılanan istek (kendiliğindense hep 1). */
  get durakPayi(): number { return this.durakHam * this.otobusKat; }
  private durakHam = 0;
  private otobusKat = 1;
  private otobusKatN: number | null = null;
  /** 0..1: yolculukların ne kadarı yürüyerek yapılıyor (araba çıkmaz). Bina ya da patika değişince hesaplanır. */
  walkShare = 0;
  /** Bisikletle yapılan yolculuk payı (Not 41). */
  bikeShare = 0;
  /** 0..1: araba yolculuklarının ne kadarı trene, tramvaya, metroya geçti. */
  railShare = 0;
  /** railShare'in vapurla yapılan kısmı (Not 64; danışmanda ayrı gösterilir). */
  vapurShare = 0;
  /** İstasyon karesi → yakınındaki raylı kullanan kişi sayısı (görüntü ve danışman). */
  readonly stationRiders = new Map<number, number>();
  private nextId = 1;

  constructor(private w: TrafficWorld, readonly rng: Rng) {
    this.yolcular = new Yolcular(this, w);
    this.durakTalep = new DurakTalep(this, w);
    this.dugun = new Dugun(this);
    this.taraftar = new Taraftarlar(this.w as unknown as World, this);
    this.toplanma = new Toplanma(this.w as unknown as World, this);
    this.load = new Float32Array(w.size * w.size);
    this.occ = new Uint16Array(w.size * w.size);
    this.links = new Uint8Array(w.size * w.size);
    this.nearZebra = new Uint8Array(w.size * w.size);
  }

  private refreshLinks(): void {
    if (this.seenRoads === this.w.version.roads) return;
    this.seenRoads = this.w.version.roads;
    const N = this.w.size, r = this.w.roads;
    for (let k = 0; k < N * N; k++) {
      if (!r[k]) { this.links[k] = 0; continue; }
      const i = k % N, j = Math.floor(k / N);
      this.links[k] = (j + 1 < N && r[k + N] ? 1 : 0) + (i + 1 < N && r[k + 1] ? 1 : 0) + (j > 0 && r[k - N] ? 1 : 0) + (i > 0 && r[k - 1] ? 1 : 0);
    }
    this.edges = [];
    for (let k = 0; k < N * N; k++) {
      const i = k % N, j = Math.floor(k / N);
      if (r[k] && (i === 0 || j === 0 || i === N - 1 || j === N - 1)) this.edges.push(k);
    }
  }

  /** Şehir dışına bağlı mı (harita kenarına ulaşan yol var mı)? */
  get connected(): boolean {
    this.refreshLinks();
    return this.edges.length > 0;
  }

  isJunctionTile(k: number): boolean {
    return this.links[k] >= 3;
  }

  /**
   * Işıklı kavşakta hangi eksen yeşil: 0 = kuzey-güney, 1 = doğu-batı, -1 = herkese kırmızı.
   * Her kavşağın döngüsü biraz kaydırılır, hepsi aynı anda değişmesin.
   */
  lightAxis(k: number): number {
    const s = this.light(k);
    if (s.ph === 2) return -2;
    if (this.w.junctions[k] === 5 ? s.son !== undefined : s.t > KAVSAK.isikDongu / 2 - KAVSAK.tumKirmizi) return -1;
    return s.ph;
  }

  /** Işık durumu: 0 kuzey-güney yeşil, 1 doğu-batı yeşil, 2 yaya yeşil (araçlara kırmızı). */
  private light(k: number): Isik {
    let s = this.lights.get(k);
    if (!s) {
      const T = KAVSAK.isikDongu, t0 = hash2(k, 7) * T;
      s = { ph: t0 < T / 2 ? 0 : 1, t: t0 % (T / 2), call: false, lastPed: -1e9 };
      this.lights.set(k, s);
    }
    return s;
  }

  /** Işıkları ilerlet. Yaya yeşili döngüye yalnızca bekleyen yaya varsa girer. */
  advanceLights(dt: number): void {
    const half = KAVSAK.isikDongu / 2;
    for (const [k, s] of this.lights) {
      const tur = this.w.junctions[k];
      if ((tur !== 1 && tur !== 5) || !this.isJunctionTile(k)) { this.lights.delete(k); continue; }
      s.t += dt;
      if (tur === 5) { this.akilliIsik(k, s); continue; }
      s.son = undefined;
      const dur = s.ph === 2 ? KAVSAK.yayaYesil : half;
      if (s.t < dur) continue;
      s.t -= dur;
      if (s.ph === 0) s.ph = 1;
      else if (s.ph === 1 && s.call) { s.ph = 2; s.call = false; s.lastPed = this.time; }
      else s.ph = 0;
    }
  }

  /** Akıllı ışık: yeşil, bekleyenin olduğu yöne; boşalan yön sırayı hemen verir. */
  private akilliIsik(k: number, s: Isik): void {
    const A = KAVSAK.akilli;
    if (s.ph === 2) {
      if (s.t >= KAVSAK.yayaYesil) { s.ph = s.sonra ?? 0; s.t = 0; s.son = undefined; }
      return;
    }
    if (s.son === undefined) {
      const y = this.yaklasan.get(k), ben = y?.[s.ph] ?? 0, obur = y?.[1 - s.ph] ?? 0;
      if ((obur > 0 || s.call) && s.t >= (ben ? A.enCok : A.enAz)) s.son = s.t + KAVSAK.tumKirmizi;
    } else if (s.t >= s.son) {
      const sonra = 1 - s.ph;
      if (s.call) { s.ph = 2; s.sonra = sonra; s.call = false; s.lastPed = this.time; } else s.ph = sonra;
      s.t = 0; s.son = undefined;
    }
  }

  /** Yaya bu ışıklı kavşakta şimdi karşıya geçmeye başlayabilir mi? Başlayamazsa düğmeye basar. */
  private pedGreen(k: number): boolean {
    const s = this.light(k);
    if (s.ph === 2 && s.t < KAVSAK.yayaBaslama) return true;
    s.call = true;
    return false;
  }

  /** Işıkta bekleyen bisikletli (SORULAR 222) yaya düğmesine basar: arabasız sokakta akıllı ışık da sıra versin. */
  dugmeyeBas(k: number): void { this.light(k).call = true; }

  /** Bu ışıklı kavşakta son döngülerde yaya yeşili yandı mı (danışman için)? */
  pedCalls(k: number): boolean {
    const s = this.lights.get(k);
    return !!s && this.time - s.lastPed < KAVSAK.isikDongu * 2;
  }

  /** Araç bu kareye girmemeli mi: yaya geçiyor ya da yaya geçidinde bekliyor. */
  pedBlocks(k: number): boolean {
    return this.pedCross.has(k) || this.zebraWait.has(k);
  }

  /** Bir aracın kavşağa girişi uygun mu? axis: aracın hareket ekseni. */
  /** cikis: araç kavşaktan sonra hangi yöne gidecek (DIR_OF; bilinmiyorsa -1). */
  private junctionAllows(k: number, axis: number, cikis = -1): boolean {
    const type = this.w.junctions[k];
    const occ = this.axisOcc.get(k) ?? 0;
    const other = occ & (axis === 0 ? 2 : 1);
    if (type === 1 || type === 5) return this.lightAxis(k) === axis && !other;
    if (type === 2) return (this.junctionCount.get(k) ?? 0) < KAVSAK.gobekKapasite;
    if (type === 3) return true; // katlı: yönler ayrı katlarda
    if (type === 4) { // rampa: ana yol hiç beklemez, yan yol boşluk kollar
      const ana = rampaAna(this.w.size, this.w.roads, k, this.w.tekYon);
      if (axis === ana) return true;
      // Yan yol yalnızca katılacağı yöndeki boşluğu kollar; ana yolu karşıya geçecekse iki yön de boş olmalı
      const dolu = this.rampaDolu.get(k) ?? 0;
      const cikisAna = cikis >= 0 && (cikis === 0 || cikis === 2 ? 0 : 1) !== axis;
      return cikisAna ? !(dolu & (1 << cikis)) : !dolu;
    }
    return !other; // yol ver: çapraz yönden gelen varsa bekle
  }

  private junctionSpeed(k: number): number {
    if (!this.isJunctionTile(k)) return 1;
    const type = this.w.junctions[k];
    return type === 1 || type === 5 ? KAVSAK.hizIsik : type === 2 ? KAVSAK.hizGobek : type === 3 ? KATLI.hiz : type === 4 ? KAVSAK.hizRampa : KAVSAK.hizYolVer;
  }

  /** 0..1: trafik ne kadar akıcı (1 = çok iyi). */
  get score(): number {
    return clamp(1 / this.delayRatio, 0, 1);
  }

  get roadCount(): number {
    let n = 0;
    for (const r of this.w.roads) if (r) n++;
    return n;
  }

  /** Yollar değiştiğinde: artık geçersiz rotadaki araçları ve yayaları kaldır. */
  onRoadsChanged(): void {
    const r = this.w.roads, N = this.w.size;
    // Yolu kalkan ya da tek yöne ters düşen rotadaki araçlar kalkar
    this.cars = this.cars.filter((c) => c.path.slice(c.k).every((k, q, p) => r[k] && (q === 0 || this.w.stepOk(p[q - 1], Math.abs(k - p[q - 1]) === N ? 0 : 1, k))
      // Not 111: dönüşsüz katlı karede dönen rota da geçersiz
      && !(q > 0 && q + 1 < p.length && this.w.katliDuzMu(k) && Math.abs(k - p[q - 1]) !== Math.abs(p[q + 1] - k))));
    const pa = this.w.paths;
    this.walkers = this.walkers.filter((p) => p.hal === 'toplan' || p.nodes.slice(p.k).every((n) => r[n >> 2] || pa[n >> 2]));
  }

  /** Kalkan üst geçitten geçen ya da geçecek yayalar kaybolur (otoyolun ortasında kalmasınlar). */
  gecitKalkti(k: number): void {
    this.walkers = this.walkers.filter((p) => p.yer || !p.nodes.slice(p.k).some((n) => n >> 2 === k));
  }

  /** Bir karenin rota maliyeti (saniye). */
  /** Karenin yol tanımı: köy patikası yavaş bir sokak sayılır (Not 116). */
  yolOf(k: number): YolTanimi {
    const t = this.w.roads[k];
    return t ? YOLLAR[t] : this.w.koyPatikasi(k) ? KOY_YOL : YOLLAR[1];
  }

  costOf = (k: number): number => {
    const type = this.w.roads[k];
    if (!type) return this.w.koyPatikasi(k) ? 1 / (KOY_YOL.hiz * speedFactor(this.load[k])) : Infinity;
    const c = 1 / (YOLLAR[type].hiz * speedFactor(this.load[k]) * this.engel(k)) + (this.w.kapaliYol?.has(k) ? FIRTINA.su.kapali : 0);
    return this.w.gise[k] && type === OTOYOL.tur ? c + this.w.giseSure() : c;
  };

  /** Kaza ve su basması yavaşlatır; ikisi birden çarpılmaz, ağır olanı geçerli. */
  private engel(k: number): number {
    return Math.min(this.w.kazalar?.has(k) ? ETKI.kazaHiz : 1, this.w.suda?.has(k) ? FIRTINA.su.yavas : 1);
  }

  /** İki kare arasında bugünkü araba yolu; `bos`: yollar boşken (SORULAR 262: hangi yol işlek, o anki trafiğe göre değişmesin). */
  yolBul(a: number, b: number, bos = false): number[] | null { return this.rotaBul(a, b, bos ? this.sirenCost : this.costOf); }

  /** Yol kapandı ya da açıldı: duraklar ve otobüs turları yenilenir, yoldaki araçlar rotasına yeniden bakar. */
  yolKapandi(): void {
    this.bakilan = new WeakMap();
    if (!this.homes) return;
    this.otobusTurlari = this.cityHalls.length ? this.w.otobusTurlari() : [];
    this.railShare = this.computeRailShare();
  }
  private bakilan = new WeakMap<Car, number[]>();
  /** Rotası kapalı yoldan geçen araç sıradaki kareden sonrasını yeniden arar (geri dönmez); tikte en çok dört araç. */
  private kapalidanSap(): void {
    const kapali = this.w.kapaliYol;
    if (!kapali?.size) return;
    let n = 0;
    for (const c of this.cars) {
      if (this.bakilan.get(c) === c.path) continue;
      this.bakilan.set(c, c.path);
      const kare = c.path[c.k], son = c.path[c.path.length - 1];
      if (GOREV_ARACI(c.kind) || c.dugun !== undefined || c.k + 2 >= c.path.length || kapali.has(kare) || kapali.has(c.path[c.k + 1]) || kapali.has(son)) continue;
      if (!c.path.some((k, x) => x > c.k && kapali.has(k))) continue;
      const yol = this.rotaBul(c.path[c.k + 1], son, (k) => (k === kare ? Infinity : this.costOf(k)));
      if (yol && !yol.some((k) => kapali.has(k))) {
        const eski = this.idealSure(c.path.slice(c.k + 1), c.kind);
        c.path = [...c.path.slice(0, c.k + 1), ...yol];
        c.ideal += this.idealSure(yol, c.kind) - eski; // güvenlik için uzayan yol trafik puanını düşürmez
        this.bakilan.set(c, c.path);
      }
      if (++n >= 4) return;
    }
  }

  /** Üst geçit ya da tek yön varken komşu geçiş kuralı (yoksa hiç sorulmaz: hız). */
  private viaSeen = -1;
  private viaFn: ((a: number, axis: number, b: number) => boolean) | undefined;
  private get stepFn(): ((a: number, axis: number, b: number) => boolean) | undefined {
    if (this.viaSeen !== this.w.version.roads) {
      this.viaSeen = this.w.version.roads;
      this.viaFn = this.w.viaduct.some((v) => v) || this.w.tunnels.some((v) => v) || this.w.tekYon.some((v, k) => v && this.w.roads[k]) ? (a, axis, b) => this.w.stepOk(a, axis, b) : undefined;
    }
    return this.viaFn;
  }

  /** Not 111: dönüşsüz katlı kavşak varsa düz geçiş kuralı (yoksa hiç sorulmaz). */
  private duzSeen = '';
  private duzF: ((k: number) => boolean) | undefined;
  private get duzFn(): ((k: number) => boolean) | undefined {
    const key = this.w.version.junctions + ':' + this.w.version.roads;
    if (this.duzSeen !== key) {
      this.duzSeen = key;
      this.duzF = this.w.viaduct.some((v) => v & 4) || this.w.katliDuz.some((v, k) => v && this.w.junctions[k] === 3) ? (k) => this.w.katliDuzMu(k) : undefined;
    }
    return this.duzF;
  }

  /** Not 118: a'dan b'ye geçişin yokuş eğimi (artı = yukarı; tünel, köprü, üst geçit NaN). */
  egim(a: number, b: number): number {
    return this.w.yolYuksek(b) - this.w.yolYuksek(a);
  }

  /** Rota: yokuş ek süresi (otomobil gözüyle; ağır araç da aynı rotayı seçer). */
  private yokusEk = (a: number, b: number, c: number): number => c * (1 / yokusCarpani(this.egim(a, b)) - 1);

  private altFn = (k: number): number => this.w.katliAlt(k);

  /** İki kare arasında rota (test ve araçlar için). */
  route(from: number, to: number): number[] | null {
    return this.rotaBul(from, to, this.costOf);
  }

  /**
   * Görev aracının en hızlı rotası (SORULAR 218): siren kuyruğa, kazaya ve gişeye takılmaz,
   * bu yüzden kalabalıktan kaçıp yolunu uzatmaz; yalnızca yol türü ve yokuş sayılır.
   */
  sirenRota(from: number, to: number, haric?: Set<number>, dar?: Set<number>): number[] | null {
    return this.rotaBul(from, to, haric?.size || dar?.size ? (k) => (haric?.has(k) ? Infinity : dar?.has(k) ? 1 / YOLLAR[RoadType.Sokak].hiz : this.sirenCost(k)) : this.sirenCost);
  }
  private sirenCost = (k: number): number => (this.w.roads[k] || this.w.koyPatikasi(k) ? 1 / (this.yolOf(k).hiz * (this.w.suda?.has(k) ? FIRTINA.su.yavas : 1)) : Infinity);

  /** Verilen maliyetle rota: yolun bütün kuralları (tek yön, katlı kavşak, tünel, yokuş) geçerli. */
  rotaBul(from: number, to: number, cost: (k: number) => number): number[] | null {
    return findPath(this.w.size, from, to, cost, 1 / OTOYOL.enHizli, 20000, this.stepFn, this.yokusEk, this.duzFn, this.altFn);
  }

  /** Trafiksiz ideal süre (yokuş dahil: gecikme ölçüsü yalnızca kalabalığı saysın). dar: hâlâ sokakmış gibi sayılan kareler. */
  idealSure(path: number[], kind: AracTuru, dar?: Set<number>): number {
    let s = 0;
    const agir = agirArac(kind);
    for (let q = 0; q < path.length; q++) {
      const k = path[q];
      s += 1 / ((dar?.has(k) ? YOLLAR[RoadType.Sokak] : this.yolOf(k)).hiz * (q ? yokusCarpani(this.egim(path[q - 1], k), agir) : 1));
    }
    return s / ARACLAR[kind].hiz;
  }

  step(dt: number, roadCount: number): void {
    this.time += dt;
    this.refreshLinks();
    this.refreshBuildings();
    this.refreshParks();
    this.kapalidanSap();
    const m = this.matchOn;
    if (m && !this.wasMatch) this.matchStats = { parked: 0, circled: 0 };
    this.wasMatch = m;
    this.spawnTrips(dt);
    this.leaveParks(dt);
    this.advanceLights(dt);
    this.moveCars(dt);
    this.moveWalkers(dt, roadCount);
  }

  // ---------- Maç günü otoparkı (Not 24) ----------

  /** Stadyumun yakınındaki otoparklar; dolu yer sayısı korunur. */
  private refreshParks(): void {
    const key = `${this.w.version.decor}.${this.w.version.buildings}.${this.w.version.roads}`;
    if (key === this.seenParks) return;
    this.seenParks = key;
    const N = this.w.size, old = this.parks;
    this.parks = new Map();
    if (!this.stadiums.length) { if (old.size) this.parkVersion++; return; }
    const ids = { [SUS_SIRASI.indexOf('otopark') + 1]: 'otopark', [SUS_SIRASI.indexOf('katliOtopark') + 1]: 'katliOtopark' } as Record<number, 'otopark' | 'katliOtopark'>;
    for (let k = 0; k < this.w.decor.length; k++) {
      const kind = ids[this.w.decor[k]];
      if (!kind) continue;
      const i = k % N, j = (k - i) / N;
      const stadium = this.nearStadium(i, j);
      const door = this.doorOf(i, j);
      if (!stadium || door < 0) continue;
      const cap = MAC.yer[kind];
      this.parks.set(k, { cap, used: Math.min(cap, old.get(k)?.used ?? 0), door, stadium });
    }
    this.parkVersion++;
  }

  /** MAC.yakin kare içindeki en yakın stadyum. */
  private nearStadium(i: number, j: number): Building | null {
    let best: Building | null = null, bd = Infinity;
    for (const s of this.stadiums) {
      const n = HIZMETLER.stadyum.boyut;
      const dx = Math.max(s.i - i, 0, i - (s.i + n - 1)), dz = Math.max(s.j - j, 0, j - (s.j + n - 1));
      const d = Math.max(dx, dz);
      if (d <= MAC.yakin && d < bd) { bd = d; best = s; }
    }
    return best;
  }

  /** Otoparkın girişi: yanındaki yüzey yolu karesi (yoksa -1). */
  private doorOf(i: number, j: number): number {
    const N = this.w.size;
    for (const [di, dj] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const x = i + di, z = j + dj;
      if (x < 0 || z < 0 || x >= N || z >= N) continue;
      const k = z * N + x;
      if (this.w.roads[k] && !this.w.tunnels[k]) return k;
    }
    return -1;
  }

  /** Bu stadyuma en yakın boş yerli otopark; yer ayrılır. */
  private reservePark(st: Building): [number, MatchPark] | null {
    let best: [number, MatchPark] | null = null, bd = Infinity;
    const N = this.w.size;
    for (const e of this.parks) {
      const p = e[1];
      if (p.stadium !== st || p.used >= p.cap) continue;
      const i = e[0] % N, j = (e[0] - i) / N;
      const d = Math.abs(i - st.i) + Math.abs(j - st.j);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) { best[1].used++; this.parkVersion++; }
    return best;
  }

  /** Otopark karesindeki taraftar arabası sayısı (görüntü için). */
  parkedAt(k: number): number {
    return this.parks.get(k)?.used ?? 0;
  }

  /** Otoparklardaki toplam taraftar arabası. */
  get parkedTotal(): number {
    let n = 0;
    for (const p of this.parks.values()) n += p.used;
    return n;
  }

  /** Stadyuma yakın otopark var mı (haber ve danışman için). */
  hasMatchParking(st?: Building): boolean {
    for (const p of this.parks.values()) if (!st || p.stadium === st) return true;
    return false;
  }

  /** Maç bitince otoparktakiler azar azar eve döner. */
  private leaveParks(dt: number): void {
    if (this.matchOn) { this.leaveAcc = 0; return; }
    const total = this.parkedTotal;
    if (!total) return;
    this.leaveAcc = Math.min(3, this.leaveAcc + Math.max(1, total) * MAC.cikis * dt);
    while (this.leaveAcc >= 1) {
      this.leaveAcc -= 1;
      const p = [...this.parks.values()].find((x) => x.used > 0);
      if (!p) return;
      const to = this.homes.length ? this.w.roadAccess(this.pick(this.homes)) : this.edges.length ? this.randomEdge() : -1;
      // Çıkış şeridi doluysa sonra dener; gidecek yer yoksa araba sessizce gider
      if (to >= 0 && to !== p.door && (this.cars.length >= this.aracTavani + 20 || !this.launch(p.door, to, AracTuru.Otomobil))) return;
      p.used--;
      this.parkVersion++;
    }
  }

  /** Yer bulamayan araba için stadyum çevresinde rastgele bir yol karesi. */
  private circleTarget(c: Car): number {
    const N = this.w.size, here = c.path[c.path.length - 1];
    const hi = here % N, hj = (here - hi) / N, R = MAC.dolasmaYaricap;
    for (let n = 0; n < 12; n++) {
      const x = hi + this.rng.int(-R, R), z = hj + this.rng.int(-R, R);
      if (x < 0 || z < 0 || x >= N || z >= N) continue;
      const k = z * N + x;
      if (k !== here && this.w.roads[k] && !this.w.tunnels[k]) return k;
    }
    return -1;
  }

  private refreshBuildings(): void {
    const v = this.w.version, pk = `${v.paths}.${v.decor}.${v.rails}` + (this.w.garDuraklar?.size ? [...this.w.garDuraklar.keys()].join() : '') + (this.w.otobus.includes(1) ? `.${v.roads}.${v.junctions}` : '');
    if (this.seenBuildings === this.w.version.buildings && this.seenPaths === pk) return;
    this.seenBuildings = this.w.version.buildings;
    this.seenPaths = pk;
    this.yolcular.yenile();
    this.durakTalep.yenile();
    this.homes = new Weighted();
    this.jobs = new Weighted();
    this.shops = new Weighted();
    this.factories = new Weighted();
    this.stations = [];
    this.stadiums = [];
    this.sights = [];
    this.gezi = new Weighted();
    this.schools = [];
    this.cityHalls = [];
    this.postOffices = [];
    this.cargoDepots = [];
    this.fields = []; this.ambars = []; this.bakeries = []; this.markets = []; this.quarries = [];
    for (const b of this.w.buildings.values()) {
      if (b.service) {
        // Hizmet binaları iş yeridir; park ve ibadet yerleri gezme/ziyaret yeridir.
        const def = HIZMETLER[b.service];
        this.jobs.add(b, def.calisan);
        if (def.ziyaret) this.shops.add(b, def.ziyaret);
        if (geziYeri(b.service)) this.gezi.add(b, def.ziyaret!);
        if (b.service === 'otogar') this.stations.push(b);
        if (b.service === 'okul' || b.service === 'lise') this.schools.push(b);
        if (b.service === 'belediye') this.cityHalls.push(b);
        if (b.service === 'postane') this.postOffices.push(b);
        if (b.service === 'kargo') this.cargoDepots.push(b);
        if (b.service === 'tarla') this.fields.push(b);
        if (b.service === 'ambar') this.ambars.push(b);
        if (b.service === 'firin') this.bakeries.push(b);
        if (b.service === 'market') this.markets.push(b);
        if (b.service === 'tasocagi' || b.service === 'maden') this.quarries.push(b);
        if (b.service === 'stadyum') this.stadiums.push(b);
        if (def.turistik) this.sights.push(b);
        continue;
      }
      if (!b.zone) continue;
      const def = BINALAR[b.zone][b.level - 1];
      if (b.zone === 1) { this.homes.add(b, def.kapasite * (def.arac ?? 1)); continue; }
      this.jobs.add(b, def.kapasite);
      (b.zone === 2 ? this.shops : this.factories).add(b, def.kapasite);
    }
    this.otobusTurlari = this.cityHalls.length ? this.w.otobusTurlari() : [];
    this.walkShare = this.computeWalkShare();
    this.bikeShare = this.computeBikeShare();
    this.railShare = this.computeRailShare();
  }

  /** Bu karede kaç araç var (tren hemzemin geçitte araç varken girmez). */
  carsOn(k: number): number {
    return this.occ[k];
  }

  /**
   * Raylı payı: bir ev, yakınındaki istasyonun hattında başka bir istasyon iş ya da dükkân yakınındaysa
   * yolculuklarının RAYLAR[tür].pay kadarını raylıyla yapar. Bina, patika ya da ray değişince hesaplanır.
   */
  /** Arabasız gün başlayınca ve bitince pay hemen yenilenir. */
  rayPayiYenile(): void { this.railShare = this.computeRailShare(); }
  private computeRailShare(): number {
    this.stationRiders.clear();
    this.vapurShare = this.durakHam = 0;
    const useful = this.yararliDuraklar();
    this.durakAgi = this.durakAgiHesapla(useful);
    // Fırtınada iskelenin yolcusu başka yoldan gider; durak ağı ölçüsü değişmez (öğüt ve görev şaşırmasın)
    if (this.w.vapurKapali) for (let n = useful.length - 1; n >= 0; n--) if (useful[n].vapur) useful.splice(n, 1);
    if (!useful.length) return 0;
    const kat = this.w.arabasizGun ? TOPLU.gun.payCarpan : 1; // SORULAR 148: yalnızca durağa yakın evler
    const evler = new Map<number, Set<Building>>(), iskeleEv = (k: number) => evler.get(k) ?? evler.set(k, new Set(this.yolcular.yakin(durakAnahtar(k, ISKELE)).ev)).get(k)!;
    let total = 0, ride = 0, vapurRide = 0, otobusRide = 0;
    for (const b of this.w.buildings.values()) {
      if (b.zone !== 1 || b.service) continue;
      const cap = BINALAR[1][b.level - 1].kapasite;
      total += cap;
      let best: Durak | null = null, pay = 0;
      for (const u of useful) if (Math.abs(u.i - b.i) <= u.r && Math.abs(u.j - b.j) <= u.r && (!best || u.pay > pay)) { best = u; pay = u.pay; }
      // SORULAR 258: iskelenin uzağındaki ev de vapura gelir, ama az
      if (!best && VAPUR.kara.acik) for (const u of useful) if (u.vapur && iskeleEv(u.k).has(b)) { const p = u.pay * VAPUR.kara.pay * this.yolcular.agirlik(durakAnahtar(u.k, ISKELE), b); if (p > pay) { best = u; pay = p; } }
      if (!best) continue;
      const binen = cap * pay * kat;
      if (best.otobus) { otobusRide += binen; continue; }
      ride += binen;
      if (best.vapur) vapurRide += binen;
      this.stationRiders.set(best.k, (this.stationRiders.get(best.k) ?? 0) + Math.round(binen));
    }
    if (!total) return 0;
    this.durakHam = Math.min(OTOBUS.azamiPay, otobusRide / total);
    const pay = Math.min(RAY.azamiPay, ride / total);
    this.vapurShare = ride ? pay * (vapurRide / ride) : 0;
    return pay;
  }

  /** İşe yarayan duraklar: hattın başka bir durağı iş ya da dükkân yakınında. */
  private yararliDuraklar(): Durak[] {
    const lines = this.w.railNet.activeLines;
    if ((!lines.length && !this.w.vapurlar.length && !this.otobusTurlari.length) || !this.destSum) return [];
    const n = this.w.size, W = n + 1, dest = this.destSum;
    const box = (i: number, j: number, r: number) => {
      const i0 = Math.max(0, i - r), j0 = Math.max(0, j - r), i1 = Math.min(n, i + r + 1), j1 = Math.min(n, j + r + 1);
      return dest[j1 * W + i1] - dest[j0 * W + i1] - dest[j1 * W + i0] + dest[j0 * W + i0];
    };
    // Kullanışlı istasyonlar: hattında başka bir istasyon iş/dükkân yakınında olanlar
    const useful: Durak[] = [];
    // SORULAR 236: kendi hattında iş olmayan durak, aktarmayla işe ulaşıyorsa daha az yolcuyla kullanışlı
    const aktarmali = (d: number, u: Durak) => { if (this.yolcular.aktarmalar(d, 'is').length) useful.push({ ...u, pay: u.pay * AKTARMA.durakPay }); };
    for (const l of lines) {
      const def = RAYLAR[l.kind], yakin = (k: number) => (l.kind === 1 && this.w.garDuraklar?.has(k) ? GAR.yakin : def.yakin);
      const st = l.stopIdx.map((x) => l.route[x]);
      const hasDest = st.map((k) => box(k % n, Math.floor(k / n), yakin(k)) > 0);
      const destCount = hasDest.filter(Boolean).length;
      st.forEach((k, x) => {
        const u: Durak = { k, i: k % n, j: Math.floor(k / n), r: yakin(k), pay: def.pay };
        if (destCount - (hasDest[x] ? 1 : 0) > 0) useful.push(u); else aktarmali(durakAnahtar(k, l.kind), u);
      });
    }
    // Not 64: vapur iskelesi, karşı iskelenin yakınında iş varsa kullanışlı
    for (const [a, b] of this.w.vapurlar) for (const [k, o] of [[a, b], [b, a]]) {
      const u: Durak = { k, i: k % n, j: Math.floor(k / n), r: VAPUR.yakin, pay: VAPUR.pay, vapur: true };
      if (box(o % n, Math.floor(o / n), VAPUR.yakin) > 0 || (VAPUR.kara.acik && VAPUR.yolcu.acik && this.yolcular.yakin(durakAnahtar(o, ISKELE)).is.length)) useful.push(u); else aktarmali(durakAnahtar(k, ISKELE), u);
    }
    // SORULAR 169: otobüs durağı, turdaki başka bir durak iş ya da dükkân yakınındaysa kullanışlı
    for (const tur of this.otobusTurlari) {
      const is = tur.map((k) => box(k % n, Math.floor(k / n), OTOBUS.yakin) > 0), top = is.filter(Boolean).length;
      tur.forEach((k, x) => {
        const u: Durak = { k, i: k % n, j: Math.floor(k / n), r: OTOBUS.yakin, pay: OTOBUS.pay, otobus: true };
        if (top - (is[x] ? 1 : 0) > 0) useful.push(u); else aktarmali(k, u);
      });
    }
    return useful;
  }

  /** Durak ağı (SORULAR 148): durağa yakın evlerin payı ve yeni durağın en çok eve yarayacağı yer. */
  durakAgi: DurakAgi = { durak: 0, oran: 0, uzak: null };
  private durakAgiHesapla(duraklar: Durak[]): DurakAgi {
    let toplam = 0, yakin = 0;
    const uzaklar: { i: number; j: number; n: number }[] = [];
    for (const b of this.w.buildings.values()) {
      if (b.zone !== 1 || b.service) continue;
      const n = BINALAR[1][b.level - 1].kapasite;
      toplam += n;
      if (duraklar.some((u) => Math.abs(u.i - b.i) <= u.r && Math.abs(u.j - b.j) <= u.r)) yakin += n;
      else uzaklar.push({ i: b.i, j: b.j, n });
    }
    let uzak: DurakAgi['uzak'] = null, enCok = 0;
    if (uzaklar.length) {
      const N = this.w.size, W = N + 1, r = TOPLU.yaricap, sum = new Int32Array(W * W), kare = new Int32Array(N * N);
      for (const u of uzaklar) kare[u.j * N + u.i] = u.n;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) sum[(j + 1) * W + i + 1] = kare[j * N + i] + sum[j * W + i + 1] + sum[(j + 1) * W + i] - sum[j * W + i];
      for (const u of uzaklar) {
        const i0 = Math.max(0, u.i - r), j0 = Math.max(0, u.j - r), i1 = Math.min(N, u.i + r + 1), j1 = Math.min(N, u.j + r + 1);
        const n = sum[j1 * W + i1] - sum[j0 * W + i1] - sum[j1 * W + i0] + sum[j0 * W + i0];
        if (n > enCok) { enCok = n; uzak = { i: u.i, j: u.j }; }
      }
    }
    return { durak: duraklar.length, oran: toplam ? yakin / toplam : 0, uzak };
  }

  /** Belediye sayısı (danışman için). */
  get hallCount(): number {
    this.refreshBuildings();
    return this.cityHalls.length;
  }

  /** Bir ev yürüyerek gidilecek yere yakın mı (0 değil, 1 yakın, 2 yakın ve patikalı). Danışman da kullanır. */
  walkLevel(b: Building): 0 | 1 | 2 {
    if (!this.destSum) return 0;
    const n = this.w.size;
    const box = (sum: Int32Array, r: number) => {
      const i0 = Math.max(0, b.i - r), j0 = Math.max(0, b.j - r), i1 = Math.min(n, b.i + r + 1), j1 = Math.min(n, b.j + r + 1);
      const W = n + 1;
      return sum[j1 * W + i1] - sum[j0 * W + i1] - sum[j1 * W + i0] + sum[j0 * W + i0];
    };
    if (box(this.destSum, YURUME.yakin) <= 0) return 0;
    return box(this.pathSum!, YURUME.patikaYakin) > 0 ? 2 : 1;
  }

  private destSum: Int32Array | null = null;
  private pathSum: Int32Array | null = null;

  /** Toplam alan tablosu: her ev için yakında dükkân/iş ve patika var mı, sabit sürede bakılır. */
  private computeWalkShare(): number {
    const n = this.w.size, W = n + 1;
    const dest = new Int32Array(n * n);
    for (const b of this.w.buildings.values()) {
      if (b.service === 'trenGari') continue; // gar varılacak yer değil, geçilen yer: boş istasyonu kullanışlı yapmasın
      const isDest = b.service ? !!HIZMETLER[b.service].ziyaret || HIZMETLER[b.service].calisan > 0 : b.zone === 2 || b.zone === 3;
      if (isDest) dest[b.j * n + b.i] = 1;
    }
    const prefix = (src: ArrayLike<number>) => {
      const sum = new Int32Array(W * W);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++)
        sum[(j + 1) * W + i + 1] = (src[j * n + i] ? 1 : 0) + sum[j * W + i + 1] + sum[(j + 1) * W + i] - sum[j * W + i];
      return sum;
    };
    this.destSum = prefix(dest);
    // Yaya geçidi de patika gibi sayılır: güvenli geçiş yürümeyi özendirir
    const walkable = new Uint8Array(n * n);
    for (let k = 0; k < walkable.length; k++) walkable[k] = this.w.paths[k] | this.w.crossings[k] | (this.w.yayaUst[k] ? 1 : 0) | (tasYurunur(this.w, k) ? 1 : 0);
    this.pathSum = prefix(walkable);
    let total = 0, walk = 0;
    for (const b of this.w.buildings.values()) {
      if (b.zone !== 1 || b.service) continue;
      const cap = BINALAR[1][b.level - 1].kapasite;
      total += cap;
      const lv = this.walkLevel(b);
      walk += cap * (lv === 0 ? 0 : lv === 1 ? YURUME.pay : YURUME.pay + YURUME.patikaPay);
    }
    return total ? walk / total : 0;
  }

  /** Bisiklet payı: evin yakınında bisiklet yolu, menzilde iş ya da dükkân olan evler (destSum yürüme payında kurulur). */
  private computeBikeShare(): number {
    if (!this.destSum) return 0;
    const n = this.w.size, W = n + 1, bikes = this.w.bikes;
    let any = false;
    for (let k = 0; k < bikes.length; k++) if (bikes[k]) { any = true; break; }
    if (!any) return 0;
    const sum = new Int32Array(W * W);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++)
      sum[(j + 1) * W + i + 1] = (bikes[j * n + i] ? 1 : 0) + sum[j * W + i + 1] + sum[(j + 1) * W + i] - sum[j * W + i];
    const box = (s: Int32Array, i: number, j: number, r: number) => {
      const i0 = Math.max(0, i - r), j0 = Math.max(0, j - r), i1 = Math.min(n, i + r + 1), j1 = Math.min(n, j + r + 1);
      return s[j1 * W + i1] - s[j0 * W + i1] - s[j1 * W + i0] + s[j0 * W + i0];
    };
    let total = 0, ride = 0;
    for (const b of this.w.buildings.values()) {
      if (b.zone !== 1 || b.service) continue;
      const cap = BINALAR[1][b.level - 1].kapasite;
      total += cap;
      if (box(sum, b.i, b.j, BISIKLET.yakin) > 0 && box(this.destSum, b.i, b.j, BISIKLET.menzil) > 0) ride += cap * BISIKLET.pay;
    }
    return total ? ride / total : 0;
  }

  private pick(list: Weighted<Building>): Building {
    return list.pick(this.rng.next())!;
  }

  /** Görev aracı gönder (olaylar için). Çıkış şeridi dolu olsa da yola çıkar. Aracın kimliği ya da -1. */
  dispatch(from: number, to: number, kind: AracTuru, task?: number): number {
    if (from < 0 || to < 0) return -1;
    return this.dispatchYol(from === to ? [from, from] : this.sirenRota(from, to), kind, task);
  }

  /** Görev aracını hazır rotadan gönder (Görev Merkezi: rotayı çocuk seçer). */
  dispatchYol(path: number[] | null, kind: AracTuru, task?: number): number {
    if (!path || path.length < 2) return -1;
    const car: Car = { id: this.nextId++, path, k: 0, t: 0, v: 0, lane: this.rng.int(0, 1), color: 0, kind, born: this.time, ideal: this.idealSure(path, kind), waited: 0, task, amac: 'gorev' };
    this.cars.push(car);
    return car.id;
  }

  /** Bu tikte hedefine varan görev araçlarının olay kimlikleri (olay sistemi okuyup boşaltır). */
  readonly taskArrivals: number[] = [];

  /** Yük araçlarının payı doldu mu: fabrika seferleri ile öteki yük ayrı sayılır, biri ötekini yoldan silmez. */
  private yukDolu(kind: AracTuru, amac?: TakipAmac): boolean {
    if (!YUK_ARACI(kind)) return false;
    const fab = (a?: TakipAmac) => a === 'urun' || a === 'ihracat' || a === 'ithal', f = fab(amac);
    let n = 0;
    for (const c of this.cars) if (YUK_ARACI(c.kind) && fab(c.amac) === f) n++;
    return n >= Math.max(YUK.enAz, this.aracTavani * YUK.tavanPayi);
  }

  /** Yol bütün mü (yıkılan kare yok). */
  yolSaglam(path: number[]): boolean { return path.every((k) => !!this.w.roads[k]); }

  /** Konvoya araba kat (SORULAR 208): bütün konvoy aynı yoldan ve aynı şeritten gider. Şeritte yer yoksa false. */
  konvoyaKat(path: number[], kind: AracTuru, dugun: number): boolean {
    const car: Car = { id: this.nextId, path, k: 0, t: 0, v: 0, lane: 0, color: (dugun * 3 + 1) % 8, kind, born: this.time, ideal: this.idealSure(path, kind), waited: 0, amac: 'dugun', dugun };
    const key = this.laneKey(car, 0);
    if (this.cars.some((c) => c.t < TRAFIK.aracArasi && this.laneKey(c, c.k) === key)) return false;
    this.nextId++;
    this.cars.push(car);
    return true;
  }

  private launch(from: number, to: number, kind: AracTuru, extra?: Partial<Car>): boolean {
    if (from < 0 || to < 0 || from === to || this.yukDolu(kind, extra?.amac)) return false;
    const path = this.route(from, to);
    if (!path || path.length < 2) return false;
    const ideal = this.idealSure(path, kind);
    const car: Car = { id: this.nextId++, path, k: 0, t: 0, v: 0, lane: this.rng.int(0, 1), color: this.rng.int(0, 7), kind, born: this.time, ideal, waited: 0, ...extra };
    // Çıkış şeridi doluysa bu yolculuk gerçekleşmez (araç yola çıkamaz).
    const key = this.laneKey(car, 0);
    if (this.cars.some((c) => c.t < TRAFIK.aracArasi * ARACLAR[c.kind].uzunluk && this.laneKey(c, c.k) === key)) return false;
    // Ayrılmış yere de girilmez (kavşaktaki araç çıkabilsin)
    if ((this.serit.get(key) ?? 0) + (this.ayrilan.get(key) ?? 0) + TRAFIK.aracArasi * ARACLAR[kind].uzunluk > 1) return false;
    this.cars.push(car);
    return true;
  }

  private randomEdge(): number {
    return this.edges[Math.floor(this.rng.next() * this.edges.length)];
  }

  /** Fabrikalardan yük seferleri: dükkânlara teslimat ya da şehir dışına ihracat. */
  /** Okul servisi, belediye otobüsü, çöp kamyonu ve beton mikseri. */
  private spawnRoutine(dt: number): void {
    const h = this.w.hour;
    const inside = (r: [number, number]) => h >= r[0] && h < r[1];
    const room = () => this.cars.length < this.aracTavani + 20; // az sayıdalar: tavan dolu olsa da çıkabilsinler
    const pickOf = (list: Building[]) => list[Math.floor(this.rng.next() * list.length)];
    const acc = this.routineAcc;
    // Okul servisi: sabah evden okula, öğleden sonra okuldan eve
    const S = GUNDELIK.servis;
    if (this.schools.length && !OKUL_TATIL.includes(this.w.ay) && this.homes.length && (inside(S.sabah) || inside(S.ogleden))) {
      const yuru = this.w.okulYolu.okullar, servisli = yuru.size ? this.schools.filter((b) => !yuru.has(this.w.idx(b.i, b.j))) : this.schools;
      acc.servis += servisli.length * S.oran * dt;
      if (acc.servis >= 1 && servisli.length) {
        acc.servis -= 1;
        const school = this.w.roadAccess(pickOf(servisli)), home = this.w.roadAccess(this.pick(this.homes));
        if (room()) inside(S.sabah) ? this.launch(home, school, AracTuru.Servis, { amac: 'servisSabah' }) : this.launch(school, home, AracTuru.Servis, { amac: 'servisAksam' });
      }
    }
    const halls = this.cityHalls;
    // Belediye otobüsü: ev ↔ dükkân
    const B = GUNDELIK.belediyeOtobusu;
    if (this.otobusTurlari.length) { if (inside(B.saat)) this.otobusCikar(dt); } // SORULAR 169: duraktan durağa
    else if (halls.length && this.homes.length && this.shops.length && inside(B.saat)) {
      acc.otobus += halls.length * B.oran * dt;
      if (acc.otobus >= 1) {
        acc.otobus -= 1;
        const a = this.w.roadAccess(this.pick(this.homes)), b = this.w.roadAccess(this.pick(this.shops));
        if (room()) this.rng.chance(0.5) ? this.launch(a, b, AracTuru.Belediye, { amac: 'belediye' }) : this.launch(b, a, AracTuru.Belediye, { amac: 'belediye' });
      }
    }
    // Çöp kamyonu: sabah belediyeden evlere
    const C = GUNDELIK.cop;
    if (halls.length && this.homes.length && inside(C.saat)) {
      acc.cop += halls.length * C.oran * dt;
      if (acc.cop >= 1) {
        acc.cop -= 1;
        if (room()) this.launch(this.w.roadAccess(pickOf(halls)), this.w.roadAccess(this.pick(this.homes)), AracTuru.Cop, { amac: 'cop' });
      }
    }
    // Posta aracı (Not 37): postaneden evlere
    const P = GUNDELIK.posta;
    if (this.postOffices.length && this.homes.length && inside(P.saat)) {
      acc.posta += this.postOffices.length * P.oran * dt;
      if (acc.posta >= 1) {
        acc.posta -= 1;
        if (room()) this.launch(this.w.roadAccess(pickOf(this.postOffices)), this.w.roadAccess(this.pick(this.homes)), AracTuru.Posta, { amac: 'posta' });
      }
    }
    // Kargo kamyoneti: depodan evlere ve dükkânlara; bir kısmı şehir dışından depoya gelir
    const K = GUNDELIK.kargo;
    if (this.cargoDepots.length && this.homes.length && inside(K.saat)) {
      // Not 37: kamyonet sayısı arttıkça daha çok kamyon çıkar
      const agirlik = this.cargoDepots.map((b) => this.w.kamyonetOf(this.w.idx(b.i, b.j)) / KARGO.baslangic);
      const top = agirlik.reduce((a, b) => a + b, 0);
      acc.kargo += top * K.oran * dt;
      if (acc.kargo >= 1) {
        acc.kargo -= 1;
        let r = this.rng.next() * top, sec = this.cargoDepots[0];
        for (let n = 0; n < agirlik.length; n++) if ((r -= agirlik[n]) <= 0) { sec = this.cargoDepots[n]; break; }
        const depot = this.w.roadAccess(sec);
        const to = this.shops.length && this.rng.chance(0.4) ? this.w.roadAccess(this.pick(this.shops)) : this.w.roadAccess(this.pick(this.homes));
        if (room()) this.edges.length && this.rng.chance(K.disaridan) ? this.launch(this.randomEdge(), depot, AracTuru.Kargo, { amac: 'kargoDepo' }) : this.launch(depot, to, AracTuru.Kargo, { amac: 'kargo' });
      }
    }
    // Gıda zinciri (Not 8): kamyonet tarladan fırına buğday, fırından markete ekmek taşır
    const G = GUNDELIK.gida;
    if (this.bakeries.length && (this.fields.length || this.markets.length) && inside(G.saat)) {
      // Ambar varsa buğday birkaç kamyonet yerine ambardan tek kamyonla gider (seyrek sefer)
      const amb = this.ambars.length > 0 && this.fields.length > 0;
      acc.gida += (Math.min(1, this.fields.length) * (amb ? KOY.kamyonOran : 1) + Math.min(1, this.markets.length)) * this.bakeries.length * G.oran * dt;
      if (acc.gida >= 1) {
        acc.gida -= 1;
        const bake = this.w.roadAccess(pickOf(this.bakeries));
        const pay = amb ? KOY.kamyonOran / (KOY.kamyonOran + Math.min(1, this.markets.length)) : 0.5;
        const fromField = this.fields.length && (!this.markets.length || this.rng.chance(pay));
        const other = this.w.roadAccess(pickOf(fromField ? (amb ? this.ambars : this.fields) : this.markets));
        if (room() && bake >= 0 && other >= 0) fromField ? this.launch(other, bake, amb ? AracTuru.Kamyon : AracTuru.Kargo, { amac: 'bugday' }) : this.launch(bake, other, AracTuru.Kargo, { amac: 'ekmek' });
      }
    }
    // Ham madde zinciri (Not 8): damperli kamyon ocaktan fabrikaya, kamyonet fabrikadan dükkâna
    const H = GUNDELIK.ham;
    if (this.quarries.length && this.factories.length && inside(H.saat)) {
      acc.ham += this.quarries.length * H.oran * dt;
      if (acc.ham >= 1) {
        acc.ham -= 1;
        const q = this.w.roadAccess(pickOf(this.quarries)), f = this.w.roadAccess(this.pick(this.factories));
        if (room() && q >= 0 && f >= 0) {
          if (this.shops.length && this.rng.chance(0.4)) this.launch(f, this.w.roadAccess(this.pick(this.shops)), AracTuru.Kargo, { amac: 'urun' });
          else this.launch(q, f, AracTuru.Kamyon, { amac: 'tas' });
        }
      }
    }
    // Beton mikseri: fabrikadan (yoksa şehir dışından) inşaata
    while (this.sites.length) {
      const site = this.sites.pop()!;
      if (!room() || !this.rng.chance(GUNDELIK.mikser)) continue;
      const from = this.factories.length ? this.w.roadAccess(this.pick(this.factories)) : this.edges.length ? this.randomEdge() : -1;
      this.launch(from, this.w.roadAccess(site), AracTuru.Mikser, { amac: 'mikser' });
    }
  }

  /** Belediyelerin çalıştırabildiği otobüs. */
  get otobusEnCok(): number { return this.cityHalls.length * OTOBUS.belediyeBasina; }
  /** Kendiliğinden çalışan otobüs: durak başına bir, belediyelerin sınırına kadar. */
  get otobusKendi(): number { return Math.min(this.otobusEnCok, this.otobusTurlari.reduce((n, t) => n + Math.ceil(t.length / OTOBUS.durakBasina), 0)); }
  /** "Ben yöneteyim" sayısı (sınırın içinde); kendiliğindense null. */
  get otobusSecilen(): number | null {
    const n = OTOBUSLERIM.acik ? this.w.otobusSayi ?? null : null;
    return n === null || !this.otobusTurlari.length ? null : Math.max(OTOBUSLERIM.enAz, Math.min(this.otobusEnCok, n));
  }
  private turSure: { turlar: number[][]; surum: string; sure: number[] } | null = null;
  /** Turların ölçüsü; yol süresi yalnızca yol ya da durak değişince aranır, o anki trafikle uzar. */
  private otobusOlcu(): TurOlcu[] {
    const turlar = this.otobusTurlari, v = this.w.version, surum = `${v.roads}.${v.junctions}`;
    if (this.turSure?.turlar !== turlar || this.turSure.surum !== surum) {
      this.turSure = { turlar, surum, sure: turlar.map((t) => t.reduce((s, d, x) => {
        const yol = findPath(this.w.size, d, t[(x + 1) % t.length], this.costOf, 1 / OTOYOL.enHizli, 20000, this.stepFn, this.yokusEk, this.duzFn, this.altFn);
        return s + (yol ? this.idealSure(yol, AracTuru.Belediye) : 0);
      }, 0)) };
    }
    const kat = this.w.arabasizGun ? TOPLU.gun.payCarpan : 1;
    return turlar.map((t, n) => ({ istek: kat * t.reduce((s, d) => s + this.durakTalep.gunluk(d), 0), durak: t.length, sure: this.turSure!.sure[n] * Math.max(1, this.delayRatio) + t.length * OTOBUS.bekle }));
  }
  private get otobusGun(): number { const S = GUNDELIK.belediyeOtobusu.saat; return (S[1] - S[0]) * SAAT_SN; }
  /** `n` otobüs yolcu isteğinin ne kadarını karşılar (0..1). */
  otobusKarsilanan(n: number): number { return karsilanan(this.otobusOlcu(), n, this.otobusGun); }
  otobusOneri(): number { return onerilen(this.otobusOlcu(), this.otobusEnCok, this.otobusGun); }
  /** Seçilen sayının payı, kendiliğinden sayının payına göre: fazlası trafiği bugünkünden iyi yapmaz. */
  private katOf(n: number | null): number { return n === null ? 1 : Math.min(1, this.otobusKarsilanan(n) / Math.max(0.01, this.otobusKarsilanan(this.otobusKendi))); }
  /** Son bir günde istenen ve gerçekten yola çıkan yolculuk: araç tavanı dolunca kalanlar zaten çıkmaz. */
  private istenenSefer = 0;
  private cikanSefer = 0;
  /** `n` otobüsle günde yola çıkmayan araba. */
  otobusAraba(n: number): number {
    return Math.round(this.homes.total * TRAFIK.yolculukOrani * SAAT_SN * ETKINLIK.reduce((a, b) => a + b, 0) * this.durakHam * this.katOf(n)
      * (this.istenenSefer > 0 ? Math.min(1, this.cikanSefer / this.istenenSefer) : 1));
  }
  /** Seçim değişince hemen, yoksa yarım oyun saatinde bir. */
  private otobusKatYenile(): void {
    const n = this.otobusSecilen;
    if (n === this.otobusKatN && (n === null || this.w.tick % OTOBUSLERIM.yenile)) return;
    this.otobusKatN = n;
    this.otobusKat = this.katOf(n);
  }

  /** Şu an yolda olan belediye otobüsü. */
  get otobusYolda(): number { return this.cars.reduce((n, c) => n + (c.durak !== undefined ? 1 : 0), 0); }

  /** Eksik otobüsü en az otobüslü turdan yola çıkarır (durak başına bir; belediye başına sınırlı). */
  private otobusCikar(dt: number): void {
    const acc = this.routineAcc;
    acc.otobus += dt / OTOBUS.cikis;
    if (acc.otobus < 1) return;
    acc.otobus = 0;
    const say = this.otobusTurlari.map((t) => this.cars.reduce((n, c) => n + (c.durak !== undefined && t.includes(c.durak) ? 1 : 0), 0)), secilen = this.otobusSecilen;
    if (say.reduce((a, b) => a + b, 0) >= (secilen ?? this.otobusEnCok)) return;
    let g = -1, az = Infinity;
    this.otobusTurlari.forEach((t, n) => {
      const oran = say[n] / t.length;
      if ((secilen !== null || say[n] < Math.ceil(t.length / OTOBUS.durakBasina)) && oran < az) { az = oran; g = n; }
    });
    if (g < 0) return;
    const t = this.otobusTurlari[g], x = Math.floor(this.rng.next() * t.length), hedef = t[(x + 1) % t.length];
    this.launch(t[x], hedef, AracTuru.Belediye, { amac: 'belediye', durak: hedef, lane: 1 });
  }

  /** Durakta bekleyen otobüsü turun sıradaki durağına yollar; servis bittiyse yolculuk burada biter. */
  private sonrakiDurak(c: Car): void {
    const h = this.w.hour, S = GUNDELIK.belediyeOtobusu.saat, tur = this.otobusTurlari.find((t) => t.includes(c.durak!));
    const kare = c.path[c.k], onceki = c.k ? c.path[c.k - 1] : -1;
    c.dur = undefined;
    if (tur && h >= S[0] && h < S[1] && !(this.otobusSecilen !== null && this.otobusYolda > this.otobusSecilen)) { // azaltılan otobüs ilk durakta seferi bitirir
      const x = tur.indexOf(c.durak!);
      // Geri dönüş pahalı: yakındaki blok dolaşılır, uzaksa durakta dönülür
      const ek = (a: number, b: number, m: number) => this.yokusEk(a, b, m) + (a === kare && b === onceki ? OTOBUS.geriDonus : 0);
      for (let n = 1; n < tur.length; n++) {
        const hedef = tur[(x + n) % tur.length];
        const yol = hedef === kare ? null : findPath(this.w.size, kare, hedef, this.costOf, 1 / OTOYOL.enHizli, 20000, this.stepFn, ek, this.duzFn, this.altFn);
        if (!yol || yol.length < 2) continue;
        this.yolculukBitti(c);
        const duz = onceki >= 0 && yol[1] !== onceki;
        c.path = duz ? [onceki, ...yol] : yol;
        c.k = duz ? 1 : 0;
        c.durak = hedef;
        c.born = this.time;
        c.ideal = this.idealSure(yol, c.kind);
        return;
      }
    }
    this.yolcular.indir(c, kare);
    c.durak = undefined; // son durak: karenin sonunda yolculuk biter
  }

  /** Biten yolculuk trafik ölçülerine yazılır. */
  private yolculukBitti(c: Car): void {
    if (c.dugun !== undefined) return; // bilerek yavaş: trafik puanını etkilemez
    const dur = this.time - c.born;
    this.delayRatio += (Math.max(1, dur / Math.max(0.5, c.ideal)) - this.delayRatio) * 0.05;
    this.avgTripTime = this.tripsDone ? this.avgTripTime + (dur - this.avgTripTime) * 0.05 : dur;
    this.tripsDone++;
  }

  /** Toplu taşıma: belediye otobüsleri araba yolculuklarını bu oranda azaltır (duraklar üstüne ekler). */
  get transitShare(): number { return this.belediyePayi + this.durakPayi; }
  get belediyePayi(): number {
    const B = GUNDELIK.belediyeOtobusu;
    return Math.min(B.azamiAzaltma, this.cityHalls.length * B.arabaAzaltma);
  }

  /** Otogardan şehir dışına (ya da dışarıdan otogara) şehirlerarası otobüsler. Gece seyrek. */
  private spawnBuses(dt: number): void {
    if (!this.stations.length || !this.edges.length) return;
    const h = this.w.hour;
    this.busAcc += this.stations.length * OTOGAR.sefer * (h >= 6 && h < 23 ? 1 : 0.2) * dt;
    if (this.busAcc < 1) return;
    this.busAcc -= 1;
    if (this.cars.length >= this.aracTavani) return;
    const st = this.w.roadAccess(this.stations[Math.floor(this.rng.next() * this.stations.length)]);
    const e = this.randomEdge();
    if (this.rng.chance(0.5)) this.launch(st, e, AracTuru.Otobus, { amac: 'sehirlerarasi' }); else this.launch(e, st, AracTuru.Otobus, { amac: 'sehirlerarasi' });
  }

  private spawnFreight(dt: number): void {
    if (!this.factories.length) return;
    const h = this.w.hour;
    const night = h < 6 || h >= 21 ? YUK.geceCarpani : 1;
    this.freightAcc += this.factories.total * YUK.oran * night * dt;
    let guard = 0;
    while (this.freightAcc >= 1 && guard++ < 5) {
      this.freightAcc -= 1;
      if (this.cars.length >= this.aracTavani) { this.freightAcc = 0; return; }
      if (this.w.ithalVar && this.edges.length && this.shops.length && this.rng.chance(TICARET.gelenKamyon)) { this.launch(this.randomEdge(), this.w.roadAccess(this.pick(this.shops)), AracTuru.Kamyon, { amac: 'ithal' }); continue; }
      const f = this.pick(this.factories);
      const kind = (f.level === 1 ? AracTuru.Kamyonet : f.level === 2 ? AracTuru.Kamyon : AracTuru.Tir) as AracTuru;
      const out = this.edges.length && (this.rng.chance(YUK.disariPayi * (this.w.disSevk ?? 1)) || !this.shops.length);
      const to = out ? this.randomEdge() : this.shops.length ? this.w.roadAccess(this.pick(this.shops)) : -1;
      this.launch(this.w.roadAccess(f), to, kind, { amac: out ? 'ihracat' : 'urun' });
    }
  }

  /** Turist arabaları: gündüz harita kenarından turistik yerlere, dönüşte kenara (Not 29). */
  private spawnTourists(dt: number): void {
    const h = this.w.hour;
    if (!this.sights.length || !this.edges.length || h < 8 || h >= 20) return;
    this.touristAcc += this.sights.length * TURIST_ORAN * dt;
    if (this.touristAcc < 1) return;
    this.touristAcc -= 1;
    if (this.cars.length >= this.aracTavani) return;
    const s = this.w.roadAccess(this.sights[Math.floor(this.rng.next() * this.sights.length)]);
    // SORULAR 193: otelde kalan turist gezmeye otelden çıkar
    const otel = this.w.doluOteller();
    if (otel.length && this.rng.chance(OTEL.yolculuk)) { this.launch(this.w.roadAccess(otel[Math.floor(this.rng.next() * otel.length)]), s, AracTuru.Otomobil, { amac: 'turist' }); return; }
    if (this.rng.chance(1 - this.donusPayi(8, 20))) this.launch(this.randomEdge(), s, AracTuru.Otomobil, { amac: 'turist' }); else this.launch(s, this.randomEdge(), AracTuru.Otomobil, { amac: 'disaridan' });
  }

  private spawnTrips(dt: number): void {
    this.spawnFreight(dt);
    this.spawnTourists(dt);
    this.spawnBuses(dt);
    this.spawnRoutine(dt);
    this.otobusKatYenile();
    if (!this.homes.length) return;
    const istenen = this.homes.total * TRAFIK.yolculukOrani * etkinlik(this.w.hour) * Math.max(0.15, 1 - this.transitShare - this.walkShare - this.bikeShare - this.railShare) * dt;
    this.spawnAcc += istenen;
    const unut = 1 - dt / (24 * SAAT_SN); // yaklaşık son bir gün
    this.istenenSefer = this.istenenSefer * unut + istenen; this.cikanSefer *= unut;
    let guard = 0;
    while (this.spawnAcc >= 1 && guard++ < 10) {
      this.spawnAcc -= 1;
      if (this.cars.length >= this.aracTavani) { this.spawnAcc = 0; return; }
      const trip = this.tripFor(this.w.hour);
      if (!trip) continue;
      const [from, to, extra] = trip;
      if (this.launch(from, to, extra?.kind ?? AracTuru.Otomobil, extra)) { this.cikanSefer++; continue; }
      if (extra?.kind === AracTuru.Isci) this.isciAcc = 1; // çıkış doluydu: servis sıradaki yolcuda yeniden dener
      if (extra?.park !== undefined) {
        const p = this.parks.get(extra.park);
        if (p && p.used > 0) { p.used--; this.parkVersion++; } // yola çıkamadı: yer boşalsın
      }
    }
  }

  /**
   * Yolculuğun amacı saate göre: sabah evden işe, öğlen alışverişe, akşam işten ve dükkândan eve, gece eve.
   * Alışveriş ve gezide dönüş payı saat ilerledikçe artar (`donusPayi`, yayalarla aynı kural).
   * Dönüş: [nereden, nereye].
   */
  private tripFor(hour: number): [number, number, Partial<Car>?] | null {
    const home = this.pick(this.homes);
    const work = this.jobs.length ? this.pick(this.jobs) : null;
    const shop = this.dukkan() ?? work;
    const d = dilim(hour);
    let pair: [Building, Building | null];
    if (d === 'sabah') pair = this.rng.chance(0.85) ? [home, work] : [work ?? home, home];
    else if (d === 'aksam') {
      const z = this.rng.next();
      pair = z < 0.8 * GEZI.aksamDukkan ? [shop ?? home, home] : z < 0.8 ? [work ?? home, home] : [home, shop];
    }
    else if (d === 'oglen') pair = this.rng.chance(1 - this.donusPayi()) ? [home, shop] : [shop ?? home, home];
    else pair = this.rng.chance(1 - GEZI.geceEve) ? [home, work] : [work ?? home, home];
    // Gezinti: öğleden sonra evden parka, müzeye, saraya ya da dönüş (SORULAR 128)
    if (this.gezi.length && hour >= GEZI.saat[0] && hour < GEZI.saat[1] && this.rng.chance(GEZI.araba)) {
      const g = this.pick(this.gezi);
      pair = this.rng.chance(1 - this.donusPayi()) ? [home, g] : [g, home];
    }
    // Eğlence semti (bölge planı): yolculukların bir kısmı daha oraya; araç sayısı artmaz
    const semt = this.w.eglenceSemti.yerler;
    if (semt.length && hour >= GEZI.saat[0] && hour < GEZI.saat[1] && this.rng.chance(EGLENCE_SEMTI.araba)) {
      const g = semt[this.rng.int(0, semt.length - 1)];
      pair = this.rng.chance(1 - this.donusPayi()) ? [home, g] : [g, home];
    }
    // Maç akşamı: yolculukların bir kısmı stadyuma. Yakında otopark varsa oraya park eder, yoksa yer arar.
    if (this.matchOn && this.rng.chance(MAC.pay)) {
      const st = this.stadiums[Math.floor(this.rng.next() * this.stadiums.length)];
      const from = this.edges.length && this.rng.chance(DIS.yolculukPayi) ? this.randomEdge() : this.w.roadAccess(home);
      const spot = this.reservePark(st);
      if (spot) return [from, spot[1].door, { park: spot[0], amac: 'mac' }];
      return [from, this.w.roadAccess(st), { search: MAC.dolasma, amac: 'mac' }];
    }
    let [a, b] = pair;
    let amac: TakipAmac = b === home ? 'eve' : b && semt.includes(b) ? varisAmaci(b.service, false) : b && b !== work && geziYeri(b.service) ? 'gezi' : b === shop && shop !== work ? varisAmaci(b?.service, false) : 'ise';
    if (!b || a === b) {
      // İş yeri yoksa evden eve ziyaret
      const other = this.pick(this.homes);
      if (other === home) return null;
      [a, b] = [home, other];
      amac = 'ziyaret';
    }
    const from = this.w.roadAccess(a), to = this.w.roadAccess(b!);
    // SORULAR 176: organize sanayinin işçileri servisle gider; her servis birkaç otomobilin yerini alır
    const org = this.w.organize.fabrikalar;
    if (org.size) {
      const gelir = org.has(this.w.idx(b!.i, b!.j));
      if ((gelir || org.has(this.w.idx(a.i, a.j))) && this.rng.chance(ORGANIZE.servis)) {
        this.isciAcc += 1 / ORGANIZE.yolcu;
        if (this.isciAcc < 1) return null;
        this.isciAcc -= 1;
        return [from, to, { kind: AracTuru.Isci, amac: gelir ? 'isciGelir' : 'isciDoner' }];
      }
    }
    // Şehir dışından işe gelenler ve ziyaretçiler: ev ucu harita kenarına taşınır.
    if (this.edges.length && this.rng.chance(DIS.yolculukPayi)) {
      return a === home ? [this.randomEdge(), to, { amac }] : [from, this.randomEdge(), { amac: 'disaridan' }];
    }
    return [from, to, { amac }];
  }

  /** Gezmeden ve dükkândan dönenlerin payı: ilk saatte az, son saatte çok (SORULAR 231). */
  private donusPayi(bas: number = GEZI.saat[0], son: number = GEZI.saat[1]): number {
    return GEZI.donus[0] + (GEZI.donus[1] - GEZI.donus[0]) * Math.max(0, Math.min(1, (this.w.hour - bas) / (son - bas)));
  }

  /** Alışveriş yeri; toplanmış semt pazarına gidilmez (SORULAR 193). */
  private dukkan(): Building | null {
    const h = this.w.ekoHava ?? 0;
    if (h < 0 && DURGUN_IZ.acik && this.rng.chance(-h * DURGUN_IZ.az)) return null; // SORULAR 255: durgun dönemde alışverişe çıkan az
    const s = this.shops.length ? this.pick(this.shops) : null;
    return s?.service === 'pazar' && !this.w.pazarAcik ? null : s;
  }

  private isciAcc = 0;
  /** Organize sanayi servisinin yoldan çektiği otomobil payı (SORULAR 176). */
  get servisPayi(): number {
    const is = this.w.organize.isler;
    return is && this.jobs.total ? Math.min(1, is / this.jobs.total) * ORGANIZE.servis * ORGANIZE.isPayi * (1 - 1 / ORGANIZE.yolcu) : 0;
  }

  /** Şerit anahtarı: aynı karede aynı yöne aynı şeritte gidenler bir kuyruktur. */
  private laneKey(c: Car, k: number): number {
    const p = c.path;
    const tile = p[k];
    const dir = k + 1 < p.length ? DIR_OF(this.w.size, tile, p[k + 1]) : DIR_OF(this.w.size, p[k - 1], tile);
    const lanes = this.yolOf(tile).serit;
    // Not 90: tek yönde karşı yönün şeritleri de bu yöne akar (iki kat şerit)
    return tile * 16 + dir * 4 + aracSerit(c, lanes, !!this.w.tekYon[tile]);
  }

  private kareKapasite(k: number): number {
    return this.yolOf(k).kapasite * (this.w.junctions[k] === 3 ? 2 : 1); // katlı: iki kat
  }

  /** Sokaktaki araç tavanı: toplu taşıma, yürüme ve bisiklet payı kadar azalır (SORULAR 152). */
  get aracTavani(): number {
    return Math.round(this.maxCars * Math.max(TRAFIK.tavanEnAz, 1 - this.transitShare - this.walkShare - this.bikeShare - this.railShare - this.servisPayi));
  }

  private moveCars(dt: number): void {
    this.dugun.adim(dt);
    const N2 = this.w.size * this.w.size;
    // Doluluk
    this.occ.fill(0);
    for (const c of this.cars) this.occ[c.path[c.k]]++;
    const a = Math.min(1, dt * 1.0);
    for (let k = 0; k < N2; k++) {
      if (!this.w.roads[k]) { this.load[k] = 0; continue; }
      const cap = this.kareKapasite(k);
      this.load[k] += (this.occ[k] / cap - this.load[k]) * a;
    }

    // Kavşaktaki araçların eksenleri
    this.axisOcc.clear();
    this.junctionCount.clear();
    const N = this.w.size;
    for (const c of this.cars) {
      const tile = c.path[c.k];
      if (!this.isJunctionTile(tile)) continue;
      const a = c.k > 0 ? c.path[c.k - 1] : c.path[c.k + 1];
      const axis = Math.abs(tile - a) === N ? 0 : 1;
      this.axisOcc.set(tile, (this.axisOcc.get(tile) ?? 0) | (1 << axis));
      this.junctionCount.set(tile, (this.junctionCount.get(tile) ?? 0) + 1);
    }
    // Rampaya ana yoldan yaklaşanlar: yan yol bunların önüne çıkmaz
    this.rampaDolu.clear();
    this.yaklasan.clear();
    const rampaYaz = (k: number, from: number, to: number) => {
      const axis = Math.abs(to - from) === N ? 0 : 1;
      if (axis !== rampaAna(N, this.w.roads, k, this.w.tekYon)) return;
      this.rampaDolu.set(k, (this.rampaDolu.get(k) ?? 0) | (1 << DIR_OF(N, from, to)));
    };
    for (const c of this.cars) {
      const tile = c.path[c.k];
      // Rampa karesinin içindeki ana yol aracı (geldiği yönle)
      if (c.k > 0 && this.w.junctions[tile] === 4 && this.isJunctionTile(tile)) rampaYaz(tile, c.path[c.k - 1], tile);
      if (c.k + 1 >= c.path.length) continue;
      const next = c.path[c.k + 1];
      if (this.w.junctions[next] === 5) {
        let y = this.yaklasan.get(next);
        if (!y) this.yaklasan.set(next, (y = [0, 0]));
        y[Math.abs(next - tile) === N ? 0 : 1]++;
      }
      // Ana yoldan rampaya yaklaşan
      if (c.t < KAVSAK.rampaBosluk) continue;
      if (this.w.junctions[next] !== 4 || !this.isJunctionTile(next)) continue;
      rampaYaz(next, tile, next);
    }

    // Kuyruklar: önde olandan arkadakine
    const groups = new Map<number, Car[]>();
    for (const c of this.cars) {
      const key = this.laneKey(c, c.k);
      let g = groups.get(key);
      if (!g) groups.set(key, (g = []));
      g.push(c);
    }
    const tail = new Map<number, number>();
    for (const [key, g] of groups) {
      g.sort((x, y) => y.t - x.t);
      tail.set(key, g[g.length - 1].t);
    }
    const gap = TRAFIK.aracArasi;
    // Şeritlerin dolu boyu ve kavşaktaki araçların çıkış şeridinde ayırdığı yer
    this.serit.clear();
    this.ayrilan.clear();
    const duran = new Set<number>(); // önündeki araç durmuş şeritler
    for (const [key, g] of groups) if (g[0].v < 0.05) duran.add(key);
    for (const [key, g] of groups) this.serit.set(key, g.reduce((n, c) => n + gap * ARACLAR[c.kind].uzunluk, 0));
    for (const c of this.cars) if (c.k + 1 < c.path.length && this.isJunctionTile(c.path[c.k])) {
      const key = this.laneKey(c, c.k + 1);
      this.ayrilan.set(key, (this.ayrilan.get(key) ?? 0) + gap * ARACLAR[c.kind].uzunluk);
    }
    const kaza = this.w.kazalar?.size ? this.w.kazalar : undefined, suda = this.w.suda;
    const arrived = new Set<Car>(), vazgecen = new Set<Car>();
    for (const g of groups.values()) {
      let ahead = Infinity, aheadLen = 1;
      for (const c of g) {
        const tile = c.path[c.k];
        const len = ARACLAR[c.kind].uzunluk;
        const siren = GOREV_ARACI(c.kind); // diğerleri yol verir: kuyruğa ve kalabalığa takılmaz
        const gise = this.w.gise[tile] && this.w.roads[tile] === OTOYOL.tur;
        // Not 118: yokuş (geldiği kareden bu kareye; ilk karede bir sonrakine)
        const egim = c.k ? this.egim(c.path[c.k - 1], tile) : c.path.length > 1 ? this.egim(tile, c.path[1]) : 0;
        const speed = this.yolOf(tile).hiz * (siren ? 1 : speedFactor(this.load[tile]) * this.junctionSpeed(tile) * (gise ? GISE.yavas : 1) * (kaza || suda ? this.engel(tile) : 1)) * (siren && suda?.has(tile) ? FIRTINA.su.yavas : 1) * ARACLAR[c.kind].hiz
          * yokusCarpani(egim, agirArac(c.kind)) * (c.dugun === undefined ? 1 : this.dugun.hiz(c));
        const t0 = c.t;
        let t = c.t + speed * dt;
        if (ahead !== Infinity && !siren) t = Math.min(t, ahead - gap * (aheadLen + len) / 2);
        // SORULAR 169: otobüs durağında dur, bekle, sıradaki durağa git
        if (c.durak !== undefined && c.k + 1 >= c.path.length && t >= OTOBUS.yer) {
          c.t = Math.max(t0, Math.min(t, OTOBUS.yer));
          c.v = (c.t - t0) / dt;
          c.waited = 0;
          if (c.v < 0.05) { if (c.dur === undefined) this.yolcular.yanasti(c, tile); c.dur = (c.dur ?? (!this.w.otobus[tile] ? 0 : c.k && this.isJunctionTile(c.path[c.k - 1]) ? OTOBUS.bekleKavsak : OTOBUS.bekle)) - dt; if (c.dur <= 0) this.sonrakiDurak(c); }
          ahead = c.t;
          aheadLen = len;
          continue;
        }
        if (t >= 1) {
          if (c.k + 1 >= c.path.length) { arrived.add(c); continue; }
          const nk = this.laneKey(c, c.k + 1);
          const free = siren ? Infinity : (tail.get(nk) ?? Infinity) - gap * len;
          const next = c.path[c.k + 1];
          const axis = Math.abs(next - tile) === N ? 0 : 1;
          const junctionOk = !this.isJunctionTile(next) || GOREV_ARACI(c.kind) || this.junctionAllows(next, axis, c.k + 2 < c.path.length ? DIR_OF(N, next, c.path[c.k + 2]) : -1);
          // Kavşağı kapatma: çıkış şeridinde (kavşakta aynı çıkışa gidenler de sayılarak) yer yoksa dışarıda bekle.
          // Katlı kavşakta gerekmez: yönler birbirini kesmez
          const cikis = this.isJunctionTile(next) && this.w.junctions[next] !== 3 && c.k + 2 < c.path.length ? this.laneKey(c, c.k + 2) : -1;
          const cikisOk = siren || cikis < 0 || (this.serit.get(cikis) ?? 0) + (this.ayrilan.get(cikis) ?? 0) + gap * len <= 1 + (duran.has(cikis) ? 0 : TRAFIK.akanPay);
          const pedOk = siren || !this.pedBlocks(next);
          const railOk = !this.w.railNet.closedCrossing(next) && !this.w.acilir.kapali(next); // bariyer inikken / köprü açıkken görev aracı da bekler
          if (t - 1 <= free && junctionOk && cikisOk && pedOk && railOk) {
            const pay = gap * len, ekle = (m: Map<number, number>, k: number, v: number) => m.set(k, (m.get(k) ?? 0) + v);
            ekle(this.serit, this.laneKey(c, c.k), -pay);
            ekle(this.serit, nk, pay);
            if (this.isJunctionTile(tile)) ekle(this.ayrilan, nk, -pay);
            if (cikis >= 0) ekle(this.ayrilan, cikis, pay);
            if (this.isJunctionTile(next)) {
              this.axisOcc.set(next, (this.axisOcc.get(next) ?? 0) | (1 << axis));
              this.junctionCount.set(next, (this.junctionCount.get(next) ?? 0) + 1);
            }
            c.k++;
            if (!siren && this.w.gise[next] && this.w.roads[next] === OTOYOL.tur) this.w.giseGecti();
            c.t = Math.max(0, Math.min(t - 1, free, 0.999));
            c.waited = 0;
            tail.set(nk, Math.min(tail.get(nk) ?? Infinity, c.t));
            c.v = (c.t + 1 - t0) / dt;
            ahead = Infinity; // bu araç artık başka kuyrukta
            continue;
          }
          t = 0.999;
        }
        c.t = Math.max(t0, t);
        c.v = (c.t - t0) / dt;
        if (c.v < 0.05) { c.waited += dt; if (c.waited > TRAFIK.vazgec && !siren) vazgecen.add(c); }
        ahead = c.t;
        aheadLen = len;
      }
    }
    if (vazgecen.size) {
      for (const c of vazgecen) {
        if (c.dugun !== undefined) continue;
        const p = c.park !== undefined ? this.parks.get(c.park) : undefined;
        if (p && p.used > 0) { p.used--; this.parkVersion++; }
        // Yarım kalan yolculuk da kötü yolculuktur: sıkışıklık puandan saklanmaz
        this.delayRatio += (Math.max(1, (this.time - c.born) / Math.max(0.5, c.ideal)) - this.delayRatio) * 0.05;
        this.vazgecSay++;
      }
      this.cars = this.cars.filter((c) => !vazgecen.has(c));
    }
    if (arrived.size) {
      for (const c of arrived) {
        if (GOREV_ARACI(c.kind)) { if (c.task !== undefined) this.taskArrivals.push(c.task); continue; }
        // Maç günü: yer bulamayan araba stadyumun çevresinde bir tur daha atar
        if (c.search) {
          if (c.search === MAC.dolasma) this.matchStats.circled++;
          const to = this.circleTarget(c);
          const path = to >= 0 ? this.route(c.path[c.path.length - 1], to) : null;
          c.search--;
          if (path && path.length > 1) { c.path = path; c.k = 0; c.t = 0; arrived.delete(c); continue; }
        }
        if (c.park !== undefined) this.matchStats.parked++;
        this.yolculukBitti(c);
      }
      this.cars = this.cars.filter((c) => !arrived.has(c));
    }
  }

  /** Yaya şimdi karşıya geçebilir mi? Işıkta yaya yeşili, geçitte araçlar durur, başka yerde boşluk beklenir. */
  private mayCross(p: Walker, k: number, dt: number): boolean {
    if (this.w.yayaUst[k]) return true; // yolun üstünden geçer
    p.wait += dt;
    if (isikliTur(this.w.junctions[k]) && this.isJunctionTile(k)) return this.pedGreen(k);
    if (this.w.crossings[k]) this.zebraWait.add(k); // geçitte bekleyen yayaya araçlar yol verir
    return this.occ[k] === 0 || p.wait > GECIS.azamiBekleme;
  }

  /** Yayanın yürüyebileceği en uzak mesafe (kare, kuş uçuşu). */
  static readonly WALK_RANGE = 10;

  private get walkMap(): WalkMap {
    return this.w;
  }

  /** Yaya geçitlerinin yakını (rota maliyeti için). */
  private refreshZebra(): void {
    if (this.seenZebra === this.w.version.decor + this.w.version.roads * 1e6) return;
    this.seenZebra = this.w.version.decor + this.w.version.roads * 1e6;
    const N = this.w.size, R = GECIS.gecitYakin, z = this.w.crossings;
    this.nearZebra.fill(0);
    for (let k = 0; k < N * N; k++) {
      if (!z[k] || !this.w.roads[k]) continue;
      const ci = k % N, cj = Math.floor(k / N);
      for (let dj = -R; dj <= R; dj++) for (let di = -R + Math.abs(dj); di <= R - Math.abs(dj); di++) {
        const i = ci + di, j = cj + dj;
        if (i >= 0 && j >= 0 && i < N && j < N) this.nearZebra[j * N + i] = 1;
      }
    }
  }

  /** a → b aynı yol karesinde yol kolunu kesiyorsa o kare, yoksa -1. */
  crossTile(a: number, b: number): number {
    const k = a >> 2;
    if (k !== b >> 2 || !this.w.roads[k]) return -1;
    const N = this.w.size, qa = a & 3, qb = b & 3;
    const i = k % N, j = Math.floor(k / N), r = this.w.roads;
    let arm: boolean;
    if ((qa ^ qb) === 1) arm = (qa >> 1) === 0 ? j > 0 && !!r[k - N] : j + 1 < N && !!r[k + N]; // kuzey/güney yarıda x boyunca
    else arm = (qa & 1) === 0 ? i > 0 && !!r[k - 1] : i + 1 < N && !!r[k + 1]; // batı/doğu yarıda z boyunca
    return arm ? k : -1;
  }

  /** Karşıya geçmenin rota maliyeti. */
  private crossCost(k: number, a: number, b: number): number {
    if (this.w.yayaUst[k]) {
      // Bulvarda merdiven karenin doğu (güney) yanında: öteki köşeler önce kaldırımdan oraya yürür
      const zahmet = this.w.yayaUst[k] === 2 ? YAYA_UST.asansor.maliyet : YAYA_UST.maliyet;
      if (this.w.roads[k] === OTOYOL.tur) return zahmet;
      return ((a & b) & (yolDogu(this.w, k) ? 1 : 2)) && ustGecis(this.w, a, b) ? zahmet : Infinity;
    }
    if (this.w.crossings[k]) return GECIS.gecit;
    if (isikliTur(this.w.junctions[k]) && this.isJunctionTile(k)) return GECIS.isikli;
    // Not 103: banketli yolda (bulvar) yalnızca geçitten ve kavşaktan karşıya geçilir
    if (BANKET.turler.includes(this.w.roads[k]) && !this.isJunctionTile(k)) return Infinity;
    if (this.w.roads[k] === OTOYOL.tur) return Infinity;
    return this.nearZebra[k] ? GECIS.yasak : GECIS.isaretsiz;
  }

  /** Bir binanın kapı karesinde binaya bakan köşeler. */
  doorNodes(b: Building, k: number): number[] {
    const N = this.w.size, s = b.w ?? 1, t = b.d ?? s;
    const dx = b.i + s / 2 - (k % N + 0.5), dz = b.j + t / 2 - (Math.floor(k / N) + 0.5);
    const q = Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? [1, 3] : [0, 2]) : (dz > 0 ? [2, 3] : [0, 1]);
    return q.map((x) => k * 4 + x);
  }

  /** Yürüme rotası: kaldırım köşeleri ve patikalardan, karşıya geçişler maliyetli. */
  private walkPath(a: Building, from: number, b: Building, to: number): number[] | null {
    return this.walkGraph(this.doorNodes(a, from), new Set(this.doorNodes(b, to)), to);
  }

  /** Yaya yürüyebilir mi (kaldırımlı yol, patika, meydan taşı). */
  yurunur(m: number): boolean {
    const r = this.w.roads[m];
    return r ? r !== OTOYOL.tur : !!this.w.paths[m] || tasYurunur(this.w, m);
  }

  /** enCok: aranan en çok köşe (uzun yürüyüşte büyük). */
  walkGraph(starts: number[], goals: Set<number>, to: number, enCok = 3200): number[] | null {
    this.refreshZebra();
    const N = this.w.size, r = this.w.roads, pa = this.w.paths;
    const tx = to % N, tz = Math.floor(to / N);
    // Otoyolda kaldırım yok: yaya hiç girmez. Not 122: meydan taşı patika gibi
    const suda = this.w.suda, us = this.w.yayaUst, oto = (m: number) => r[m] === OTOYOL.tur;
    // Otoyol üst geçidine yalnızca yanındaki patikadan girilir (otoyol boyunca yürünmez)
    const karsi = (k: number, m: number) => !r[k] !== !r[m] && Math.abs(k - m) === (yolDogu(this.w, r[k] ? k : m) ? N : 1);
    const enter = (m: number) => ((pa[m] || tasYurunur(this.w, m)) && !r[m] ? 0.8 : r[m] === OTOYOL.tur ? Infinity : r[m] ? (suda?.has(m) ? FIRTINA.su.yaya : 1) : Infinity);
    const adim = (k: number, m: number) => (us[k] && oto(k) ? (karsi(k, m) ? enter(m) : Infinity) : us[m] && oto(m) ? (karsi(k, m) ? 1 : Infinity) : enter(m));
    return findGraphPath(
      starts,
      (n) => goals.has(n),
      (n, add) => {
        const k = n >> 2, q = n & 3, qx = q & 1, qz = q >> 1;
        const i = k % N, j = Math.floor(k / N);
        // Kare içinde: komşu köşelere
        for (const m of [n ^ 1, n ^ 2]) {
          const c = this.crossTile(n, m);
          add(m, c < 0 ? 0 : this.crossCost(c, n, m));
        }
        // Komşu kareye: aynı kaldırım hizasında
        if (qx === 1 && i + 1 < N) add((k + 1) * 4 + (q ^ 1), adim(k, k + 1));
        if (qx === 0 && i > 0) add((k - 1) * 4 + (q ^ 1), adim(k, k - 1));
        if (qz === 1 && j + 1 < N) add((k + N) * 4 + (q ^ 2), adim(k, k + N));
        if (qz === 0 && j > 0) add((k - N) * 4 + (q ^ 2), adim(k, k - N));
      },
      (n) => (Math.abs((n >> 2) % N - tx) + Math.abs(Math.floor((n >> 2) / N) - tz)) * 0.8,
      enCok,
    );
  }

  /** Üst üste kaç denemede kimse çıkamadı: kimlik ilerlemeyince zar da hep aynı gelirdi (yakında yürünecek yer yokken durağa da çıkılmazdı). */
  private bosYaya = 0;

  /** Saate uygun kısa bir yürüyüş: sabah işe, öğlen alışverişe ve gezmeye (sonra eve), akşam ve gece eve. */
  private spawnWalker(): void {
    const d = dilim(this.w.hour);
    const near = (a: Building, list: Weighted<Building>, dene = 6): Building | null => {
      for (let n = 0; n < dene && list.length; n++) {
        const b = this.pick(list);
        if (b !== a && Math.abs(b.i - a.i) + Math.abs(b.j - a.j) <= Traffic.WALK_RANGE) return b;
      }
      return null;
    };
    let a: Building, b: Building | null, amac: TakipAmac;
    const durakZar = this.nextId + Math.floor(this.bosYaya / 10);
    if (this.taraftar.gonder(this.nextId)) return; // SORULAR 210
    // Not 122: bazı yayalar evden en yakın durağa (istasyon, metro, teleferik, iskele) yürür
    if (d !== 'gece' && hash2(durakZar, 122) < (this.w.arabasizGun ? TOPLU.gun.yayaPay : YURUME.durakPay) && ((d === 'aksam' && this.yolcular.gonder(true)) || this.yuruDurak())) return;
    // SORULAR 169: otobüs yolcusu
    if (this.otobusTurlari.length && hash2(durakZar, 169) < OTOBUS.yolcuPay && this.yolcular.gonder()) return;
    const h = this.w.hour, S = GUNDELIK.servis, gidis = h >= S.sabah[0] && h < S.sabah[1], donus = h >= S.ogleden[0] && h < S.ogleden[1];
    if (this.w.koruluk.yollar.length && h >= GEZI.saat[0] && h < GEZI.saat[1] && hash2(this.nextId, 131) < KORULUK.yaya && this.yuruyus(this.w.koruluk.yollar, KORULUK.uzak)) return;
    // SORULAR 267: kordonda ve kıyı taşında yürüyüş; fırtınada kimse su kenarına gitmez
    if (this.w.kordonGezi.yollar.length && h >= GEZI.saat[0] && h < GEZI.saat[1] && hash2(this.nextId, 267) < KORDON.yuru.gezi && !this.w.hava.firtina && this.yuruyus(this.w.kordonGezi.yollar, KORDON.yuru.uzak, KORDON.yuru.tur)) return;
    // SORULAR 128: okula yürüyen çocuklar (yakında evi olan okul), öğleden sonra gezmeye çıkanlar
    const semt = this.w.eglenceSemti.yerler, yuru = this.w.okulYolu.okullar, zar = hash2(this.nextId, 128);
    const eve = hash2(this.nextId, 231) < this.donusPayi();
    let cocuk = false, okul: Building | null = null, ev: Building | null = null, yer: Building | null = null;
    if ((gidis || donus) && this.schools.length && !OKUL_TATIL.includes(this.w.ay) && zar < (yuru.size ? OKUL_YOLU.yaya : GEZI.okul)) {
      // Yürünen okul varsa eklenen pay onun çocukları; evleri de kendi mahallesinden
      const l = zar < GEZI.okul ? this.schools : this.schools.filter((x) => yuru.has(this.w.idx(x.i, x.j)));
      okul = l[this.rng.int(0, l.length - 1)] ?? null;
      const evler = okul && yuru.get(this.w.idx(okul.i, okul.j));
      ev = evler ? evler[this.rng.int(0, evler.length - 1)] : okul && near(okul, this.homes, 24);
    } else if (this.gezi.length && h >= GEZI.saat[0] && h < GEZI.saat[1] && hash2(this.nextId, 129) < GEZI.yaya) {
      yer = this.pick(this.gezi);
      ev = near(yer, this.homes, 24);
    } else if (semt.length && h >= GEZI.saat[0] && h < GEZI.saat[1] && hash2(this.nextId, 130) < EGLENCE_SEMTI.yaya) {
      yer = semt[this.rng.int(0, semt.length - 1)];
      ev = near(yer, this.homes, 24);
    }
    if (okul && ev) { cocuk = true; [a, b, amac] = gidis ? [ev, okul, 'yayaOkul'] : [okul, ev, 'yayaOkulEv']; }
    else if (yer && ev) [a, b, amac] = eve ? [yer, ev, 'yayaEv'] : [ev, yer, varisAmaci(yer.service, true)];
    else if (d === 'gece' || (d === 'aksam' && this.jobs.length) || (d === 'oglen' && this.shops.length && eve)) {
      // Gece herkes eve döner; akşam işten, bir kısmı dükkândan; öğleden sonra dükkândan (SORULAR 231)
      const dukkan = this.shops.length && (d === 'oglen' || hash2(this.nextId, 232) < GEZI.aksamDukkan);
      a = this.pick(dukkan ? this.shops : this.jobs.length ? this.jobs : this.homes);
      b = near(a, this.homes);
      amac = 'yayaEv';
    }
    else {
      a = this.pick(this.homes);
      const hedef = d === 'sabah' ? this.jobs : this.shops.length ? this.shops : this.homes;
      b = near(a, hedef);
      if (b?.service === 'pazar' && !this.w.pazarAcik) return;
      amac = hedef === this.jobs ? 'yayaIs' : hedef === this.shops ? varisAmaci(b?.service, true) : 'yayaZiyaret';
    }
    if (!b) return;
    const from = this.w.walkAccess(a), to = this.w.walkAccess(b);
    if (from < 0 || to < 0 || from === to) return;
    const nodes = this.walkPath(a, from, b, to);
    if (!nodes || nodes.length < 2 || nodes.length > Traffic.WALK_RANGE * 6) return;
    this.walkers.push({ id: this.nextId++, nodes, k: 0, t: 0, cur: from, color: this.rng.int(0, 7), wait: 0, crossing: -1, amac, cikis: a, varis: b, ...(cocuk ? { cocuk } : {}) });
  }

  /** Taraftarların kullandığı yardımcılar (sim/taraftar.ts). */
  evler(): Building[] { return this.homes.items; }
  gunYerleri(y: GunYer): Building[] {
    return y === 'ev' ? this.homes.items : y === 'is' ? this.jobs.items : y === 'okul' ? this.schools : y === 'dukkan' ? this.shops.items : this.gezi.items;
  }
  yayaYolu(a: Building, b: Building, enCok: number): number[] | null {
    const from = this.w.walkAccess(a), to = this.w.walkAccess(b);
    if (from < 0 || to < 0 || from === to) return null;
    const n = this.walkPath(a, from, b, to);
    return n && n.length >= 2 && n.length <= enCok ? n : null;
  }
  yayaEkle(nodes: number[], ek: Partial<Walker>): number {
    this.walkers.push({ id: this.nextId++, nodes, k: 0, t: 0, cur: nodes[0] >> 2, color: 0, wait: 0, crossing: -1, ...ek });
    return this.nextId - 1;
  }
  /** Yürüyüş kaç oyun saati sürer (karşıya geçerken beklemeler hariç). */
  yayaSaat(nodes: number[]): number {
    let u = 0;
    for (let k = 1; k < nodes.length; k++) u += segLen(this.walkMap, nodes[k - 1], nodes[k]);
    return (u / TRAFIK.yayaHizi) / (GUN.saniye / 24);
  }
  yayaYeri(p: Walker): Pose {
    const [x, z] = nodePos(this.walkMap, p.nodes[p.nodes.length - 1]);
    return { x, z, dx: 0.001, dz: 1 };
  }

  /** Yürüyüş (koruluk, kordon): evden listedeki bir kareye ya da oradan eve. */
  private yuruyus(l: number[], uzak: number, tur = 0): boolean {
    const N = this.w.size, k = l[this.rng.int(0, l.length - 1)], x = k % N, z = Math.floor(k / N);
    let ev: Building | null = null;
    for (let n = 0; n < 24 && !ev; n++) { const b = this.pick(this.homes); if (Math.abs(b.i - x) + Math.abs(b.j - z) <= uzak) ev = b; }
    const from = ev ? this.w.walkAccess(ev) : -1;
    if (from < 0 || from === k) return false;
    const nodes = this.walkGraph(this.doorNodes(ev!, from), new Set([0, 1, 2, 3].map((q) => k * 4 + q)), k);
    if (!nodes || nodes.length < 2 || nodes.length > uzak * 6) return false;
    // Kordon boyunca gezinti: yalnızca taşın üstünden giden bacaklar eklenir
    for (let n = 0; n < tur; n++) {
      const m = l[this.rng.int(0, l.length - 1)], son = nodes[nodes.length - 1];
      const yol = m === son >> 2 ? null : this.walkGraph([son], new Set([0, 1, 2, 3].map((q) => m * 4 + q)), m, 400);
      if (yol && yol.every((x) => !this.w.roads[x >> 2])) for (let q = 1; q < yol.length; q++) nodes.push(yol[q]);
    }
    const donus = this.rng.chance(0.5);
    if (donus) nodes.reverse();
    this.walkers.push({ id: this.nextId++, nodes, k: 0, t: 0, cur: nodes[0] >> 2, color: this.rng.int(0, 7), wait: 0, crossing: -1, amac: donus ? 'yayaEv' : 'yayaGezi' });
    return true;
  }

  /** Not 122: evden yürüme mesafesindeki bir durağa yaya; durak karesi ya da yanındaki yürünür kare hedef. */
  private yuruDurak(): boolean {
    if (!this.homes.length) return false;
    const duraklar = this.w.yayaDuraklari();
    if (!duraklar.length) return false;
    const N = this.w.size, a = this.pick(this.homes);
    let best = -1, bd = Infinity;
    for (const k of duraklar) {
      const d = Math.abs(k % N - a.i) + Math.abs(Math.floor(k / N) - a.j);
      if (d <= Traffic.WALK_RANGE && d < bd) { bd = d; best = k; }
    }
    if (best < 0) return false;
    // SORULAR 169: çalışan raylı durakta yolcu bekler ve biner; teleferikte eskisi gibi
    const ray = this.yolcular.durakAt(best);
    if (ray >= 0 && durakTuru(ray)) return this.yolcular.yolaCik(a, ray);
    const from = this.w.walkAccess(a);
    if (from < 0) return false;
    const bi = best % N, bj = Math.floor(best / N), goals = new Set<number>();
    for (const [x, y] of [[bi, bj], [bi + 1, bj], [bi - 1, bj], [bi, bj + 1], [bi, bj - 1]]) {
      if (x < 0 || y < 0 || x >= N || y >= N) continue;
      const m = y * N + x;
      if (this.yurunur(m)) for (let q = 0; q < 4; q++) goals.add(m * 4 + q);
    }
    if (!goals.size || goals.has(from * 4)) return false;
    const nodes = this.walkGraph(this.doorNodes(a, from), goals, best);
    if (!nodes || nodes.length < 2 || nodes.length > Traffic.WALK_RANGE * 6) return false;
    this.walkers.push({ id: this.nextId++, nodes, k: 0, t: 0, cur: from, color: this.rng.int(0, 7), wait: 0, crossing: -1, amac: 'yayaDurak' });
    return true;
  }

  private moveWalkers(dt: number, roadCount: number): void {
    if (!this.homes.length) { this.walkers.length = 0; this.yolcular.icinde.length = 0; this.taraftar.icerde.length = 0; this.toplanma.olay = null; this.kisi = null; return; }
    this.kisi?.adim();
    this.taraftar.cik(dt);
    this.toplanma.adimla();
    this.yolcular.trenler();
    this.yolcular.vapurlar();
    this.yolcular.iskeleYolcu();
    this.yolcular.temizle();
    this.durakTalep.step(dt);
    const yolda = this.walkers.length - this.toplanma.sayi() + this.yolcular.icinde.length;
    const target = Math.min(this.maxWalkers, Math.floor(this.w.population * (0.05 + this.walkShare * 0.3) * etkinlik(this.w.hour)), roadCount);
    // Yeni yayalar kademeli çıkar: eksik ne kadar çoksa o kadar hızlı
    if (yolda < target) {
      this.walkAcc += dt * (5 + (target - yolda) * 0.5);
      for (let n = 0; this.walkAcc >= 1 && n < 10; n++) { this.walkAcc -= 1; const no = this.nextId; this.spawnWalker(); this.bosYaya = no === this.nextId ? this.bosYaya + 1 : 0; }
    } else this.walkAcc = 0;
    const done: Walker[] = [];
    this.pedCross.clear();
    this.zebraWait.clear();
    for (const p of this.walkers) {
      if (p.hal === 'seyir') { if (!this.taraftar.adim(p, dt, TRAFIK.yayaHizi)) done.push(p); continue; }
      if (p.hal === 'toplan') { this.toplanma.adim(p, dt, TRAFIK.yayaHizi); continue; }
      if (p.gecik) { p.gecik = Math.max(0, p.gecik - dt); p.wait = 0.1; continue; }
      if (p.hal) { if (!this.yolcular.adim(p, dt, TRAFIK.yayaHizi)) done.push(p); continue; }
      let step = TRAFIK.yayaHizi * dt;
      while (step > 0) {
        const a = p.nodes[p.k], b = p.nodes[p.k + 1];
        if (p.t === 0) {
          // Hemzemin geçide bariyer inikken girilmez
          if (a >> 2 !== b >> 2 && (this.w.railNet.closedCrossing(b >> 2) || this.w.acilir.kapali(b >> 2))) break;
          // Bölüm başı: karşıya geçecekse izin bekle
          const c = this.crossTile(a, b);
          if (c >= 0 && !this.mayCross(p, c, dt)) break;
          p.crossing = c >= 0 && this.w.yayaUst[c] ? -1 : c; // üst geçitte araçlar durmaz
          p.wait = 0;
        }
        const len = segLen(this.walkMap, a, b);
        const need = (1 - p.t) * len;
        if (step < need) { p.t += step / len; break; }
        step -= need;
        p.t = 0;
        p.k++;
        p.crossing = -1;
        if (p.k >= p.nodes.length - 1) { if (p.durak !== undefined) this.yolcular.vardi(p); else if ((p.mac && this.taraftar.vardi(p)) || (p.toplan !== undefined && this.toplanma.vardi(p))) break; else { this.kisi?.vardi(p); done.push(p); } break; }
        p.cur = p.nodes[p.k] >> 2;
      }
      if (p.crossing >= 0) this.pedCross.add(p.crossing);
    }
    if (done.length) this.walkers = this.walkers.filter((p) => !done.includes(p));
  }
}
