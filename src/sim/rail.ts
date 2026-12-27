import { RAY, RAYLAR, type RayTuru } from '../data/raylar';
import { SEFER } from '../data/sefer';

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
  /** Garların istasyon kareleri (SORULAR 241); değişmedikçe aynı dizi. */
  readonly garKareler?: readonly number[];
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
  /** route içinde gar olan sıralar (tren buradan çıkar, uzun durur). */
  garIdx: number[];
  /** route'un başı ve sonu harita dışına açılıyor mu. */
  dis: [boolean, boolean];
  /** route içinde kalkış aralığını tutan duraklar: gar, yoksa iki uç. */
  tutIdx: number[];
  /** Gardan, uçtan ya da kenardan iki kalkış arası (sn); 0: aralık tutulmaz. */
  aralik: number;
  /** Yer ve yöne göre son kalkış anı. */
  kalkis: Map<string, number>;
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
  /** Sefere çıkmadı ya da harita dışında: çizilmez, ilerlemez; `wait` bitince sefere başlar. */
  gizli?: boolean;
  /** Dışarıdan gelen, henüz inmemiş konuklar. */
  konuk?: number;
  /** Aralığı tutan durağın sırası (gar ya da son durak); kalkarken önceki trene bakar. */
  tut?: number;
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
  private seenGar: readonly number[] | undefined;
  private nextId = 1;
  private saat = 0;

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
    const gar = SEFER.acik ? this.w.garKareler : undefined;
    if (this.seen === this.w.version.rails && this.seenGar === gar) { this.gecitTazele(); return; }
    this.seenGar = gar;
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
      const line: RailLine = { kind, tiles, stations, route: [], stopIdx: [], crossIdx: [], garIdx: [], dis: [false, false], tutIdx: [], aralik: 0, kalkis: new Map() };
      const uclar = kind === 1 && SEFER.acik && stations.length ? tiles.filter((k) => this.disUc(k)) : [];
      const route = this.enIyiYol(kind, stations, uclar);
      if (route) {
        line.route = route;
        line.dis = [uclar.includes(route[0]), uclar.includes(route[route.length - 1])];
        route.forEach((k, n) => {
          if (this.isStop(k, kind)) line.stopIdx.push(n);
          if (kind === 1 && this.seenGar?.includes(k)) line.garIdx.push(n);
        });
      }
      this.gecitBul(line);
      this.lines.push(line);
    }
    }
  }

  /** Harita kenarında, dışarıya doğru biten tren rayı (kenar boyunca giden ray sayılmaz). */
  disUc(k: number): boolean {
    const N = this.w.size, i = k % N, j = (k - i) / N, m = this.mask(k, 1);
    return (j === 0 && m === 1) || (i === 0 && m === 2) || (j === N - 1 && m === 4) || (i === N - 1 && m === 8);
  }

  /** Şehir dışına çalışan tren hattı var mı. */
  get disBagli(): boolean {
    return this.activeLines.some((l) => l.dis[0] || l.dis[1]);
  }

  /**
   * Hattın yolu: en uzak iki istasyon arası; ray harita dışına çıkıyorsa kenardan en uzak istasyona ya da öbür kenara.
   * En çok istasyona uğrayan seçilir (dışarı bağlanınca hiçbir durak trensiz kalmasın), eşitse dışarı çıkanı, sonra uzunu.
   */
  private enIyiYol(kind: number, stations: number[], uclar: number[]): number[] | null {
    let best: number[] | null = null, puan = -1;
    const N2 = this.w.size * this.w.size, uc = new Set(uclar);
    const dene = (a: number, hedef: number[]) => {
      if (!hedef.length) return;
      const { k: b, prev } = this.farthest(a, kind, hedef), route: number[] = [];
      if (a === b) return;
      for (let k = b; k !== -1; k = prev.get(k)!) route.push(k);
      const p = ((route.filter((k) => this.isStop(k, kind)).length * 3 + (uc.has(a) ? 1 : 0) + (uc.has(b) ? 1 : 0)) * N2) + route.length;
      if (p > puan) { puan = p; best = route; }
    };
    if (stations.length >= 2) dene(this.farthest(stations[0], kind, stations).k, stations);
    for (const u of uclar) { dene(u, stations); dene(u, uclar.filter((x) => x !== u)); }
    return best;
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
      // SORULAR 241: gar (yoksa şehir dışı) ilk çıkış yeri; ötekiler aralıklı olarak aynı yerden çıkar
      const cikis = l.garIdx.length ? l.garIdx : l.dis[0] || l.dis[1] ? [0, L].filter((x) => l.dis[x ? 1 : 0]) : [];
      if (cikis.length) {
        // Hepsi aynı yerden, eşit aralıkla: farklı yerlerden çıksalar yolda üst üste binerler
        const s = cikis[0], dir = s === L ? -1 : 1;
        l.aralik = this.turSuresi(l) / n;
        l.tutIdx = l.garIdx;
        for (let m = 0; m < n; m++) this.trains.push({ id: this.nextId++, line: li, kind: l.kind, s, ps: s, dir, wait: 0.5 + m * l.aralik, gizli: true });
        return;
      }
      if (SEFER.acik && SEFER.aralikHep) {
        // SORULAR 243: gidiş dönüş turuna eşit yayılır, aralığı iki uçtaki durak tutar
        l.aralik = this.turSuresi(l) / n;
        l.tutIdx = [0, L];
        for (let m = 0; m < n; m++) {
          const x = (2 * L * m) / n, s = x < L ? x : 2 * L - x;
          this.trains.push({ id: this.nextId++, line: li, kind: l.kind, s, ps: s, dir: x < L ? 1 : -1, wait: def.durak * 0.5 });
        }
        return;
      }
      for (let m = 0; m < n; m++) {
        // İstasyondan başlasın: en yakın istasyon sırasına otur
        const want = (L * m) / n;
        const s = l.stopIdx.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a), l.stopIdx[0]);
        this.trains.push({ id: this.nextId++, line: li, kind: l.kind, s, ps: s, dir: m % 2 === 0 ? 1 : -1, wait: def.durak * (m + 1) * 0.5 });
      }
    });
  }

  /** Trenin gidip gelip aynı yere dönme süresi (sn), beklemeler ve harita dışı dahil. */
  private turSuresi(l: RailLine): number {
    const def = RAYLAR[l.kind], L = l.route.length - 1, boy = (def.vagon - 1) * RAY.vagonBoy;
    let sn = (2 * L) / def.hiz;
    for (const n of l.stopIdx) sn += (l.garIdx.includes(n) ? SEFER.garBekle : def.durak) * (n === 0 || n === L ? 1 : 2);
    for (const d of l.dis) sn += d ? SEFER.disarida + (boy + 1) / def.hiz : -boy / def.hiz;
    return sn;
  }

  /**
   * Gardan (son duraktan, harita kenarından) bu yöne kalkabilir mi: önceki tren yeni kalktıysa bekler.
   * Hemzemin geçitte takılan trenlere arkadakiler yetişir; aralık burada yeniden açılır.
   */
  private kalkabilir(l: RailLine, s: number, dir: number): boolean {
    if (!l.aralik) return true;
    const a = `${s}:${dir}`, son = l.kalkis.get(a);
    if (son !== undefined && this.saat - son < l.aralik * SEFER.aralikPay) return false;
    l.kalkis.set(a, this.saat);
    return true;
  }

  /**
   * dt saniye ilerlet. carOn(k): o yol karesinde araç var mı (tren hemzemin geçitte araç varken girmez).
   */
  step(dt: number, carOn: (k: number) => boolean): void {
    this.refresh();
    this.saat += dt;
    this.yanasan.length = 0;
    for (const t of this.trains) {
      t.ps = t.s;
      const l = this.lines[t.line], def = RAYLAR[t.kind], L = l.route.length - 1;
      if (L <= 0) continue;
      if (t.wait > 0) { t.wait -= dt; continue; }
      if (t.gizli) { this.sefereBasla(t, l); continue; }
      if (t.tut !== undefined) {
        if (!this.kalkabilir(l, t.tut, t.dir)) continue;
        t.tut = undefined;
      }
      t.durak = undefined;
      let ds = def.hiz * dt;
      // Geçitte araç kaldıysa geçide girmeden dur
      for (const c of l.crossIdx) {
        const ahead = (c - t.s) * t.dir;
        if (ahead > 0 && ahead <= RAY.guvenli + ds && carOn(l.route[c])) ds = Math.max(0, Math.min(ds, ahead - RAY.guvenli));
      }
      let s = t.s + t.dir * ds;
      // Önündeki ilk istasyonda dur
      // Pay: adımlar toplanınca durağa 1e-7 kala gelinir; payı yoksa durmadan geçer (SORULAR 244)
      for (const n of t.dir > 0 ? l.stopIdx : [...l.stopIdx].reverse()) {
        if ((n - t.s) * t.dir > 1e-6 && (s - n) * t.dir >= -1e-6) { s = n; t.wait = l.garIdx.includes(n) ? SEFER.garBekle : def.durak; t.durak = l.route[n]; t.tut = l.tutIdx.includes(n) ? n : undefined; this.yanasan.push({ t, k: t.durak }); break; }
      }
      // Uçta geri döner: gövde yerinde kalır, baş öbür uca geçer (iki başlı tren)
      const boy = (def.vagon - 1) * RAY.vagonBoy;
      // Harita dışına: son vagon da çıkınca kaybolur, bir süre sonra geri gelir
      if (l.dis[t.dir > 0 ? 1 : 0]) {
        if (t.dir > 0 ? s > L + boy + 0.5 : s < -boy - 0.5) { t.gizli = true; t.wait = SEFER.disarida; t.konuk = 0; s = t.ps = t.dir > 0 ? L : 0; t.dir = t.dir > 0 ? -1 : 1; }
      } else if (t.dir > 0 ? s < L : s > 0) { /* yolda */ }
      else if (s <= 0) { s = this.ilerle(l, 0, 1, boy); t.dir = 1; t.ps = s; }
      else if (s >= L) { s = this.ilerle(l, L, -1, boy); t.dir = -1; t.ps = s; }
      t.s = s;
    }
    this.updateBarriers();
  }

  /** Gardan kalkış ya da şehir dışından giriş. */
  private sefereBasla(t: Train, l: RailLine): void {
    const gardan = l.garIdx.includes(t.s) && !t.konuk && t.konuk !== 0;
    if (!gardan && !this.kalkabilir(l, t.s, t.dir)) return;
    t.gizli = false;
    if (gardan) {
      t.wait = SEFER.garBekle / 2; t.durak = l.route[t.s]; t.tut = t.s;
      this.yanasan.push({ t, k: t.durak });
      return;
    }
    t.s = t.ps = t.dir > 0 ? -0.5 : l.route.length - 0.5;
    t.konuk = SEFER.konuk;
  }

  /** Bu trenin, harita dışına çıkmadan önce uğrayacağı duraklar; hat dışarı çıkmıyorsa hepsi (undefined). */
  ulasir(t: Train): { duraklar: Set<number>; dis: boolean } | undefined {
    const l = this.lines[t.line];
    if (!l || (!l.dis[0] && !l.dis[1])) return undefined;
    const dis = l.dis[t.dir > 0 ? 1 : 0], n = l.stopIdx.filter((x) => !dis || (x - t.s) * t.dir > 0);
    // Öbür uçta dönüp geçtiği duraklara yine uğrar
    return { duraklar: new Set(n.map((x) => l.route[x])), dis };
  }

  /** Bu istasyondan şehir dışına trenle gidilir mi. */
  disDurak(k: number): boolean {
    return this.activeLines.some((l) => (l.dis[0] || l.dis[1]) && l.stopIdx.some((n) => l.route[n] === k));
  }

  /** Baştan `back` kare gerideki yer. Harita dışına açılan uçta sıra 0'ın altına ya da son sıranın üstüne taşar. */
  private yer(t: Train, back: number, alpha: number): number {
    const l = this.lines[t.line], L = l.route.length - 1, h = t.ps + (t.s - t.ps) * alpha;
    const cik = t.dir > 0 ? h - L : -h; // baş ucu ne kadar geçti
    if (l.dis[t.dir > 0 ? 1 : 0] && cik > 0) return back <= cik ? h - t.dir * back : this.ilerle(l, t.dir > 0 ? L : 0, t.dir > 0 ? -1 : 1, back - cik);
    const gel = t.dir > 0 ? h : L - h; // girdiği uçtan ne kadar ilerledi
    if (l.dis[t.dir > 0 ? 0 : 1] && back > gel) return h - t.dir * back;
    return this.ilerle(l, Math.max(0, Math.min(L, h)), t.dir > 0 ? -1 : 1, back);
  }

  /** Tren ya da vagon görünmüyor mu (seferde değil, harita dışında). */
  gizliMi(t: Train, back: number, alpha: number): boolean {
    if (t.gizli) return true;
    const s = this.yer(t, back, alpha), L = this.lines[t.line].route.length - 1;
    return s < -0.45 || s > L + 0.45;
  }

  /** Tren (başı bariyerOnce önünde, kuyruğu bariyerSonra arkada) geçidin üstündeyse bariyer iner. */
  private updateBarriers(): void {
    this.closed.clear();
    for (const t of this.trains) {
      if (t.gizli) continue;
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
    const s = this.yer(t, back, alpha);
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
    const n = Math.max(0, Math.min(L, Math.round(s))), u = s - n, [cx, cz] = at(n), o = u >= 0 && n < L ? at(n + 1) : n > 0 ? at(n - 1) : at(Math.min(L, n + 1));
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
