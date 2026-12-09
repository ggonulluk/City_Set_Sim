import { GOREVLER, SORUN, type Gorev, type GorevDunyasi, type SorunTuru } from '../data/gorevler';
import type { SorunGorev } from './problems';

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
}

/** Sorun görevi üreten işlev (World verir): az önceki türü atlamaya çalışır. */
export type SorunBul = (skip: SorunTuru | null, intros: Set<string>) => SorunGorev | null;

/**
 * Görev zinciri. Saniyede bir bakılır; tamamlanınca ödül (bütçeli modda) ve haber.
 * Saf: grafik bilmez, durumu yalnızca `index` (kayda yazılır).
 */
export class Missions {
  index = 0;
  private held = 0;
  /** Görüntü değişince artar. */
  version = 0;

  get done(): boolean {
    return this.index >= GOREVLER.length;
  }

  /** Zincir bitince: şehrin durumundan gelen görev (Not 21). */
  problem: SorunGorev | null = null;
  /** Kaç sorun görevi bitti (kart numarası için). */
  solved = 0;
  /** Bir kez gösterilen yeni özellik tanıtımları (kayda yazılır). */
  readonly intros = new Set<string>();
  private lastTur: SorunTuru | null = null;
  private cool = 3;
  private recheck = 0;

  view(w: GorevDunyasi): MissionView | null {
    if (this.done) {
      const p = this.problem;
      if (!p) return null;
      return { gorev: p, no: GOREVLER.length + this.solved + 1, toplam: 0, simdi: Math.min(p.hedef, p.olc(w)), tutulan: Math.floor(this.held), yer: p.yer };
    }
    const gorev = GOREVLER[this.index];
    return { gorev, no: this.index + 1, toplam: GOREVLER.length, simdi: Math.min(gorev.hedef, gorev.olc(w)), tutulan: Math.floor(this.held) };
  }

  /** Zaten sağlanmış görevleri sessizce geç (görev sistemi öncesi kayıtlar için). */
  skipDone(w: GorevDunyasi): void {
    while (!this.done && !GOREVLER[this.index].tut && GOREVLER[this.index].olc(w) >= GOREVLER[this.index].hedef) this.index++;
    this.version++;
  }

  /** dt saniye geçti. Tamamlanan görevi döndürür (en fazla bir tane: haberler üst üste binmesin). */
  check(w: GorevDunyasi, dt: number, bul?: SorunBul): Gorev | null {
    if (this.done) return bul ? this.checkProblem(w, dt, bul) : null;
    const g = GOREVLER[this.index];
    if (!this.passed(g, w, dt)) return null;
    this.index++;
    this.held = 0;
    this.version++;
    return g;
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

  private checkProblem(w: GorevDunyasi, dt: number, bul: SorunBul): Gorev | null {
    if (!this.problem) {
      this.cool -= dt;
      if (this.cool > 0) return null;
      this.problem = bul(this.lastTur, this.intros);
      this.held = 0;
      this.version++;
      return null;
    }
    // Büyüme görevindeyken gerçek bir sorun çıkarsa ona geç
    this.recheck += dt;
    if (this.problem.tur === 'buyume' && this.recheck >= 20) {
      this.recheck = 0;
      const p = bul(null, this.intros);
      if (p && p.tur !== 'buyume') { this.problem = p; this.held = 0; this.version++; return null; }
    }
    const p = this.problem;
    if (!this.passed(p, w, dt)) return null;
    if (p.tur === 'tanitim') this.intros.add(p.id);
    this.lastTur = p.tur;
    this.problem = null;
    this.solved++;
    this.cool = SORUN.ara;
    this.held = 0;
    this.version++;
    return p;
  }
}
