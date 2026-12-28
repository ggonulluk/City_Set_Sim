import * as THREE from 'three';
import type { Hava } from '../sim/hava';

/**
 * Hava olayları görüntüsü (Not 50): yağmur ve kar tek InstancedMesh'er (konum köşe gölgelendiricisinde,
 * işlemci her karede hiçbir şey hesaplamaz), gökkuşağı tek yay. Damlalar kameranın baktığı bölgeyi doldurur.
 */
/** Yağmur damlası oranı (kar tanesine göre seyrek: yağmur çizgisi gözü daha çok yorar). */
const YAGMUR_ORAN = 0.55;
/** Fırtınada (SORULAR 262) yağmur sıklaşır ve rüzgârla yatar; kar savrulur. */
const FIRTINA_YAGMUR = 0.45, FIRTINA_YAT = 0.5, FIRTINA_KAR = 1.1;

const SIS_GECE = new THREE.Color('#6f7f9c');

export class WeatherView {
  readonly group = new THREE.Group();
  private rain: THREE.InstancedMesh;
  private snow: THREE.InstancedMesh;
  private bow: THREE.Mesh;
  private uni = {
    uTime: { value: 0 }, uCenter: { value: new THREE.Vector3() }, uR: { value: 20 }, uAmount: { value: 0 },
    uSnowAmount: { value: 0 }, uLight: { value: 1 }, uShift: { value: new THREE.Vector2() }, uScale: { value: 1 }, uFirtina: { value: 0 },
  };
  private bowUni = { uAlpha: { value: 0 } };
  /** Sabah sisi: yerin hemen üstünde tek yatay yüzey; evlerin tepesi sisten çıkar. */
  private fog: THREE.Mesh;
  private fogUni = { uAlpha: { value: 0 }, uTime: { value: 0 }, uRenk: { value: new THREE.Color() }, uN: { value: 64 } };

  constructor(max = 1800) {
    this.rain = this.particles(new THREE.BoxGeometry(0.012, 0.28, 0.012), '#d8e8f7', 0.55, 13, 0.16, 'uAmount', max);
    this.snow = this.particles(new THREE.IcosahedronGeometry(0.035, 0), '#ffffff', 0.9, 1.6, 0, 'uSnowAmount', max);
    this.bow = this.rainbow();
    this.fog = this.sisYuzey();
    this.group.add(this.rain, this.snow, this.bow, this.fog);
    this.group.userData.noAO = true;
  }

  private particles(geo: THREE.BufferGeometry, color: string, opacity: number, speed: number, slant: number, amount: string, n: number): THREE.InstancedMesh {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const snow = amount === 'uSnowAmount';
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.uni);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float uTime; uniform vec3 uCenter; uniform float uR; uniform float ${amount}; uniform float uLight; uniform vec2 uShift; uniform float uScale; uniform float uFirtina;
          attribute vec4 aDrop; varying float vLight;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          // aDrop: x, z (0..1 alan içinde), düşüş fazı, görünme eşiği (yoğunluk bunu geçerse görünür)
          // Boy, düşüş yüksekliği ve hız yakınlaşmayla ölçeklenir: ekranda hep aynı boyda ve hızda görünür
          float H = 9.0 * uScale;
          float fall = fract(aDrop.z + uTime * ${(speed / 9).toFixed(3)}) * H;
          float y = uCenter.y + H - fall;
          vec2 xz = uCenter.xz + (aDrop.xy * 2.0 - 1.0) * uR;
          ${snow ? `xz += vec2(sin(uTime * 0.9 + aDrop.w * 40.0), cos(uTime * 0.7 + aDrop.z * 30.0)) * 0.25 * uScale; xz.x += fall * uFirtina * ${FIRTINA_KAR.toFixed(1)};` : `xz.x += fall * (${slant.toFixed(2)} + uFirtina * ${FIRTINA_YAT.toFixed(2)}); transformed.x -= transformed.y * uFirtina * ${FIRTINA_YAT.toFixed(2)};`}
          // Yüksekteki damla eğik bakışta ekranda yukarı kayar: kameraya doğru kaydır, alan ekranı doldursun
          xz += uShift * (H - fall);
          float on = step(aDrop.w, ${amount});
          transformed = transformed * on * uScale + vec3(xz.x, y, xz.y);
          vLight = uLight;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vLight;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vLight;');
    };
    mat.customProgramCacheKey = () => `hava-${amount}`;
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    const drops = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) {
      // Tohumsuz da olur (yalnızca görüntü) ama her açılışta aynı görünsün diye basit karma
      const h = (a: number) => { const x = Math.sin(k * 12.9898 + a * 78.233) * 43758.5453; return x - Math.floor(x); };
      drops.set([h(1), h(2), h(3), h(4)], k * 4);
    }
    mesh.geometry.setAttribute('aDrop', new THREE.InstancedBufferAttribute(drops, 4));
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.renderOrder = 3;
    return mesh;
  }

  private sisYuzey(): THREE.Mesh {
    const mat = new THREE.ShaderMaterial({
      uniforms: this.fogUni, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
      // Öbekler dünyaya bağlı, yavaşça kayar; haritanın kenarında biter
      fragmentShader: `uniform float uAlpha, uTime, uN; uniform vec3 uRenk; varying vec2 vW;
        void main() {
          vec2 p = vW * 0.16 + vec2(uTime * 0.02, uTime * 0.011);
          float n = sin(p.x * 1.3 + 1.6 * sin(p.y * 0.9)) * sin(p.y * 1.2 + 1.4 * sin(p.x * 0.7)) + 0.5 * sin(p.x * 2.3 - p.y * 1.9);
          vec2 k = min(vW, uN - vW);
          float kenar = smoothstep(0.0, 3.0, min(k.x, k.y));
          gl_FragColor = vec4(uRenk, uAlpha * kenar * (0.14 + 0.26 * smoothstep(-0.7, 0.9, n)));
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat);
    m.visible = m.frustumCulled = false;
    m.renderOrder = 2;
    return m;
  }

  /** Sis 0..1; y: yüzeyin yüksekliği, N: harita boyu. Gece koyulaşır. */
  sis(guc: number, time: number, center: THREE.Vector3, radius: number, y: number, N: number, night: number): void {
    this.fog.visible = guc > 0.01;
    if (!this.fog.visible) return;
    this.fogUni.uAlpha.value = guc; this.fogUni.uTime.value = time; this.fogUni.uN.value = N;
    this.fogUni.uRenk.value.set('#f2f6fa').lerp(SIS_GECE, night);
    this.fog.position.set(center.x, y, center.z);
    this.fog.scale.set(radius * 3, 1, radius * 3);
  }

  /** Gökkuşağı: dikey duran yarım halka, renkleri yarıçapa göre. */
  private rainbow(): THREE.Mesh {
    const geo = new THREE.RingGeometry(0.82, 1, 48, 1, 0, Math.PI);
    const mat = new THREE.ShaderMaterial({
      uniforms: this.bowUni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uAlpha; varying vec2 vP;
        vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
        void main() {
          float r = (length(vP) - 0.82) / 0.18;
          float edge = smoothstep(0.0, 0.15, r) * smoothstep(1.0, 0.85, r);
          float foot = smoothstep(0.0, 0.25, vP.y);
          gl_FragColor = vec4(hue(r * 0.8), uAlpha * edge * foot * 0.5);
        }`,
    });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    m.frustumCulled = false;
    m.renderOrder = 2;
    return m;
  }

  /**
   * Her karede. center: kameranın baktığı yer, radius: görülen alanın yarıçapı, yaw: kamera yönü,
   * fx: 0 düşük grafik (parçacık yok), light: gece kararan damlalar.
   */
  update(h: Hava, time: number, center: THREE.Vector3, radius: number, viewH: number, yaw: number, pitch: number, fx: number, light: number, density = 1): void {
    const u = this.uni;
    u.uTime.value = time;
    u.uCenter.value.copy(center);
    u.uR.value = radius;
    u.uLight.value = light;
    u.uScale.value = Math.min(2.5, Math.max(0.3, viewH / 16));
    const k = 1 / Math.tan(Math.max(0.3, pitch));
    u.uShift.value.set(Math.sin(yaw) * k, Math.cos(yaw) * k);
    // Alan büyüdükçe aynı sayıda damla seyrekleşir: uzaktan bakınca yoğunluk yüzeye göre korunmaz, gözü yormasın
    u.uFirtina.value = h.firtina ?? 0;
    u.uAmount.value = h.yagmur * density * (YAGMUR_ORAN + FIRTINA_YAGMUR * u.uFirtina.value);
    u.uSnowAmount.value = h.kar * density;
    this.rain.visible = fx > 0 && h.yagmur > 0.01;
    this.snow.visible = fx > 0 && h.kar > 0.01;
    this.bowUni.uAlpha.value = h.gokkusagi;
    this.bow.visible = h.gokkusagi > 0.01;
    if (this.bow.visible) {
      // Kameranın karşısında, görülen alanın arka yarısında dikey duran yay
      const s = radius * 0.4;
      this.bow.scale.setScalar(s);
      this.bow.position.set(center.x - Math.sin(yaw) * radius * 0.12, center.y - s * 0.3, center.z - Math.cos(yaw) * radius * 0.12);
      this.bow.rotation.set(0, yaw, 0);
    }
  }

  dispose(): void {
    for (const m of [this.rain, this.snow, this.bow, this.fog]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
  }
}
