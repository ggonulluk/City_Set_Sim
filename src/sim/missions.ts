import { GOREVLER, MOLA, type Gorev, type GorevDunyasi } from '../data/gorevler';
import { YONETICI } from '../data/istekler';
import type { IstekDurum } from './istek';
import { gorevAnahtari, type SorunGorev } from './problems';

export interface MissionView {
  gorev: Gorev;
  /** 1'den başlayan sıra. */
  no: number;
  toplam: number;
  simdi: number;
  /** Tutma süreli görevde: kaç saniye tutuldu. */
  tutulan: number;
  /** Sorun görevinin yeri (📍 düğmesi). */
  yer?: [number, number];
  /** Mola kartı (Not 32): görev yok, çocuk kendi kurar. Çubuk molanın ne kadar geçtiğini gösterir. */
  mola?: boolean;
  /** Not 130: ⏭️ Şimdilik geç düğmesi. */
  gec?: boolean;
}

/** Sorun görevi üreten işlev (World verir): yakın zamanda gelenleri atlamaya çalışır. */
export type SorunBul = (skip: readonly string[], intros: Set<string>) => SorunGorev | null;

/** İstek görevi üreten işlev (SORULAR 157, 2. adım); `eski`: kayıttan gelen yarım istek. */
export type IstekBul = (son: readonly string[], eski?: IstekDurum) => SorunGorev | null;

/**
 * Görev akışı (Not 21, Not 32). Saniyede bir bakılır; tamamlanınca ödül (bütçeli modda) ve haber.
 * - Hikâye görevleri sırayla; her biri koşulu gelince açılır, açıldığında zaten yapılmışsa sessizce geçilir.
 * - Öğretici görevlerden sonra her görevin ardından mola (MOLA); sim yardımında mola uzun, hedefler büyük.
 * - Zincir bitince şehrin durumundan gelen sorun görevleri, aralarında yine mola;
 *   sorun görevleriyle istek görevleri (şehri güzelleştiren küçük işler) dönüşümlü gelir.
 * Saf: grafik bilmez. Kayda yalnızca `index`, `solved` ve tanıtımlar yazılır (mola yüklemede sıfırlanır).
 */
export class Missions {
  index = 0;
  private held = 0;
  /** Görüntü değişince artar. */
  version = 0;
  /** Sim yardımı (Not 30): görevler daha seyrek ve daha zor. `World.yardimSec` verir. */
  zor = false;
  /** Kalan mola (sn) ve molanın toplam süresi. */
  private mola = 0;
  private molaToplam = 0;
  /**
   * Şimdiki görev açıldı mı. Bir görev bitince false olur: sıradaki açıldığı anda (mola ve koşuldan sonra)
   * zaten yapılmışsa sessizce geçilir. Baştaki ve kayıttan gelen görev açık sayılır.
   */
  private opened = true;

  get done(): boolean {
    return this.index >= GOREVLER.length;
  }

  /** Zincir bitince: şehrin durumundan gelen görev (Not 21). */
  problem: SorunGorev | null = null;
  /** Kaç sorun görevi bitti (kart numarası için). */
  solved = 0;
  /** Bir kez gösterilen yeni özellik tanıtımları (kayda yazılır). */
  readonly intros = new Set<string>();
  /** SORULAR 157: son görevlerin anahtarları (eskiden yeniye; kayda yazılır) ve sonuncunun üstünden geçen süre. */
  son: string[] = [];
  private sonSure = 0;
  /** SORULAR 157, 2. adım: gelen istekler (eskiden yeniye) ve sıradaki görev istek mi. İkisi de kayda yazılır. */
  istekler: string[] = [];
  istekSira = false;
  /** Kayıttan gelen yarım istek; ilk bakışta kaldığı yerden sürer. */
  istekYarim?: IstekDurum;
  /** Süren isteğe dışarıdan işaret: otobüs izlendi (main), köprünün türü değişti (world). */
  isaret(id: IstekDurum['id']): void {
    const d = this.problem?.durum;
    if (d?.id === id) d.n = 1;
  }
  private hatirla(p: SorunGorev): void {
    this.istekSira = p.tur !== 'istek';
    if (p.durum) { this.istekler = [...this.istekler.filter((x) => x !== p.durum!.id), p.durum.id]; return; }
    const a = gorevAnahtari(p);
    this.son = [...this.son.filter((x) => x !== a), a].slice(-MOLA.hafiza);
    this.sonSure = 0;
  }
  private recheck = 0;

  /** Görevin yardım düzeyine göre hali: hedef, tutma süresi, metindeki {n}. */
  private tuned<G extends Gorev>(g: G): G {
    const hedef = this.zor ? g.hedefSim ?? g.hedef : g.hedef;
    const tut = this.zor ? g.tutSim ?? g.tut : g.tut;
    if (hedef === g.hedef && tut === g.tut && !g.metin.includes('{n}')) return g;
    return { ...g, hedef, tut, metin: g.metin.replace('{n}', (tut ?? hedef).toLocaleString('tr-TR')) };
  }

  /** Molada mı ya da görev koşulu bekleniyor mu: o zaman mola kartı. */
  private restCard(w: GorevDunyasi): MissionView | null {
    if (this.mola > 0) {
      const gecen = this.molaToplam - this.mola;
      return { gorev: { id: 'mola', ikon: MOLA.ikon, metin: MOLA.metin, neden: MOLA.neden, olc: () => 0, hedef: this.molaToplam, odul: 0 }, no: this.cardNo(), toplam: 0, simdi: Math.round(gecen), tutulan: 0, mola: true };
    }
    if (!this.done) {
      const g = GOREVLER[this.index];
      if (g.kosul && !g.kosul(w)) return { gorev: { id: 'bekle', ikon: MOLA.ikon, metin: MOLA.metin, neden: MOLA.bekle, olc: () => 0, hedef: 1, odul: 0 }, no: this.cardNo(), toplam: 0, simdi: 0, tutulan: 0, mola: true };
    }
    return null;
  }

  private cardNo(): number {
    return this.done ? GOREVLER.length + this.solved + 1 : this.index + 1;
  }

  view(w: GorevDunyasi): MissionView | null {
    const rest = this.restCard(w);
    if (rest) return rest;
    if (this.done) {
      const p = this.problem;
      if (!p) return null;
      const g = this.tuned(p);
      return { gorev: g, no: this.cardNo(), toplam: 0, simdi: Math.min(g.hedef, g.olc(w)), tutulan: Math.floor(this.held), yer: p.yer, gec: true };
    }
    const g = this.tuned(GOREVLER[this.index]);
    return { gorev: g, no: this.index + 1, toplam: GOREVLER.length, simdi: Math.min(g.hedef, g.olc(w)), tutulan: Math.floor(this.held) };
  }

  /** Not 130, SORULAR 157: hikâye bittikten sonraki her görev geçilebilir (çocuk takılıp kalmasın). */
  gecilebilir(): boolean {
    return this.done && this.mola <= 0 && !!this.problem;
  }

  /** Görevi ödülsüz geç, ardından mola. Tanıtım bir daha gelmez (Not 130), sorun bir süre sonra yine gelebilir. */
  gec(): boolean {
    if (!this.gecilebilir()) return false;
    if (this.problem!.tur === 'tanitim') this.intros.add(this.problem!.id);
    this.hatirla(this.problem!);
    this.problem = null;
    this.held = 0;
    this.rest();
    this.version++;
    return true;
  }

  /** Zaten sağlanmış görevleri sessizce geç (görev sistemi öncesi kayıtlar için). */
  skipDone(w: GorevDunyasi): void {
    while (!this.done && this.satisfied(GOREVLER[this.index], w)) this.index++;
    this.version++;
  }

  private satisfied(g: Gorev, w: GorevDunyasi): boolean {
    const t = this.tuned(g);
    return !t.tut && t.olc(w) >= t.hedef;
  }

  /** dt saniye geçti. Tamamlanan görevi döndürür (en fazla bir tane: haberler üst üste binmesin). */
  check(w: GorevDunyasi, dt: number, bul?: SorunBul, istek?: IstekBul): Gorev | null {
    if (this.mola > 0) {
      const before = Math.round(this.mola);
      this.mola = Math.max(0, this.mola - dt);
      if (Math.round(this.mola) !== before) this.version++;
      // Mola bittiği anda sorun görevi hazır olsun: arada “bütün görevler bitti” görünmesin (SORULAR 155)
      if (this.mola <= 0 && this.done && !this.problem && bul) return this.checkProblem(w, 0, bul, istek);
      return null;
    }
    if (this.done) return bul ? this.checkProblem(w, dt, bul, istek) : null;
    let g = GOREVLER[this.index];
    if (g.kosul && !g.kosul(w)) return null;
    if (!this.opened) {
      // Açıldığı anda zaten yapılmış görevler sessizce geçilir (ödül yok: hemen biten görev öğretmez)
      while (!this.done && (!GOREVLER[this.index].kosul || GOREVLER[this.index].kosul!(w)) && this.satisfied(GOREVLER[this.index], w)) this.index++;
      this.opened = true;
      this.version++;
      if (this.done) return null;
      g = GOREVLER[this.index];
      if (g.kosul && !g.kosul(w)) { this.opened = false; return null; }
    }
    const t = this.tuned(g);
    if (!this.passed(t, w, dt)) return null;
    this.index++;
    this.held = 0;
    this.opened = false;
    if (this.index >= MOLA.ogretici) this.rest();
    this.version++;
    return t;
  }

  private rest(): void {
    this.mola = this.molaToplam = this.zor ? MOLA.sim : MOLA.arcade;
  }

  /** SORULAR 155: kayıtlı şehir açılınca sorun görevi hemen değil, kısa bir soluktan sonra gelir. */
  acilis(): void {
    if (this.done) this.mola = this.molaToplam = MOLA.acilis;
  }

  /** Görev koşulu sağlandı mı (tutma süreli görevde süre doldu mu). */
  private passed(g: Gorev, w: GorevDunyasi, dt: number): boolean {
    const ok = g.olc(w) >= g.hedef;
    if (!g.tut) return ok;
    const before = Math.floor(this.held);
    this.held = ok ? this.held + dt : 0;
    if (Math.floor(this.held) !== before) this.version++;
    return this.held >= g.tut;
  }

  private checkProblem(w: GorevDunyasi, dt: number, bul: SorunBul, istek?: IstekBul): Gorev | null {
    this.sonSure += dt;
    if (!this.problem) {
      const sorun = bul(this.son, this.intros);
      // Su ve elektrik beklemez; yeni geçildiyse (hafızada) istek yine sırasını alır
      const acil = (sorun?.tur === 'su' || sorun?.tur === 'elektrik') && !this.son.includes(sorun.tur);
      const yarim = this.istekYarim;
      this.istekYarim = undefined;
      this.problem = (istek && (yarim || (this.istekSira && !acil)) ? istek(this.istekler, yarim) : null) ?? sorun;
      this.held = 0;
      this.version++;
      return null;
    }
    // Büyüme görevindeyken gerçek bir sorun çıkarsa ona geç
    this.recheck += dt;
    if (this.problem.tur === 'buyume' && this.recheck >= 5) {
      this.recheck = 0;
      const p = bul(this.sonSure > MOLA.unut ? [] : this.son, this.intros);
      if (p && p.tur !== 'buyume') { this.problem = p; this.held = 0; this.version++; return null; }
    }
    // Yönetici görevi aylarca sürebilir: su ya da elektrik biterse o öne geçer, görev sonra kaldığı yerden sürer
    if (this.problem.durum && YONETICI.includes(this.problem.durum.id) && this.recheck >= 5) {
      this.recheck = 0;
      const p = bul(this.son, this.intros);
      if ((p?.tur === 'su' || p?.tur === 'elektrik') && !this.son.includes(p.tur)) {
        this.istekYarim = this.problem.durum;
        this.problem = p; this.held = 0; this.version++;
        return null;
      }
    }
    const p = this.tuned(this.problem);
    if (!this.passed(p, w, dt)) return null;
    if (p.tur === 'tanitim') this.intros.add(p.id);
    this.hatirla(p);
    this.problem = null;
    this.solved++;
    this.rest();
    this.held = 0;
    this.version++;
    return p;
  }
}
