import { AracTuru } from '../data/araclar';
import { DUGUN } from '../data/dugun';
import { OTOYOL } from '../data/yollar';
import { bandoMeydani } from './bando';
import { hash2 } from './rng';
import type { Car, Traffic } from './traffic';
import type { World } from './world';

/** Konvoyun bugün çıkabileceği saatler [ilk, son); yoksa null. Bando olmayan özel günlerde (yılbaşı, 10 Kasım) düğün yok. */
export function dugunSaatleri(w: World): readonly number[] | null {
  const o = w.takvimOlay;
  if (!DUGUN.aylar.includes(w.ay) || (o && (!o.bando || !DUGUN.bayramSaat))) return null;
  return o && bandoMeydani(w) ? DUGUN.bayramSaat : DUGUN.saat;
}

/**
 * Konvoyun turu: evden iki yere uğrayıp eve dönen yol (geri dönüş yok, otoyol ve tünel yok).
 * Yer ve ev `sec` ile seçilir, dünyanın rastgelelik akışına dokunmaz. Uygun tur yoksa null.
 */
export function dugunTuru(w: World, sec: number): number[] | null {
  const N = w.size, t = w.traffic, evler = [...w.buildings.values()].filter((b) => b.zone === 1);
  if (evler.length < DUGUN.enAzEv) return null;
  const uygun = (k: number) => !!w.roads[k] && w.roads[k] !== OTOYOL.tur && !w.tunnels[k];
  const duz = (k: number) => uygun(k) && !t.isJunctionTile(k);
  for (let n = 0; n < DUGUN.dene; n++) {
    const ev = evler[Math.floor(hash2(n, 1, sec) * evler.length)], bas = w.roadAccess(ev);
    if (bas < 0 || !uygun(bas)) continue;
    const bi = bas % N, bj = Math.floor(bas / N), R = DUGUN.uzak[1], yer: number[] = [];
    for (let m = 0; m < 40 && yer.length < 2; m++) {
      const i = bi + Math.round((hash2(m, 2 + n, sec) * 2 - 1) * R), j = bj + Math.round((hash2(m, 40 + n, sec) * 2 - 1) * R);
      if (i < 0 || j < 0 || i >= N || j >= N || !duz(j * N + i)) continue;
      const uz = (a: number, b: number) => Math.abs(a - i) + Math.abs(b - j);
      if (uz(bi, bj) < DUGUN.uzak[0] || (yer.length && uz(yer[0] % N, Math.floor(yer[0] / N)) < DUGUN.uzak[0])) continue;
      yer.push(j * N + i);
    }
    if (yer.length < 2) continue;
    const yol: number[] = [bas];
    for (const [a, b] of [[bas, yer[0]], [yer[0], yer[1]], [yer[1], bas]]) {
      const p = t.route(a, b);
      if (!p) { yol.length = 0; break; }
      yol.push(...p.slice(1));
    }
    if (yol.length < DUGUN.tur[0] || yol.length > DUGUN.tur[1] || !yol.every(uygun)) continue;
    if (yol.some((k, q) => q > 1 && k === yol[q - 2])) continue; // olduğu yerde geri dönüş
    return yol;
  }
  return null;
}

/** Yoldaki konvoy: arabaları sırayla çıkarır, dağılmasınlar diye öndekini yavaşlatır. Kayda yazılmaz (trafik gibi). */
export class Dugun {
  private yol: number[] | null = null;
  private cikan = 0;
  private sure = 0;
  private yer = new Map<number, number>();

  constructor(private t: Traffic) {}

  get surer(): boolean { return this.yol !== null; }
  /** Öndeki (gelin) araba; konvoy bittiyse en öndeki. */
  get oncu(): Car | undefined { return this.t.cars.filter((c) => c.dugun !== undefined).sort((a, b) => a.dugun! - b.dugun!)[0]; }

  /** Gelin arabası yola çıkamazsa (şerit dolu) konvoy başlamaz: ortada konvoy yokken haberi verilmesin. */
  basla(yol: number[]): boolean {
    this.yol = yol; this.cikan = 0; this.sure = 0;
    this.adim(0);
    if (!this.cikan) this.yol = null;
    return this.surer;
  }

  adim(dt: number): void {
    if (!this.yol) return;
    this.yer.clear();
    for (const c of this.t.cars) if (c.dugun !== undefined) this.yer.set(c.dugun, c.k + c.t);
    if (this.cikan < DUGUN.araba) {
      this.sure += dt;
      const on = this.cikan ? this.yer.get(this.cikan - 1) : Infinity;
      if (this.sure > DUGUN.cikis || on === undefined || !this.t.yolSaglam(this.yol)) this.cikan = DUGUN.araba;
      else if (on >= DUGUN.aralik && this.t.konvoyaKat(this.yol, AracTuru.Otomobil, this.cikan)) { this.cikan++; this.sure = 0; }
    } else if (!this.yer.size) this.yol = null;
  }

  /** Hız çarpanı: arkadaki uzak kaldıysa yavaşla, öndeki uzaksa yetiş. Hiç durmaz ki arkasındaki trafik kilitlenmesin. */
  hiz(c: Car): number {
    const ben = c.k + c.t, arka = this.yer.get(c.dugun! + 1) ?? (this.cikan <= c.dugun! + 1 && this.cikan < DUGUN.araba ? 0 : undefined);
    if (arka !== undefined) for (const [ara, carpan] of DUGUN.bekle) if (ben - arka > ara) return DUGUN.hiz * carpan;
    const on = this.yer.get(c.dugun! - 1);
    return on !== undefined && on - ben > 0.8 ? DUGUN.yetis : DUGUN.hiz;
  }
}
