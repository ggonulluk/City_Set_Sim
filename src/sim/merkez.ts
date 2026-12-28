import { CAGRILAR, MERKEZ, type Siddet } from '../data/merkez';
import { ekipCikar, type HizmetId } from '../data/hizmetler';
import { YATIRIM } from '../data/yatirim';
import { EKIPLER, OLAYLAR } from '../data/olaylar';
import { olayUygun, type Olay } from './events';
import { genisYerleri, kopruYerleri } from './merkezSehir';
import { olayYeri } from './olayYeri';
import { Rng } from './rng';
import type { Building, World } from './world';
import { RoadType } from '../data/yollar';
import { YatirimSecim, type KopruYeri, type Yatirilan, type YatirimYeri } from './yatirim';
import { Junction } from './world';

export type Evre = 'ekip' | 'yol' | 'yolda' | 'is' | 'bitti';

export interface Sonuc {
  /** Üç yıldızın her biri. */
  yol: boolean; ekip: boolean; sure: boolean;
  yildiz: number;
  yolSn: number; enHizliSn: number;
  gonderilen: number; gereken: number;
  sureSn: number; hedefSn: number;
  /** Hazır bekleyen ekibin ya da yeni istasyonun kazandırdığı yol süresi (sn). */
  kazanc: number;
  /** Ekip yatırımla kurulan istasyondan mı çıktı. */
  istasyon?: boolean;
  /** Yol yatırımla yapılan köprüden, genişletilen sokaktan mı geçti; yatırımların kazandırdığı süre (sn). */
  kopru?: boolean;
  genis?: boolean;
  yatirimSn?: number;
  hizmet?: HizmetId;
}

/** Çağrılar arasındaki sakin zaman: gelecek çağrının türü bellidir, `secili` ekip haritada yer bekler. */
export interface Ara { kalan: number; no: number; secili: HizmetId | null }

/** Vardiya karnesi (saf). */
export function karneOzet(s: Sonuc[]) {
  const say = { yol: 0, ekip: 0, sure: 0 }, ad = ['yol', 'ekip', 'sure'] as const;
  for (const x of s) for (const k of ad) if (x[k]) say[k]++;
  const toplam = s.reduce((t, x) => t + x.yildiz, 0), pay = s.length ? toplam / (s.length * 3) : 0;
  const cok = ad.reduce((a, b) => (say[b] > say[a] ? b : a)), az = ad.reduce((a, b) => (say[b] < say[a] ? b : a));
  return {
    say, toplam, enCok: s.length * 3,
    baslik: pay >= MERKEZ.karne.harika ? 'harika' as const : pay >= MERKEZ.karne.iyi ? 'iyi' as const : 'baslangic' as const,
    /** En güçlü yanı (en az bir yıldızı varsa) ve geliştirebileceği yan (tam değilse). */
    guclu: say[cok] ? cok : null, oneri: say[az] < s.length ? az : null,
  };
}

interface Yollar { enHizli: number[]; ikinci: number[]; merkezi: number; merkezSn: number; istasyon?: boolean; kopru?: boolean; genis?: boolean; yatirimSn?: number }

export interface Cagri {
  no: number;
  olay: Olay;
  siddet: Siddet;
  ihbar: string;
  hizmet: HizmetId;
  evre: Evre;
  /** Ekibin çıktığı kare ve olay yerinin önü. */
  bas: number; son: number;
  /** En yakın merkez (iş bitince dönülür) ve hazır bekleyen ekibin yolda kazandırdığı süre. */
  merkezi: number; kazanc: number; istasyon?: boolean; kopru?: boolean; genis?: boolean; yatirimSn?: number;
  /** En hızlı yol ve ondan gerçekten başka olan ikinci yol. */
  enHizli: number[]; ikinci: number[];
  /** Küçük yaşta gösterilen iki yol (yeri karışık). */
  yollar: [number[], number[]];
  /** Seçili yol: küçük yaşta seçilene dek boş, 9 ve üstünde merkezden başlayıp dokundukça uzar. */
  rota: number[] | null;
  /** Çizilen yolun önceki hâlleri (↩️ Geri). */
  gecmis: number[][];
  /** Yolun ucundan gidilebilen sıradaki kavşaklar (ve olay yeri): her biri uçtan oraya kareler. */
  secenek: number[][];
  ekipSayisi: number;
  /** Gönderilen (destek dahil) ve varan ekip. */
  giden: number; varan: number;
  /** Çağrıdan bu yana geçen süre (sn) ve hedefi. */
  gecen: number; hedef: number;
  /** Kalan ve toplam iş (ekip-saniye). */
  is: number; isTop: number;
  /** Çocuğun elinde olmayan bekleme (bariyer, açık köprü): süreden düşülür. */
  mazeret: number;
  /** Ekiplerin çıktığı an (`gecen` içinde). */
  cikis: number;
  /** Varan ekiplerin geldiği an (`gecen` içinde) ve iş bittiğinden beri geçen süre (araçlar sırayla ayrılır). */
  geldi: number[]; biten: number;
  /** Destek ekiplerinin beklenen varışı (`gecen` içinde). */
  destekVaris: number[];
  /** Her ekibin ayrı işi olan çağrılarda (hasta, yavru, sokak): yapılan süre ve ilgilenen ekip (-1: bekliyor). */
  isler: { t: number; ekip: number }[];
  sonuc?: Sonuc;
}

/**
 * Görev Merkezi (SORULAR 160). `world.merkez` doluyken şehrin kendi olayları durur, çağrılar buradan gelir.
 * Kayda yazılmaz.
 */
export class GorevMerkezi {
  /** Çocuğun baktığı çağrı; `cagrilar` içinde süren ve sonucu okunmamış bütün çağrılar. */
  cagri: Cagri | null = null;
  cagrilar: Cagri[] = [];
  no = 0;
  /** Olay yerinde aracı duran çağrılar (bitenin araçları ayrılana kadar); yalnızca görüntü için. */
  sahneler: Cagri[] = [];
  /** Vardiya: biten çağrıların sonuçları; ara doluyken şehir sakin; karne vardiya bitince. */
  sonuclar: Sonuc[] = [];
  ara: Ara | null = null;
  karne = false;
  /** Yatırımlar (SORULAR 229): kurulanlar ve karneden sonra açılan seçim. */
  yatirimlar: Yatirilan[] = [];
  yatirim: YatirimSecim | null = null;
  /** Yolda hazır bekleyen ekip; `kalan` yerine varmasına kalan süre. */
  hazir: { hizmet: HizmetId; kare: number; kalan: number; arac: number } | null = null;
  /** Arayüz ve rota çizgisi için: bir şey değişince artar. */
  version = 0;
  protected rng: Rng;
  private torba: number[] = [];
  private sonSiddet = 0;
  private sonTur = -1;
  private yola: { t: number; path: number[]; arac: Cagri['olay']['tur']; task?: number }[] = [];
  /** Kaçıncı dalga, bu dalgada daha gelecek çağrı ve ona kalan süre. */
  private dalgaNo = 0;
  private gelecek = 0;
  private gelecekSn = 0;

  /** kendi: çocuğun kendi şehri (yonetim.ts); süren olaylar ve haberler kalır. */
  constructor(protected w: World, seed = 1, readonly kendi = false) {
    this.rng = new Rng(seed ^ 0x51ab33);
    if (kendi) return;
    w.events.list.length = 0;
    w.events.news.length = 0;
    w.events.yenile();
  }

  private sn(path: number[], c: { olay: Olay }): number {
    return this.w.traffic.idealSure(path, OLAYLAR[c.olay.tur].arac);
  }

  get dalgalar(): number[] { return MERKEZ.dalga[this.w.events.yas]; }
  /** Vardiyadaki bütün çağrılar. */
  get toplam(): number { return this.dalgalar.reduce((a, b) => a + b, 0); }
  /** Sakin aradan sonra birlikte gelecek çağrı sayısı. */
  get siradakiDalga(): number { return this.dalgalar[this.dalgaNo] ?? 1; }
  /** Bakılmayan ve karar bekleyen çağrı. */
  get bekleyen(): Cagri | undefined { return this.cagrilar.find((c) => c !== this.cagri && (c.evre === 'ekip' || c.evre === 'yol')); }

  private bosalt(): void {
    for (const c of this.cagrilar) this.w.events.cikar(c.olay);
    this.cagrilar = [];
    this.sahneler = [];
    this.cagri = null;
  }

  /** Başka bir çağrıya bak. Bırakılan çağrı kaldığı yerden sürer. */
  sec(no: number): boolean {
    const c = this.cagrilar.find((x) => x.no === no);
    if (!c || c === this.cagri) return false;
    this.cagri = c;
    this.version++;
    return true;
  }

  /** Yeni vardiya: önce kısa bir sakinlik. */
  vardiyaBasla(istek?: HizmetId): void {
    this.bosalt();
    this.hazir = null;
    this.dalgaNo = this.gelecek = 0;
    this.goster = null;
    this.no = 0;
    this.sonuclar = [];
    this.karne = false;
    this.yatirim = null;
    this.araBasla(MERKEZ.ilkAra, istek);
  }

  // ---------- Yatırım: ikinci istasyon, köprü ve geniş yol (SORULAR 229) ----------
  /** Karneden sonra, yatırım hakkı varsa. */
  get yatirimOlur(): boolean { return YATIRIM.acik && !this.kendi && this.karne && this.yatirimlar.length < YATIRIM.enCok; }
  yatirimAc(): void { if (this.yatirimOlur) { this.yatirim = new YatirimSecim(this.w); this.version++; } }
  yatirimKapat(): void { this.yatirim = null; this.version++; }
  yatirimEkip(h: HizmetId | null): void {
    const y = this.yatirim;
    if (!y) return;
    if (!h) y.bosalt(); else if (!this.yatirimlar.some((x) => x.hizmet === h)) y.ekip(h, this.merkezler(h), this.w.events.yas === 'kucuk');
    this.version++;
  }
  /** Köprü yerlerini aç. */
  yatirimKopru(): void { if (YATIRIM.kopru) { this.yatirim?.kopruAc((h) => this.merkezler(h), this.w.events.yas === 'kucuk'); this.version++; } }
  /** Genişletilecek sokakları aç. */
  yatirimGenis(): void { if (YATIRIM.genis) { this.yatirim?.genisAc((h) => this.merkezler(h), this.w.events.yas === 'kucuk', this.yeniYol); this.version++; } }
  kopruYer(yer: KopruYeri): void { if (this.yatirim) { this.yatirim.kopru = yer; this.version++; } }
  yatirimYer(yer: YatirimYeri): void { this.yatirim?.dene(yer); this.version++; }
  /** Seçili yere kur; yeni vardiya o ekibin (yolda en çok yaradığı ekibin) çağrısıyla başlar. */
  yatirimKur(): boolean {
    const y = this.yatirim, s = y?.secili, h = y?.hizmet;
    if (y?.kopru) return this.yolKur(y, y.kopru);
    if (!s || !h || !this.yatirimOlur || !this.w.placeService(s.i, s.j, h)) return false;
    this.yatirimlar.push({ hizmet: h, kare: s.kare, yer: [s.i, s.j] });
    this.vardiyaBasla(h);
    this.goster = { hizmet: h };
    return true;
  }
  private yolKur(y: YatirimSecim, p: KopruYeri): boolean {
    if (!this.yatirimOlur || !this.yolYap(p.kareler, y.genis)) return false;
    const e = p.ekipler.reduce((a, b) => (b.ortalama > a.ortalama ? b : a));
    this.vardiyaBasla(e.hizmet);
    this.goster = { hizmet: e.hizmet, evler: new Set(e.evler.map((k) => y.evler[k].b)) };
    return true;
  }
  private yolYap(yer: [number, number][], genis: boolean): boolean {
    const w = this.w;
    if (w.placeRoads(yer, RoadType.Cadde) !== yer.length) return false;
    const kareler = yer.map(([i, j]) => w.idx(i, j));
    // Bulvarla yeni kesişme şehrin öteki bulvar kavşakları gibi ışıklı olur
    const uc = genis ? [] : yer.flatMap(([i, j]): [number, number][] => [[i - 1, j], [i + 1, j]]).filter(([i, j]) => w.roadType(i, j) === RoadType.Bulvar && w.isJunction(i, j));
    if (uc.length) w.setJunctions(uc, Junction.Light);
    this.yatirimlar.push(genis ? { genis: kareler } : { yol: kareler });
    return true;
  }
  /** Cihazda saklanan yatırımları yeni kurulmuş hazır şehre, yapıldıkları sırayla yeniden kur. Artık uymayan (şehir değişti, tür kapalı, kayıt bozuk) atlanır. */
  yatirimYukle(kayit: unknown): void {
    if (!YATIRIM.acik || !Array.isArray(kayit)) return;
    const w = this.w, ayni = (a: number[], yer: [number, number][]) => a.length === yer.length && yer.every(([i, j]) => a.includes(w.idx(i, j)));
    for (const x of kayit as Yatirilan[]) {
      if (this.yatirimlar.length >= YATIRIM.enCok || !x) continue;
      if (Array.isArray(x.yol)) { const p = YATIRIM.kopru && kopruYerleri(w).find((q) => ayni(x.yol!, q)); if (p) this.yolYap(p, false); }
      else if (Array.isArray(x.genis)) { const p = YATIRIM.genis && genisYerleri(w, YATIRIM.sokak).find((q) => ayni(x.genis!, q.dar)); if (p) this.yolYap(p.dar, true); }
      else if (Array.isArray(x.yer) && x.yer.every(Number.isInteger) && EKIPLER.some((e) => e.hizmet === x.hizmet) && !this.ekler(x.hizmet!).length) {
        const [i, j] = x.yer;
        if (!w.placeService(i, j, x.hizmet!)) continue;
        const b = w.buildingAt(i, j)!, kare = w.roadAccess(b);
        this.yatirimlar.push({ hizmet: x.hizmet, kare, yer: [i, j] });
      }
    }
    this.version++;
  }
  /** “Şehri baştan başlat” sorusu açık: çağrı bekler. */
  bastanSor = false;
  bastanAc(ac: boolean): void { this.bastanSor = ac && YATIRIM.kalici && this.yatirimlar.length > 0 && !this.cagri; this.version++; }
  /** Baştan başlat düğmesi: karnede ve vardiyanın ilk sakin arasında. */
  get bastanOlur(): boolean { return YATIRIM.kalici && this.yatirimlar.length > 0 && (this.karne || (!!this.ara && !this.sonuclar.length)); }
  /** Yatırımın ilk çağrısı: yeri, işe yaradığı evlerden seçilir ki fark hemen görülsün (kazanç az da olsa gerçek). evler: köprünün ya da geniş yolun yolunu kısalttığı binalar. */
  private goster: { hizmet: HizmetId; evler?: Set<Building> } | null = null;
  private ekler(h: HizmetId): number[] { return this.yatirimlar.filter((y) => y.hizmet === h).map((y) => y.kare!); }
  /** Yatırımla yapılan yol kareleri. */
  private get yeniYol(): Set<number> { return new Set(this.yatirimlar.flatMap((y) => y.yol ?? [])); }
  /** Yatırımla genişletilen sokak kareleri. */
  private get darYol(): Set<number> { return new Set(this.yatirimlar.flatMap((y) => y.genis ?? [])); }

  /** Sonuç okundu: varsa öteki çağrı (önce karar bekleyen), yoksa sakin ara ya da karne. */
  devam(): void {
    if (this.cagri?.evre !== 'bitti') return;
    this.cagrilar.splice(this.cagrilar.indexOf(this.cagri), 1);
    this.cagri = null;
    this.version++;
    if (this.cagrilar.length) { this.cagri = this.bekleyen ?? this.cagrilar.find((c) => c.evre !== 'bitti') ?? this.cagrilar[0]; return; }
    if (this.gelecek > 0) { this.siradaki(); return; }
    this.hazir = null;
    if (this.dalgaNo >= this.dalgalar.length) { this.karne = true; this.version++; } else this.araBasla(this.rng.int(MERKEZ.ara[0], MERKEZ.ara[1]));
  }

  private araBasla(kalan: number, istek?: HizmetId): void {
    this.ara = { kalan, no: this.turSec(istek), secili: null };
    this.version++;
  }

  /** Torbadan uygun tür; aynısı art arda ya da aynı anda gelmez. istek: yeni istasyonun ekibi (yatırımdan sonraki ilk çağrı). */
  private turSec(istek?: HizmetId): number {
    const ilk = istek ? CAGRILAR.findIndex((c) => OLAYLAR[c.tur].hizmet === istek && olayUygun(c.tur, this.w.events.yas)) : -1;
    if (ilk >= 0) { this.torba = this.torba.filter((k) => k !== ilk); return (this.sonTur = ilk); }
    const uygun = (k: number) => k !== this.sonTur && olayUygun(CAGRILAR[k].tur, this.w.events.yas) && !this.cagrilar.some((c) => c.olay.tur === CAGRILAR[k].tur);
    let aday = this.torba.filter(uygun);
    if (!aday.length) { this.torba.push(...CAGRILAR.map((_, k) => k).filter((k) => !this.torba.includes(k))); aday = this.torba.filter(uygun); }
    const no = aday[this.rng.int(0, aday.length - 1)];
    this.torba.splice(this.torba.indexOf(no), 1);
    return (this.sonTur = no);
  }

  /** Dalganın sıradaki çağrısı. */
  private siradaki(): void {
    if (this.ekle(this.turSec())) { this.gelecek--; this.gelecekSn = this.rng.int(MERKEZ.dalgaAra[0], MERKEZ.dalgaAra[1]); }
    else this.gelecekSn = 5;
  }

  /** Çocuk beklemek istemedi. Yerine giden ekip varsa önce o varır. */
  hemen(): void { if (this.ara) { this.ara.secili = null; this.ara.kalan = 0; this.version++; } }

  /** Sakin arada bekletilecek ekibi seç (aynısına dokunmak vazgeçer). */
  hazirSec(h: HizmetId): void {
    if (!this.ara) return;
    this.ara.secili = this.ara.secili === h ? null : h;
    this.version++;
  }

  /** Seçili ekibi bu yola gönder, orada beklesin. */
  hazirYer(k: number): boolean {
    const w = this.w, h = this.ara?.secili, cag = CAGRILAR.find((c) => OLAYLAR[c.tur].hizmet === h);
    if (!h || !this.ara) return false;
    const arac = OLAYLAR[cag?.tur ?? 'kedi'].arac;
    let yol: number[] | null = null, en = Infinity;
    for (const m of this.merkezler(h)) { const p = m === k ? null : w.traffic.sirenRota(m, k), s = p ? w.traffic.idealSure(p, arac) : Infinity; if (s < en) { en = s; yol = p; } }
    if (!yol) return false;
    this.hazir = { hizmet: h, kare: k, kalan: en, arac: w.traffic.dispatchYol(yol, arac) };
    this.ara.secili = null;
    this.version++;
    return true;
  }

  protected merkezler(h: HizmetId): number[] {
    return [...this.w.buildings.values()].filter((b) => ekipCikar(b.service, h) && this.w.roadAccess(b) >= 0).map((b) => this.w.roadAccess(b));
  }

  /** Süren çağrıların yerine tek yeni çağrı. */
  yeniCagri(turNo = this.turSec()): boolean {
    this.bosalt();
    this.ara = null;
    this.yola = [];
    return this.ekle(turNo);
  }

  /** Yeni çağrı: yeri iki yolu arasında anlamlı fark olan binalardan. Bakılan çağrı varsa ötekilerin yanına eklenir. Yer bulunamazsa false. */
  private ekle(turNo: number): boolean {
    const w = this.w, ev = w.events, suren = this.cagrilar.filter((c) => c.evre !== 'bitti');
    for (let deneme = 0; deneme < CAGRILAR.length; deneme++) {
      const no = deneme ? this.turSec() : turNo, { tur } = CAGRILAR[no], def = OLAYLAR[tur];
      if (!olayUygun(tur, ev.yas)) continue;
      const ek = this.ekler(def.hizmet), mer = this.merkezler(def.hizmet).filter((k) => !ek.includes(k)), hazir = this.hazir?.hizmet === def.hizmet ? this.hazir.kare : -1;
      const goster = this.goster?.hizmet === def.hizmet ? this.goster : null, sinir = goster ? 160 : 60;
      let evler = [...w.buildings.values()].filter((b) => b.zone && w.roadAccess(b) >= 0 && suren.every((c) => Math.hypot(c.olay.i - b.i, c.olay.j - b.j) >= MERKEZ.uzak) && (!def.bolgeler || def.bolgeler.includes(b.zone as 1 | 2 | 3)));
      if (!mer.length) continue;
      if (goster?.evler) { const s = evler.filter((b) => goster.evler!.has(b)); if (s.length) evler = s; }
      for (let n = 0; n < sinir && evler.length; n++) {
        const b = evler.splice(this.rng.int(0, evler.length - 1), 1)[0], y = this.yollar(b, mer, tur, hazir, ek);
        if (!y || (goster && !(goster.evler ? y.kopru || y.genis : y.istasyon) && n < 100)) continue;
        const o = olayYeri(w, b, w.roadAccess(b)); if (!o.bitisik || o.dur.length < 3) continue; // araçlar ve sahne sığsın
        this.cagriYap(b, no, this.siddetSec(), y, suren.length);
        this.goster = null;
        return true;
      }
    }
    return false;
  }

  /** Aynı büyüklük iki kez üst üste gelmesin. */
  protected siddetSec(): Siddet {
    let siddet = this.rng.int(1, 3); if (siddet === this.sonSiddet) siddet = (siddet % 3) + 1;
    return (this.sonSiddet = siddet) as Siddet;
  }

  /** Bu binada çağrı aç; bakılan çağrı yoksa ona bakılır. */
  protected cagriYap(b: Building, no: number, siddet: Siddet, y: Yollar, suren: number): Cagri {
    const ev = this.w.events, { tur, ihbar, ayri } = CAGRILAR[no], olay = ev.cagriOlayi(b, tur, siddet), is = siddet * MERKEZ.isBirim;
    const c = {
      no: ++this.no, olay, siddet, ihbar: ihbar[siddet - 1], hizmet: OLAYLAR[tur].hizmet, evre: 'ekip',
      gecmis: [], secenek: [], ekipSayisi: 0, giden: 0, varan: 0,
      gecen: 0, hedef: MERKEZ.dusunme[ev.yas] + y.merkezSn + MERKEZ.isBirim + suren * MERKEZ.esPay,
      is, isTop: is, mazeret: 0, cikis: 0, geldi: [], destekVaris: [], biten: 0, isler: ayri ? Array.from({ length: siddet }, () => ({ t: 0, ekip: -1 })) : [],
    } as unknown as Cagri;
    this.yolYaz(c, y);
    this.cagrilar.push(c);
    this.cagri ??= c;
    this.version++;
    return c;
  }

  /** Çağrının iki yolu; çizilmiş yol varsa baştan başlar. */
  protected yolYaz(c: Cagri, y: Yollar): void {
    const kucuk = this.w.events.yas === 'kucuk';
    Object.assign(c, {
      merkezi: y.merkezi, kazanc: y.merkezSn - this.sn(y.enHizli, c), istasyon: !!y.istasyon, kopru: !!y.kopru, genis: !!y.genis, yatirimSn: y.yatirimSn ?? 0, bas: y.enHizli[0], son: y.enHizli[y.enHizli.length - 1], enHizli: y.enHizli, ikinci: y.ikinci,
      yollar: this.rng.int(0, 1) ? [y.enHizli, y.ikinci] : [y.ikinci, y.enHizli], rota: kucuk ? null : [y.enHizli[0]], gecmis: [],
    });
    c.secenek = kucuk ? [] : this.secenekler(c);
  }

  /** Karar süresi işliyor mu; iş biterken (olay kalkmadan) yapılacaklar. */
  protected sureIsler(_c: Cagri): boolean { return true; }
  protected bittiOnce(_c: Cagri): void { /* kendi şehrinde */ }

  protected get yolSinir(): [number, number] { return MERKEZ.yolSn[this.w.events.yas]; }

  /** En hızlı yol (en yakın merkezden ya da hazır bekleyen ekipten) ve gerçekten başka, daha yavaş ikinci yol; uygun değilse null. */
  protected yollar(b: Building, mer: number[], tur: Olay['tur'], hazir = -1, ek: number[] = []): Yollar | null {
    const w = this.w, t = w.traffic, son = w.roadAccess(b), arac = OLAYLAR[tur].arac, yeni = this.yeniYol, dar = this.darYol, yolVar = yeni.size + dar.size > 0;
    let enHizli: number[] | null = null, en = Infinity;
    for (const m of mer) {
      const p = m === son ? null : t.sirenRota(m, son, yeni, dar), s = p ? t.idealSure(p, arac, dar) : Infinity;
      if (s < en) { en = s; enHizli = p; }
    }
    const [az, cok] = this.yolSinir;
    if (!enHizli || en < az || en > cok) return null;
    if (ek.includes(son)) return null; // yeni istasyonun kapısı
    // Yerin uzaklığı ve hedef süre ilk merkeze ve ilk yollara göre seçilir; bekleyen ekibin ve yatırımların kazancı çocuğundur
    const merkezSn = en; let merkezi = enHizli[0], bas = -1;
    for (const k of [hazir, ...ek, ...(yolVar ? mer : [])]) {
      const kisa = k >= 0 && k !== son ? t.sirenRota(k, son) : null, s = kisa ? t.idealSure(kisa, arac) : Infinity;
      if (s >= en) continue;
      enHizli = kisa!; en = s; bas = k;
      if (k !== hazir) merkezi = k;
    }
    const bekleyen = bas >= 0 && bas === hazir, istasyon = !bekleyen && ek.includes(bas), kopru = enHizli.some((k) => yeni.has(k));
    // Geniş sokağı karşıdan karşıya geçmek ondan yararlanmak sayılmaz
    const genis = enHizli.filter((k) => dar.has(k)).length > 2;
    // Bekleyen ekip yatırım yolundan geçtiyse yolun payı, aynı yerden eski yollarla ölçülür
    const eski = bekleyen && (kopru || genis) ? t.sirenRota(bas, son, yeni, dar) : null, yatirimSn = eski ? t.idealSure(eski, arac, dar) - en : bekleyen ? 0 : merkezSn - en;
    // Yatırım yolu kısaltınca seçenek azalır: yolların farkında daha esnek (yoksa çağrılar uzağa kayar, yatırım boşa görünür)
    const ikinci = this.ikinciYol(enHizli, en, arac, MERKEZ.enAzFark, 1.8, MERKEZ.enAzBaska) ?? (istasyon || kopru || genis ? this.ikinciYol(enHizli, en, arac, 1.02, 4, 0.2) : null);
    return ikinci && { enHizli, ikinci, merkezi, merkezSn, istasyon, kopru: kopru && !bekleyen, genis: genis && !bekleyen, yatirimSn };
  }

  /** En hızlısından gerçekten başka yol: süresi `az`-`cok` katı, karelerinin en az `baska` payı ayrı. */
  private ikinciYol(enHizli: number[], en: number, arac: Parameters<World['traffic']['idealSure']>[1], az: number, cok: number, baska: number): number[] | null {
    const w = this.w, t = w.traffic, son = enHizli[enHizli.length - 1], yol = (k: number) => !!w.roads[k] || w.koyPatikasi(k), h = new Set(enHizli), orta = new Set(enHizli.slice(2, -2));
    // Önce en kısa görünen yol (asıl ders), olmazsa ortası başka olan yol
    for (const m of [(k: number) => (yol(k) ? 1 : Infinity), (k: number) => (yol(k) ? (1 / t.yolOf(k).hiz) * (orta.has(k) ? 2.2 : 1) : Infinity)]) {
      const p = t.rotaBul(enHizli[0], son, m);
      if (p && t.idealSure(p, arac) >= en * az && t.idealSure(p, arac) <= en * cok && p.filter((k) => !h.has(k)).length / p.length >= baska) return p;
    }
    return null;
  }

  /** Çocuk ekip seçti. Yanlışsa olay bekler, süre işler. */
  ekipSec(h: HizmetId): boolean {
    const c = this.cagri;
    if (!c || c.evre !== 'ekip' || h !== c.hizmet) return false;
    c.evre = 'yol';
    c.olay.bekle = 0;
    this.w.events.version++;
    this.version++;
    return true;
  }

  sayiSec(n: number): void {
    const c = this.cagri;
    if (!c || c.evre !== 'yol') return;
    c.ekipSayisi = Math.max(1, Math.min(MERKEZ.enCokEkip, n));
    this.version++;
  }

  yolSec(k: 0 | 1): void {
    const c = this.cagri;
    if (!c || c.evre !== 'yol') return;
    c.rota = c.yollar[k];
    this.version++;
  }

  /** Yol olay yerine ulaştı mı. */
  get yolTamam(): boolean {
    const r = this.cagri?.rota;
    return !!r && r.length > 1 && r[r.length - 1] === this.cagri!.son;
  }

  /**
   * 9 yaş ve üstü: yolu dokunulan yere uzat (SORULAR 160). Komşu kavşağa aradaki yoldan, uzağa en kısa yoldan gider;
   * en hızlısını oyun bulmaz, çocuk seçer. Çizilmiş yola dokunmak yolu oraya kısaltır.
   */
  nokta(k: number): 'ok' | 'yok' {
    const c = this.cagri;
    if (!c || c.evre !== 'yol' || !c.rota || !(this.w.roads[k] || this.w.koyPatikasi(k))) return 'yok';
    const uc = c.rota[c.rota.length - 1], yol = (x: number) => (this.w.roads[x] || this.w.koyPatikasi(x) ? 1 : Infinity);
    if (k === uc) return 'ok';
    const q = c.rota.indexOf(k);
    let yeni: number[] = c.rota.slice(0, q + 1);
    if (q < 0) {
      const ek = c.secenek.find((p) => p[p.length - 1] === k) ?? this.w.traffic.rotaBul(uc, k, yol);
      if (!ek) return 'yok';
      // Aynı kareye iki kez uğrayan ilmek atılır (geri dönüş)
      yeni = [];
      for (const x of [...c.rota, ...ek.slice(1)]) { const t = yeni.indexOf(x); if (t >= 0) yeni.length = t; yeni.push(x); }
      // Olay yerinin önünden geçiyorsa yol orada biter
      const son = yeni.indexOf(c.son); if (son >= 0) yeni.length = son + 1;
      if (!this.gecerli(yeni)) return 'yok';
    }
    c.gecmis.push(c.rota);
    this.rotaYaz(c, yeni);
    return 'ok';
  }

  geri(): void {
    const c = this.cagri;
    if (c?.evre === 'yol' && c.gecmis.length) this.rotaYaz(c, c.gecmis.pop()!);
  }

  bastan(): void {
    const c = this.cagri;
    if (!c || c.evre !== 'yol' || !c.gecmis.length) return;
    c.gecmis = [];
    this.rotaYaz(c, [c.bas]);
  }

  private rotaYaz(c: Cagri, rota: number[]): void {
    c.rota = rota;
    c.secenek = this.secenekler(c);
    this.version++;
  }

  /** Yolun ucundan her yöne, yol ayrımına ya da olay yerine kadar. Çıkmaz sokak ve geldiği yön yok. */
  private secenekler(c: Cagri): number[][] {
    const w = this.w, N = w.size, r = c.rota!, uc = r[r.length - 1], out: number[][] = [];
    if (uc === c.son) return out;
    const komsu = (once: number | undefined, k: number) => [k + 1, k - 1, k + N, k - N].filter((n) => n !== once && n >= 0 && n < N * N && (Math.abs(n - k) === N || Math.floor(n / N) === Math.floor(k / N))
      && (w.roads[n] || w.koyPatikasi(n)) && this.gecerli(once === undefined ? [k, n] : [once, k, n]));
    for (const ilk of komsu(r[r.length - 2], uc)) {
      const p = [uc, ilk];
      while (p.length < 200) {
        const k = p[p.length - 1];
        if (k === c.son) break;
        const s = komsu(p[p.length - 2], k);
        if (s.length > 1) break;
        if (!s.length || p.includes(s[0])) { p.length = 0; break; }
        p.push(s[0]);
      }
      if (p.length && !r.includes(p[p.length - 1])) out.push(p);
    }
    return out;
  }

  /** Rota yolun kurallarına uyuyor mu (tek yön, üst geçit, dönüşsüz kavşak). */
  gecerli(p: number[]): boolean {
    const w = this.w, N = w.size;
    return p.every((k, q) => q === 0 || (w.stepOk(p[q - 1], Math.abs(k - p[q - 1]) === N ? 0 : 1, k)
      && !(q + 1 < p.length && w.katliDuzMu(k) && Math.abs(k - p[q - 1]) !== Math.abs(p[q + 1] - k))));
  }

  /** Göndermek için eksik olan (SORULAR 220): ekip sayısı ya da hiç başlanmamış yol; yoksa null. */
  get eksik(): 'sayi' | 'yol' | null {
    const c = this.cagri;
    return !c?.ekipSayisi ? 'sayi' : !c.rota || c.rota.length < 2 ? 'yol' : null;
  }

  /** Yol yarıda bırakıldıysa kalanını ekip en kısa yoldan gider (en hızlısı değil: onu çocuk seçer). */
  gonder(): boolean {
    const c = this.cagri;
    if (!c || c.evre !== 'yol' || this.eksik) return false;
    if (!this.yolTamam) this.nokta(c.son);
    if (!this.yolTamam) return false;
    c.evre = 'yolda';
    c.olay.durum = 'yolda';
    c.giden = c.ekipSayisi;
    c.cikis = c.gecen;
    if (this.hazir?.hizmet === c.hizmet && this.hazir.kare === c.bas) this.hazir = null; // bekleyen ekip yola çıktı
    for (let n = 0; n < c.giden; n++) this.yola.push({ t: n * MERKEZ.aralik, path: c.rota!, arac: c.olay.tur, task: c.olay.id });
    this.w.events.version++;
    this.version++;
    return true;
  }

  /** İş uzuyorsa bir ekip daha (en hızlı yoldan). */
  destekOlur(): boolean {
    const c = this.cagri;
    if (!c || c.evre !== 'is' || c.giden >= c.siddet) return false;
    /** Ekip `e` kaç saniye sonra olay yerinde (0: orada). */
    const varis = (e: number) => e < c.varan ? 0 : e < c.ekipSayisi ? MERKEZ.aralik * (e - c.varan + 1) : Math.max(0, c.destekVaris[e - c.ekipSayisi] - c.gecen);
    const ekipler = Array.from({ length: c.giden }, (_, e) => e), yol = this.yolSuresi(c) + 1;
    // Ortak iş: destek varana kadar ötekiler işi bitirecekse önerilmez
    if (!c.isler.length) return c.is > ekipler.reduce((t, e) => t + Math.max(0, yol - varis(e)), 0);
    // Her işin ayrı ekibi varsa: destek, sırası gelen ekipten önce yetişecekse işe yarar
    const bos = ekipler.map((e) => { const x = c.isler.find((y) => y.ekip === e && y.t < MERKEZ.isBirim); return x ? MERKEZ.isBirim - x.t : varis(e); });
    let son = -1;
    for (const x of c.isler) if (x.ekip < 0) { bos.sort((q, r) => q - r); son = bos[0]; bos[0] += MERKEZ.isBirim; }
    return son > yol;
  }
  private yolSuresi(c: Cagri): number { return this.w.traffic.idealSure(c.enHizli, OLAYLAR[c.olay.tur].arac); }
  private destekVardi = false;
  destek(): boolean {
    const c = this.cagri;
    if (!c || !this.destekOlur()) return false;
    c.giden++;
    c.destekVaris.push(c.gecen + this.yolSuresi(c));
    this.yola.push({ t: 0, path: c.enHizli, arac: c.olay.tur, task: c.olay.id });
    this.version++;
    return true;
  }

  /** Olaylar adımının yerine (dt sn); varanlar: olay kimlikleri. */
  step(dt: number, varanlar: number[]): void {
    const w = this.w;
    for (const y of [...this.yola]) {
      if ((y.t -= dt) > 0) continue;
      this.yola.splice(this.yola.indexOf(y), 1);
      w.traffic.dispatchYol([...y.path], OLAYLAR[y.arac].arac, y.task);
    }
    if (this.hazir && this.hazir.kalan > 0 && (this.hazir.kalan -= dt) <= 0) this.version++;
    const a = this.ara;
    // Çocuk yer seçerken ya da ekip yerine giderken çağrı bekler
    if (a && (a.kalan -= dt) <= 0 && !a.secili && !this.bastanSor && !(this.hazir && this.hazir.kalan > 0)) {
      if (this.yeniCagri(a.no)) { this.gelecek = this.siradakiDalga - 1; this.dalgaNo++; this.gelecekSn = this.rng.int(MERKEZ.dalgaAra[0], MERKEZ.dalgaAra[1]); }
      else this.ara = { ...a, kalan: 5 };
    } else if (!a && this.gelecek > 0 && (this.gelecekSn -= dt) <= 0) this.siradaki();
    for (const c of this.cagrilar) if (c.evre !== 'bitti') this.cagriAdim(c, dt, varanlar);
    const destekVar = this.destekOlur();
    if (destekVar !== this.destekVardi) { this.destekVardi = destekVar; this.version++; }
    for (const c of [...this.sahneler]) if (c.evre === 'bitti' && (c.biten += dt) > 1 + c.varan * MERKEZ.aralik) this.sahneler.splice(this.sahneler.indexOf(c), 1);
  }

  private cagriAdim(c: Cagri, dt: number, varanlar: number[]): void {
    const w = this.w;
    if (this.sureIsler(c)) c.gecen += dt;
    if (c.evre !== 'yolda' && c.evre !== 'is') return;
    let varan = c.varan + varanlar.filter((id) => id === c.olay.id).length;
    // Araç yolda kaybolduysa (beklenmez) varmış sayılır: çağrı askıda kalmasın
    const yolda = w.traffic.cars.filter((x) => x.task === c.olay.id).length + this.yola.filter((y) => y.task === c.olay.id).length;
    varan = Math.max(varan, c.giden - yolda);
    if (varan > c.varan) {
      if (!c.varan) {
        c.evre = 'is';
        c.olay.durum = 'mudahale';
        c.mazeret = Math.max(0, c.gecen - c.cikis - this.sn(c.rota!, c) - 1);
        w.events.version++;
        this.sahneler.push(c);
      }
      while (c.geldi.length < varan) c.geldi.push(c.gecen);
      c.varan = varan;
      this.version++;
    }
    if (c.evre === 'is') {
      if (c.isler.length) {
        // Boş ekip bekleyen ilk işe geçer; iki ekip aynı işi hızlandırmaz
        const suren = (x: { t: number; ekip: number }) => x.ekip >= 0 && x.t < MERKEZ.isBirim;
        for (let e = 0; e < c.varan; e++) if (!c.isler.some((x) => x.ekip === e && suren(x))) { const x = c.isler.find((y) => y.ekip < 0); if (x) { x.ekip = e; this.version++; } }
        c.is = 0;
        for (const x of c.isler) { if (suren(x)) x.t = Math.min(MERKEZ.isBirim, x.t + dt); c.is += MERKEZ.isBirim - x.t; }
      } else c.is -= dt * Math.min(c.varan, c.siddet);
      if (c.is <= 0) this.bitir(c);
    }
  }

  private bitir(c: Cagri): void {
    const yolSn = this.sn(c.rota!, c), enHizliSn = this.sn(c.enHizli, c), sureSn = c.gecen - c.mazeret;
    const yol = yolSn <= enHizliSn * MERKEZ.yolPay, ekip = c.ekipSayisi === c.siddet, sure = sureSn <= c.hedef;
    c.is = 0;
    c.evre = 'bitti';
    c.sonuc = { yol, ekip, sure, yildiz: Math.max(1, +yol + +ekip + +sure), yolSn, enHizliSn, gonderilen: c.ekipSayisi, gereken: c.siddet, sureSn, hedefSn: c.hedef, kazanc: c.kazanc, istasyon: !!c.istasyon, kopru: !!c.kopru, genis: !!c.genis, yatirimSn: c.yatirimSn, hizmet: c.hizmet };
    this.sonuclar.push(c.sonuc);
    this.bittiOnce(c);
    this.w.events.cikar(c.olay);
    // Ekipler merkeze döner
    const donus = this.w.traffic.sirenRota(c.son, c.merkezi);
    if (donus) for (let n = 0; n < c.varan; n++) this.yola.push({ t: 1 + n * MERKEZ.aralik, path: donus, arac: c.olay.tur });
    this.version++;
  }
}
