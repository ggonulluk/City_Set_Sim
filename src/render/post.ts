import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * AO'ya katılmayanlar: saydam yüzeyler (su, vurgu) ve `userData.noAO` (simge balonları).
 * Yoksa balonların ve suyun çevresinde gri hale çıkar.
 */
class CityAO extends GTAOPass {
  /** AO çözünürlük oranı (Not 65): yarım çözünürlükte dolgu maliyeti 1/4; bulanık gölge olduğu için fark az görünür. */
  olcek = AO_AYAR.olcek;
  /** Ana çizimin derinliği kullanılıyorsa: her karede okunan tamponun derinliği (ping-pong). */
  anaDerinlik = AO_AYAR.anaDerinlik;
  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget, dt?: number, mask?: boolean): void {
    if (this.anaDerinlik && readBuffer.depthTexture) {
      if (this.depthTexture !== readBuffer.depthTexture) this.setGBuffer(readBuffer.depthTexture);
    } else if (!this.anaDerinlik && this.depthTexture !== (this as unknown as { normalRenderTarget?: THREE.WebGLRenderTarget }).normalRenderTarget?.depthTexture) this.setGBuffer(undefined);
    super.render(renderer, writeBuffer, readBuffer, dt ?? 0, mask ?? false);
  }
  setSize(width: number, height: number): void {
    super.setSize(Math.max(1, Math.round(width * this.olcek)), Math.max(1, Math.round(height * this.olcek)));
  }
  /** GTAOPass'ın iç yöntemi (türlerde yok): normal/derinlik çiziminden önce gizlenecekleri seçer. */
  _overrideVisibility(): void {
    const cache = (this as unknown as { _visibilityCache: THREE.Object3D[] })._visibilityCache;
    this.scene.traverse((o) => {
      if (!o.visible) return;
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      const line = (o as THREE.Points).isPoints || (o as THREE.Line).isLine;
      if (line || o.userData.noAO || (m && !Array.isArray(m) && m.transparent)) { o.visible = false; cache.push(o); }
    });
  }
}

/**
 * AO ayarı (Not 65). Ölçüm (yazılımla çizim, gece yağmur, demo, 1000×640): tam AO kareyi ~3 kat
 * yavaşlatıyordu (son işlemin %90'ı). olcek: çözünürlük oranı; ornek: AO ve gürültü süzgeci örnek sayısı.
 * anaDerinlik: AO, sahneyi ikinci kez çizmek yerine ana çizimin derinliğini kullanır (normaller derinlikten).
 * Ana derinlikte yalnızca su (saydam ama derinlik yazar) fazladan var; balon, yağmur, vurgu derinlik yazmaz.
 * Yazılımla çizimde kazanç yok (253-273 ms ikisi de); varsayılan kapalı, gerçek GPU'da `?ao=ana` ile denenir.
 */
export const AO_AYAR = { olcek: 0.5, ornek: 8, suzgec: 8, anaDerinlik: false };

/** Renk tonu: hafif doygun, sıcak; kenarlarda yumuşak kararma. */
const GRADE = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(vec3(l), c.rgb, 1.12) * vec3(1.02, 1.0, 0.97);
      float v = smoothstep(0.95, 0.35, length(vUv - 0.5));
      c.rgb *= mix(0.86, 1.0, v);
      gl_FragColor = c;
    }`,
};

/**
 * Son işlem (görsel paket 4): yalnızca yüksek grafikte. Ortam kapatması (GTAO), gece ışıkları için
 * hafif parıltı, renk tonu. İlk açılışta kurulur; düşük ve ortada hiç kurulmaz (bellek ve derleme maliyeti yok).
 */
export class PostFX {
  private composer: EffectComposer | null = null;
  private ao: CityAO | null = null;
  private bloom: UnrealBloomPass | null = null;
  private w = 1;
  private h = 1;
  private pr = 1;
  /** Ölçüm (Not 65): geçişleri tek tek kapatıp maliyetini görmek için. */
  readonly deneme = { ao: true, bloom: true };

  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, private camera: THREE.Camera) {}

  private build(): EffectComposer {
    // Derinlik dokulu hedef: AO ana çizimin derinliğini okuyabilsin (ikinci sahne çizimi yok)
    const sz = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(sz.x, sz.y) });
    const c = new EffectComposer(this.renderer, rt);
    c.addPass(new RenderPass(this.scene, this.camera));
    this.ao = new CityAO(this.scene, this.camera, this.w, this.h);
    this.ao.updateGtaoMaterial({ radius: 0.6, distanceFallOff: 1, thickness: 1, scale: 1, samples: AO_AYAR.ornek });
    this.ao.updatePdMaterial({ samples: AO_AYAR.suzgec });
    this.ao.blendIntensity = 0.85;
    c.addPass(this.ao);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(this.w, this.h), 0.2, 0.35, 0.93);
    c.addPass(this.bloom);
    c.addPass(new OutputPass());
    c.addPass(new ShaderPass(GRADE));
    this.composer = c;
    this.sync();
    return c;
  }

  private sync(): void {
    if (!this.composer) return;
    this.pr = this.renderer.getPixelRatio();
    this.composer.setPixelRatio(this.pr);
    this.composer.setSize(this.w, this.h);
  }

  /** Tuval boyutu (CSS piksel) ya da piksel oranı değişince. */
  resize(w: number, h: number): void {
    this.w = w; this.h = h;
    this.sync();
  }

  /** Çiz. aoOn: binalar gizlenirken AO kapalı (gizli binanın gölgesi kalmasın). bloom: gece daha güçlü. */
  render(aoOn: boolean, night: number): void {
    const c = this.composer ?? this.build();
    if (this.renderer.getPixelRatio() !== this.pr) this.sync(); // grafik düzeyi çözünürlüğü değiştirdi
    this.ao!.enabled = aoOn && this.deneme.ao;
    this.bloom!.enabled = this.deneme.bloom;
    this.bloom!.strength = 0.15 + 0.3 * night;
    c.render();
  }

  /**
   * Yükseğe geçiş hazırlığı (SORULAR 324): geçişler ilk kez birer birer çalışır, hepsi aynı kareye binmez.
   * Son geçiş ekrana çizer; aynı karede ardından gelen asıl çizim üstünü örter.
   */
  *isinma(): Generator<void, void> {
    if (this.composer) return;
    const gecis = this.build().passes, son = gecis[gecis.length - 1];
    yield;
    for (const g of gecis) {
      const eski = gecis.map((x) => x.enabled);
      for (const x of gecis) x.enabled = x === g || x === son;
      this.composer!.render();
      gecis.forEach((x, k) => { x.enabled = eski[k]; });
      yield;
      if (!this.composer) return;
    }
  }

  /** Ölçüm ve karşılaştırma (Not 65): AO çözünürlüğü ve örnek sayıları. */
  aoAyarla(olcek: number, ornek: number, suzgec: number, anaDerinlik = AO_AYAR.anaDerinlik): void {
    if (!this.ao) return;
    this.ao.olcek = olcek;
    this.ao.anaDerinlik = anaDerinlik;
    this.ao.updateGtaoMaterial({ samples: ornek });
    this.ao.updatePdMaterial({ samples: suzgec });
    this.sync();
  }

  dispose(): void {
    this.composer?.dispose();
    this.ao?.dispose();
    this.bloom?.dispose();
    this.composer = null;
  }
}
