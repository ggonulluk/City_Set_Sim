import * as THREE from 'three';
import { BORU } from '../data/boru';
import { yolBoyu } from '../sim/boru';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';

/**
 * Yerin altı görünümü (SORULAR 94): şehrin üstüne karartma, onun üstüne borular. Derinlik testi kapalı,
 * binalar boruyu örtmez. Borular yalnızca açıkken ve yol ya da bina değişince yeniden kurulur; su akışı gölgelendiricide.
 */
export class BoruView {
  readonly group = new THREE.Group();
  private karart: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private boru: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private damla: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private kacak: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private seen = '';
  private seenOlay = '';

  constructor(private readonly world: World) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.karart = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uKarart: { value: BORU.karart } },
      vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float uKarart; void main() { gl_FragColor = vec4(0.01, 0.02, 0.03, uKarart); }',
    }));
    const mat = () => new THREE.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uT: { value: 0 }, uKalin: { value: 1 }, uSon: { value: 1e9 }, uSonIslem: { value: 0 } },
      // yan: boruya dik yön × yarı genişlik; iz: kaynağa uzaklık, kesik mi, kenar (−1..1)
      vertexShader: `attribute vec3 yan; attribute vec3 iz; attribute vec3 color; uniform float uKalin; varying vec3 vC; varying vec3 vIz;
        void main() { vC = color; vIz = iz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + yan * uKalin, 1.0); }`,
      fragmentShader: `uniform float uT; uniform float uSon; uniform float uSonIslem; varying vec3 vC; varying vec3 vIz;
        void main() {
          if (vIz.y > 0.5 && fract(vIz.x * 1.6) > 0.55) discard;
          float su = smoothstep(0.75, 1.0, sin((vIz.x - uT * 2.0) * 1.8));
          vec3 c = mix(vC, vec3(1.0), su * 0.45 * (1.0 - abs(vIz.z)));
          c = mix(c, vec3(0.02, 0.09, 0.16), step(0.78, abs(vIz.z)));
          // Son işlemin renk tonu açık renkleri beyaza çeker: önceden doygunlaştırılır
          if (uSonIslem > 0.5) c = max(vec3(0.0), mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 1.35)) * 0.7;
          gl_FragColor = vec4(c, vIz.x > uSon ? 0.35 : 1.0);
          #include <colorspace_fragment>
        }`,
    });
    this.boru = new THREE.Mesh(new THREE.BufferGeometry(), mat());
    this.damla = new THREE.Mesh(new THREE.BufferGeometry(), mat());
    this.kacak = new THREE.Mesh(new THREE.BufferGeometry(), mat());
    [this.karart, this.boru, this.damla, this.kacak].forEach((m, n) => { m.renderOrder = 40 + n; m.frustumCulled = false; this.group.add(m); });
    this.damla.visible = false;
    this.group.userData.noAO = true;
    this.group.visible = false;
  }

  /** Yolculuk yapılan hat parlar (null: söndür). */
  setDamla(yol: [number, number][] | null): void {
    this.damla.visible = !!yol;
    if (!yol) return;
    const s = new Serit(this.world);
    let d = 0;
    for (let n = 1; n < yol.length; n++) d = s.cizgi(yol[n - 1], yol[n], BORU.kalin, d, false, PARLAK);
    s.halka(yol[yol.length - 1], 0.75, HEDEF, d);
    this.damla.geometry.dispose();
    this.damla.geometry = s.geometri();
  }

  /** `gecen`: damlanın aldığı yol (0-1); geçtiği yer parlak, önü soluk. */
  update(on: boolean, now: number, viewH: number, sonIslem = false, gecen = 1, yol: [number, number][] | null = null): void {
    this.group.visible = on;
    if (!on) return;
    const w = this.world, key = `${w.version.roads}.${w.version.paths}.${w.version.buildings}.${w.version.terrain}`;
    if (key !== this.seen) { this.seen = key; this.kur(); }
    const olay = `${key}.${w.events.version}`;
    if (olay !== this.seenOlay) { this.seenOlay = olay; this.kacakKur(); }
    const kalin = Math.max(1, Math.min(3, viewH / 26)); // uzakta da seçilsin
    this.karart.material.uniforms.uKarart.value = sonIslem ? BORU.karartSon : BORU.karart;
    for (const m of [this.boru, this.damla, this.kacak]) { m.material.uniforms.uSonIslem.value = sonIslem ? 1 : 0; m.material.uniforms.uT.value = now % 1000; m.material.uniforms.uKalin.value = kalin; }
    this.kacak.material.uniforms.uKalin.value = kalin * (1.25 + 0.45 * Math.sin(now * 5)); // nabız gibi yanar
    this.damla.material.uniforms.uSon.value = gecen >= 1 || !yol ? 1e9 : gecen * yolBoyu(yol);
  }

  private kur(): void {
    const w = this.world, ag = w.boru, N = w.size, s = new Serit(w);
    const uzak = new Float32Array(N * N);
    const m = (k: number): [number, number] => [(k % N) + 0.5, Math.floor(k / N) + 0.5];
    // Önce eve giden ince borular, üstüne ana borular (inceden kalına çizim sırası gerekmez: hepsi aynı renk ailesi)
    const ana: (() => void)[] = [];
    for (const k of ag.sira) {
      const a = ag.ata[k];
      if (a === k) continue;
      const [p, q] = [m(a), m(k)];
      uzak[k] = uzak[a] + Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (ag.yuk[k] > 0) ana.push(() => s.cizgi(p, q, Math.min(BORU.kalin, BORU.ince + BORU.ek * Math.sqrt(ag.yuk[k])), uzak[a], ag.atlama.has(k), ANA));
    }
    for (const [b, u] of ag.uc) s.cizgi(m(u.k), [b.i + (b.w ?? 1) / 2, b.j + (b.d ?? b.w ?? 1) / 2], BORU.ev, uzak[u.k], u.kopuk, EV);
    for (const f of ana) f();
    ag.kaynaklar.forEach((b) => {
      const c: [number, number] = [b.i + (b.w ?? 1) / 2, b.j + (b.d ?? b.w ?? 1) / 2];
      const k = ag.sira.find((x) => ag.ata[x] === x && ag.kaynaklar[ag.kaynak[x]] === b);
      if (k !== undefined) s.cizgi(c, m(k), BORU.kalin, 0, false, ANA);
      s.halka(c, 0.45 * (b.w ?? 1) + 0.2, KAYNAK, 0);
    });
    this.boru.geometry.dispose();
    this.boru.geometry = s.geometri();
  }

  /** Sızdıran borular kırmızı. */
  private kacakKur(): void {
    const w = this.world, s = new Serit(w);
    const m = (k: number): [number, number] => [(k % w.size) + 0.5, Math.floor(k / w.size) + 0.5];
    for (const e of w.events.list) if (e.boru !== undefined) {
      const c = m(e.boru);
      s.halka(c, 0.25, KACAK, 0);
      s.halka(c, 0.75, KACAK, 0);
    }
    this.kacak.geometry.dispose();
    this.kacak.geometry = s.geometri();
  }

  dispose(): void {
    for (const m of [this.karart, this.boru, this.damla, this.kacak]) { m.geometry.dispose(); m.material.dispose(); }
  }
}

const ANA = new THREE.Color('#38a9ea'), EV = new THREE.Color('#5ab4e8'), PARLAK = new THREE.Color('#5fe0ff'), KAYNAK = new THREE.Color('#ffffff'), HEDEF = new THREE.Color('#ffd23f'), KACAK = new THREE.Color('#ff3b30');

/** Zemine yatık, genişliği gölgelendiricide açılan şeritler. */
class Serit {
  private pos: number[] = [];
  private yan: number[] = [];
  private iz: number[] = [];
  private col: number[] = [];
  constructor(private readonly w: World) {}

  private y(x: number, z: number): number { const n = this.w.size - 0.01; return deckHeightAt(this.w.terrain, Math.max(0, Math.min(n, x)), Math.max(0, Math.min(n, z))) + 0.05; }

  /** Şerit çizer, sonundaki uzaklığı döndürür. */
  cizgi(a: [number, number], b: [number, number], r: number, d0: number, kesik: boolean, c: THREE.Color): number {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (!L) return d0;
    const ux = dx / L, uz = dz / L, n = Math.max(1, Math.ceil(L)), pay = kesik ? 0 : r * 0.7; // köşede boşluk kalmasın
    const p = (t: number, s: number) => {
      const x = a[0] + ux * t, z = a[1] + uz * t;
      this.pos.push(x, this.y(x, z), z); this.yan.push(-uz * r * s, 0, ux * r * s); this.iz.push(d0 + t, kesik ? 1 : 0, s); this.col.push(c.r, c.g, c.b);
    };
    for (let k = 0; k < n; k++) {
      const t0 = k ? (k * L) / n : -pay, t1 = k < n - 1 ? ((k + 1) * L) / n : L + pay;
      p(t0, -1); p(t1, -1); p(t0, 1); p(t0, 1); p(t1, -1); p(t1, 1);
    }
    return d0 + L;
  }

  halka(o: [number, number], r: number, c: THREE.Color, d: number): void {
    const n = 28, w = 0.07;
    for (let k = 0; k < n; k++) for (const [t, s] of [[k, -1], [k + 1, -1], [k, 1], [k, 1], [k + 1, -1], [k + 1, 1]]) {
      const a = (t / n) * Math.PI * 2, x = o[0] + Math.cos(a) * r, z = o[1] + Math.sin(a) * r;
      this.pos.push(x, this.y(x, z), z); this.yan.push(Math.cos(a) * w * s, 0, Math.sin(a) * w * s); this.iz.push(d, 0, s * 0.7); this.col.push(c.r, c.g, c.b);
    }
  }

  geometri(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    for (const [ad, v] of [['position', this.pos], ['yan', this.yan], ['iz', this.iz], ['color', this.col]] as const) g.setAttribute(ad, new THREE.Float32BufferAttribute(v, 3));
    return g;
  }
}
