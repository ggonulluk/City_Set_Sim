import * as THREE from 'three';

/**
 * Grafik düzeyi geçişinin hazırlığı (SORULAR 324). Yüksekte sahne ara hedefe, ortada doğrudan ekrana çizilir;
 * Three.js iki durum için ayrı gölgelendirici programı kurar; gölge açılıp kapanınca da öyle. Hepsi tek karede derlenince telefonda 4,5 sn donuyordu.
 * Burada eski düzey çizilmeye devam ederken yeni programlar parça parça hazırlanır, geçiş ondan sonra olur.
 */
export const DUZEY_GECIS = {
  acik: true,
  /** Karede hazırlığa ayrılan süre (ms) ve en çok bekleme (sn): dolunca beklemeden geçilir. */
  butce: 5, azami: 20,
  /** Karede en çok kaç parça deneme çizilir (ekran kartının süresi buradan ölçülemez). */
  parca: 4,
  /** Sahne parçasının deneme çizimi bu boydaki köşeye yapılır (piksel). */
  kose: 4,
};
interface Program { isReady?(): boolean }

export class DuzeyGecis {
  private is: Generator<void, void> | null = null;
  private sonra: (() => void) | null = null;
  private bitis = 0;
  private hedef: THREE.WebGLRenderTarget | null = null;

  /** sonIslem: yükseğe geçerken ayrıca ısıtılacak son işlem geçişleri. */
  constructor(private r: THREE.WebGLRenderer, private scene: THREE.Scene, private camera: THREE.Camera, private gunes: THREE.DirectionalLight, private sonIslem: () => Generator<void, void>) {}

  get surer(): boolean { return this.is !== null; }

  /** araHedef: yeni düzey ara hedefe mi çizilecek; golge: güneş gölge verecek mi. `sonra` hazırlık bitince bir kez çağrılır. */
  basla(araHedef: boolean, golge: boolean, simdi: number, sonra: () => void): void {
    this.birak();
    this.sonra = sonra;
    this.bitis = simdi + DUZEY_GECIS.azami * 1000;
    this.bekle = false;
    this.golge = golge;
    this.is = this.hazirla(araHedef);
  }
  birak(): void { this.is = null; this.sonra = null; this.hedef?.dispose(); this.hedef = null; }

  /** Her karede, asıl çizimden önce. */
  adim(simdi: number): void {
    if (!this.is) return;
    const t0 = performance.now();
    let bitti = simdi > this.bitis;
    while (!bitti && performance.now() - t0 < DUZEY_GECIS.butce) {
      // Gölge durumu programın parçası: hazırlık yeni durumla, asıl çizim eskisiyle yapılır
      const eski = this.gunes.castShadow;
      this.gunes.castShadow = this.golge;
      let a: IteratorResult<void, void>;
      try { a = this.is.next(); } finally { this.gunes.castShadow = eski; }
      if (a.done) bitti = true; else if (this.bekle) break;
    }
    if (!bitti) return;
    const f = this.sonra;
    this.birak();
    f?.();
  }
  private bekle = false;
  private golge = false;

  private *hazirla(araHedef: boolean): Generator<void, void> {
    const r = this.r, hedef = araHedef ? (this.hedef = new THREE.WebGLRenderTarget(DUZEY_GECIS.kose, DUZEY_GECIS.kose, { type: THREE.HalfFloatType })) : null;
    const parcalar = this.scene.children.filter((c) => c.visible && !(c as THREE.Light).isLight);
    const once = new Set<unknown>(r.info.programs);
    for (const p of parcalar) {
      const eski = r.getRenderTarget();
      r.setRenderTarget(hedef);
      try { r.compile(p, this.camera, this.scene); } finally { r.setRenderTarget(eski); }
      yield;
    }
    const yeni = ((r.info.programs ?? []) as unknown as Program[]).filter((p) => !once.has(p));
    this.bekle = true;
    while (yeni.some((p) => p.isReady?.() === false)) yield;
    // Ekran kartı asıl hazırlığı ilk çizimde yapar: görünen parçalar küçük bir köşeye tek tek çizilir
    this.bekle = false;
    let n = 0;
    for (const p of parcalar) {
      if (!p.visible || p.parent !== this.scene) continue;
      this.cizParca(p, hedef);
      this.bekle = ++n % DUZEY_GECIS.parca === 0;
      yield;
    }
    this.bekle = true;
    if (araHedef) yield* this.sonIslem();
    this.bekle = false;
  }

  private cizParca(p: THREE.Object3D, hedef: THREE.WebGLRenderTarget | null): void {
    const r = this.r, gizli = this.scene.children.filter((c) => c !== p && c.visible && !(c as THREE.Light).isLight);
    const eski = r.getRenderTarget(), vp = r.getViewport(new THREE.Vector4()), golge = r.shadowMap.needsUpdate;
    for (const c of gizli) c.visible = false;
    r.shadowMap.needsUpdate = false;
    r.setRenderTarget(hedef);
    if (!hedef) r.setViewport(0, 0, DUZEY_GECIS.kose, DUZEY_GECIS.kose);
    try { r.render(this.scene, this.camera); } finally {
      if (!hedef) r.setViewport(vp);
      r.setRenderTarget(eski);
      r.shadowMap.needsUpdate = golge;
      for (const c of gizli) c.visible = true;
    }
  }
}
