import { GOL } from '../data/baraj';
import { tekneRed, tekneYeri } from '../sim/tekne';
import { KOPRU_YOL } from '../data/kopruler';
import * as THREE from 'three';
import { Zone, type World } from '../sim/world';
import { CityView } from '../render/cityView';
import { PLAN } from '../data/plan';
import { SU_YONETIM, SU_YONETIM_KART } from '../data/suYonetim';
import { depoCatilari } from '../sim/depoCati';
import { HIZMET_RED, HIZMET_RED_SOZ, hizmetAd, type HizmetId } from '../data/hizmetler';
import { KORDON_SUS, SUSLAR, TERAS, type SusId } from '../data/suslar';
import { KORDON, KORDON_ETIKET } from '../data/kordon';
import { Tile as Su, tileSlope } from '../sim/terrain';
import { sahilPlani, type SahilPlani } from '../sim/sahilYolu';
import { kordonPlani } from '../sim/kordon';
import { PIST, TELEFERIK, VAPUR, VAPUR_METIN, type RayTuru } from '../data/raylar';
import { TASI_ETIKET, YIK_ETIKET } from '../data/metinler';
import { BOLGE_TAHMIN, bolgeTahmin, type Yogunluk } from '../data/binalar';
import { type Parca, pieceTiles } from '../sim/roadPieces';
import type { GiseRed } from '../data/gise';
import { ARSA_SOZ } from '../data/arsa';
import { arsaKareleri } from '../sim/arsa';
import { YAYA_UST, type YayaUstRed } from '../data/yayaUst';
import { yayaUstRed } from '../sim/yayaUst';
import { OTOBUS, type DurakRed } from '../data/otobus';
import { otobusRed } from '../sim/otobus';
import { parcaYonu, type KavsakParca } from '../sim/kavsakParca';
import { yolaUzak } from '../sim/bosBolge';
import { BOS_METIN } from '../data/bosBolge';

export type ToolId = 'gez' | 'yol' | 'patika' | 'kavsak' | 'ray' | 'hizmet' | 'konut' | 'ticaret' | 'sanayi' | 'arazi' | 'sus' | 'tasi' | 'yik' | 'plan' | 'arsa';

export const ZONE_OF: Partial<Record<ToolId, 1 | 2 | 3>> = { konut: Zone.Residential, ticaret: Zone.Commercial, sanayi: Zone.Industrial };

type Tile = { i: number; j: number };

/**
 * Kurma araçları. Ekrandan seçilen kareleri komuta çevirip simülasyona iletir.
 * Yol: başlangıçtan bitişe L biçimli hat. Bölge ve yıkım: dikdörtgen alan.
 */
export class ToolController {
  tool: ToolId = 'gez';
  /** Yol aracının çizdiği tür: 1 Sokak, 2 Cadde, 3 Bulvar. */
  roadType = 1;
  /** Hazır yol parçası (Not 14): 0 serbest, 1 dörtlü kavşak, 2 S. */
  roadPiece: Parca = 0;
  /** Not 125: suya çizilen yolun köprü türü (0 kendiliğinden). */
  kopruTur = 0;
  /** Son hazır kavşak yerine sığmadı mı (main söyler). */
  parcaSigmadi = false;
  /** Kavşak aracının koyduğu düzen: 0 Yol ver, 1 Işık, 2 Göbek. */
  junctionType = 1;
  /** Hizmet aracının koyduğu bina. */
  service: HizmetId = 'okul';
  /** Son hizmet kurma denemesi neden olmadı (Not 68: tek dokunuşta etiket görünmeden kaybolur, balonda söylenir). */
  lastRed: string | null = null;
  /** Not 112: Planla aracında seçili bölge (0 yok: boyayınca ad kartı açılır), silgi ve adı bekleyen boyama. */
  planNo = 0;
  planSil = false;
  planBekleyen: [number, number][] | null = null;
  /** Bölgesi seçilmeden boyandı: ad ve renk kartını aç (main bağlar). */
  onPlanYeni: () => void = () => {};
  /** Not 135: lastRed'in okunan hâli (adsız sabit cümle). */
  lastRedSoz: string | null = null;

  /** Hizmet binası buraya neden kurulamaz: çocuğun okuyacağı cümle, kurulursa null. */
  redText(i: number, j: number, yon = 0): string | null {
    const w = this.getWorld(), why = w.serviceWhy(i, j, this.service, yon);
    const r = why ? HIZMET_RED[why] : null;
    return r === null ? null : typeof r === 'string' ? r : r(hizmetAd(this.service, w.cag));
  }
  /** Not 135: red cümlesinin okunan hâli (adlı cümlelerde ad çıkarılır ki kaydı olsun). */
  redSoz(i: number, j: number, yon = 0): string | null {
    const why = this.getWorld().serviceWhy(i, j, this.service, yon);
    return why ? HIZMET_RED_SOZ[why] ?? this.redText(i, j, yon) : null;
  }
  /** Ray aracı: 1 tren, 2 tramvay, 3 metro hattı çizer; 4 istasyon koyar; 5 teleferik (iki uç arası halat). */
  railMode = 1;
  /** Süs fırçası (çiçek, süs ağacı): 0 tek tek, 1 seyrek alan, 2 sık alan. */
  decorSize = 0;
  /** Bölge yoğunluğu (Not 31): 0 şehir, 1 kasaba, 2 kırsal. */
  zoneDensity: Yogunluk = 0;
  /** Süs aracının koyduğu öğe. */
  decor: SusId = 'cicek';
  /** Yık: 0 yalnızca en üstteki katman, 1 karedeki her şey. */
  yikMode = 0;
  /** Taşı aracının son bıraktığı kare (seçim kartı için). */
  lastDrop: Tile | null = null;
  /** Önizleme etiketi (silinecek ya da taşınacak şeyin adı); null: aracın ipucu. */
  onLabel: (text: string | null) => void = () => {};
  /** Not 59: son boyamada yola uzak kalan kare sayısı (main uyarı için okur). */
  lastFar = 0;
  /** SORULAR 169: son otobüs durağı denemesi (kare ya da neden konamadığı). */
  sonDurak = -1;
  durakRed: DurakRed | null = null;
  /** SORULAR 267: son kurulan kordonun ilk karesi (-1: yok). */
  sonKordon = -1;
  /** SORULAR 202: son gişe denemesi neden olmadı. */
  giseRed: GiseRed | null = null;
  /** SORULAR 230: yaya üst geçidi neden konamadı; konduysa karesi `sonDurak`ta. */
  ustRed: YayaUstRed | null = null;
  /** Son yaya üst geçidi bir yaya geçidinin yerine mi kondu. */
  ustYerine = false;
  /** Not 112: son boyanan bölge kareleri (uyum ipucu). */
  lastZoneTiles: [number, number][] = [];
  /** SORULAR 315: arsanın kenarı (kare) ve son dokunulan yer. */
  arsaBoy = 3;
  sonArsa: { i: number; j: number; n: number } | null = null;
  /** Son denemede satılmış arsaya denk gelindi. */
  satilmista = false;
  /** Parlayacak nesnelerin kareleri (Yık: silinecek bina ya da süs kırmızı yanıp söner). */
  onHighlight: (tiles: [number, number][], renk?: 'yik' | 'bul') => void = () => {};
  private hoverKey = '';
  private start: Tile | null = null;
  private current: Tile | null = null;

  constructor(
    private getWorld: () => World,
    private getCity: () => CityView,
    private pick: (ndc: THREE.Vector2) => Tile | null,
    private onCommit: (tool: ToolId, count: number) => void,
  ) {}

  active(): boolean {
    return this.tool !== 'gez';
  }

  begin(ndc: THREE.Vector2): void {
    this.start = this.current = this.pick(ndc);
    this.refresh();
  }

  /** Tekne neden konamadı (son denemede). */
  tekneNeden: ReturnType<typeof tekneRed> = null;
  /** Son teras denemesinde seçilen yerin hepsi düzdü (neden konmadığı söylensin). */
  terasDuz = false;
  /** Son konan süsün karesi. */
  sonSus = -1;

  move(ndc: THREE.Vector2): void {
    if (!this.start) return;
    const t = this.pick(ndc);
    if (t && (t.i !== this.current?.i || t.j !== this.current?.j)) {
      this.current = t;
      this.refresh();
    }
  }

  end(commit: boolean): void {
    if (commit && this.start && this.current) {
      const kordon = this.tool === 'sus' && KORDON_SUS(this.decor);
      const tiles = kordon || this.sahilMi() ? [] : this.tiles().map((t) => [t.i, t.j] as [number, number]);
      const w = this.getWorld();
      let n = 0;
      this.satilmista = w.arsalar.length > 0 && tiles.some(([i, j]) => w.satildi(i, j));
      if (kordon) {
        this.sonKordon = kordonPlani(w, [this.start.i, this.start.j], [this.current.i, this.current.j], true).tas[0] ?? -1;
        n = w.placeKordon([this.start.i, this.start.j], [this.current.i, this.current.j], this.decor === 'kordonSade');
      }
      else if (this.tool === 'yol' && this.roadType === 4) n = w.placeDecor(tiles, 'gecit');
      else if (this.tool === 'yol' && this.roadType === 5) n = w.placeTunnel(tiles);
      else if (this.tool === 'yol' && this.roadType === 6) n = w.placeViaduct(tiles);
      else if (this.tool === 'yol' && this.roadType === 7) n = w.placeBikes(tiles);
      else if (this.tool === 'yol' && this.roadType === 9) { this.giseRed = w.giseRed(this.current.i, this.current.j); n = w.placeGise(tiles); }
      else if (this.tool === 'yol' && this.roadType === OTOBUS.tur) {
        this.durakRed = otobusRed(w, this.current.i, this.current.j);
        n = w.placeOtobus(this.current.i, this.current.j);
        this.sonDurak = n ? w.idx(this.current.i, this.current.j) : -1;
      }
      else if (this.tool === 'yol' && this.roadType === YAYA_UST.tur) {
        this.ustYerine = w.crossings[w.idx(this.current.i, this.current.j)] !== 0;
        this.ustRed = yayaUstRed(w, this.current.i, this.current.j);
        n = w.placeYayaUst(this.current.i, this.current.j);
        this.sonDurak = n ? w.idx(this.current.i, this.current.j) : -1;
      }
      else if (this.sahilMi()) { const p = this.sahil(); n = p.neden ? 0 : w.placeRoads(this.kareler(p.yeni), KORDON.sahil.yol); }
      else if (this.tool === 'yol' && this.roadType === 10) n = w.placeTekYon(tiles);
      else if (this.tool === 'yol' && this.roadType <= 3 && this.roadPiece >= 3) {
        const b = this.current;
        n = w.placeKavsakParca(this.roadPiece as KavsakParca, b.i, b.j, parcaYonu(b.i - this.start.i, b.j - this.start.j), this.roadType);
        this.parcaSigmadi = !n && !w.refused;
      }
      else if (this.tool === 'yol') n = w.placeRoads(tiles, this.roadType, KOPRU_YOL.includes(this.roadType) ? this.kopruTur : 0);
      else if (this.tool === 'patika') n = w.placePaths(tiles);
      else if (this.tool === 'sus') {
        this.tekneNeden = this.decor === 'balikEkmek' ? tekneRed(w, tiles[0][0], tiles[0][1]) : null;
        this.terasDuz = this.decor === 'teras' && tiles.every(([i, j]) => tileSlope(w.terrain, i, j) < TERAS.egim);
        const son = w.decorTiles(tiles, this.decor, this.density()).at(-1);
        n = w.placeDecor(tiles, this.decor, this.density());
        if (n && son) this.sonSus = w.idx(son[0], son[1]);
      }
      else if (this.tool === 'yik') n = this.yikMode === 0 ? w.bulldozeTop(tiles) : w.bulldoze(tiles);
      else if (this.tool === 'tasi') {
        const hedef = w.decorAt(this.start.i, this.start.j) === 'balikEkmek' ? this.moveFootprint()[0] : this.current;
        const ok = w.moveAt(this.start.i, this.start.j, hedef.i, hedef.j);
        this.lastDrop = w.movable(hedef.i, hedef.j) && ok ? hedef : w.movable(this.start.i, this.start.j) ? this.start : null;
        n = ok ? 1 : 0;
      }
      else if (this.tool === 'arsa') this.sonArsa = this.arsaYeri();
      else if (this.tool === 'plan') {
        if (this.planSil) n = w.plan.sil(tiles);
        else if (w.plan.bolge(this.planNo)) n = w.plan.boya(tiles, this.planNo);
        else { this.planBekleyen = tiles; this.onPlanYeni(); }
      }
      else if (this.tool === 'kavsak') n = w.setJunctions(tiles, this.junctionType);
      else if (this.tool === 'ray' && this.railMode === PIST.mod) n = w.placePiste(tiles) ? tiles.length : 0;
      else if (this.tool === 'ray' && this.railMode === VAPUR.mod) {
        n = w.placeVapur([this.start.i, this.start.j], [this.current.i, this.current.j]) ? 1 : 0;
        this.sonDurak = n ? w.vapurlar[w.vapurlar.length - 1][0] : -1;
      }
      else if (this.tool === 'ray' && this.railMode === TELEFERIK.mod) n = w.placeCable([this.start.i, this.start.j], [this.current.i, this.current.j]) ? 1 : 0;
      else if (this.tool === 'ray' && this.railMode === 4) {
        n = w.placeStop(this.current.i, this.current.j) ? 1 : 0;
        this.sonDurak = n ? w.idx(this.current.i, this.current.j) : -1;
      } else if (this.tool === 'ray') n = w.placeRails(tiles, this.railMode as RayTuru);
      else if (this.tool === 'hizmet') {
        const a = this.anchor();
        this.lastRed = this.redText(a.i, a.j, a.yon);
        this.lastRedSoz = this.redSoz(a.i, a.j, a.yon);
        n = w.placeService(a.i, a.j, this.service, a.yon) ? 1 : 0;
      }
      else if (ZONE_OF[this.tool]) {
        n = w.zoneTiles(tiles, ZONE_OF[this.tool]!, this.zoneDensity);
        this.lastZoneTiles = n ? tiles : [];
        this.lastFar = n ? yolaUzak(w, tiles.filter(([i, j]) => w.zones[w.idx(i, j)] === ZONE_OF[this.tool])).length : 0;
      }
      this.getCity().setPreview([]);
      this.onLabel(null);
      this.onHighlight([]);
      this.hoverKey = '';
      this.start = this.current = null;
      this.onCommit(this.tool, n);
      return;
    }
    this.start = this.current = null;
    this.getCity().setPreview([]);
    this.onLabel(null);
    this.onHighlight([]);
    this.hoverKey = '';
  }

  /**
   * Fare üstündeyken (basmadan) Yık: silinecek şey önceden parlar ve adı yazar (Not 38).
   * Her karede çağrılır; kare ve dünya değişmedikçe bir şey yapmaz.
   */
  hoverAt(t: Tile | null): void {
    if (this.start) return;
    const w = this.getWorld(), v = w.version;
    const depo = !!t && this.depoMu();
    const key = depo ? `d${t!.i},${t!.j},${v.buildings},${v.roads},${v.terrain}` : this.tool === 'yik' && t ? `${t.i},${t.j},${this.yikMode},${v.buildings},${v.decor},${v.roads},${v.rails},${v.zones},${v.paths}` : '';
    if (key === this.hoverKey) return;
    const had = this.hoverKey !== '';
    this.hoverKey = key;
    if (!key) { if (had) { this.getCity().setPreview([]); this.onLabel(null); this.onHighlight([]); } return; }
    if (depo) { this.showDepo(w, t!); return; }
    this.showYik(w, [[t!.i, t!.j]]);
  }

  /** SORULAR 274: çatılardan su toplayan yağmur suyu deposu mu kuruluyor. */
  private depoMu(): boolean {
    return this.tool === 'hizmet' && this.service === 'yagmurdeposu' && SU_YONETIM.depo.cati.acik && this.getWorld().suUstaMi;
  }

  /** Depo önizlemesi: su toplayacağı çatılar yeşil parlar, sayısı etikette. */
  private showDepo(w: World, t: Tile): void {
    const ok = w.canService(t.i, t.j, 'yagmurdeposu'), d = ok ? depoCatilari(w, w.idx(t.i, t.j)).get(w.idx(t.i, t.j))! : null;
    this.getCity().setPreview(ok || this.start ? [{ i: t.i, j: t.j, ok }] : []); // üstünde gezerken yalnızca kurulabilen yer
    this.onHighlight(d ? this.kareler(d.catilar) : [], 'bul');
    this.onLabel(d ? SU_YONETIM_KART.cati(d.catilar.length, d.ortak) : this.start ? this.redText(t.i, t.j) : null);
  }

  /** Yık önizlemesi: silinecek kareler kırmızı, nesneler parlar, etikette adı. */
  private showYik(w: World, tiles: [number, number][]): void {
    if (this.yikMode === 0) {
      const plan = w.bulldozePlan(tiles);
      this.getCity().setPreview(plan ? plan.tiles.map(([i, j]) => ({ i, j, ok: true })) : [], new THREE.Color('#ff5a4a'));
      this.onHighlight(plan ? this.objectTiles(w, plan.tiles) : []);
      this.onLabel(plan ? YIK_ETIKET(plan.ikon, plan.ad, plan.adet) : null);
      return;
    }
    const ok = tiles.filter(([i, j]) => w.canBulldoze(i, j));
    this.getCity().setPreview(ok.map(([i, j]) => ({ i, j, ok: true })), new THREE.Color('#ffb199'));
    this.onHighlight(this.objectTiles(w, ok));
    this.onLabel(null);
  }

  /** Kareler + üstlerindeki binaların bütün kareleri (2×2 hizmet binası tek kareden tutulsa da bütünüyle parlar). */
  private objectTiles(w: World, tiles: [number, number][]): [number, number][] {
    const out = new Map<number, [number, number]>();
    for (const [i, j] of tiles) {
      out.set(w.idx(i, j), [i, j]);
      const b = w.buildingAt(i, j);
      if (!b) continue;
      for (const k of b.gol?.g ?? []) out.set(k, [k % w.size, Math.floor(k / w.size)]);
      const n = b.w ?? 1, m = b.d ?? n;
      for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) out.set(w.idx(b.i + di, b.j + dj), [b.i + di, b.j + dj]);
    }
    return [...out.values()];
  }

  /** Süs fırçası yoğunluğu (yalnızca öbekli süslerde). */
  private density(): number {
    return SUSLAR[this.decor].obek ? this.decorSize : 0;
  }

  /** Hizmet binasının sol-üst köşesi, yönü ve alanı: parmak binanın ortasında olsun (uzun yapı sığan yöne döner, Not 77). */
  private anchor(): Tile & { yon: number; w: number; d: number } {
    const c = this.current!, y = this.getWorld().hizmetYeri(c.i, c.j, this.service);
    return { i: y.i, j: y.j, yon: y.yon, w: y.w, d: y.d };
  }

  /** SORULAR 267: sahil yolu seçili mi. */
  private sahilMi(): boolean {
    return this.tool === 'yol' && this.roadType === KORDON.sahil.tur;
  }
  private sahil(): SahilPlani {
    return sahilPlani(this.getWorld(), [this.start!.i, this.start!.j], [this.current!.i, this.current!.j]);
  }
  private kareler(l: number[]): [number, number][] {
    const N = this.getWorld().size;
    return l.map((k) => [k % N, Math.floor(k / N)]);
  }

  /** Arsanın yeri: parmak ortada, harita dışına taşmaz. */
  private arsaYeri(): { i: number; j: number; n: number } {
    const n = this.arsaBoy, N = this.getWorld().size, y = (v: number) => Math.min(N - n, Math.max(0, v - Math.floor((n - 1) / 2)));
    return { i: y(this.current!.i), j: y(this.current!.j), n };
  }

  /** Seçili kareler. */
  private tiles(): Tile[] {
    const a = this.start!, b = this.current!;
    const out: Tile[] = [];
    if (this.tool === 'hizmet') {
      const o = this.anchor();
      for (let dj = 0; dj < o.d; dj++) for (let di = 0; di < o.w; di++) out.push({ i: o.i + di, j: o.j + dj });
      return out;
    }
    if (this.tool === 'arsa') return arsaKareleri(this.arsaYeri()).map(([i, j]) => ({ i, j }));
    if (this.tool === 'ray' && this.railMode === 4) return [b];
    if (this.tool === 'yol' && (this.roadType === OTOBUS.tur || this.roadType === YAYA_UST.tur)) return [b];
    // Yık: bir karelik kayma dokunma sayılır (parmak kaydı yanındakini silmesin). Alan silmek için en az 2 kare sürükle.
    if (this.tool === 'yik' && Math.max(Math.abs(b.i - a.i), Math.abs(b.j - a.j)) <= 1) return [a];
    if (this.tool === 'yol' && this.roadType <= 3 && this.roadPiece) return pieceTiles(this.roadPiece, a, b);
    if (this.tool === 'yol' && (this.roadType === 5 || this.roadType === 6)) {
      // Tünel ve üst geçit: yalnızca düz hat (uzun eksen)
      const xAxis = Math.abs(b.i - a.i) >= Math.abs(b.j - a.j), n = xAxis ? Math.abs(b.i - a.i) : Math.abs(b.j - a.j);
      const s = Math.sign(xAxis ? b.i - a.i : b.j - a.j);
      for (let k = 0; k <= n; k++) out.push(xAxis ? { i: a.i + s * k, j: a.j } : { i: a.i, j: a.j + s * k });
      return out;
    }
    if (this.tool === 'ray' && this.railMode === VAPUR.mod) {
      // Vapur: su yolu bulunursa onu göster, yoksa iki uç arası düz çizgi
      const N = this.getWorld().size, yol = this.getWorld().vapurYolu([a.i, a.j], [b.i, b.j]);
      if (yol) return yol.map((k) => ({ i: k % N, j: Math.floor(k / N) }));
      const n = Math.max(Math.abs(b.i - a.i), Math.abs(b.j - a.j));
      for (let k = 0; k <= n; k++) out.push({ i: Math.round(a.i + ((b.i - a.i) * k) / Math.max(1, n)), j: Math.round(a.j + ((b.j - a.j) * k) / Math.max(1, n)) });
      return out;
    }
    if (this.tool === 'ray' && this.railMode === TELEFERIK.mod) {
      // Teleferik: iki uç arası düz çizgi (önizleme için kareler)
      const n = Math.max(Math.abs(b.i - a.i), Math.abs(b.j - a.j));
      for (let k = 0; k <= n; k++) out.push({ i: Math.round(a.i + ((b.i - a.i) * k) / Math.max(1, n)), j: Math.round(a.j + ((b.j - a.j) * k) / Math.max(1, n)) });
      return out;
    }
    // Balık ekmek teknesi: parmağın bıraktığı yere en yakın kıyı suyu (sürükleyince tek tekne)
    if (this.tool === 'sus' && this.decor === 'balikEkmek') { const [i, j] = tekneYeri(this.getWorld(), b.i, b.j); return [{ i, j }]; }
    if (this.tool === 'yol' || this.tool === 'patika' || (this.tool === 'ray') || (this.tool === 'sus' && !SUSLAR[this.decor].alan && !this.density())) {
      // Uzun eksende önce ilerle, sonra dön.
      const di = Math.sign(b.i - a.i), dj = Math.sign(b.j - a.j);
      const xFirst = Math.abs(b.i - a.i) >= Math.abs(b.j - a.j);
      let { i, j } = a;
      out.push({ i, j });
      if (xFirst) { while (i !== b.i) { i += di; out.push({ i, j }); } while (j !== b.j) { j += dj; out.push({ i, j }); } }
      else { while (j !== b.j) { j += dj; out.push({ i, j }); } while (i !== b.i) { i += di; out.push({ i, j }); } }
      return out;
    }
    for (let j = Math.min(a.j, b.j); j <= Math.max(a.j, b.j); j++)
      for (let i = Math.min(a.i, b.i); i <= Math.max(a.i, b.i); i++) out.push({ i, j });
    return out;
  }

  /** Taşınan şeyin kapladığı kareler (hizmet binası tutulan karesiyle kayar). */
  private moveFootprint(): Tile[] {
    const w = this.getWorld(), a = this.start!, b = this.current!;
    const r = w.rotatable(a.i, a.j);
    if (!r) return [];
    if (r.kind === 'sus' && r.id === 'balikEkmek') { const [i, j] = tekneYeri(w, b.i, b.j); return [{ i, j }]; }
    if (r.kind === 'sus') return [b];
    const n = r.b.w ?? 1, m = r.b.d ?? n, i0 = r.b.i + b.i - a.i, j0 = r.b.j + b.j - a.j;
    const out: Tile[] = [];
    for (let dj = 0; dj < m; dj++) for (let di = 0; di < n; di++) out.push({ i: i0 + di, j: j0 + dj });
    return out;
  }

  private refresh(): void {
    if (!this.start || !this.current) { this.getCity().setPreview([]); return; }
    const w = this.getWorld();
    if (this.tool === 'tasi') {
      const info = w.layerInfo(this.start.i, this.start.j);
      if (!w.movable(this.start.i, this.start.j) || !info) { this.getCity().setPreview([]); this.onLabel(TASI_ETIKET.bos); return; }
      const ok = w.canMove(this.start.i, this.start.j, this.current.i, this.current.j);
      this.getCity().setPreview(this.moveFootprint().map((t) => ({ ...t, ok })));
      this.onLabel(ok ? TASI_ETIKET.tut(info.ikon, info.ad) : TASI_ETIKET.olmaz);
      return;
    }
    if (this.tool === 'yik') {
      this.showYik(w, this.tiles().map((t) => [t.i, t.j]));
      return;
    }
    if (this.tool === 'arsa') {
      const y = this.arsaYeri(), red = w.arsaNeden(y.i, y.j, y.n);
      this.getCity().setPreview(this.tiles().map((t) => ({ ...t, ok: !red })), new THREE.Color('#2a78d6'));
      this.onLabel(w.satildi(this.current.i, this.current.j) ? ARSA_SOZ.kilitli : red ? ARSA_SOZ.red[red] : `🏷️ ${w.arsaTeklif(y.i, y.j, y.n, false).toLocaleString('tr-TR')} 🪙`);
      return;
    }
    if (this.tool === 'plan') {
      // Not 112: plan her yere boyanır (kural yok); renk seçili bölgenin rengi, silgide kırmızı
      const b = w.plan.bolge(this.planNo);
      const renk = new THREE.Color(this.planSil ? '#e0533d' : PLAN.renkler[b?.renk ?? 0]);
      this.getCity().setPreview(this.tiles().map((t) => ({ ...t, ok: true })), renk);
      return;
    }
    if (this.tool === 'sus' && KORDON_SUS(this.decor)) {
      // SORULAR 267: hat kıyıyı izler; konamayan kare kırmızı, arka sıradaki süsler de görünür
      const p = kordonPlani(w, [this.start.i, this.start.j], [this.current.i, this.current.j], this.decor === 'kordonSade'), N = w.size, tas = new Set(p.tas);
      const kare = (k: number, ok: boolean) => ({ i: k % N, j: Math.floor(k / N), ok });
      this.getCity().setPreview(p.neden ? [{ ...this.current, ok: false }] : [...p.hat.map((k) => kare(k, tas.has(k))), ...p.sus.filter(([k]) => !tas.has(k)).map(([k]) => kare(k, true))]);
      this.onLabel(p.neden ? KORDON_ETIKET[p.neden] : KORDON_ETIKET.olcu(p.tas.length, w.mode === 'serbest' ? null : w.kordonFiyat(p)));
      return;
    }
    if (this.sahilMi()) {
      // SORULAR 267: yol kıyıyı uzaktan izler; bulunamazsa nedeni etikette
      const p = this.sahil(), yeni = this.kareler(p.yeni), E = KORDON_ETIKET;
      this.getCity().setPreview(p.neden ? [{ ...this.current, ok: false }] : this.kareler(p.hat).map(([i, j]) => ({ i, j, ok: true })));
      this.onLabel(p.neden ? E[p.neden === 'kiyida' ? 'sahilKiyida' : 'sahilYer'] : E.sahil(yeni.length, p.yeni.filter((k) => w.terrain.tiles[k] === Su.Water).length, w.mode === 'serbest' ? null : w.roadCost(yeni, KORDON.sahil.yol)));
      return;
    }
    const zone = ZONE_OF[this.tool];
    const hy = this.tool === 'hizmet' ? this.anchor() : null;
    const serviceOk = hy ? w.canService(hy.i, hy.j, this.service, hy.yon) : false;
    const pisteOk = this.tool === 'ray' && this.railMode === PIST.mod ? w.pistePlan(this.tiles().map((t) => [t.i, t.j])) !== null : false;
    const vapurOk = this.tool === 'ray' && this.railMode === VAPUR.mod ? w.canVapur([this.start.i, this.start.j], [this.current.i, this.current.j]) : false;
    const cableOk = this.tool === 'ray' && this.railMode === TELEFERIK.mod ? w.canCable([this.start.i, this.start.j], [this.current.i, this.current.j]) : false;
    const railOk = this.tool === 'ray' && this.railMode < 4 ? new Set(w.railPlan(this.tiles().map((t) => [t.i, t.j]), this.railMode as RayTuru).map(([i, j]) => w.idx(i, j))) : null;
    const decorOk = this.tool === 'sus' || (this.tool === 'yol' && this.roadType === 4)
      ? new Set(w.decorTiles(this.tiles().map((t) => [t.i, t.j]), this.tool === 'sus' ? this.decor : 'gecit', this.tool === 'sus' ? this.density() : 0).map(([i, j]) => w.idx(i, j))) : null;
    const tunnelOk = this.tool === 'yol' && this.roadType === 5 ? w.tunnelOk(this.tiles().map((t) => [t.i, t.j]))
      : this.tool === 'yol' && this.roadType === 6 ? w.viaductOk(this.tiles().map((t) => [t.i, t.j])) : false;
    const tiles = this.tiles().map((t) => ({
      ...t,
      ok: this.tool === 'yol' && (this.roadType === 5 || this.roadType === 6) ? tunnelOk
        : this.tool === 'yol' && this.roadType === 7 ? w.canBike(t.i, t.j) || w.bikes[w.idx(t.i, t.j)] === 1
        : this.tool === 'yol' && this.roadType === 9 ? w.canGise(t.i, t.j) || w.gise[w.idx(t.i, t.j)] === 1
        : this.tool === 'yol' && this.roadType === OTOBUS.tur ? !otobusRed(w, t.i, t.j)
        : this.tool === 'yol' && this.roadType === YAYA_UST.tur ? !yayaUstRed(w, t.i, t.j)
        : this.tool === 'yol' && this.roadType === 10 ? w.tekYonOk(t.i, t.j)
        : this.tool === 'yol' && this.roadType === 4 ? decorOk!.has(w.idx(t.i, t.j)) || w.hasCrossing(t.i, t.j)
        : this.tool === 'yol' ? w.canRoad(t.i, t.j, this.roadType) || w.roadType(t.i, t.j) === this.roadType
        : this.tool === 'patika' ? w.canPath(t.i, t.j) || w.isPath(t.i, t.j)
        : this.tool === 'kavsak' ? w.canSetJunction(t.i, t.j, this.junctionType) || (w.junctions[w.idx(t.i, t.j)] === this.junctionType && (w.isJunction(t.i, t.j) || w.levelCrossing(t.i, t.j)))
        : this.tool === 'ray' && this.railMode === VAPUR.mod ? vapurOk
        : this.tool === 'ray' && this.railMode === TELEFERIK.mod ? cableOk
        : this.tool === 'ray' && this.railMode === PIST.mod ? pisteOk
        : this.tool === 'ray' ? (railOk ? railOk.has(w.idx(t.i, t.j)) || w.hasRail(t.i, t.j, this.railMode as RayTuru) : w.canStop(t.i, t.j))
        : this.tool === 'hizmet' ? serviceOk
        : decorOk ? decorOk.has(w.idx(t.i, t.j))
        : zone ? w.canZone(t.i, t.j, zone, this.zoneDensity) || w.zones[w.idx(t.i, t.j)] === zone : false,
    })).filter((t) => this.tool !== 'kavsak' || t.ok);
    // Not 59: yola uzak karelere boyanır ama bina çıkmaz: kırmızımsı göster, etikette söyle
    let uzak = 0;
    const out: { i: number; j: number; ok: boolean; uzak?: boolean; su?: boolean }[] = zone ? tiles.map((t) => {
      const far = t.ok && w.roadFacing(t.i, t.j) < 0;
      if (far) uzak++;
      return far ? { ...t, uzak: true } : t;
    }) : tiles;
    // Baraj: açılacak göl mavi görünür (SORULAR 269)
    const gol = serviceOk && this.service === 'baraj' && GOL.acik ? w.golPlani(hy!.i, hy!.j) : null;
    if (gol) out.push(...this.kareler(gol.g).map(([i, j]) => ({ i, j, ok: true, su: true })));
    this.getCity().setPreview(out, zone ? CityView.zoneColor(zone) : undefined);
    if (zone) {
      // Not 147: kaç kişilik ev (ya da kaç iş) olur; yola uzak kareler sayılmaz
      const kare = tiles.reduce((n, t) => n + (t.ok ? 1 : 0), 0) - uzak;
      const tahmin = kare ? BOLGE_TAHMIN[this.tool === 'konut' ? 'kisi' : 'is'](bolgeTahmin(zone, this.zoneDensity, kare)) : null;
      this.onLabel(uzak ? (tahmin ? `${tahmin} · ${BOS_METIN.etiketUzak}` : BOS_METIN.etiketUzak) : tahmin);
    }
    // Hizmet binası kurulamıyorsa nedenini söyle (Kız Kulesi denize mi kıyıya mı?)
    else if (this.depoMu()) this.showDepo(w, { i: hy!.i, j: hy!.j });
    else if (this.tool === 'hizmet') {
      this.onLabel(serviceOk ? null : this.redText(hy!.i, hy!.j, hy!.yon));
    }
    else if (this.tool === 'ray' && this.railMode === VAPUR.mod) {
      const ayni = this.start.i === this.current.i && this.start.j === this.current.j;
      this.onLabel(vapurOk || ayni ? null : VAPUR_METIN.olmaz);
    }
  }
}
