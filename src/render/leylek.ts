import * as THREE from 'three';

/** Kanadın gövdeye bağlandığı yer (z). */
const OMUZ = 0.018;
const BEYAZ = '#fbfaf5', SIYAH = '#23262c', KIRMIZI = '#e2472f';

/**
 * Leylek (+x'e bakar), SORULAR 197: yuvarlak hatlı gövde, bombeli kanat, parmak gibi açılan uç tüyleri.
 * Normaller yüzey boyunca yumuşak, renk sınırları keskin. `kanat`: omuzdan uca 0..1 (gövdede 0), gölgelendirici büker.
 */
export function leylekModel(): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], kan: number[] = [];
  const c = new THREE.Color();
  /** Izgara yüzeyi: u × v nokta; renk her dörtgenin ortasına göre. */
  const yuzey = (U: number, V: number, f: (u: number, v: number) => [number, number, number], renk: (u: number, v: number) => string, kanat: (u: number) => number) => {
    const g = new THREE.BufferGeometry(), p: number[] = [], ix: number[] = [];
    for (let a = 0; a <= U; a++) for (let b = 0; b <= V; b++) p.push(...f(a / U, b / V));
    for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) { const k = a * (V + 1) + b; ix.push(k, k + 1, k + V + 1, k + 1, k + V + 2, k + V + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    const n = g.getAttribute('normal');
    ix.forEach((k, t) => {
      const q = Math.floor(t / 6);
      c.set(renk((Math.floor(q / V) + 0.5) / U, (q % V + 0.5) / V));
      pos.push(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]); nor.push(n.getX(k), n.getY(k), n.getZ(k)); col.push(c.r, c.g, c.b);
      kan.push(kanat(Math.floor(k / (V + 1)) / U));
    });
  };
  // Gövde: kuyruktan başa yarıçap ve yükseklik (x, r, y); boyun uçarken ileri uzanır
  const G: [number, number, number][] = [[-0.125, 0.004, 0.004], [-0.1, 0.014, 0.003], [-0.055, 0.027, 0], [0, 0.034, 0], [0.045, 0.029, 0.002], [0.08, 0.017, 0.006], [0.11, 0.011, 0.008], [0.15, 0.0105, 0.007], [0.172, 0.016, 0.007], [0.19, 0.0175, 0.007], [0.207, 0.0125, 0.005], [0.216, 0.005, 0.004]];
  const cember = (l: [number, number, number][], n: number, renk: string, yan = 1, z0 = 0) =>
    yuzey(l.length - 1, n, (u, v) => { const [x, r, y] = l[Math.round(u * (l.length - 1))], a = (v * 2 + 1) * Math.PI; return [x, y + Math.cos(a) * r, z0 + Math.sin(a) * r * yan]; }, () => renk, () => 0);
  cember(G, 8, BEYAZ);
  cember([[0.206, 0.0085, 0.004], [0.3, 0.0012, 0]], 5, KIRMIZI); // gaga
  for (const z of [0.009, -0.009]) cember([[-0.09, 0.005, -0.012], [-0.235, 0.004, -0.004]], 4, KIRMIZI, 1, z); // geriye uzanan bacaklar
  // Kanat: önde beyaz örtü, arkada ve uçta siyah uçuş tüyleri
  for (const y of [1, -1]) {
    const on = (u: number) => 0.062 + 0.028 * Math.sin(u * 2.6) - 0.045 * u * u, en = (u: number) => 0.135 - 0.045 * u * u;
    const uzak = (u: number) => OMUZ + u * 0.25;
    yuzey(8, 4, (u, t) => {
      const v = y > 0 ? t : 1 - t; // yüzün üstü hep yukarı baksın
      return [on(u) - en(u) * v, 0.018 + 0.016 * Math.sin(Math.min(1, v * 1.25) * Math.PI) * (1 - 0.5 * u), y * uzak(u)];
    }, (u, t) => ((y > 0 ? t : 1 - t) > 0.5 || u > 0.8 ? SIYAH : BEYAZ), (u) => u * 0.8);
    // Uç tüyleri: beş parmak, yelpaze
    for (let k = 0; k < 5; k++) {
      const x0 = on(1) - en(1) * (k + 0.5) / 5, a = 0.42 - k * 0.27, boy = 0.095 - Math.abs(k - 1.2) * 0.011, w = 0.0095;
      yuzey(2, 1, (u, t) => { const v = (y > 0 ? 1 - t : t) - 0.5; return [x0 + Math.sin(a) * boy * u + v * 2 * w * (1 - 0.55 * u), 0.019 + 0.012 * u * u, y * (uzak(1) - 0.006 + Math.cos(a) * boy * u)]; }, () => SIYAH, (u) => 0.8 + 0.2 * u);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('kanat', new THREE.Float32BufferAttribute(kan, 1));
  return g;
}

/** Kanat açısı örnek başına (`cirp`: omuz, uç; radyan): bükme köşe gölgelendiricisinde, işlemcide köşe hesabı yok. */
export function leylekMalzeme(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float kanat;\nattribute vec2 cirp;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float lyYan = position.z < 0.0 ? -1.0 : 1.0;
        float lyAci = kanat > 0.0 ? mix(cirp.x, cirp.y, kanat) : 0.0;
        float lyC = cos(lyAci), lyS = sin(lyAci) * lyYan;
        objectNormal = vec3(objectNormal.x, objectNormal.y * lyC + objectNormal.z * lyS, objectNormal.z * lyC - objectNormal.y * lyS);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (kanat > 0.0) {
          float lyD = abs(position.z) - ${OMUZ};
          transformed.y += sin(lyAci) * lyD;
          transformed.z = lyYan * (${OMUZ} + lyC * lyD);
        }`);
  };
  return mat;
}

/** Kanat açıları (saf): çoğunlukla hafif yukarıda süzülür, arada birkaç kez çırpar; uç omuzdan biraz geç gelir. */
export function kanatAcisi(n: number, time: number): [number, number] {
  const s = Math.min(1, Math.max(0, (Math.sin(time * 0.45 + n * 1.7) - 0.45) * 5)), guc = s * s * (3 - 2 * s), f = time * 8.5 + n * 2.3;
  return [0.07 + guc * 0.5 * Math.sin(f), 0.12 + guc * 0.72 * Math.sin(f - 0.75)];
}
