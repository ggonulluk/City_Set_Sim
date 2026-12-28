import * as THREE from 'three';
import { GOL, golAkis, golCekilme } from '../data/baraj';
import type { Building, World } from '../sim/world';
import { GeoBuilder } from './geo';
import { mevsimEkle } from './mevsimBoya';
import { surfaceY } from './smoothTerrain';

/** Duvar yayı: yarıçap, yarım açı ve arka kenardan uzaklık (yerel eksen: +z suya bakar, merkez 3×3 barajın ortası). */
export const DUVAR = { R: 6.4, A: 0.375, arka: 0.28, ustu: 0.14 };
const YAY_Z = -1.5 + DUVAR.arka + DUVAR.R;

/** Kavisli beton duvar (yerel eksen). ust: yürüme yolunun, dip: önündeki zeminin yüksekliği; akis: savaktan inen suyun kalınlığı. */
export function barajDuvari(ust: number, dip: number, akis = 1): THREE.BufferGeometry {
  const g = new GeoBuilder(), n = 44, { R, A } = DUVAR, y0 = dip - 0.35, bo = (2 * A * R) / n + 0.012;
  const par = (en: number, h: number, r: number, y: number, a: number, renk: string) =>
    g.add(new THREE.BoxGeometry(bo, h, en).translate(0, y + h / 2, -r).rotateY(-a).translate(0, 0, YAY_Z), renk);
  for (let q = 0; q < n; q++) {
    const v = ((q + 0.5) / n) * 2 - 1, a = v * A, savak = Math.abs(v) < 0.16, h = ust - (savak ? 0.16 : 0) - y0;
    par(0.2, h, R, y0, a, '#bdbab1');
    par(0.2, h * 0.78, R - 0.1, y0, a, '#c8c5bc');
    par(0.2, h * 0.58, R - 0.2, y0, a, '#bdbab1');
    par(0.3, 0.03, R, ust, a, '#dcd9cf');
    for (const e of [-0.13, 0.13]) par(0.012, 0.055, R + e, ust + 0.03, a, '#8c949c');
    if (savak && Math.abs(v) < 0.16 * akis) {
      par(0.02, h * 0.22 + 0.01, R - 0.112, y0 + h * 0.78, a, '#d5ecf7');
      par(0.02, h * 0.2 + 0.01, R - 0.212, y0 + h * 0.58, a, '#c3e3f3');
      par(0.02, h * 0.58, R - 0.312, y0, a, '#d5ecf7');
    }
  }
  // Savaktan inen su küçük dereye ulaşır (dere barajın orta karesinden başlar, terrainView)
  g.box(0.42, 0.06, 1.1, 0, dip - 0.045, -0.55, '#c9b98a').box(0.3 * akis, 0.06, 1.12, 0, dip - 0.032, -0.55, '#5ab4e6');
  // Kontrol kulübesi duvarın üstünde
  const a = -0.55 * A, x = Math.sin(a) * R, z = YAY_Z - Math.cos(a) * R;
  g.box(0.2, 0.22, 0.2, x, ust + 0.03, z, '#e4e1d6').roof(0.27, 0.1, 0.27, x, ust + 0.25, z, '#4f8fb8');
  return g.build();
}

/** Baraj gölleri (SORULAR 269): su yüzü (denizin malzemesiyle, kendi yüksekliğinde) ve kavisli duvar. */
export class BarajView {
  readonly group = new THREE.Group();
  private anahtar = '';
  private duvarMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });

  /** Gölün yüzü ne kadar alçalmış (su malzemesi de okur); hedefe yavaşça oturur. */
  readonly alcal = { value: 0 };
  /** Savak ve derenin su kalınlığı; main dereleri de bununla inceltir. */
  akis = 1;
  /** Barajların deresi olan kareler. */
  dere = new Set<number>();
  private su: THREE.Material;

  constructor(private w: World, malzeme: (alcal: { value: number }) => THREE.Material) {
    this.alcal.value = golCekilme(w.baraj);
    this.su = malzeme(this.alcal);
    // Kışın duvarın üstü ve kulübe karlanır; akan su karlanmaz
    this.duvarMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUst;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUst = normal.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUst;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, mvKar, smoothstep(0.4, 0.75, vUst) * step(diffuseColor.b, 0.75) * uBinaKar * 0.85);');
      mevsimEkle(sh);
    };
    this.duvarMat.customProgramCacheKey = () => 'baraj-duvar';
  }

  /** dt: gerçek saniye. */
  update(dt = 0): void {
    const h = golCekilme(this.w.baraj), f = h - this.alcal.value;
    this.alcal.value = Math.abs(f) < 1e-4 ? h : this.alcal.value + f * (1 - Math.exp((-3 * dt) / GOL.canli.sure));
    for (const m of this.sular) m.position.y = -this.alcal.value;
    this.akis = golAkis(this.w.baraj);
    const l = [...this.w.buildings.values()].filter((b) => b.gol);
    const a = `${this.w.version.terrain}.${l.map((b) => b.id).join(',')}.${l.length ? this.akis : 1}`;
    if (a === this.anahtar) return;
    this.anahtar = a;
    this.temizle();
    this.dere = new Set(l.flatMap((b) => b.gol!.s.filter(([, , yeni]) => yeni).map(([k]) => k)));
    for (const b of l) this.kur(b);
  }

  private kur(b: Building): void {
    const p = b.gol!, N = this.w.size, cx = b.i + 1.5, cz = b.j + 1.5, t = this.w.terrain, aci = [0, Math.PI / 2, Math.PI, -Math.PI / 2][p.y];
    const dip = surfaceY(t, cx, cz);
    const duvar = new THREE.Mesh(barajDuvari(p.L + DUVAR.ustu, dip, this.akis), this.duvarMat);
    duvar.position.set(cx, 0, cz); duvar.rotation.y = aci;
    duvar.castShadow = duvar.receiveShadow = true;
    // Su: göl kareleri ile duvar sırası, duvarın yayında kesilir
    const [di, dj] = [[0, 1], [1, 0], [0, -1], [-1, 0]][p.y], sira: number[] = [...p.uc];
    for (let v = -1; v <= 1; v++) sira.push((b.j + 1 - dj + (di ? v : 0)) * N + b.i + 1 - di + (dj ? v : 0));
    const mx = cx + di * YAY_Z, mz = cz + dj * YAY_Z, y = p.L - GOL.yuzPay, pos: number[] = [];
    const ekle = (k: number, n: number, kes: boolean) => {
      const x = k % N, z = Math.floor(k / N);
      for (let q = 0; q < n; q++) for (let r = 0; r < n; r++) {
        if (kes && Math.hypot(x + (q + 0.5) / n - mx, z + (r + 0.5) / n - mz) < DUVAR.R) continue;
        const x0 = x + q / n, x1 = x + (q + 1) / n, z0 = z + r / n, z1 = z + (r + 1) / n;
        pos.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0);
      }
    };
    for (const k of p.g) ekle(k, 2, false);
    for (const k of sira) ekle(k, 12, true);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    const su = new THREE.Mesh(g, this.su);
    su.receiveShadow = true;
    su.position.y = -this.alcal.value;
    this.sular.push(su);
    this.group.add(duvar, su);
  }

  private sular: THREE.Mesh[] = [];
  private temizle(): void {
    this.sular = [];
    for (const m of [...this.group.children] as THREE.Mesh[]) { m.geometry.dispose(); this.group.remove(m); }
  }

  dispose(): void { this.temizle(); this.duvarMat.dispose(); this.su.dispose(); }
}
