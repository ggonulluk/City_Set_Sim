import { RAY, RAYLAR, type RayTuru } from '../data/raylar';

/** Raylı ağın dünyadan okuduğu kadarı. */
export interface RailWorld {
  readonly size: number;
  /** Yer üstü raylar: 0 yok, 1 tren, 2 tramvay. */
  readonly rails: Uint8Array;
  /** Yer üstü istasyon ve duraklar (1). */
  readonly stops: Uint8Array;
  /** Yer altı katmanı: metro tüneli ve istasyonu (1). Yer üstüyle çakışmaz. */
  readonly metro: Uint8Array;
  readonly metroStops: Uint8Array;
  readonly roads: Uint8Array;
  /** Kavşak düzeni; 3 (katlı) hemzemin geçitte yol rayın üstünden geçer. */
  readonly junctions: Uint8Array;
  readonly version: { rails: number; roads: number };
}

/** Hat: aynı türden bitişik raylar. Tren iki uçtaki istasyon arasında gidip gelir. */
export interface RailLine {
  kind: RayTuru;
  /** Hattın bütün kareleri. */
  tiles: number[];
  /** Hattaki bütün istasyonlar. */
  stations: number[];
  /** Trenin izlediği kare dizisi (en uzaktaki iki istasyon arası). En az iki istasyon yoksa boş. */
  route: number[];
  /** route içinde istasyon olan sıralar. */
  stopIdx: number[];
  /** route içinde hemzemin geçit (ray + yol) olan sıralar. */
  crossIdx: number[];
}

export interface Train {
  id: number;
  line: number;
  kind: RayTuru;
  /** route boyunca konum (sıra, ondalıklı) ve bir önceki tikteki konum (görüntü yumuşatması). */
  s: number;
  ps: number;
  dir: 1 | -1;
  /** İstasyonda kalan bekleme (sn). */
  wait: number;
  /** Şu an durduğu istasyon karesi (yolcu inip biner). */
  durak?: number;
}

/** DIRS ile aynı sıra: 0 güney (j+1), 1 doğu (i+1), 2 kuzey, 3 batı. */
const DI = [0, 1, 0, -1], DJ = [1, 0, -1, 0];
/** Dik iki kolu olan maskeler. */
const KOSE = new Set([0b0011, 0b0110, 0b1100, 0b1001]);

/**
 * Raylı ağ: hatları bulur, trenleri yürütür, hemzemin geçit bariyerlerini yönetir.
 * Saf simülasyon; yalnızca dünyanın dizilerini okur.
 */
export class RailNet {
  lines: RailLine[] = [];
  trains: Train[] = [];
  /** Son adımda istasyona giren trenler. */
  yanasan: { t: Train; k: number }[] = [];
  /** Bariyeri inmiş hemzemin geçitler. */
  private closed = new Set<number>();
  private seen = -1;
  private seenYol = -1;
  private nextId = 1;

  constructor(private w: RailWorld) {}

  /** Bu karede bu türden ray var mı. */
  has(k: number, kind: number): boolean {
    return kind === 3 ? this.w.metro[k] !== 0 : this.w.rails[k] === kind;
  }

  isStop(k: number, kind: number): boolean {
    return (kind === 3 ? this.w.metroStops[k] : this.w.stops[k]) !== 0;
  }

  /** Aynı türden raya bağlı yönler (bit d = DIRS[d]). kind verilmezse yer üstü ray. */
  mask(k: number, kind: number = this.w.rails[k]): number {
    if (!kind || !this.has(k, kind)) return 0;
    const N = this.w.size, i = k % N, j = (k - i) / N;
    let m = 0;
    for (let d = 0; d < 4; d++) {
      const x = i + DI[d], y = j + DJ[d];
      if (x >= 0 && y >= 0 && x < N && y < N && this.has(y * N + x, kind)) m |= 1 << d;
    }
    return m;
  }

  /** Bariyer inik mi (araç ve yaya girmez). */
  closedCrossing(k: number): boolean {
    return this.closed.has(k);
  }

  /** Çalışan hatlar (en az iki istasyonlu). */
  get activeLines(): RailLine[] {
    this.refresh();
    return this.lines.filter((l) => l.route.length > 0);
  }

  refresh(): void {
    if (this.seen === this.w.version.rails) { this.gecitTazele(); return; }
    this.seen = this.w.version.rails;
    this.seenYol = this.w.version.roads;
    this.buildLines();
    this.placeTrains();
  }

  /** Hattın hemzemin geçitleri; üst geçitte bariyer yok. */
  private gecitBul(l: RailLine): void {
    l.crossIdx = [];
    if (l.kind === 1) l.route.forEach((k, n) => { if (this.w.roads[k] && this.w.junctions[k] !== 3) l.crossIdx.push(n); });
  }

  /** Raydan sonra yapılan (ya da kaldırılan) yol geçidi değiştirir; trenler yerinde kalır (SORULAR 242). */
  private gecitTazele(): void {
    if (this.seenYol === this.w.version.roads) return;
    this.seenYol = this.w.version.roads;
    for (const l of this.lines) this.gecitBul(l);
  }

  private buildLines(): void {
    const N = this.w.size;
    this.lines = [];
    for (const kind of [1, 2, 3] as RayTuru[]) {
    const seen = new Uint8Array(N * N);
    for (let k0 = 0; k0 < N * N; k0++) {
      if (!this.has(k0, kind) || seen[k0]) continue;
      const tiles: number[] = [];
      const q = [k0];
      seen[k0] = 1;
      while (q.length) {
        const k = q.pop()!;
        tiles.push(k);
        const m = this.mask(k, kind), i = k % N, j = (k - i) / N;
        for (let d = 0; d < 4; d++) {
          if (!(m & (1 << d))) continue;
          const n = (j + DJ[d]) * N + i + DI[d];
          if (!seen[n]) { seen[n] = 1; q.push(n); }
        }
      }
      tiles.sort((a, b) => a - b);
      const stations = tiles.filter((k) => this.isStop(k, kind));
      const line: RailLine = { kind, tiles, stations, route: [], stopIdx: [], crossIdx: [] };
      if (stations.length >= 2) {
        // En uzak iki istasyon: birinden en uzağı bul, ondan da en uzağı
        const a = this.farthest(stations[0], kind, stations).k;
        const { k: b, prev } = this.farthest(a, kind, stations);
        const route: number[] = [];
        for (let k = b; k !== -1; k = prev.get(k)!) route.push(k);
        line.route = route;
        route.forEach((k, n) => {
          if (this.isStop(k, kind)) line.stopIdx.push(n);
        });
      }
      this.gecitBul(line);
      this.lines.push(line);
    }
    }
  }

  /** Genişlik öncelikli arama: from'dan en uzak istasyon ve geri izleme tablosu. */
  private farthest(from: number, kind: number, stations: number[]): { k: number; prev: Map<number, number> } {
    const N = this.w.size;
    const prev = new Map<number, number>([[from, -1]]);
    const dist = new Map<number, number>([[from, 0]]);
    const q = [from];
    for (let h = 0; h < q.length; h++) {
      const k = q[h], m = this.mask(k, kind), i = k % N, j = (k - i) / N;
      for (let d = 0; d < 4; d++) {
        if (!(m & (1 << d))) continue;
        const n = (j + DJ[d]) * N + i + DI[d];
        if (prev.has(n)) continue;
        prev.set(n, k);
        dist.set(n, dist.get(k)! + 1);
        q.push(n);
      }
    }
    let best = from, bd = -1;
    for (const s of stations) { const d = dist.get(s) ?? -1; if (d > bd) { bd = d; best = s; } }
    return { k: best, prev };
  }

  /** Hat değişince trenler yeniden dizilir: hat boyunca eşit aralıklı, karşılıklı yönlerde. */
  private placeTrains(): void {
    this.trains = [];
    this.yanasan.length = 0;
    this.lines.forEach((l, li) => {
      if (!l.route.length) return;
      const def = RAYLAR[l.kind], L = l.route.length - 1;
      const n = Math.max(1, Math.min(RAY.azamiTren, Math.round(l.route.length / def.trenBasina)));
      for (let m = 0; m < n; m++) {
        // İstasyondan başlasın: en yakın istasyon sırasına otur
        const want = (L * m) / n;
        const s = l.stopIdx.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a), l.stopIdx[0]);
        this.trains.push({ id: this.nextId++, line: li, kind: l.kind, s, ps: s, dir: m % 2 === 0 ? 1 : -1, wait: def.durak * (m + 1) * 0.5 });
      }
    });
  }

  /**
   * dt saniye ilerlet. carOn(k): o yol karesinde araç var mı (tren hemzemin geçitte araç varken girmez).
   */
  step(dt: number, carOn: (k: number) => boolean): void {
    this.refresh();
    this.yanasan.length = 0;
    for (const t of this.trains) {
      t.ps = t.s;
      const l = this.lines[t.line], def = RAYLAR[t.kind], L = l.route.length - 1;
      if (L <= 0) continue;
      if (t.wait > 0) { t.wait -= dt; continue; }
      t.durak = undefined;
      let ds = def.hiz * dt;
      // Geçitte araç kaldıysa geçide girmeden dur
      for (const c of l.crossIdx) {
        const ahead = (c - t.s) * t.dir;
        if (ahead > 0 && ahead <= RAY.guvenli + ds && carOn(l.route[c])) ds = Math.max(0, Math.min(ds, ahead - RAY.guvenli));
      }
      let s = t.s + t.dir * ds;
      // Önündeki ilk istasyonda dur
      for (const n of t.dir > 0 ? l.stopIdx : [...l.stopIdx].reverse()) {
        if ((n - t.s) * t.dir > 1e-6 && (s - n) * t.dir >= 0) { s = n; t.wait = def.durak; t.durak = l.route[n]; this.yanasan.push({ t, k: t.durak }); break; }
      }
      // Uçta geri döner: gövde yerinde kalır, baş öbür uca geçer (iki başlı tren)
      const boy = (def.vagon - 1) * RAY.vagonBoy;
      if (s <= 0) { s = this.ilerle(l, 0, 1, boy); t.dir = 1; t.ps = s; }
      else if (s >= L) { s = this.ilerle(l, L, -1, boy); t.dir = -1; t.ps = s; }
      t.s = s;
    }
    this.updateBarriers();
  }

  /** Tren (başı bariyerOnce önünde, kuyruğu bariyerSonra arkada) geçidin üstündeyse bariyer iner. */
  private updateBarriers(): void {
    this.closed.clear();
    for (const t of this.trains) {
      const l = this.lines[t.line];
      if (!l.crossIdx.length) continue;
      const len = (RAYLAR[t.kind].vagon - 1) * RAY.vagonBoy;
      for (const c of l.crossIdx) {
        const ahead = (c - t.s) * t.dir;
        if (ahead <= RAY.bariyerOnce && ahead >= -(len + RAY.bariyerSonra)) this.closed.add(l.route[c]);
      }
    }
  }

  /**
   * Trenin (ya da arkadan `back` kare gerideki vagonun) konumu ve yönü. alpha: tikler arası yumuşatma.
   * Dönüş [x, z, dx, dz]; düzde kare merkezleri arasında doğrusal, dönüşte çeyrek yay.
   */
  pose(t: Train, back: number, alpha: number): [number, number, number, number] {
    const l = this.lines[t.line], N = this.w.size, L = l.route.length - 1;
    const head = t.ps + (t.s - t.ps) * alpha;
    const s = this.ilerle(l, Math.max(0, Math.min(L, head)), t.dir > 0 ? -1 : 1, back);
    const at = (m: number) => { const k = l.route[m]; return [k % N, Math.floor(k / N)]; };
    // Dönen düğümün yayı komşu düz karelere de yayılabilir (Not 36)
    const c = this.yayda(l, s);
    if (c) {
      const { n, r } = c, [cx, cz] = at(n), a0 = at(n - 1), b0 = at(n + 1);
      const di = [cx - a0[0], cz - a0[1]], dout = [b0[0] - cx, b0[1] - cz];
      // Yay merkezi köşeden iki yöne r kadar içeride. v0 başlangıç, v1 bitiş vektörü (dik, boyu r).
      const ox = cx + 0.5 + (dout[0] - di[0]) * r, oz = cz + 0.5 + (dout[1] - di[1]) * r;
      const v0x = -dout[0] * r, v0z = -dout[1] * r, v1x = di[0] * r, v1z = di[1] * r;
      const a = ((s - n + r) / (2 * r)) * Math.PI / 2, co = Math.cos(a), sn = Math.sin(a);
      return [ox + v0x * co + v1x * sn, oz + v0z * co + v1z * sn, (-v0x * sn + v1x * co) / r * t.dir, (-v0z * sn + v1z * co) / r * t.dir];
    }
    const n = Math.round(s), u = s - n, [cx, cz] = at(n), o = u >= 0 && n < L ? at(n + 1) : n > 0 ? at(n - 1) : at(Math.min(L, n + 1));
    const y = u >= 0 && n < L ? 1 : n > 0 ? -1 : 1, d = L > 0 ? [(o[0] - cx) * y, (o[1] - cz) * y] : [1, 0];
    return [cx + 0.5 + d[0] * u, cz + 0.5 + d[1] * u, d[0] * t.dir, d[1] * t.dir];
  }

  /** Hattın n. karesinde dönüş varsa yayın yarıçapı, yoksa 0. */
  private yay(l: RailLine, n: number): number {
    if (n <= 0 || n >= l.route.length - 1 || l.route[n + 1] - l.route[n] === l.route[n] - l.route[n - 1]) return 0;
    return this.donus(l.route[n], l.kind) || RAY.darYay;
  }

  /** s hangi dönüşün yayında (yaylar üst üste binmez). */
  private yayda(l: RailLine, s: number): { n: number; r: number } | null {
    const o = Math.round(s);
    for (const n of [o, o - 1, o + 1]) { const r = this.yay(l, n); if (r && Math.abs(s - n) <= r) return { n, r }; }
    return null;
  }

  /**
   * s'den yon'e doğru gerçek uzunluğu b olan yolun sonu (sıra olarak). Yay, köşeden geçen kırık çizgiden kısadır:
   * vagonlar sıra farkıyla dizilseydi dönüşte iç içe girerdi.
   */
  ilerle(l: RailLine, s: number, yon: 1 | -1, b: number): number {
    const L = l.route.length - 1, Q = Math.PI / 4, E = 1e-9;
    let p = s;
    while (b > E && p >= 0 && p <= L) {
      let ic = 0, son = 0, once = b;
      for (let n = Math.floor(p) - 1; n <= Math.ceil(p) + 1; n++) {
        const r = this.yay(l, n);
        if (!r) continue;
        const u = (p - n) * yon;
        if (u >= -r - E && u < r - E) { ic = (r - u) * Q; son = n + yon * r; } else if (u < -r) once = Math.min(once, -r - u);
      }
      if (ic) { if (ic >= b) { p += (yon * b) / Q; break; } b -= ic; p = son; }
      else { once = Math.min(once, 0.5); p += yon * once; b -= once; }
    }
    return Math.max(0, Math.min(L, p));
  }

  /** Dönüşün yanındaki kare yaya katılabilir mi: iki yana giden düz ray; istasyon, geçit ve makas değil. */
  private duzRay(k: number, d: number, kind: number): boolean {
    return this.mask(k, kind) === (d % 2 ? 0b1010 : 0b0101) && !this.isStop(k, kind) && (kind === 3 || !this.w.roads[k]);
  }

  /** İki yanı da düz raya açılan dönüş (tramvay sokağı izler, hep dar döner). */
  private genisDonus(k: number, kind: number): boolean {
    const m = this.mask(k, kind), N = this.w.size;
    if (kind === 2 || !KOSE.has(m) || this.isStop(k, kind) || (kind !== 3 && this.w.roads[k])) return false;
    for (let d = 0; d < 4; d++) if (m & (1 << d) && !this.duzRay(k + DJ[d] * N + DI[d], d, kind)) return false;
    return true;
  }

  /** Bu karede dönen rayın yay yarıçapı (Not 36); dönmüyorsa, istasyonsa ya da makassa 0. Görüntü ve tren aynı yayı kullanır. */
  donus(k: number, kind: number = this.w.rails[k]): number {
    const m = this.mask(k, kind), N = this.w.size;
    if (!KOSE.has(m) || this.isStop(k, kind)) return 0;
    if (!this.genisDonus(k, kind)) return RAY.darYay;
    for (let d = 0; d < 4; d++) if (m & (1 << d) && this.genisDonus(k + 2 * (DJ[d] * N + DI[d]), kind)) return RAY.yakinYay;
    return RAY.genisYay;
  }

  /** Düz karenin d kolu ortadan ne kadar sonra başlar: komşu dönüşün yayı kapladıysa (0.5: hiç çizilmez). */
  kolBasi(k: number, d: number, kind: number = this.w.rails[k]): number {
    const m = this.mask(k, kind), N = this.w.size, e = (d + 2) % 4;
    if (m & (1 << d) && this.genisDonus(k + DJ[d] * N + DI[d], kind)) return 0.5;
    const o = k + DJ[e] * N + DI[e];
    return m & (1 << e) && this.genisDonus(o, kind) ? this.donus(o, kind) - 1 : 0;
  }
}
