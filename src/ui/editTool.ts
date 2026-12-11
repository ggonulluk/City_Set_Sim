import * as THREE from 'three';
import type { World } from '../sim/world';
import { BOYA_FIRCA, MapEditor, restore, snapshot, type Brush, type Snapshot } from '../sim/mapEdit';
import { ATOLYE } from '../data/haritalar';
import type { ToolInput } from '../render/input';

type Tile = { i: number; j: number; x?: number; z?: number };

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
    if (!t) return;
    // Boya fırçası serbest: kare değişmese de çeyrek kare kayınca boyar (Not 43)
    const free = !!this.brush && !!BOYA_FIRCA[this.brush] && t.x !== undefined && this.cur.x !== undefined;
    const moved = free ? Math.hypot(t.x! - this.cur.x!, t.z! - this.cur.z!) >= 0.2 : t.i !== this.cur.i || t.j !== this.cur.j;
    if (moved) { this.cur = t; this.apply(); }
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

  /** Son vuruşu geri al. Arada üstüne yol/bina yapılmış bir köşe yükseklikle değişecekse geri alınamaz (false). */
  undo(): boolean {
    const s = this.undoStack.pop();
    if (!s) return false;
    if (this.city && this.blocked(s.snap)) { this.undoStack.length = 0; return false; }
    restore(this.world.terrain, s.snap);
    this.world.refund(s.cost); // geri alınan düzenlemenin parası iade
    this.changed(true);
    return true;
  }

  /**
   * Not 55: eskiden şehirde her bina büyüdüğünde liste siliniyordu (boya geri alınamıyordu).
   * Artık yalnızca geri almak, sonradan üstüne yol, patika, ray ya da bina yapılmış bir köşenin
   * yüksekliğini değiştirecekse engellenir. Boya ve ağaç her zaman geri alınır.
   */
  private blocked(snap: Snapshot): boolean {
    const t = this.world.terrain, W = t.size + 1;
    for (let k = 0; k < snap.heights.length; k++)
      if (snap.heights[k] !== t.heights[k] && this.world.editGuard.lockCorner(k % W, Math.floor(k / W))) return true;
    return false;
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
    const before = this.city ? snapshot(t) : null;
    const r = this.editor.paint(this.brush, this.cur.i, this.cur.j, ATOLYE.boyutlar[this.size], this.cur.x !== undefined ? { x: this.cur.x, z: this.cur.z! } : undefined);
    if (!r.terrain && !r.trees) return;
    if (before) {
      const cost = this.world.terraformCost(this.editor.changedCorners, this.editor.plantedTiles);
      if (cost > 0 && !this.world.pay(cost)) {
        restore(t, before);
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
