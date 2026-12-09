import * as THREE from 'three';
import type { World } from '../sim/world';
import { MapEditor, restore, snapshot, type Brush, type Snapshot } from '../sim/mapEdit';
import { ATOLYE } from '../data/haritalar';
import type { ToolInput } from '../render/input';

type Tile = { i: number; j: number };

/** Geri al adımı: arazinin kopyası ve (şehirde) ödenen ücret. */
interface Step { snap: Snapshot; cost: number }

/**
 * Arazi fırçası. İki kipte çalışır:
 * - Atölye (`city` yok): harita çizilir, her şey serbest.
 * - Şehir (`city: true`): yol, bina ve patika altına dokunulmaz; bütçeli modda ücretlidir; para yetmezse durur.
 * Basılı tutulunca yükseklik fırçaları işlemeye devam eder. Her sürükleme bir "geri al" adımıdır.
 * Rampa: başlangıç ile parmağın olduğu kare arasına düz yokuş (sürükledikçe yeniden çizilir).
 */
export class EditTool implements ToolInput {
  /** null: gez (kamera). */
  brush: Brush | null = 'yukselt';
  size = 1;
  /** Para yetmediğinde (şehir kipi). */
  onRefuse: () => void = () => {};
  private editor: MapEditor;
  private undoStack: Step[] = [];
  private cur: Tile | null = null;
  private start: Tile | null = null;
  private timer = 0;
  private strokeCost = 0;
  /** Yol ya da bina değişince eski geri al adımları geçersiz olur (altlarındaki araziyi bozmasın). */
  private seenKey = '';

  constructor(private world: World, private pick: (ndc: THREE.Vector2) => Tile | null, private city = false) {
    this.editor = new MapEditor(world.terrain, world.seed, city ? world.editGuard : null);
  }

  active(): boolean {
    return this.brush !== null;
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  begin(ndc: THREE.Vector2): void {
    this.checkStale();
    this.undoStack.push({ snap: snapshot(this.world.terrain), cost: 0 });
    if (this.undoStack.length > ATOLYE.geriAl) this.undoStack.shift();
    this.editor.beginStroke();
    this.cur = this.start = this.pick(ndc);
    this.timer = 0;
    this.strokeCost = 0;
    this.apply();
  }

  move(ndc: THREE.Vector2): void {
    if (!this.cur) return;
    const t = this.pick(ndc);
    if (t && (t.i !== this.cur.i || t.j !== this.cur.j)) { this.cur = t; this.apply(); }
  }

  end(): void {
    if (this.cur && this.brush === 'rampa') this.payRamp();
    const top = this.undoStack[this.undoStack.length - 1];
    if (top && this.cur !== null) top.cost = this.strokeCost;
    this.cur = this.start = null;
  }

  /** Her karede: basılı tutulan yükseklik fırçası işlemeye devam eder. */
  update(dt: number): void {
    if (!this.cur || this.brush === 'orman' || this.brush === 'temizle' || this.brush === 'rampa') return;
    this.timer += dt;
    if (this.timer >= 0.12) { this.timer = 0; this.apply(); }
  }

  undo(): void {
    this.checkStale();
    const s = this.undoStack.pop();
    if (!s) return;
    restore(this.world.terrain, s.snap);
    this.world.refund(s.cost); // geri alınan düzenlemenin parası iade
    this.changed(true);
  }

  private key(): string {
    const v = this.world.version;
    return `${v.roads}.${v.buildings}.${v.paths}`;
  }

  private checkStale(): void {
    const k = this.key();
    if (this.city && k !== this.seenKey) this.undoStack.length = 0;
    this.seenKey = k;
  }

  private changed(trees: boolean): void {
    if (this.city) this.world.afterTerraform(trees);
    else { this.world.version.terrain++; if (trees) this.world.version.trees++; }
  }

  private apply(): void {
    if (!this.cur || !this.brush) return;
    const t = this.world.terrain;
    if (this.brush === 'rampa') {
      // Her harekette sürüklemenin başındaki araziden yeniden çiz
      if (!this.start) return;
      restore(t, this.undoStack[this.undoStack.length - 1].snap);
      const r = this.editor.ramp(this.start, this.cur, ATOLYE.boyutlar[this.size]);
      this.changed(true);
      void r;
      return;
    }
    // Şehirde: vuruş öncesi kısa kopya (para yetmezse bu vuruş geri alınır)
    const before = this.city ? { heights: t.heights.slice(), tiles: t.tiles.slice(), trees: [...t.trees], streams: t.streams.slice() } : null;
    const r = this.editor.paint(this.brush, this.cur.i, this.cur.j, ATOLYE.boyutlar[this.size]);
    if (!r.terrain && !r.trees) return;
    if (before) {
      const cost = this.world.terraformCost(this.editor.changedCorners, this.editor.plantedTiles);
      if (cost > 0 && !this.world.pay(cost)) {
        t.heights.set(before.heights); t.tiles.set(before.tiles); t.trees = before.trees; t.streams.set(before.streams);
        this.cur = null; // para bitti: vuruş durur
        this.onRefuse();
        return;
      }
      this.strokeCost += cost;
    }
    this.changed(r.trees || r.terrain);
  }

  /** Rampa bırakılınca ücreti öde; yetmezse rampa geri alınır. */
  private payRamp(): void {
    if (!this.city) return;
    const cost = this.world.terraformCost(this.editor.changedCorners, 0);
    if (cost > 0 && !this.world.pay(cost)) {
      restore(this.world.terrain, this.undoStack.pop()!.snap);
      this.changed(true);
      this.onRefuse();
      return;
    }
    this.strokeCost = cost;
  }
}
