import * as THREE from 'three';
import { YATIRIM } from '../data/yatirim';
import type { YatirimSecim } from '../sim/yatirim';
import { deckHeightAt, heightAt } from '../sim/terrain';
import type { Building, World } from '../sim/world';

const YESIL = 0x2fa860, TURUNCU = 0xef8e1f, MAVI = 0x2f8df0;

/** Yatırım seçilirken (SORULAR 229): her binanın üstünde ekip çabuk mu varıyor (yeşil daire / turuncu baklava, renkten bağımsız seçilsin), yerde mavi kurma yerleri. */
export class YatirimView {
  readonly group = new THREE.Group();
  private bak: { m: THREE.InstancedMesh; yer: THREE.Vector3[]; sira: number; yatik: boolean }[] = [];

  constructor(private tepe: (b: Building) => number) { this.group.visible = false; }

  goster(w: World, y: YatirimSecim, yerleriGoster: boolean): void {
    this.temizle();
    const hizli: THREE.Vector3[] = [], gec: THREE.Vector3[] = [];
    if (y.kopruler) { // köprü ya da geniş yol: kareler mavi, yolu kısalan binalar yeşil; seçilen sokak iri, ötekiler ince
      for (const k of y.kopru?.evler ?? []) { const b = y.evler[k].b; hizli.push(new THREE.Vector3(b.i + (b.w ?? 1) / 2, this.tepe(b) + 0.15, b.j + (b.d ?? b.w ?? 1) / 2)); }
      const kare = (p: typeof y.kopruler) => p.flatMap((q) => q.kareler).map(([i, j]) => new THREE.Vector3(i + 0.5, deckHeightAt(w.terrain, i + 0.5, j + 0.5) + 0.15, j + 0.5));
      if (y.genis) { this.ekle(kare(y.kopruler.filter((p) => p !== y.kopru)), 24, 0.24, MAVI, true); if (y.kopru) this.ekle(kare([y.kopru]), 24, 0.44, MAVI, true); }
      else this.ekle(kare(y.kopruler), 24, 0.36, MAVI, true);
    }
    y.sureler.forEach((s, k) => { const b = y.evler[k].b; (s <= YATIRIM.hizli ? hizli : gec).push(new THREE.Vector3(b.i + (b.w ?? 1) / 2, this.tepe(b) + 0.15, b.j + (b.d ?? b.w ?? 1) / 2)); });
    this.ekle(hizli, 24, 0.3, YESIL, false); this.ekle(gec, 4, 0.34, TURUNCU, false);
    if (yerleriGoster) this.ekle(y.yerler.filter((q) => q !== y.secili).map((q) => new THREE.Vector3(q.i + 0.5, heightAt(w.terrain, q.i + 0.5, q.j + 0.5) + 0.12, q.j + 0.5)), 24, 0.75, MAVI, true);
    this.group.visible = true;
  }

  private ekle(yer: THREE.Vector3[], kose: number, r: number, renk: number, yatik: boolean): void {
    if (!yer.length) return;
    for (const [rr, c, sira] of [[r * 1.3, 0xffffff, 30], [r, renk, 31]] as const) {
      const m = new THREE.InstancedMesh(new THREE.CircleGeometry(rr, kose), new THREE.MeshBasicMaterial({ color: c, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }), yer.length);
      m.renderOrder = sira; m.frustumCulled = false;
      this.group.add(m); this.bak.push({ m, yer, sira, yatik });
    }
  }

  /** Noktalar kameraya bakar; piksel: ekranda bir karenin boyu (küçük ekranda nokta seçilecek kadar büyür, birbirine yapışmaz). */
  update(camera: THREE.Camera, piksel: number): void {
    if (!this.group.visible) return;
    const o = Math.min(1.2, Math.max(0.85, 9.5 / piksel)), q = new THREE.Quaternion(), s = new THREE.Vector3(o, o, o), mat = new THREE.Matrix4(), yer = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
    camera.getWorldQuaternion(q);
    for (const b of this.bak) { b.yer.forEach((p, k) => b.m.setMatrixAt(k, mat.compose(p, b.yatik ? yer : q, s))); b.m.instanceMatrix.needsUpdate = true; }
  }

  temizle(): void {
    for (const { m } of this.bak) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); this.group.remove(m); }
    this.bak = []; this.group.visible = false;
  }
}
