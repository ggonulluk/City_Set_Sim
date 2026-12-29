import { HAZIRLIK, HAZIRLIK_METIN, SUS_SIRASI, TOPLAN, TOPLAN_METIN, TOPLANMA } from '../data/suslar';
import { hash2 } from './rng';
import { MAX_BUILD_SLOPE, Tile, tileSlope } from './terrain';
import type { Traffic, Walker } from './traffic';
import type { World } from './world';
import { TICKS_PER_HOUR, TICKS_PER_SECOND, Zone } from './world';

/** Afet toplanma alanı (SORULAR 270): tabelanın çevresindeki açık yer ve oraya yürüyebilen evler. */
const NO = SUS_SIRASI.indexOf('toplanma') + 1;
const YON = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

export interface ToplanmaAlani {
  /** İnsanların durabileceği, tabelaya bitişik açık kareler (tabelanın karesi dahil). */
  kareler: number[];
  /** Kaç kişi sığar. */
  kisi: number;
  /** Yürüyerek gelebilen evler, yakından uzağa (bina anahtarı: sol üst kare). */
  evler: number[];
  /** Kaldırımın alana değen köşeleri (yaya düğümü → girilen açık kare). */
  kapilar: Map<number, number>;
  /** Eksik olan: önce yer, sonra ev. */
  eksik: 'dar' | 'evYok' | null;
}

export const toplanmaMi = (w: World, k: number): boolean => w.decor[k] === NO;

/** Açık yer: düz, kuru, boş toprak; meydan taşı, patika ve park da olur. Bina dibi değil, bölge değil (yarın bina çıkar). */
export function acikYer(w: World, i: number, j: number): boolean {
  if (!w.inBounds(i, j)) return false;
  const k = w.idx(i, j), b = w.buildingAt(i, j);
  if (w.terrain.tiles[k] === Tile.Water || tileSlope(w.terrain, i, j) > MAX_BUILD_SLOPE) return false;
  if (w.roads[k] || w.rails[k] || w.zones[k] || w.agacVar(k) || w.isStream(i, j)) return false;
  return b ? b.service === 'park' : !w.decor[k] || w.decor[k] === NO;
}

/** Tabelanın alanı. `k` karesinde henüz tabela yoksa da hesaplanır (kurmadan önce bakmak için). */
export function toplanmaAlani(w: World, k: number): ToplanmaAlani {
  const N = w.size, ti = k % N, tj = Math.floor(k / N), R = TOPLANMA.yaricap;
  const kareler = [k], gor = new Set(kareler);
  for (let q = 0; q < kareler.length; q++) for (const [di, dj] of YON) {
    const i = kareler[q] % N + di, j = Math.floor(kareler[q] / N) + dj, n = j * N + i;
    if (Math.abs(i - ti) > R || Math.abs(j - tj) > R || gor.has(n) || !acikYer(w, i, j)) continue;
    gor.add(n); kareler.push(n);
  }
  // Alandan başlayıp kaldırım ve patika boyunca geriye: hangi evler yürüyerek gelebilir
  const uzak = new Map<number, number>(), sira: number[] = [];
  const ekle = (i: number, j: number, u: number) => {
    if (!w.inBounds(i, j)) return;
    const n = w.idx(i, j);
    if (u > TOPLANMA.yol || uzak.has(n) || !w.traffic.yurunur(n)) return;
    uzak.set(n, u); sira.push(n);
  };
  for (const n of kareler) for (const [di, dj] of [[0, 0], ...YON]) ekle(n % N + di, Math.floor(n / N) + dj, 1);
  for (let q = 0; q < sira.length; q++) for (const [di, dj] of YON) ekle(sira[q] % N + di, Math.floor(sira[q] / N) + dj, uzak.get(sira[q])! + 1);
  const yakin: [number, number][] = [];
  for (const [key, b] of w.buildings) if (b.zone === Zone.Residential) { const u = uzak.get(w.walkAccess(b)); if (u !== undefined) yakin.push([u, key]); }
  const evler = yakin.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[1]), kapilar = new Map<number, number>();
  for (const n of kareler) {
    if (n === k) continue;
    if (w.traffic.yurunur(n)) for (let q = 0; q < 4; q++) kapilar.set(n * 4 + q, n);
    // Yoldan girilirken yalnızca alana bakan kaldırımın köşeleri (karşı kaldırımdan yola dalınmasın)
    else YON.forEach(([di, dj], y) => {
      const i = n % N - di, j = Math.floor(n / N) - dj;
      if (w.inBounds(i, j) && !gor.has(w.idx(i, j)) && w.traffic.yurunur(w.idx(i, j))) for (const q of [[1, 3], [2, 3], [0, 2], [0, 1]][y]) if (!kapilar.has(w.idx(i, j) * 4 + q)) kapilar.set(w.idx(i, j) * 4 + q, n);
    });
  }
  return { kareler, kisi: Math.min(TOPLANMA.enCok, kareler.length * TOPLANMA.kareKisi), evler, kapilar, eksik: kareler.length < TOPLANMA.enAzKare ? 'dar' : evler.length ? null : 'evYok' };
}

/** Toplanma alanına yürüyebilen evlerin payı (0..1). */
export function hazirlikPay(w: World): number {
  const evler = new Set<number>();
  for (let k = 0; k < w.decor.length; k++) if (toplanmaMi(w, k)) { const a = toplanmaAlani(w, k); if (!a.eksik) for (const e of a.evler) evler.add(e); }
  if (!evler.size) return 0;
  let n = 0;
  for (const b of w.buildings.values()) if (b.zone === Zone.Residential) n++;
  return evler.size / n;
}

interface Aile { ev: number; tabela: number; kare: number; alan: ToplanmaAlani }

/** Sarsıntıdan sonra ya da tatbikatta ailelerin toplanıp dağılması. Kayda yazılmaz, dünyanın rastgele dizisi harcanmaz. */
export class Toplanma {
  /** Süren toplanma (yoksa null). `bit`: dağılma tiki; herkes varınca öne çekilir. */
  olay: { tabelalar: number[]; bas: number; bit: number; tatbikat: boolean; sira: Aile[]; haber: boolean; tamam: boolean } | null = null;
  private tatbikatGun = -1;
  /** İlk sarsıntıdan sonraki önerinin söyleneceği tik (-1: yok). */
  private oneri = -1;
  constructor(private w: World, private t: Traffic) {}

  /** Ayrı sayılır: günlük yayaların yerini almazlar. */
  sayi(): number { return this.t.walkers.reduce((n, p) => n + (p.toplan !== undefined ? 1 : 0), 0); }

  /** Kartın düğmesi. */
  tatbikat(k: number): 'basladi' | 'bugun' | 'mesgul' {
    const w = this.w;
    if (this.olay || w.suda || w.merkez || w.kalkis || w.events.shake > 0 || w.takvimOlay?.id === 'anma' || w.events.list.some((e) => e.tur === 'yangin')) return 'mesgul';
    if (this.tatbikatGun === w.day) return 'bugun';
    if (!this.kur([k], true, 0)) return 'mesgul';
    this.tatbikatGun = w.day;
    return 'basladi';
  }

  /** Hafif sarsıntı oldu: titreme geçince bütün uygun alanlara yürünür. */
  sarsinti(): boolean {
    const w = this.w;
    if (w.merkez) return false;
    if (HAZIRLIK.acik && TOPLANMA.acik && TOPLANMA.caglar.includes(w.cag as never)) {
      const pay = hazirlikPay(w);
      if (!w.sarsintiGordu) { if (!pay) this.oneri = w.tick + HAZIRLIK.oneri * TICKS_PER_SECOND; } // ilk sefer: yalnızca öneri
      else if (pay < 1 && w.events.yas !== 'kucuk') w.hazirlikBitis = w.tick + 24 * TICKS_PER_HOUR;
      w.sarsintiGordu = true;
    }
    if (this.olay) return false;
    const l: number[] = [];
    for (let k = 0; k < w.decor.length; k++) if (toplanmaMi(w, k)) l.push(k);
    return this.kur(l, false, TOPLAN.gecikme);
  }

  private kur(l: number[], tatbikat: boolean, gecikme: number): boolean {
    if (!TOPLAN.acik || !l.length) return false;
    const w = this.w, alanlar = l.map((k) => ({ k, a: toplanmaAlani(w, k) })).filter((x) => !x.a.eksik)
      .sort((x, y) => y.a.evler.length - x.a.evler.length || x.k - y.k).slice(0, TOPLAN.enCokAlan);
    if (!alanlar.length) return false;
    const pay = Math.floor(TOPLANMA.enCok / TOPLAN.aile / alanlar.length), kullanilan = new Set<number>(), dolu = new Set<number>(), sira: Aile[] = [];
    for (const { k, a } of alanlar) {
      const N = w.size, uz = (n: number) => Math.hypot(n % N - k % N, Math.floor(n / N) - Math.floor(k / N));
      const yer = a.kareler.filter((n) => n !== k && !dolu.has(n)).sort((x, y) => uz(x) - uz(y) || x - y).slice(0, pay);
      // Yakın evlerden: gereken sayının iki katı içinden dağınık seçim; ev azsa aynı evden ikinci aile çıkmaz
      const ev = a.evler.filter((e) => !kullanilan.has(e)).slice(0, yer.length * 2).sort((x, y) => hash2(x, w.tick, 270) - hash2(y, w.tick, 270));
      yer.slice(0, ev.length).forEach((kare, n) => { dolu.add(kare); kullanilan.add(ev[n]); sira.push({ ev: ev[n], tabela: k, kare, alan: a }); });
    }
    if (!sira.length) return false;
    const bas = w.tick + Math.round(gecikme * TICKS_PER_SECOND);
    this.olay = { tabelalar: alanlar.map((x) => x.k), bas, bit: bas + TOPLAN.enCok * TICKS_PER_SECOND, tatbikat, sira, haber: false, tamam: false };
    return true;
  }

  /** Her tik. */
  adimla(): void {
    const o = this.olay, w = this.w;
    if (this.oneri >= 0 && w.tick >= this.oneri) { this.oneri = -1; w.events.news.push({ text: HAZIRLIK_METIN.oneri, i: -1, j: -1, eylem: { arac: 'sus', sus: 'toplanma' } }); }
    if (!o || w.tick < o.bas) return;
    if (!o.haber) { o.haber = true; this.haber(o.tatbikat ? TOPLAN_METIN.tatbikat : TOPLAN_METIN.basladi, o.tabelalar[0]); }
    if (o.sira.length) { if ((w.tick - o.bas) % Math.round(TOPLAN.aileAra * TICKS_PER_SECOND) === 0) this.cikar(o.sira.shift()!); }
    else if (!o.tamam && this.t.walkers.every((p) => p.toplan === undefined || p.doner || (p.hal === 'toplan' && p.wait > 0))) {
      o.tamam = true;
      o.bit = Math.min(o.bit, w.tick + TOPLAN.bekle * TICKS_PER_SECOND);
    }
    if (w.tick < o.bit && o.tabelalar.some((k) => toplanmaMi(w, k))) return;
    this.olay = null;
    this.t.walkers = this.t.walkers.filter((p) => p.toplan === undefined || p.doner || this.don(p));
    this.haber(o.tatbikat ? TOPLAN_METIN.tatbikatBitti : TOPLAN_METIN.bitti, o.tabelalar[0]);
  }

  private haber(text: string, k: number): void { this.w.events.news.push({ text, i: k % this.w.size, j: Math.floor(k / this.w.size) }); }

  private cikar(x: Aile): void {
    const w = this.w, N = w.size, ev = w.buildings.get(x.ev);
    if (!ev) return;
    const nodes = this.t.walkGraph(this.t.doorNodes(ev, w.walkAccess(ev)), new Set(x.alan.kapilar.keys()), x.tabela);
    if (!nodes || nodes.length < 2) return;
    // Kaldırımdan ailenin karesine açık karelerden (tabelanın karesinden geçmeden)
    const ilk = x.alan.kapilar.get(nodes[nodes.length - 1])!, acik = new Set(x.alan.kareler), geri = new Map([[x.kare, -1]]), q = [x.kare];
    acik.delete(x.tabela);
    for (let m = 0; m < q.length && !geri.has(ilk); m++) for (const [di, dj] of YON) {
      const i = q[m] % N + di, n = q[m] + di + dj * N;
      if (i >= 0 && i < N && acik.has(n) && !geri.has(n)) { geri.set(n, q[m]); q.push(n); }
    }
    const ara: [number, number][] = [];
    for (let n = ilk; geri.has(n) && n !== x.kare; n = geri.get(n)!) ara.push([n % N + 0.5, Math.floor(n / N) + 0.5]);
    const park = !!w.buildingAt(x.kare % N, Math.floor(x.kare / N)), cx = x.kare % N + (park ? 0.2 : 0.5), cz = Math.floor(x.kare / N) + (park ? 0.2 : 0.5), aci = hash2(x.kare, 271) * 6.28;
    for (let n = 0; n < TOPLAN.aile; n++) {
      const a = aci + n * 2.1, hedef: [number, number] = [cx + Math.cos(a) * 0.14, cz + Math.sin(a) * 0.14];
      // Aynı evden arka arkaya: ikinci ve üçüncü kişi biraz geriden gelir
      this.t.yayaEkle(nodes, { color: Math.floor(hash2(x.ev, n, 272) * 8), amac: 'yayaToplan', toplan: x.tabela, ev, hedef, ara: ara.map(([u, v]) => [u + Math.cos(a) * 0.12, v + Math.sin(a) * 0.12]), orta: [cx, cz], gecik: n * 0.55, ...(n === 1 ? { cocuk: true } : {}) });
    }
  }

  /** Kaldırımın sonuna vardı: açık alanda kendi yerine yürür. Dönüşte evine vardı: haritadan çıkar. */
  vardi(p: Walker): boolean {
    if (p.doner) return false;
    p.hal = 'toplan'; p.yer = this.t.yayaYeri(p); p.kapi = [p.yer.x, p.yer.z]; p.adim = 0; p.t = 0; p.crossing = -1; p.wait = 0;
    return true;
  }

  /** Alandaki kişi: yerine yürür, bekler; dağılınca aynı yoldan kaldırıma döner. */
  adim(p: Walker, dt: number, hiz: number): void {
    const y = p.yer!, yol: [number, number][] = [p.kapi!, ...p.ara!, p.hedef!];
    let kalan = hiz * dt;
    const hedefNo = p.doner ? 0 : yol.length - 1;
    while (kalan > 0) {
      const n = p.adim!;
      const [hx, hz] = yol[n], dx = hx - y.x, dz = hz - y.z, L = Math.hypot(dx, dz);
      if (L > kalan) { p.wait = 0; y.dx = dx / L; y.dz = dz / L; y.x += y.dx * kalan; y.z += y.dz * kalan; return; }
      y.x = hx; y.z = hz; kalan -= L;
      if (n === hedefNo) break;
      p.adim = n + (p.doner ? -1 : 1);
    }
    if (!p.doner) { p.amac = 'yayaToplandi'; p.wait = 1; y.dx = p.orta![0] - y.x || 0.001; y.dz = p.orta![1] - y.z; return; } // aile birbirine bakar
    p.hal = p.yer = undefined; p.wait = 0;
  }

  /** Eve dönüş: gelinen yolun tersi. Yol bu arada kalktıysa kişi haritadan çıkar (false). */
  private don(p: Walker): boolean {
    if (!p.nodes.every((n) => this.t.yurunur(n >> 2))) return false;
    const n = p.nodes.length - 1;
    p.doner = true; p.amac = 'yayaToplanEv'; p.gecik = 0;
    p.nodes = [...p.nodes].reverse();
    if (p.hal === 'toplan') {
      p.k = 0; p.t = 0; p.cur = p.nodes[0] >> 2;
      return true;
    }
    p.k = Math.max(0, n - 1 - p.k); p.t = 1 - p.t; p.cur = p.nodes[p.k] >> 2;
    if (p.t >= 1) { p.t = 0; p.k++; if (p.k >= n) return false; p.cur = p.nodes[p.k] >> 2; }
    return true;
  }
}
