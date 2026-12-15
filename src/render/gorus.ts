import type * as THREE from 'three';

/**
 * Görüş alanı eleme (performans 2. adım): ekranda görünen yer bölgesi yaklaşık bir daire.
 * Bu dairenin dışındaki araç, yaya, ağaç ve binalar GPU'ya gönderilmez (yalnızca görüntü; simülasyon aynı).
 * main her karede `gorusAyarla` çağırır; daire yeterince değişince `surum` artar, sabit kümeler yeniden süzülür.
 */
export const gorus = { x: 0, z: 0, r: Infinity, surum: 0 };

/** Daireye eklenen pay (kare): yüksek bina, tepe ve gölgeler kenarda kesilmesin. */
export const GORUS_PAY = 2.5;
/** Sabit kümeler (ağaç, bina) için ek pay: kamera biraz kayınca hemen yeniden süzmeye gerek kalmasın. */
export const SUZGEC_PAY = 3;

let son = { x: NaN, z: NaN, r: NaN };

/** Kameradan: hedef nokta ve yer yarıçapı. Eleme kapalıysa (r = Infinity) her şey çizilir. */
export function gorusAyarla(x: number, z: number, r: number): void {
  gorus.x = x; gorus.z = z; gorus.r = r + GORUS_PAY;
  // Sabit kümeleri yeniden süzme: merkez 1 kareden çok kaydıysa ya da yarıçap %8'den çok değiştiyse
  if (!(Math.hypot(x - son.x, z - son.z) < 1 && Math.abs(r - son.r) < son.r * 0.08)) {
    son = { x, z, r };
    gorus.surum++;
  }
}

/** Bu nokta (çevresindeki payla) görünür mü? */
export function gorunur(x: number, z: number, pay = 0): boolean {
  const dx = x - gorus.x, dz = z - gorus.z, r = gorus.r + pay;
  return dx * dx + dz * dz <= r * r;
}

/**
 * Sabit bir örnek kümesini (ağaçlar, binalar) görüş dairesine göre süzer: tam liste ayrıca saklanır,
 * görünenler mesh'in başına kopyalanır, `count` ona göre. Kamera kaydıkça `uygula()` yeniden süzer.
 */
export class Suzgec {
  private matris: Float32Array = new Float32Array(0);
  private renk: Float32Array | null = null as Float32Array | null;
  private xz = new Float32Array(0);
  private n = 0;
  private gorulen = -1;

  constructor(readonly mesh: THREE.InstancedMesh) {}

  /** mesh'e yazılmış tam listeyi (ilk n örnek) sakla; sonra süz. */
  yakala(n: number): void {
    const m = this.mesh;
    this.n = n;
    this.matris = new Float32Array(m.instanceMatrix.array.subarray(0, n * 16));
    this.renk = m.instanceColor ? new Float32Array(m.instanceColor.array.subarray(0, n * 3)) : null;
    this.xz = new Float32Array(n * 2);
    for (let k = 0; k < n; k++) { this.xz[k * 2] = this.matris[k * 16 + 12]; this.xz[k * 2 + 1] = this.matris[k * 16 + 14]; }
    this.gorulen = -1;
    this.uygula();
  }

  /** Görüş değiştiyse (ya da zorla) görünenleri başa topla. */
  uygula(zorla = false): void {
    if (!zorla && this.gorulen === gorus.surum) return;
    this.gorulen = gorus.surum;
    const m = this.mesh, im = m.instanceMatrix.array as Float32Array, ic = m.instanceColor?.array as Float32Array | undefined;
    let c = 0;
    for (let k = 0; k < this.n; k++) {
      if (!gorunur(this.xz[k * 2], this.xz[k * 2 + 1], SUZGEC_PAY)) continue;
      im.set(this.matris.subarray(k * 16, k * 16 + 16), c * 16);
      if (ic && this.renk) ic.set(this.renk.subarray(k * 3, k * 3 + 3), c * 3);
      c++;
    }
    m.count = c;
    m.instanceMatrix.needsUpdate = true;
    // Three.js örnekli kümenin sınır küresini bir kez hesaplayıp saklar; süzülen örnekler başka yere kayınca eski küre
    // ekran dışında kalır ve bütün küme (yakındaki ağaçlar) hiç çizilmez. Sıfırla: bir sonraki çizimde yeniden hesaplanır.
    m.boundingSphere = null;
    m.boundingBox = null;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }

  /** Tam listedeki örnek sayısı (testler için). */
  get toplam(): number { return this.n; }
}
