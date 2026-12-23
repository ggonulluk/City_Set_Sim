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
  readonly version: { rails: number };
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
    if (this.seen === this.w.version.rails) return;
    this.seen = this.w.version.rails;
    this.buildLines();
    this.placeTrains();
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
          if (kind === 1 && this.w.roads[k] && this.w.junctions[k] !== 3) line.crossIdx.push(n); // üst geçitte bariyer yok
        });
      }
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
      const len = Math.min(L, (def.vagon - 1) * RAY.vagonBoy);
      if (s <= 0) { s = len; t.dir = 1; t.ps = s; }
      else if (s >= L) { s = L - len; t.dir = -1; t.ps = s; }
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
   * Dönüş [x, z, dx, dz] kare merkezleri arasında doğrusal.
   */
  pose(t: Train, back: number, alpha: number): [number, number, number, number] {
    const l = this.lines[t.line], N = this.w.size, L = l.route.length - 1;
    const head = t.ps + (t.s - t.ps) * alpha;
    const s = Math.max(0, Math.min(L, head - t.dir * back));
    // En yakın düğüm n ve ondan sapma u (-0.5..0.5). Dönen düğümde yol çeyrek yay (Not 36).
    const n = Math.round(s), u = s - n;
    const at = (m: number) => { const k = l.route[m]; return [k % N, Math.floor(k / N)]; };
    const [cx, cz] = at(n);
    const inD = n > 0 ? at(n - 1) : null, outD = n < L ? at(n + 1) : null;
    const di = inD ? [cx - inD[0], cz - inD[1]] : null, dout = outD ? [outD[0] - cx, outD[1] - cz] : null;
    if (di && dout && (di[0] !== dout[0] || di[1] !== dout[1]) && (di[0] !== -dout[0] || di[1] !== -dout[1])) {
      // Yay merkezi: giriş kenarı ortası + çıkış yönü × 0.5. v0 başlangıç, v1 bitiş vektörü (dik, boyu 0.5).
      const ox = cx + 0.5 + (dout[0] - di[0]) * 0.5, oz = cz + 0.5 + (dout[1] - di[1]) * 0.5;
      const v0x = -dout[0] * 0.5, v0z = -dout[1] * 0.5, v1x = di[0] * 0.5, v1z = di[1] * 0.5;
      const a = (u + 0.5) * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a);
      return [ox + v0x * c + v1x * sn, oz + v0z * c + v1z * sn, (-v0x * sn + v1x * c) * t.dir, (-v0z * sn + v1z * c) * t.dir];
    }
    const d = (u >= 0 ? dout : di) ?? dout ?? di ?? [1, 0];
    return [cx + 0.5 + d[0] * u, cz + 0.5 + d[1] * u, d[0] * t.dir, d[1] * t.dir];
  }
}
