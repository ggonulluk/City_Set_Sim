import * as THREE from 'three';
import { OLAYLAR } from '../data/olaylar';
import { HAREKET, MERKEZ, ORTAK, SAHNE } from '../data/merkez';
import type { SahneIsi } from '../sim/sehirSahne';
import { HASTA_YER, KEDI_YER, YAVRU_YER, hastaPoz, kediPoz, olayYeri, ortakPoz, yavruPoz, type OlayYeri } from '../sim/olayYeri';
import { deckHeightAt } from '../sim/terrain';
import type { Building, World } from '../sim/world';
import { DUR, HASTA, LANS, OMUZDA, SOKUL, anahtarModeli, anahtarPoz, anahtarYeri, bakis, basYeri, elOrtasi, hortumPoz, isAleti, karPoz, kazPoz, komsuPoz, kurekModeli, kurekYeri, lansModeli, lansYeri, polisPoz, sahipPoz, sedyePoz, vetPoz, type Poz } from './isHareketi';
import { ANIMAL_GAIT, HUMAN_GAIT, addWalkAttr, animalModel, walkMaterial, walkerModel } from './figures';
import { GeoBuilder } from './geo';
import { gorunur } from './gorus';

/** Kaldırım kenarında duran araç: yanından geçenler ona yer açar (carView). */
export interface ParkEden { x: number; z: number; vx: number; vz: number; /** Yol ortasından uzaklığı; bulvarda iki şerit geçer. */ kenar: number; bulvar: boolean }

const FORMA: Record<string, THREE.Color> = Object.fromEntries(Object.entries({ hastalik: '#f0672a', yangin: '#d9a520', sizinti: '#ee7a22', kedi: '#2f56a0', yavru: '#eef4f5' }).map(([k, c]) => [k, new THREE.Color(c)]));
const BASLIK: Record<string, THREE.Color> = { yangin: new THREE.Color('#d8342b'), sizinti: new THREE.Color('#f7cf2e'), kedi: new THREE.Color('#1f3768') };
const BORU = ['#8a6f5c', '#3f8fd0'].map((c) => new THREE.Color(c)), KEDI_RENK = new THREE.Color('#e8a24a'), YAVRU_RENK = ['#a9764a', '#e9dfce', '#6e5a4a'].map((c) => new THREE.Color(c));
const TISORT = ['#6a8fd8', '#4aa37a', '#c9a13a', '#c25a9a', '#7a6ad0', '#4f9fb5'].map((c) => new THREE.Color(c));
const KISI = 40, ARAC = 9, UZAK = 16, DAMLA = 380, HORTUM = 90;

/** kol: iki uçta görevlilerin tuttuğu kollar (SORULAR 249). */
function sedyeModeli(kol: boolean): THREE.BufferGeometry {
  const g = new GeoBuilder();
  g.box(0.066, 0.008, 0.21, 0, 0.05, 0, '#f0a020').box(0.058, 0.012, 0.19, 0, 0.058, 0, '#f2f3f7').box(0.05, 0.01, 0.04, 0, 0.069, -0.07, '#ffffff');
  for (const x of [-0.024, 0.024]) for (const z of [-0.075, 0.075]) g.box(0.006, 0.05, 0.006, x, 0.004, z, '#8a9098').box(0.008, 0.014, 0.014, x, 0, z, '#2d3238');
  if (kol) for (const s of [-1, 1]) for (const x of [-0.028, 0.028]) g.box(0.005, 0.018, 0.005, x, 0.055, s * 0.1, '#8a9098').box(0.006, 0.006, 0.038, x, 0.068, s * 0.118, '#2d3238');
  return g.build();
}

/** Görev Merkezi'nde ve kendi şehrinde olay yeri (SORULAR 219, 221): park eden ekipler; hasta, yangın, sızıntı, kayıp kedi ve üşüyen yavruda çalışan ekip ve komşular. Yalnızca görüntü. */
export class SahneView {
  readonly group = new THREE.Group();
  readonly park: ParkEden[] = [];
  private araclar = new Map<number, THREE.InstancedMesh>();
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
  private kisiler: THREE.InstancedMesh;
  private yuru: THREE.InstancedBufferAttribute;
  /** Çalışma duruşu (isHareketi.ts) ve eldeki aletler. */
  private poz: THREE.InstancedBufferAttribute;
  private alet: Record<'kurek' | 'anahtar' | 'lans', THREE.InstancedMesh>;
  private kisiM = new THREE.Matrix4();
  private yerel = new THREE.Matrix4();
  private sedye: THREE.InstancedMesh;
  private ortu: THREE.InstancedMesh;
  private kapi: THREE.InstancedMesh;
  private baslik: THREE.InstancedMesh;
  private kedi: THREE.InstancedMesh;
  private kopek: THREE.InstancedMesh;
  private hayvanYuru: THREE.InstancedBufferAttribute[];
  private battaniye: THREE.InstancedMesh;
  private damla: THREE.InstancedMesh;
  private hortum: THREE.InstancedMesh;
  private duba: THREE.InstancedMesh;
  private cali: THREE.InstancedMesh;
  private boru: THREE.InstancedMesh;
  private cukur: THREE.InstancedMesh;
  private su: THREE.InstancedMesh;
  private suMat = new THREE.MeshStandardMaterial({ color: '#4fa9dc', roughness: 0.12, transparent: true, opacity: 0.8, depthWrite: false });
  private damlaMat = new THREE.MeshBasicMaterial({ color: '#a9ddf7' });
  private hepsi: THREE.InstancedMesh[];
  private olcu = new THREE.Vector3();
  private hedef = new THREE.Vector3();
  private yerler = new WeakMap<SahneIsi, OlayYeri>();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private yatik = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private bir = new THREE.Vector3(1, 1, 1);
  private yukari = new THREE.Vector3(0, 1, 0);
  private yanal = new THREE.Vector3(1, 0, 0);
  private ileri = new THREE.Vector3(0, 0, 1);

  constructor(private world: World, private model: (arac: number) => THREE.BufferGeometry, /** Çatının dünyadaki yüksekliği. */ private tepe: (b: Building) => number) {
    this.kisiler = this.ekle(new THREE.InstancedMesh(walkerModel(), walkMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true }), HUMAN_GAIT, true), KISI));
    this.yuru = addWalkAttr(this.kisiler);
    this.poz = new THREE.InstancedBufferAttribute(new Float32Array(KISI * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    this.kisiler.geometry.setAttribute('aPoz', this.poz);
    this.sedye = this.ekle(new THREE.InstancedMesh(sedyeModeli(HAREKET.acik), this.mat, ARAC));
    this.ortu = this.ekle(new THREE.InstancedMesh(new GeoBuilder().box(0.06, 0.03, 0.1, 0, 0, 0, '#8fc7e8').build(), this.mat, ARAC));
    this.kapi = this.ekle(new THREE.InstancedMesh(new GeoBuilder().box(0.005, 0.1, 0.06, 0, 0, 0, '#f2f3f4').build(), this.mat, ARAC * 2));
    const tek = (g: THREE.BufferGeometry, n: number, m: THREE.Material = this.mat) => this.ekle(new THREE.InstancedMesh(g, m, n)), G = () => new GeoBuilder();
    this.baslik = tek(G().add(new THREE.SphereGeometry(0.026, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.8, 1).translate(0, 0.137, -0.001), '#ffffff').add(new THREE.CylinderGeometry(0.0275, 0.0275, 0.004, 10).translate(0, 0.139, 0.004), '#ffffff').build(), KISI);
    const hayvan = (tur: 'kedi' | 'kopek') => this.ekle(new THREE.InstancedMesh(animalModel(tur), walkMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }), ANIMAL_GAIT[tur]), ARAC));
    this.kedi = hayvan('kedi'); this.kopek = hayvan('kopek');
    this.hayvanYuru = [addWalkAttr(this.kedi), addWalkAttr(this.kopek)];
    this.battaniye = tek(G().add(new THREE.SphereGeometry(0.05, 10, 6).scale(1.05, 0.62, 0.8), '#e58aa6').add(new THREE.TorusGeometry(0.04, 0.005, 4, 12).rotateX(Math.PI / 2).scale(1.05, 1, 0.8).translate(0, 0.012, 0), '#fff3f0').build(), ARAC);
    this.damla = tek(new THREE.IcosahedronGeometry(1, 0), DAMLA, this.damlaMat);
    this.hortum = tek(G().add(new THREE.CylinderGeometry(0.008, 0.008, 1, 5).rotateX(Math.PI / 2), '#c2402f').build(), HORTUM);
    this.duba = tek(G().add(new THREE.ConeGeometry(0.026, 0.085, 8).translate(0, 0.045, 0), '#f0672a').add(new THREE.CylinderGeometry(0.013, 0.018, 0.018, 8).translate(0, 0.05, 0), '#ffffff').box(0.06, 0.006, 0.06, 0, 0, 0, '#2d3238').build(), 12);
    this.cali = tek(G().add(new THREE.IcosahedronGeometry(0.075, 1).translate(0, 0.05, 0), '#4b9a44').add(new THREE.IcosahedronGeometry(0.055, 1).translate(0.08, 0.035, 0.01), '#5aad4e').add(new THREE.IcosahedronGeometry(0.05, 1).translate(-0.07, 0.03, -0.01), '#418a3c').build(), ARAC);
    this.boru = tek(G().add(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 10).rotateX(Math.PI / 2), '#ffffff').add(new THREE.CylinderGeometry(0.027, 0.027, 0.02, 10).rotateX(Math.PI / 2).translate(0, 0, 0.09), '#ffffff').add(new THREE.CylinderGeometry(0.027, 0.027, 0.02, 10).rotateX(Math.PI / 2).translate(0, 0, -0.09), '#ffffff').build(), 6);
    this.cukur = tek(G().box(0.15, 0.004, 0.3, 0, 0, 0, '#5a4636').box(0.07, 0.035, 0.2, 0.12, 0, 0, '#7a6048').build(), 3);
    this.alet = { kurek: tek(kurekModeli(), 12), anahtar: tek(anahtarModeli(), 12), lans: tek(lansModeli(), ARAC) };
    this.su = tek(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), 12, this.suMat);
    this.hepsi = [this.kisiler, this.sedye, this.ortu, this.kapi, this.baslik, this.kedi, this.kopek, this.battaniye, this.damla, this.hortum, this.duba, this.cali, this.boru, this.cukur, this.su, this.alet.kurek, this.alet.anahtar, this.alet.lans];
  }

  private ekle(m: THREE.InstancedMesh): THREE.InstancedMesh {
    m.count = 0; m.visible = false; m.frustumCulled = false;
    this.group.add(m);
    return m;
  }

  /** Çağrının olay yeri; binası ya da yolu yoksa null. */
  yer(c: SahneIsi): OlayYeri | null {
    if (c.yer) return c.yer;
    let y = this.yerler.get(c);
    const b = this.world.buildings.get(c.olay.key);
    if (!y && b) { const r = c.rota && c.rota.length > 1 ? c.rota : c.enHizli; y = olayYeri(this.world, b, c.son, r[r.length - 2]);
      if (Math.max(c.siddet, c.ekipSayisi) === 1) y.dur.sort((p, q) => Math.abs(p) - Math.abs(q)); // tek araç evin tam önünde durur
      this.yerler.set(c, y);
    }
    // Gönderilmeden önce geliş yönü değişebilir
    if (c.evre === 'ekip' || c.evre === 'yol') this.yerler.delete(c);
    return y ?? null;
  }

  private koy(mesh: THREE.InstancedMesh, y: OlayYeri, u: number, v: number, kalk: number, q: THREE.Quaternion, olcu: THREE.Vector3 = this.bir): number {
    const x = y.x + y.ux * u + y.vx * v, z = y.z + y.uz * u + y.vz * v;
    this.p.set(x, deckHeightAt(this.world.terrain, x, z) + kalk, z);
    mesh.setMatrixAt(mesh.count, this.m.compose(this.p, q, olcu));
    return mesh.count++;
  }
  private yon(y: OlayYeri, u: number, v: number): THREE.Quaternion {
    return this.q.setFromAxisAngle(this.yukari, Math.atan2(y.ux * u + y.vx * v, y.uz * u + y.vz * v));
  }
  private kisi(y: OlayYeri, u: number, v: number, yu: number, yv: number, yuru: boolean, renk: THREE.Color, baslik?: THREE.Color, egik = 0, p: Poz = DUR): void {
    if (this.kisiler.count >= KISI) return;
    const q = this.yon(y, yu, yv);
    if (egik) q.multiply(this.yatik.setFromAxisAngle(this.yanal, egik)); // öne eğilir
    const n = this.koy(this.kisiler, y, u, v, 0.055, q);
    this.kisiM.copy(this.m);
    // Yürürken baş hafifçe yükselir; baret saçın altında kalmasın
    if (baslik) { this.baslik.setColorAt(this.baslik.count, baslik); const bas = p.egim ? basYeri(p, this.yerel) : this.yerel.identity(); if (yuru) bas.elements[13] += 0.004; this.tak(this.baslik, bas); }
    this.kisiler.setColorAt(n, renk);
    this.yuru.setXY(n, n * 1.37, yuru ? 1 : 0);
    this.poz.setXYZW(n, p.sol, p.sag, p.egim, p.kapa);
  }
  /** Son çizilen kişinin üstüne ya da eline parça takar. */
  private tak(mesh: THREE.InstancedMesh, yerel: THREE.Matrix4): void {
    if (mesh.count < mesh.instanceMatrix.count) mesh.setMatrixAt(mesh.count++, this.m.multiplyMatrices(this.kisiM, yerel));
  }

  /** ek: son tikten bu yana geçen oyun süresi (sn): hareket akıcı olsun. */
  update(ek: number, viewH: number): void {
    const g = this.world.merkez ?? this.world.yonetim, kendi = this.world.events.sahne.list, yakin = viewH < UZAK;
    this.park.length = 0;
    const hepsi = [...this.hepsi, ...this.araclar.values()];
    for (const m of hepsi) m.count = 0;
    const isler: SahneIsi[] = g ? (g.kendi ? [...g.sahneler, ...kendi] : g.sahneler) : kendi;
    {
      for (const c of isler) if (c.varan) this.araclariKoy(c, ek);
      for (const c of new Set(g ? [...g.cagrilar, ...isler] : isler)) {
        const y = this.yer(c);
        if (!y || !gorunur(y.x, y.z, 2)) continue;
        // Çocuk pati izini sürerken evin önünde arama yok (SORULAR 208)
        if (!this.world.merkez && c.olay.tur === 'kedi' && c.evre === 'yol') continue;
        const tur = c.olay.tur;
        if (tur === 'sizinti' && c.evre !== 'bitti') this.sizinti(c, ek, yakin); // su uzaktan da görünür
        if (!yakin) continue;
        if (tur === 'hastalik') this.hasta(c, ek); else if (tur === 'yangin') this.yangin(c, ek);
        else if (tur === 'kedi') this.kediAra(c, ek); else if (tur === 'yavru') this.yavru(c, ek);
      }
    }
    for (const m of new Set([...hepsi, ...this.araclar.values()])) {
      m.visible = m.count > 0;
      if (!m.visible) continue;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    this.yuru.needsUpdate = true;
    this.poz.needsUpdate = true;
    for (const a of this.hayvanYuru) a.needsUpdate = true;
  }

  private araclariKoy(c: SahneIsi, ek: number): void {
    const y = this.yer(c), arac = OLAYLAR[c.olay.tur].arac;
    if (!y) return;
    let mesh = this.araclar.get(arac);
    if (!mesh) { mesh = this.ekle(new THREE.InstancedMesh(this.model(arac), this.mat, ARAC)); this.araclar.set(arac, mesh); }
    // Yolun sağ şeridi binanın yanında mı: araç gelirken ve giderken o şeritte
    const sag = -y.uz * y.vx + y.ux * y.vz > 0 ? 1 : -1, yumusat = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
    for (let k = 0; k < c.varan && mesh.count < ARAC; k++) {
      const du = y.dur[Math.min(k, y.dur.length - 1)], gel = yumusat((c.gecen + ek - c.geldi[k]) / SAHNE.park);
      const kalan = c.evre === 'bitti' ? 1 + k * MERKEZ.aralik - c.biten - ek : Infinity;
      if (kalan <= 0) continue;
      const git = kalan === Infinity ? 0 : yumusat(1 - kalan / 0.9), a = gel * (1 - git);
      const u = du * a, v = sag * 0.2 + (y.kenar - sag * 0.2) * a;
      this.koy(mesh, y, u, v, 0.04, this.yon(y, 1, Math.sin(a * Math.PI) * 0.3 * (git ? -sag : 1) * (du < 0 ? -1 : 1)));
      this.park.push({ x: y.x + y.ux * u + y.vx * v, z: y.z + y.uz * u + y.vz * v, vx: y.vx, vz: y.vz, kenar: v, bulvar: y.kenar === SAHNE.bulvar });
    }
  }

  private hasta(c: SahneIsi, ek: number): void {
    const y = this.yer(c);
    if (!y) return;
    const agri = HAREKET.acik ? HASTA : DUR; // eli karnında
    const renk = (n: number) => TISORT[(c.olay.id * 5 + n) % TISORT.length], yer = (k: number) => y.dur[Math.min(k, y.dur.length - 1)];
    c.isler.forEach((is, h) => {
      const suruyor = is.ekip >= 0 && is.t < MERKEZ.isBirim && c.evre !== 'bitti', t = is.t + (suruyor ? ek : 0), ev = yer(h) + HASTA_YER.u;
      // Yakını kapıda; ilk evin yanında meraklı bir komşu
      this.kisi(y, ev + 0.15, 0.63, -0.6, -1, false, renk(h + 3));
      if (!h) this.kisi(y, ev + 0.62, 0.52, -1, -0.4, false, renk(1));
      if (is.t >= MERKEZ.isBirim || c.evre === 'bitti') return; // ambulansta
      if (is.ekip < 0) { this.kisi(y, ev, HASTA_YER.v, 0, -1, false, renk(h), undefined, 0, agri); return; }
      const d = yer(is.ekip), P = hastaPoz(t, y.kenar), S = P.sedye, hu = d + HASTA_YER.u;
      // Kapının yanındaki görevli sedye girip çıkarken ona uzanır
      const kapi = (a: number, b: number) => Math.min(1, Math.max(0, Math.min((t - a) / 0.4, (b - t) / 0.4))), K = SAHNE, uzan = Math.max(kapi(K.ekip, K.sedye), kapi(K.don, K.al));
      P.ekip.forEach((e, k) => { if (e.var) this.kisi(y, d + e.u, e.v, e.yu, e.yv, e.yuru, FORMA.hastalik, undefined, 0, HAREKET.acik && S.var ? sedyePoz(e.u - S.u, e.v - S.v, P.yat, k ? uzan : 0) : DUR); });
      if (S.var) this.koy(this.sedye, y, d + S.u, S.v, 0.045, this.yon(y, 1, 0));
      if (P.kapi) this.kapilar(y, d);
      if (P.yat <= 0) { // başka evdeyse ambulansın yanına yürür
        const x = Math.min(1, t / SAHNE.git), u = ev + (hu - ev) * x, yol = Math.abs(hu - ev) > 0.01 && x < 1;
        this.kisi(y, u, HASTA_YER.v, yol ? Math.sign(hu - ev) : 0, yol ? 0 : -1, yol, renk(h), undefined, 0, agri);
      } else if (S.var && this.kisiler.count < KISI) {
        // Ayakta → sırtüstü: başı aracın gerisinde
        const a = P.yat, n = this.kisiler.count, u = hu + (d + S.u + 0.07 - hu) * a, v = HASTA_YER.v + (S.v - HASTA_YER.v) * a;
        this.yon(y, a, a - 1).multiply(this.yatik.setFromAxisAngle(this.yanal, -Math.PI / 2 * a));
        this.koy(this.kisiler, y, u, v, 0.055 + 0.075 * a, this.q);
        this.kisiler.setColorAt(n, renk(h)); this.yuru.setXY(n, 0, 0);
        const p = karPoz(agri, DUR, a);
        this.poz.setXYZW(n, p.sol, p.sag, p.egim, p.kapa);
        if (a >= 1) this.koy(this.ortu, y, d + S.u + 0.035, S.v, 0.116, this.yon(y, 1, 0));
      }
    });
  }

  private kapilar(y: OlayYeri, d: number): void {
    for (const yan of [-1, 1]) this.koy(this.kapi, y, d - 0.185, y.kenar + yan * 0.075, 0.09, this.yon(y, 1, 0));
  }
  private durak(h: number, y: OlayYeri): number { return y.dur[Math.min(Math.max(0, h), y.dur.length - 1)]; }

  /** Ortak işin bitmesine kalan süre (sn). */
  private kalan(c: SahneIsi, ek: number): number { return c.evre === 'bitti' ? 0 : c.is / Math.max(1, Math.min(c.varan, c.siddet)) - ek; }

  /** Olay yerinin (u, v, yerden y) noktası, dünyada. */
  private nokta(y: OlayYeri, u: number, v: number, kalk: number, out: THREE.Vector3): THREE.Vector3 {
    const x = y.x + y.ux * u + y.vx * v, z = y.z + y.uz * u + y.vz * v;
    return out.set(x, deckHeightAt(this.world.terrain, x, z) + kalk, z);
  }

  /** a'dan b'ye kavis çizen su; akış `t` ile ilerler. */
  private fiskiye(a: THREE.Vector3, b: THREE.Vector3, kavis: number, t: number, n: number, r: number): void {
    for (let k = 0; k < n && this.damla.count < DAMLA; k++) {
      const s = (k / n + t * 1.6) % 1, sac = (k * 0.618) % 1 - 0.5;
      this.p.lerpVectors(a, b, s); this.p.y += 4 * s * (1 - s) * kavis; this.p.x += sac * 0.1 * s; this.p.z += ((k * 0.414) % 1 - 0.5) * 0.1 * s;
      this.damla.setMatrixAt(this.damla.count++, this.m.compose(this.p, this.q.identity(), this.olcu.setScalar(r * (0.8 + 0.9 * s))));
    }
  }

  private yangin(c: SahneIsi, ek: number): void {
    const y = this.yer(c), b = this.world.buildings.get(c.olay.key);
    if (!y || !b) return;
    // Evdekiler dışarıda, ilk aracın önünde bekliyor
    for (let k = 0; k <= c.siddet; k++) this.kisi(y, this.durak(0, y) + 0.36 + (k % 2) * 0.09, 0.48 + k * 0.05, -1, 0.5, false, TISORT[(c.olay.id + k) % TISORT.length]);
    const son = this.kalan(c, ek), t = c.gecen + ek;
    for (let e = 0; e < c.varan; e++) {
      const d = this.durak(e, y), P = ortakPoz(t - c.geldi[e], son);
      if (!P.var) continue;
      const kap = { u: d + 0.1, v: y.kenar + 0.12 }, is = { u: d + (d > y.bina[0] ? -0.26 : 0.26), v: 0.47 }, yon = Math.sign(is.u - kap.u) || 1;
      const el: THREE.Vector3[] = []; let lans: THREE.Vector3 | null = null;
      for (const k of [0, 1]) {
        const x = P.yer, u = kap.u + (is.u - yon * 0.13 * k - kap.u) * x, v = kap.v + (is.v - kap.v) * Math.min(1, x * 3);
        const geri = !P.calis && son < ORTAK.topla ? -1 : 1;
        this.kisi(y, u, v, P.calis ? y.bina[0] - u : yon * geri, P.calis ? y.bina[1] - v : 0, P.yuru, FORMA.yangin, BASLIK.yangin, 0, HAREKET.acik ? hortumPoz(t + e, k, P.calis) : DUR);
        if (!HAREKET.acik) continue;
        const poz = hortumPoz(t + e, k, P.calis);
        el.push(elOrtasi(poz, new THREE.Vector3()).applyMatrix4(this.kisiM));
        if (k === 0) { this.tak(this.alet.lans, lansYeri(poz, this.yerel)); lans = new THREE.Vector3(0, 0, LANS.boy).applyMatrix4(this.yerel).applyMatrix4(this.kisiM); }
      }
      // Hortum: aracın yanından öndeki görevlinin eline, yerde kıvrılarak
      const A = this.nokta(y, d - 0.05, y.kenar + 0.07, 0.1, new THREE.Vector3()), U = this.nokta(y, kap.u + (is.u - kap.u) * P.yer, kap.v + (is.v - kap.v) * Math.min(1, P.yer * 3) + 0.03, 0.125, new THREE.Vector3());
      // El kol hareketi açıkken hortum arkadakinin ellerinden geçip öndekinin lansına varır
      const nok = (s: number, out: THREE.Vector3) => { if (el.length > 1) { const w = s < 0.6 ? s / 0.6 : (s - 0.6) / 0.4; out.lerpVectors(s < 0.6 ? A : el[1], s < 0.6 ? el[1] : el[0], w); out.y -= Math.sin(w * Math.PI) * (s < 0.6 ? 0.05 : 0.014); return out; } out.lerpVectors(A, U, s); out.y -= Math.sin(s * Math.PI) * 0.045; out.x += y.vx * Math.sin(s * Math.PI * 2) * 0.02; out.z += y.vz * Math.sin(s * Math.PI * 2) * 0.02; return out; };
      for (let k = 0; k < 10 && this.hortum.count < HORTUM; k++) {
        nok(k / 10, this.p); nok((k + 1) / 10, this.hedef).sub(this.p);
        const boy = this.hedef.length(); this.p.addScaledVector(this.hedef, 0.5);
        this.q.setFromUnitVectors(this.ileri, this.hedef.normalize());
        this.hortum.setMatrixAt(this.hortum.count++, this.m.compose(this.p, this.q, this.olcu.set(1, 1, boy * 1.1)));
      }
      if (!P.calis) continue;
      const cati = this.tepe(b), T = this.nokta(y, y.bina[0], y.bina[1], 0, this.hedef.clone()); T.y = cati + 0.05;
      T.x += y.ux * (e - 1) * 0.08; T.z += y.uz * (e - 1) * 0.08;
      this.fiskiye(lans ?? U, T, 0.25 + (cati - U.y) * 0.3, t, 110, 0.015);
    }
  }

  private sizinti(c: SahneIsi, ek: number, yakin: boolean): void {
    const y = this.yer(c);
    if (!y || this.su.count > 8) return;
    const O = { u: this.durak(0, y) - 0.4, v: 0.4 }, oran = 1 - c.is / c.isTop, son = this.kalan(c, ek), t = c.gecen + ek, s = c.siddet, akan = Math.max(0, 1 - oran / 0.6);
    const buyuk = [0, 0.13, 0.2, 0.28][s] * (0.45 + 0.55 * akan);
    for (const [du, dv, r] of [[0, 0, 1], [0.9, -0.25, 0.7], [-0.85, -0.15, 0.65], [0.2, -0.6, 0.6]]) this.koy(this.su, y, O.u + du * buyuk, O.v + dv * buyuk, 0.062 + r * 0.004, this.yon(y, 0, 1), this.olcu.set(r * buyuk * 1.3, 1, r * buyuk * 0.8));
    if (akan > 0) for (let k = 0; k < 5 + s * 6; k++) {
      const a = k * 2.4, f = (k * 0.618 + t * 0.9) % 1, h = (0.05 + 0.09 * s) * akan, R = (0.05 + 0.04 * s) * f;
      if (this.damla.count >= DAMLA) break;
      this.nokta(y, O.u + Math.cos(a) * R, O.v + Math.sin(a) * R, 0.07 + 4 * f * (1 - f) * h, this.p);
      this.damla.setMatrixAt(this.damla.count++, this.m.compose(this.p, this.q.identity(), this.olcu.setScalar(0.014 * (1.2 - f * 0.6))));
    }
    if (!yakin) return;
    // Sahibi ve bir komşu kapıda bakıyor
    this.kisi(y, O.u - 0.1, 0.68, 0.3, -1, false, TISORT[c.olay.id % 6]);
    if (s > 1) this.kisi(y, O.u + 0.55, 0.62, -1, -0.5, false, TISORT[(c.olay.id + 2) % 6]);
    if (!c.varan) return;
    const te = t - c.geldi[0], calis = ortakPoz(te, son).calis;
    this.koy(this.cukur, y, O.u, O.v, 0.058, this.yon(y, 1, 0));
    if (te > 2.4 && son > 0.6) for (const [u, v] of [[-0.24, -0.13], [0.24, -0.13], [-0.27, 0.1], [0.27, 0.1]]) this.koy(this.duba, y, O.u + u, O.v + v, 0.05, this.yon(y, 1, 0));
    // Kırık boru sökülür, yenisi iner
    const eski = oran < 0.5, dal = Math.min(1, Math.abs(oran - 0.5) / 0.08);
    this.boru.setColorAt(this.koy(this.boru, y, O.u, O.v + (1 - dal) * 0.12, 0.075 + (1 - dal) * 0.05, this.yon(y, 1, eski ? 0.12 : 0)), eski ? BORU[0] : BORU[1]);
    for (let e = 0; e < c.varan; e++) {
      const d = this.durak(e, y), P = ortakPoz(t - c.geldi[e], son);
      if (!P.var) continue;
      for (const k of [0, 1]) {
        const [iu, iv] = [[0.15, 0.06], [-0.16, 0.05], [0.06, 0.15], [-0.07, 0.15], [0.2, 0.17], [-0.21, 0.17]][e * 2 + k], ku = d + 0.1 - k * 0.12, kv = y.kenar + 0.12, x = P.yer;
        // Kürek ve anahtar; işe başlarken ve bitirirken yumuşak geçer
        const alet = isAleti(oran, k), ts = t + e * 0.7 + k * 0.5, gir = Math.min(1, (t - c.geldi[e] - ORTAK.bas) / 0.4, (son - ORTAK.topla) / 0.4);
        const poz = HAREKET.acik && P.calis ? karPoz(DUR, alet === 'kurek' ? kazPoz(ts) : anahtarPoz(ts), Math.max(0, gir)) : DUR;
        const u = ku + (O.u + iu - ku) * x, v = kv + (O.v + iv - kv) * x, geri = son < ORTAK.topla ? -1 : 1;
        this.kisi(y, u, v, P.calis ? -iu : (O.u + iu - ku) * geri, P.calis ? -iv - 0.01 : 0.01, P.yuru, FORMA.sizinti, BASLIK.sizinti, !HAREKET.acik && P.calis && calis ? 0.35 + 0.18 * Math.sin(t * 5 + e * 2 + k * 1.6) : 0, poz);
        if (!HAREKET.acik) continue;
        if (P.calis) this.tak(this.alet[alet], alet === 'kurek' ? kurekYeri(poz, this.yerel) : anahtarYeri(poz, this.yerel));
        else if (alet === 'kurek') this.tak(this.alet.kurek, OMUZDA);
      }
    }
  }

  private kediAra(c: SahneIsi, ek: number): void {
    const y = this.yer(c);
    if (!y) return;
    const S = KEDI_YER.sahip, C = KEDI_YER.cali, sonuncu = c.siddet - 1;
    let sahip = this.durak(sonuncu, y), sahipT = -1;
    c.isler.forEach((is, h) => {
      const suruyor = is.ekip >= 0 && is.t < MERKEZ.isBirim && c.evre !== 'bitti', t = is.t + (suruyor ? ek : 0), d = this.durak(is.ekip < 0 ? h : is.ekip, y);
      if (h === sonuncu) sahip = d;
      this.koy(this.cali, y, this.durak(h, y) + C.u - 0.02, C.v + 0.03, 0.05, this.yon(y, 1, 0));
      if (is.ekip < 0) return;
      const P = kediPoz(t, h === sonuncu, y.kenar);
      let yv = 0;
      if (h === sonuncu) sahipT = t;
      if (HAREKET.acik) {
        if (!P.ekip[1].yuru) P.ekip[1].yu = bakis(t);
        if (h === sonuncu && t > 9.6 && t < 11) { P.ekip[0].yu = 1; P.ekip[0].yv = 0.4; } // kediye ve sahibine döner
        // Kedi son adımda sahibinin eline sokulur
        const x = Math.min(1, Math.max(0, (t - SOKUL.bas) / (SOKUL.son - SOKUL.bas)));
        if (P.kedi.var && x > 0) { P.kedi.v += (S.v - 0.034 - P.kedi.v) * x; yv = 0.9; P.kedi.yuru ||= x < 1; }
      }
      if (suruyor) P.ekip.forEach((e, k) => { if (e.var) this.kisi(y, d + e.u, e.v, e.yu, e.yv, e.yuru, FORMA.kedi, BASLIK.kedi, !HAREKET.acik && !k && t > 5.3 && t < 6.8 ? 0.28 : 0, HAREKET.acik ? polisPoz(t, k, h === sonuncu) : DUR); });
      if (P.kedi.var) this.hayvan(0, y, d + P.kedi.u, P.kedi.v, 0.055, P.kedi.yu, yv, P.kedi.yuru, KEDI_RENK, 0.62);
    });
    this.kisi(y, sahip + S.u, S.v, -1, -0.5, false, TISORT[c.olay.id % 6], undefined, 0, HAREKET.acik ? sahipPoz(sahipT, c.gecen + ek) : DUR);
  }

  /** Hayvan modeli +x'e bakar. */
  private hayvan(tur: 0 | 1, y: OlayYeri, u: number, v: number, kalk: number, yu: number, yv: number, yuru: boolean, renk: THREE.Color, boy: number): void {
    const mesh = tur ? this.kopek : this.kedi;
    if (mesh.count >= ARAC) return;
    const x = y.ux * yu + y.vx * yv, z = y.uz * yu + y.vz * yv;
    const n = this.koy(mesh, y, u, v, kalk, this.q.setFromAxisAngle(this.yukari, Math.atan2(-z, x)), this.olcu.setScalar(boy));
    mesh.setColorAt(n, renk);
    this.hayvanYuru[tur].setXY(n, n, yuru ? 1 : 0);
  }

  private yavru(c: SahneIsi, ek: number): void {
    const y = this.yer(c), Y = YAVRU_YER;
    if (!y) return;
    // Yavruyu gören komşu yanında bekliyor
    const ilk = c.isler[0], it = ilk && ilk.ekip >= 0 ? ilk.t + (ilk.t < MERKEZ.isBirim && c.evre !== 'bitti' ? ek : 0) : -1;
    const a = HAREKET.acik; // yandaki evin duvarına gömülmesin diye yavruya ve kaldırıma yakın durur
    this.kisi(y, this.durak(0, y) + Y.u - (a ? 0.14 : 0.22), a ? 0.5 : 0.64, 1, a ? 0.4 : -0.3, false, TISORT[c.olay.id % 6], undefined, 0, a ? komsuPoz(it, c.gecen + ek) : DUR);
    c.isler.forEach((is, h) => {
      const suruyor = is.ekip >= 0 && is.t < MERKEZ.isBirim && c.evre !== 'bitti', t = is.t + (suruyor ? ek : 0), ev = this.durak(h, y), renk = YAVRU_RENK[(c.olay.id + h) % 3];
      if (is.t >= MERKEZ.isBirim || c.evre === 'bitti') return; // araçta
      const titre = Math.sin((c.gecen + ek) * 26 + h) * 0.0025; // üşüyor
      if (is.ekip < 0) { this.hayvan(1, y, ev + Y.u + titre, Y.v, 0.055, 1, -0.6, false, renk, 0.55); return; }
      const d = this.durak(is.ekip, y), kay = (ev - d) * Math.max(0, 1 - t / 4), P = yavruPoz(t, y.kenar), v = P.vet;
      // İkinci yavru başka evin önündeyse veteriner yaklaşırken o da gelir
      if (v.var) this.kisi(y, d + v.u, v.v, v.yu, v.yv, v.yuru, FORMA.yavru, undefined, !HAREKET.acik && t > 4.3 && t < 6.9 ? 0.32 : 0, HAREKET.acik ? vetPoz(t) : DUR);
      if (P.kapi) this.kapilar(y, d);
      if (!P.yavru.var) return;
      const u = d + P.yavru.u + kay + titre * (1 - P.yavru.ortu);
      this.hayvan(1, y, u, P.yavru.v, 0.055 + P.yavru.y, 1, -0.6, kay !== 0, renk, 0.55);
      if (P.yavru.ortu > 0.02) this.koy(this.battaniye, y, u - 0.006, P.yavru.v, 0.075 + P.yavru.y, this.yon(y, 0.6, 1), this.olcu.setScalar(P.yavru.ortu * 0.85));
    });
  }

  dispose(): void {
    for (const m of this.hepsi) { m.geometry.dispose(); m.dispose(); }
    for (const m of this.araclar.values()) m.dispose(); // modeli carView'in
    for (const m of [this.kisiler, this.kedi, this.kopek]) (m.material as THREE.Material).dispose();
    for (const m of [this.mat, this.suMat, this.damlaMat]) m.dispose();
  }
}

/**
 * Park eden aracın yanından geçerken yana açılma (saf): konumu değiştirir. Tek şeritte araca en yakın geçiş yol ortasına
 * yakındır; bulvarda iki şerit de sırası bozulmadan içeri kayar.
 */
export function yanindanGec(park: readonly ParkEden[], p: { x: number; z: number }): void {
  for (const a of park) {
    const dx = p.x - a.x, dz = p.z - a.z, v = dx * a.vx + dz * a.vz, u = Math.abs(dx * a.vz - dz * a.vx), yol = v + a.kenar;
    const hedef = a.bulvar ? 0.05 + Math.max(0, yol - 0.16) * 0.94 : Math.min(0.05, a.kenar - 0.21); // araç yanaşırken biraz daha açılır
    if (u > 0.75 || yol <= hedef || v > 0.2) continue;
    const x = Math.min(1, (0.75 - u) / 0.4), it = (hedef - yol) * x * x * (3 - 2 * x);
    p.x += a.vx * it; p.z += a.vz * it;
    return;
  }
}
