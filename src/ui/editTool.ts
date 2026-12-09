import * as THREE from 'three';
import type { World } from '../sim/world';
import { MapEditor, restore, snapshot, type Brush, type Snapshot } from '../sim/mapEdit';
import { ATOLYE } from '../data/haritalar';
import type { ToolInput } from '../render/input';

type Tile = { i: number; j: number };

/**
 * Harita atölyesi fırçası. Parmak/fare basılı kaldıkça yükseklik fırçaları işlemeye devam eder.
 * Her sürükleme bir "geri al" adımıdır.
 */
export class EditTool implements ToolInput {
  /** null: gez (kamera). */
  brush: Brush | null = 'yukselt';
  size = 1;
  private editor: MapEditor;
  private undoStack: Snapshot[] = [];
  private cur: Tile | null = null;
  private timer = 0;

  constructor(private world: World, private pick: (ndc: THREE.Vector2) => Tile | null) {
    this.editor = new MapEditor(world.terrain, world.seed);
  }

  active(): boolean {
    return this.brush !== null;
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  begin(ndc: THREE.Vector2): void {
    this.undoStack.push(snapshot(this.world.terrain));
    if (this.undoStack.length > ATOLYE.geriAl) this.undoStack.shift();
    this.editor.beginStroke();
    this.cur = this.pick(ndc);
    this.timer = 0;
    this.apply();
  }

  move(ndc: THREE.Vector2): void {
    if (!this.cur) return;
    const t = this.pick(ndc);
    if (t && (t.i !== this.cur.i || t.j !== this.cur.j)) { this.cur = t; this.apply(); }
  }

  end(): void {
    this.cur = null;
  }

  /** Her karede: basılı tutulan yükseklik fırçası işlemeye devam eder. */
  update(dt: number): void {
    if (!this.cur || this.brush === 'orman' || this.brush === 'temizle') return;
    this.timer += dt;
    if (this.timer >= 0.12) { this.timer = 0; this.apply(); }
  }

  undo(): void {
    const s = this.undoStack.pop();
    if (!s) return;
    restore(this.world.terrain, s);
    this.world.version.terrain++;
    this.world.version.trees++;
  }

  private apply(): void {
    if (!this.cur || !this.brush) return;
    const r = this.editor.paint(this.brush, this.cur.i, this.cur.j, ATOLYE.boyutlar[this.size]);
    if (r.terrain) this.world.version.terrain++;
    if (r.trees || r.terrain) this.world.version.trees++;
  }
}
