import { GOREVLER, type Gorev, type GorevDunyasi } from '../data/gorevler';

export interface MissionView {
  gorev: Gorev;
  /** 1'den başlayan sıra. */
  no: number;
  toplam: number;
  simdi: number;
  /** Tutma süreli görevde: kaç saniye tutuldu. */
  tutulan: number;
}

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

  view(w: GorevDunyasi): MissionView | null {
    if (this.done) return null;
    const gorev = GOREVLER[this.index];
    return { gorev, no: this.index + 1, toplam: GOREVLER.length, simdi: Math.min(gorev.hedef, gorev.olc(w)), tutulan: Math.floor(this.held) };
  }

  /** Zaten sağlanmış görevleri sessizce geç (görev sistemi öncesi kayıtlar için). */
  skipDone(w: GorevDunyasi): void {
    while (!this.done && !GOREVLER[this.index].tut && GOREVLER[this.index].olc(w) >= GOREVLER[this.index].hedef) this.index++;
    this.version++;
  }

  /** dt saniye geçti. Tamamlanan görevi döndürür (en fazla bir tane: haberler üst üste binmesin). */
  check(w: GorevDunyasi, dt: number): Gorev | null {
    if (this.done) return null;
    const g = GOREVLER[this.index];
    const ok = g.olc(w) >= g.hedef;
    if (g.tut) {
      const before = Math.floor(this.held);
      this.held = ok ? this.held + dt : 0;
      if (Math.floor(this.held) !== before) this.version++;
      if (this.held < g.tut) return null;
    } else if (!ok) return null;
    this.index++;
    this.held = 0;
    this.version++;
    return g;
  }
}
