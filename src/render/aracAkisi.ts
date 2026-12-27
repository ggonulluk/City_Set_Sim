/**
 * Araçların akıcı çizimi (SORULAR 250; yalnızca görüntü, trafik kuralları değişmez). Simülasyon saniyede 10 adım atar.
 * Eskiden adımların arası tahminle doldurulurdu; araç durunca tahmin boşa çıkar, araç geri zıplardı. Şimdi araç gerçek
 * yerini kısa bir gecikmeyle izler: kalkış ve duruş yumuşar, geri gitmez. Gecikme her araçta aynı süzgeçten gelir;
 * bu yüzden aynı şeritte art arda giden araçların arası kuyruktakinden az olmaz.
 */
import { ARAC_AKIS, ARACLAR } from '../data/araclar';
import { aracOfset, pose, type Car, type Pose } from '../sim/traffic';

export interface AkisDunyasi { size: number; roads: ArrayLike<number>; tekYon: ArrayLike<number>; gobekMi(k: number): boolean }

/** x: rotada görünen yer (kare sırası + ilerleme), v: hızı, o: yol ortasından uzaklık; ex, ez: rota değişince eski yerinden kalan pay; f: gövdenin ortası, r: arka dingil; on, yan: gövdenin yatması. */
interface Durum { yol: number[]; x: number; v: number; o: number; ex: number; ez: number; an: number; px: number; pz: number; dx: number; dz: number; fx: number; fz: number; rx: number; rz: number; on: number; yan: number }

export class AracAkisi {
  private durum = new WeakMap<Car, Durum>();
  /** Son `yer` çağrısındaki aracın yatması: gövdenin üstü ne kadar öne (+) ve yana (+: aracın yerel +x'i) kayar, yüksekliğin oranı. */
  on = 0; yan = 0;

  /** Aracın bu karede çizileceği yer; dönen değer üstünde göründüğü kare. an: oyun saniyesi, geri: son adımdan bu adıma kalan süre. */
  yer(w: AkisDunyasi, c: Car, an: number, geri: number, out: Pose): number {
    const A = ARAC_AKIS, son = c.path.length - 1;
    // Son karede gecikme kapanır: araç varınca yolun ortasında kaybolmasın
    const one = c.k === son && c.durak === undefined ? c.v * A.gecikme * Math.min(1, c.t) : 0;
    const hedef = Math.max(0, Math.min(son + 0.999, c.k + c.t - c.v * geri + one));
    let d = this.durum.get(c), taze = false;
    if (!d) { this.durum.set(c, (d = { yol: c.path, x: hedef, v: c.v, o: NaN, ex: 0, ez: 0, an, px: NaN, pz: NaN, dx: 0, dz: 1, fx: NaN, fz: NaN, rx: NaN, rz: NaN, on: 0, yan: 0 })); taze = true; }
    const dt = Math.max(0, an - d.an), once = d.x, hizOnce = d.v;
    d.an = an;
    const yeniYol = d.yol !== c.path, atla = taze || (!yeniYol && dt > A.kopuk);
    if (yeniYol || dt > A.kopuk) { d.yol = c.path; d.x = hedef; d.v = c.v; if (!yeniYol) { d.ex = d.ez = 0; d.o = NaN; } }
    else if (dt > 0) { // kritik sönümlü izleme: hedefi aşmaz
      const f = d.x - hedef, g = (d.v + A.hiz * f) * dt, e = Math.exp(-A.hiz * dt);
      const x = hedef + (f + g) * e;
      d.v = Math.max(0, (d.v - A.hiz * g) * e);
      d.x = Math.max(d.x, x);
    }
    const k = Math.min(son, Math.floor(d.x)), kare = c.path[k];
    // Şerit yeri: genişliği değişen yola geçince yavaşça kayar
    const o = aracOfset(w.roads[kare], !!w.tekYon[kare], c);
    d.o = Number.isNaN(d.o) ? o : d.o + (o - d.o) * (1 - Math.exp(-Math.max(0, d.x - once) * A.serit));
    // Gövdenin ortası şeridi izler, arka dingil onun peşinden çekilir: yön şeritten değil arkadan gelir, burun biraz açılır.
    // Şeridi ön dingil izleseydi uzun araçların arkası dar sağ dönüşte kaldırıma çıkardı. L: ortadan arka dingile (0: yön eğriden)
    const L = A.arka ? Math.min(A.dingilEn, A.dingil * ARACLAR[c.kind].uzunluk) / 2 : 0;
    this.nokta(w, c, d.x, d.o, out);
    // Otobüs duraktan yeni rotaya geçince: eski yerinden yenisine süzülür
    if (yeniYol && !taze) { d.ex = d.fx - out.x; d.ez = d.fz - out.z; if (!(Math.hypot(d.ex, d.ez) < A.enUzak)) d.ex = d.ez = 0; }
    else if (d.ex || d.ez) { const s = Math.exp(-dt * A.suzul); d.ex *= s; d.ez *= s; if (Math.abs(d.ex) + Math.abs(d.ez) < 1e-3) d.ex = d.ez = 0; }
    out.x += d.ex; out.z += d.ez;
    const ux = out.x - d.rx, uz = out.z - d.rz, u = Math.hypot(ux, uz);
    d.fx = out.x; d.fz = out.z;
    if (L) {
      if (!atla && u > 1e-4 && u < L * 8) { out.dx = ux / u; out.dz = uz / u; }
      else { const n = Math.hypot(out.dx, out.dz) || 1; out.dx /= n; out.dz /= n; }
      d.rx = d.fx - out.dx * L; d.rz = d.fz - out.dz * L;
    }
    this.yatir(d, atla || yeniYol, dt, hizOnce, out);
    d.px = out.x; d.pz = out.z; d.dx = out.dx; d.dz = out.dz;
    return kare;
  }

  /** Frende öne, kalkışta arkaya, virajda dışa (3. adım). d.dx, d.dz hâlâ önceki karenin yönüdür. */
  private yatir(d: Durum, atla: boolean, dt: number, hizOnce: number, out: Pose): void {
    const A = ARAC_AKIS;
    if (!A.yatma || atla) d.on = d.yan = 0;
    else if (dt > 0) {
      const n = Math.hypot(out.dx, out.dz) || 1, m = Math.hypot(d.dx, d.dz) || 1;
      const donus = (d.dx * out.dz - d.dz * out.dx) / (n * m * dt); // saniyede kaç radyan; + ise yerel -x'e döner
      const sinir = (x: number) => Math.max(-A.yatEn, Math.min(A.yatEn, x)), pay = 1 - Math.exp(-A.yatHiz * dt);
      d.on += (sinir(((hizOnce - d.v) / dt) * A.yatFren) - d.on) * pay;
      d.yan += (sinir(d.v * donus * A.yatViraj) - d.yan) * pay;
    }
    this.on = d.on; this.yan = d.yan;
  }

  /** Rotada s kadar ilerideki nokta. */
  private nokta(w: AkisDunyasi, c: Car, s: number, o: number, out: Pose): void {
    const k = Math.min(c.path.length - 1, Math.floor(s)), kare = c.path[k];
    pose(w.size, c.path[k - 1] ?? -1, kare, c.path[k + 1] ?? -1, Math.min(0.999, s - k), o, out, w.gobekMi(kare));
  }

  /** Aracın ekranda en son göründüğü yer (dokunma, takip kamerası ve işaretler araçla birlikte gitsin); hiç çizilmediyse false. */
  gorunen(c: Car, out: Pose): boolean {
    const d = this.durum.get(c);
    if (!d) return false;
    out.x = d.px; out.z = d.pz; out.dx = d.dx; out.dz = d.dz;
    return true;
  }
}
