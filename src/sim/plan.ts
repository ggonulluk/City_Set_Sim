import { PLAN, PLAN_HAZIR, PLAN_UYUM, type PlanHazirId } from '../data/plan';

/** Bir plan bölgesi (Not 112): ad, renk ve hazır tür. Köy bölgesinde tarım yapısı kurulur (Not 175), Sanayi organize sanayi olur (176), Merkez çarşı (carsi.ts), Okul mahallesi yürünen okul (okulYolu.ts), Eğlence eğlence semti (eglenceSemti.ts), Doğa koruluk (koruluk.ts). */
export interface PlanBolge {
  ad: string;
  /** PLAN.renkler sırası. */
  renk: number;
  /** Hazır addan seçildiyse türü (uyum ipucu, okunan ad). */
  hazir?: PlanHazirId;
  /** Köy diye planlandı; ad sonradan değişse de köy kalır (Not 175). */
  koy?: true;
  /** Sanayi diye planlandı; ad değişse de kalır (SORULAR 176). */
  sanayi?: true;
  /** Merkez diye planlandı; ad değişse de kalır (çarşı). */
  merkez?: true;
  /** Okul mahallesi diye planlandı; ad değişse de kalır (yürünen okul). */
  okul?: true;
  /** Eğlence diye planlandı; ad değişse de kalır (eğlence semti). */
  eglence?: true;
  /** Doğa diye planlandı; ad değişse de kalır (koruluk). */
  doga?: true;
  /** Organize sanayi, çarşı, yürünen okul, eğlence semti ya da koruluk olduğu bir kez haber verildi. */
  org?: true;
  /** Uyum ipucu bir kez söylendi (Not 112, 3. adım). */
  uyum?: true;
}

export interface PlanKayit {
  /** Kare başına bölge numarası (1..enCok), base64. */
  k: string;
  /** Bölgeler; sıra + 1 = numara, boş yer null. */
  b: (PlanBolge | null)[];
}

/**
 * Bölge planı katmanı: kare başına bir bayt (0 = plansız) ve en çok PLAN.enCok bölge.
 * Kareleri kalmayan bölge kendiliğinden silinir. `surum` her değişiklikte artar (görüntü yeniden kurulur).
 */
export class PlanKatmani {
  readonly kare: Uint8Array;
  readonly bolgeler: (PlanBolge | null)[] = Array(PLAN.enCok).fill(null);
  surum = 0;

  constructor(readonly size: number) {
    this.kare = new Uint8Array(size * size);
  }

  /** Yeni bölge açar; yer yoksa 0. Ad kırpılır, boşsa hazır adın adı. */
  yeni(ad: string, renk: number, hazir?: PlanHazirId): number {
    const bos = this.bolgeler.indexOf(null);
    if (bos < 0) return 0;
    const temiz = planAdi(ad, hazir);
    if (!temiz) return 0;
    this.bolgeler[bos] = { ad: temiz, renk: ((renk % PLAN.renkler.length) + PLAN.renkler.length) % PLAN.renkler.length, ...(hazir ? { hazir } : {}), ...(hazir === 'koy' ? { koy: true as const } : {}), ...(hazir === 'sanayi' ? { sanayi: true as const } : {}), ...(hazir === 'merkez' ? { merkez: true as const } : {}), ...(hazir === 'okul' ? { okul: true as const } : {}), ...(hazir === 'eglence' ? { eglence: true as const } : {}), ...(hazir === 'doga' ? { doga: true as const } : {}) };
    this.surum++;
    return bos + 1;
  }

  /** Kareleri bölgeye boyar (başka bölgenin karesi bu bölgeye geçer). Kaç kare değişti. */
  boya(tiles: [number, number][], no: number): number {
    if (!this.bolge(no)) return 0;
    let n = 0;
    const giden = new Set<number>();
    for (const [i, j] of tiles) {
      if (i < 0 || j < 0 || i >= this.size || j >= this.size) continue;
      const k = j * this.size + i;
      if (this.kare[k] !== no) { if (this.kare[k]) giden.add(this.kare[k]); this.kare[k] = no; n++; }
    }
    if (n) { this.temizle(giden); this.surum++; }
    return n;
  }

  /** Kareleri plandan siler. Kaç kare değişti. */
  sil(tiles: [number, number][]): number {
    let n = 0;
    const giden = new Set<number>();
    for (const [i, j] of tiles) {
      if (i < 0 || j < 0 || i >= this.size || j >= this.size) continue;
      const k = j * this.size + i;
      if (this.kare[k]) { giden.add(this.kare[k]); this.kare[k] = 0; n++; }
    }
    if (n) { this.temizle(giden); this.surum++; }
    return n;
  }

  /** Bölgeyi tümüyle kaldırır. */
  kaldir(no: number): boolean {
    if (!this.bolge(no)) return false;
    for (let k = 0; k < this.kare.length; k++) if (this.kare[k] === no) this.kare[k] = 0;
    this.bolgeler[no - 1] = null;
    this.surum++;
    return true;
  }

  adDegistir(no: number, ad: string): boolean {
    const b = this.bolge(no), temiz = planAdi(ad);
    if (!b || !temiz) return false;
    if (b.hazir === 'koy') b.koy = true;
    if (b.hazir === 'sanayi') b.sanayi = true;
    if (b.hazir === 'merkez') b.merkez = true;
    if (b.hazir === 'okul') b.okul = true;
    if (b.hazir === 'eglence') b.eglence = true;
    if (b.hazir === 'doga') b.doga = true;
    b.ad = temiz;
    delete b.hazir; // serbest ad: türü artık bilinmez
    this.surum++;
    return true;
  }

  /** Kare köy diye planlanmış mı: hazır "Köy" ya da adında köy geçen bölge (Not 175). */
  koyMu(k: number): boolean {
    return this.kare[k] > 0 && this.koyBolgesi(this.kare[k]);
  }

  /** Sanayi diye planlanmış mı: hazır "Sanayi" ya da adında sanayi geçen bölge (SORULAR 176). */
  sanayiBolgesi(no: number): boolean {
    const b = this.bolge(no);
    return !!b && (!!b.sanayi || b.hazir === 'sanayi' || b.ad.toLocaleLowerCase('tr').includes('sanayi'));
  }

  /** Merkez diye planlanmış mı: hazır "Merkez" ya da adında merkez, çarşı geçen bölge. "Sanayi merkezi" sanayidir, "Köy merkezi" köy. */
  merkezBolgesi(no: number): boolean {
    const b = this.bolge(no);
    if (!b || this.sanayiBolgesi(no) || this.koyBolgesi(no)) return false;
    return !!b.merkez || b.hazir === 'merkez' || /merkez|çarşı/.test(b.ad.toLocaleLowerCase('tr'));
  }

  /** Okul mahallesi diye planlanmış mı: hazır ad ya da adında okul geçen bölge; öbür türler önde gelir. */
  okulBolgesi(no: number): boolean {
    const b = this.bolge(no);
    if (!b || this.sanayiBolgesi(no) || this.koyBolgesi(no) || this.merkezBolgesi(no)) return false;
    return !!b.okul || b.hazir === 'okul' || b.ad.toLocaleLowerCase('tr').includes('okul');
  }

  /** Eğlence diye planlanmış mı: hazır ad ya da adında eğlence geçen bölge; öbür türler önde gelir. */
  eglenceBolgesi(no: number): boolean {
    const b = this.bolge(no);
    if (!b || this.sanayiBolgesi(no) || this.koyBolgesi(no) || this.merkezBolgesi(no) || this.okulBolgesi(no)) return false;
    return !!b.eglence || b.hazir === 'eglence' || b.ad.toLocaleLowerCase('tr').includes('eğlence');
  }

  /** Doğa diye planlanmış mı: hazır ad ya da adında doğa, orman, koruluk geçen bölge; öbür türler önde gelir. */
  dogaBolgesi(no: number): boolean {
    const b = this.bolge(no);
    if (!b || this.sanayiBolgesi(no) || this.koyBolgesi(no) || this.merkezBolgesi(no) || this.okulBolgesi(no) || this.eglenceBolgesi(no)) return false;
    return !!b.doga || b.hazir === 'doga' || /doğa|orman|koruluk/.test(b.ad.toLocaleLowerCase('tr'));
  }

  koyBolgesi(no: number): boolean {
    const b = this.bolge(no);
    return !!b && (!!b.koy || b.hazir === 'koy' || b.ad.toLocaleLowerCase('tr').includes('köy'));
  }

  bolge(no: number): PlanBolge | null {
    return no >= 1 && no <= PLAN.enCok ? this.bolgeler[no - 1] : null;
  }

  /** Dolu bölge numaraları. */
  get numaralar(): number[] {
    return this.bolgeler.flatMap((b, k) => (b ? [k + 1] : []));
  }

  get dolu(): boolean {
    return !this.bolgeler.includes(null);
  }

  /** Bölgenin kareleri (kare dizini). */
  kareleri(no: number): number[] {
    const out: number[] = [];
    for (let k = 0; k < this.kare.length; k++) if (this.kare[k] === no) out.push(k);
    return out;
  }

  /** Bölgenin ağırlık merkezi (kare ortası) ve kare sayısı; boşsa null. */
  merkez(no: number): { x: number; z: number; n: number } | null {
    let x = 0, z = 0, n = 0;
    for (let k = 0; k < this.kare.length; k++) {
      if (this.kare[k] !== no) continue;
      x += (k % this.size) + 0.5; z += Math.floor(k / this.size) + 0.5; n++;
    }
    return n ? { x: x / n, z: z / n, n } : null;
  }

  /** Kare kaybeden bölgelerden karesi hiç kalmayanı siler (yeni açılmış boş bölgeye dokunmaz). */
  private temizle(giden: Set<number>): void {
    if (!giden.size) return;
    const var_ = new Set<number>();
    for (const v of this.kare) if (v) var_.add(v);
    for (const no of giden) if (!var_.has(no)) this.bolgeler[no - 1] = null;
  }

  kayit(toB64: (b: Uint8Array) => string): PlanKayit | null {
    if (!this.numaralar.length) return null;
    return { k: toB64(this.kare), b: this.bolgeler.map((b) => (b ? { ...b } : null)) };
  }

  yukle(d: PlanKayit, fromB64: (s: string) => Uint8Array): void {
    const k = fromB64(d.k);
    if (k.length === this.kare.length) this.kare.set(k);
    for (let n = 0; n < PLAN.enCok; n++) {
      const b = d.b[n];
      this.bolgeler[n] = b && typeof b.ad === 'string' ? { ad: b.ad.slice(0, PLAN.adUzunluk), renk: b.renk | 0, ...(b.hazir ? { hazir: b.hazir } : {}), ...(b.koy ? { koy: true as const } : {}), ...(b.sanayi ? { sanayi: true as const } : {}), ...(b.merkez ? { merkez: true as const } : {}), ...(b.okul ? { okul: true as const } : {}), ...(b.eglence ? { eglence: true as const } : {}), ...(b.doga ? { doga: true as const } : {}), ...(b.org ? { org: true as const } : {}), ...(b.uyum ? { uyum: true as const } : {}) } : null;
    }
    for (let n = 0; n < this.kare.length; n++) if (this.kare[n] && !this.bolge(this.kare[n])) this.kare[n] = 0; // bozuk kayıt
    this.temizle(new Set(this.numaralar)); // kayıtta karesiz bölge kalmasın
    this.surum++;
  }
}

/** Saf: bölge adını temizler (boşluk, uzunluk); boşsa hazır adın adı, o da yoksa ''. */
export function planAdi(ad: string, hazir?: PlanHazirId): string {
  const t = ad.replace(/\s+/g, ' ').trim().slice(0, PLAN.adUzunluk);
  return t || (hazir ? PLAN_HAZIR.find((h) => h.id === hazir)?.ad ?? '' : '');
}

/**
 * Uyum ipucu (Not 112, 3. adım): boyanan karelerde `zone` bölgesi olan, ona uymayan hazır adlı ve ipucu
 * henüz söylenmemiş ilk bölgenin numarası; yoksa 0. Saf: işaretlemeyi çağıran yapar.
 */
export function uyumsuzBolge(plan: PlanKatmani, tiles: [number, number][], zone: number, zones: Uint8Array): number {
  for (const [i, j] of tiles) {
    if (i < 0 || j < 0 || i >= plan.size || j >= plan.size) continue;
    const k = j * plan.size + i, no = plan.kare[k];
    if (!no || zones[k] !== zone) continue;
    const b = plan.bolge(no);
    if (b?.hazir && !b.uyum && PLAN_UYUM[b.hazir].istemez.includes(zone as 1 | 2 | 3)) return no;
  }
  return 0;
}
