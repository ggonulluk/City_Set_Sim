import { CAGRILAR, MERKEZ, type Siddet } from '../data/merkez';
import type { HizmetId } from '../data/hizmetler';
import { OLAYLAR } from '../data/olaylar';
import { olayUygun, type Olay } from './events';
import { Rng } from './rng';
import type { Building, World } from './world';

export type Evre = 'ekip' | 'yol' | 'yolda' | 'is' | 'bitti';

export interface Sonuc {
  /** Üç yıldızın her biri. */
  yol: boolean; ekip: boolean; sure: boolean;
  yildiz: number;
  yolSn: number; enHizliSn: number;
  gonderilen: number; gereken: number;
  sureSn: number; hedefSn: number;
}

export interface Cagri {
  no: number;
  olay: Olay;
  siddet: Siddet;
  ihbar: string;
  hizmet: HizmetId;
  evre: Evre;
  /** Ekibin çıktığı kare ve olay yerinin önü. */
  bas: number; son: number;
  /** En hızlı yol ve ondan gerçekten başka olan ikinci yol. */
  enHizli: number[]; ikinci: number[];
  /** Küçük yaşta gösterilen iki yol (yeri karışık). */
  yollar: [number[], number[]];
  /** Seçili yol: küçük yaşta seçilene dek boş, 9 ve üstünde merkezden başlayıp dokundukça uzar. */
  rota: number[] | null;
  /** Çizilen yolun önceki hâlleri (↩️ Geri). */
  gecmis: number[][];
  /** Yolun ucundan gidilebilen sıradaki kavşaklar (ve olay yeri): her biri uçtan oraya kareler. */
  secenek: number[][];
  ekipSayisi: number;
  /** Gönderilen (destek dahil) ve varan ekip. */
  giden: number; varan: number;
  /** Çağrıdan bu yana geçen süre (sn) ve hedefi. */
  gecen: number; hedef: number;
  /** Kalan ve toplam iş (ekip-saniye). */
  is: number; isTop: number;
  /** Çocuğun elinde olmayan bekleme (bariyer, açık köprü): süreden düşülür. */
  mazeret: number;
  sonuc?: Sonuc;
}

/**
 * Görev Merkezi (SORULAR 160). `world.merkez` doluyken şehrin kendi olayları durur, çağrılar buradan gelir.
 * Kayda yazılmaz.
 */
export class GorevMerkezi {
  cagri: Cagri | null = null;
  no = 0;
  /** Arayüz ve rota çizgisi için: bir şey değişince artar. */
  version = 0;
  private rng: Rng;
  private torba: number[] = [];
  private sonSiddet = 0;
  private yola: { t: number; path: number[]; task?: number }[] = [];
  private cikis = 0;

  constructor(private w: World, seed = 1) {
    this.rng = new Rng(seed ^ 0x51ab33);
    w.events.list.length = 0;
    w.events.news.length = 0;
    w.events.yenile();
  }

  private sn(path: number[], c: { olay: Olay }): number {
    return this.w.traffic.idealSure(path, OLAYLAR[c.olay.tur].arac);
  }

  /** Yeni çağrı: türü torbadan, yeri iki yolu arasında anlamlı fark olan binalardan. Yer bulunamazsa false. */
  yeniCagri(): boolean {
    const w = this.w, ev = w.events;
    if (this.cagri) ev.cikar(this.cagri.olay);
    this.cagri = null;
    this.yola = [];
    for (let deneme = 0; deneme < CAGRILAR.length; deneme++) {
      if (!this.torba.length) this.torba = CAGRILAR.map((_, k) => k);
      const no = this.torba.splice(this.rng.int(0, this.torba.length - 1), 1)[0], { tur, ihbar } = CAGRILAR[no], def = OLAYLAR[tur];
      if (!olayUygun(tur, ev.yas)) continue;
      const mer = [...w.buildings.values()].filter((b) => b.service === def.hizmet && w.roadAccess(b) >= 0).map((b) => w.roadAccess(b));
      const evler = [...w.buildings.values()].filter((b) => b.zone && w.roadAccess(b) >= 0 && (!def.bolgeler || def.bolgeler.includes(b.zone as 1 | 2 | 3)));
      if (!mer.length) continue;
      for (let n = 0; n < 60 && evler.length; n++) {
        const b = evler.splice(this.rng.int(0, evler.length - 1), 1)[0], y = this.yollar(b, mer, tur);
        if (!y) continue;
        // Aynı büyüklük iki kez üst üste gelmesin
        let siddet = this.rng.int(1, 3); if (siddet === this.sonSiddet) siddet = (siddet % 3) + 1;
        this.sonSiddet = siddet;
        const olay = ev.cagriOlayi(b, tur, siddet as Siddet), is = siddet * MERKEZ.isBirim, kucuk = ev.yas === 'kucuk';
        this.cagri = {
          no: ++this.no, olay, siddet: siddet as Siddet, ihbar: ihbar[siddet - 1], hizmet: def.hizmet, evre: 'ekip',
          bas: y.enHizli[0], son: y.enHizli[y.enHizli.length - 1], enHizli: y.enHizli, ikinci: y.ikinci,
          yollar: this.rng.int(0, 1) ? [y.enHizli, y.ikinci] : [y.ikinci, y.enHizli],
          rota: kucuk ? null : [y.enHizli[0]], gecmis: [], secenek: [], ekipSayisi: 0, giden: 0, varan: 0,
          gecen: 0, hedef: MERKEZ.dusunme[ev.yas] + w.traffic.idealSure(y.enHizli, def.arac) + MERKEZ.isBirim,
          is, isTop: is, mazeret: 0,
        };
        if (!kucuk) this.cagri.secenek = this.secenekler(this.cagri);
        this.version++;
        return true;
      }
    }
    return false;
  }

  /** En hızlı yol (en yakın merkezden) ve gerçekten başka, daha yavaş ikinci yol; uygun değilse null. */
  private yollar(b: Building, mer: number[], tur: Olay['tur']): { enHizli: number[]; ikinci: number[] } | null {
    const w = this.w, t = w.traffic, son = w.roadAccess(b), arac = OLAYLAR[tur].arac;
    let enHizli: number[] | null = null, en = Infinity;
    for (const m of mer) {
      const p = m === son ? null : t.sirenRota(m, son), s = p ? t.idealSure(p, arac) : Infinity;
      if (s < en) { en = s; enHizli = p; }
    }
    const [az, cok] = MERKEZ.yolSn[w.events.yas];
    if (!enHizli || en < az || en > cok) return null;
    const yol = (k: number) => !!w.roads[k] || w.koyPatikasi(k), h = new Set(enHizli), orta = new Set(enHizli.slice(2, -2));
    // Önce en kısa görünen yol (asıl ders), olmazsa ortası başka olan yol
    for (const m of [(k: number) => (yol(k) ? 1 : Infinity), (k: number) => (yol(k) ? (1 / t.yolOf(k).hiz) * (orta.has(k) ? 2.2 : 1) : Infinity)]) {
      const p = t.rotaBul(enHizli[0], son, m);
      if (p && t.idealSure(p, arac) >= en * MERKEZ.enAzFark && t.idealSure(p, arac) <= en * 1.8 && p.filter((k) => !h.has(k)).length / p.length >= MERKEZ.enAzBaska) return { enHizli, ikinci: p };
    }
    return null;
  }

  /** Çocuk ekip seçti. Yanlışsa olay bekler, süre işler. */
  ekipSec(h: HizmetId): boolean {
    const c = this.cagri;
    if (!c || c.evre !== 'ekip' || h !== c.hizmet) return false;
    c.evre = 'yol';
    c.olay.bekle = 0;
    this.w.events.version++;
    this.version++;
    return true;
  }

  sayiSec(n: number): void {
    const c = this.cagri;
    if (!c || c.evre !== 'yol') return;
    c.ekipSayisi = Math.max(1, Math.min(MERKEZ.enCokEkip, n));
    this.version++;
  }

  yolSec(k: 0 | 1): void {
    const c = this.cagri;
    if (!c || c.evre !== 'yol') return;
    c.rota = c.yollar[k];
    this.version++;
  }

  /** Yol olay yerine ulaştı mı. */
  get yolTamam(): boolean {
    const r = this.cagri?.rota;
    return !!r && r.length > 1 && r[r.length - 1] === this.cagri!.son;
  }

  /**
   * 9 yaş ve üstü: yolu dokunulan yere uzat (SORULAR 160). Komşu kavşağa aradaki yoldan, uzağa en kısa yoldan gider;
   * en hızlısını oyun bulmaz, çocuk seçer. Çizilmiş yola dokunmak yolu oraya kısaltır.
   */
  nokta(k: number): 'ok' | 'yok' {
    const c = this.cagri;
    if (!c || c.evre !== 'yol' || !c.rota || !(this.w.roads[k] || this.w.koyPatikasi(k))) return 'yok';
    const uc = c.rota[c.rota.length - 1], yol = (x: number) => (this.w.roads[x] || this.w.koyPatikasi(x) ? 1 : Infinity);
    if (k === uc) return 'ok';
    const q = c.rota.indexOf(k);
    let yeni: number[] = c.rota.slice(0, q + 1);
    if (q < 0) {
      const ek = c.secenek.find((p) => p[p.length - 1] === k) ?? this.w.traffic.rotaBul(uc, k, yol);
      if (!ek) return 'yok';
      // Aynı kareye iki kez uğrayan ilmek atılır (geri dönüş)
      yeni = [];
      for (const x of [...c.rota, ...ek.slice(1)]) { const t = yeni.indexOf(x); if (t >= 0) yeni.length = t; yeni.push(x); }
      // Olay yerinin önünden geçiyorsa yol orada biter
      const son = yeni.indexOf(c.son); if (son >= 0) yeni.length = son + 1;
      if (!this.gecerli(yeni)) return 'yok';
    }
    c.gecmis.push(c.rota);
    this.rotaYaz(c, yeni);
    return 'ok';
  }

  geri(): void {
    const c = this.cagri;
    if (c?.evre === 'yol' && c.gecmis.length) this.rotaYaz(c, c.gecmis.pop()!);
  }

  bastan(): void {
    const c = this.cagri;
    if (!c || c.evre !== 'yol' || !c.gecmis.length) return;
    c.gecmis = [];
    this.rotaYaz(c, [c.bas]);
  }

  private rotaYaz(c: Cagri, rota: number[]): void {
    c.rota = rota;
    c.secenek = this.secenekler(c);
    this.version++;
  }

  /** Yolun ucundan her yöne, yol ayrımına ya da olay yerine kadar. Çıkmaz sokak ve geldiği yön yok. */
  private secenekler(c: Cagri): number[][] {
    const w = this.w, N = w.size, r = c.rota!, uc = r[r.length - 1], out: number[][] = [];
    if (uc === c.son) return out;
    const komsu = (once: number | undefined, k: number) => [k + 1, k - 1, k + N, k - N].filter((n) => n !== once && n >= 0 && n < N * N && (Math.abs(n - k) === N || Math.floor(n / N) === Math.floor(k / N))
      && (w.roads[n] || w.koyPatikasi(n)) && this.gecerli(once === undefined ? [k, n] : [once, k, n]));
    for (const ilk of komsu(r[r.length - 2], uc)) {
      const p = [uc, ilk];
      while (p.length < 200) {
        const k = p[p.length - 1];
        if (k === c.son) break;
        const s = komsu(p[p.length - 2], k);
        if (s.length > 1) break;
        if (!s.length || p.includes(s[0])) { p.length = 0; break; }
        p.push(s[0]);
      }
      if (p.length && !r.includes(p[p.length - 1])) out.push(p);
    }
    return out;
  }

  /** Rota yolun kurallarına uyuyor mu (tek yön, üst geçit, dönüşsüz kavşak). */
  gecerli(p: number[]): boolean {
    const w = this.w, N = w.size;
    return p.every((k, q) => q === 0 || (w.stepOk(p[q - 1], Math.abs(k - p[q - 1]) === N ? 0 : 1, k)
      && !(q + 1 < p.length && w.katliDuzMu(k) && Math.abs(k - p[q - 1]) !== Math.abs(p[q + 1] - k))));
  }

  gonder(): boolean {
    const c = this.cagri;
    if (!c || c.evre !== 'yol' || !c.ekipSayisi || !this.yolTamam) return false;
    c.evre = 'yolda';
    c.olay.durum = 'yolda';
    c.giden = c.ekipSayisi;
    this.cikis = c.gecen;
    for (let n = 0; n < c.giden; n++) this.yola.push({ t: n * MERKEZ.aralik, path: c.rota!, task: c.olay.id });
    this.w.events.version++;
    this.version++;
    return true;
  }

  /** İş uzuyorsa bir ekip daha (en hızlı yoldan). */
  destekOlur(): boolean {
    const c = this.cagri;
    return !!c && c.evre === 'is' && c.giden < c.siddet;
  }
  destek(): boolean {
    const c = this.cagri;
    if (!c || !this.destekOlur()) return false;
    c.giden++;
    this.yola.push({ t: 0, path: c.enHizli, task: c.olay.id });
    this.version++;
    return true;
  }

  /** Olaylar adımının yerine (dt sn); varanlar: olay kimlikleri. */
  step(dt: number, varanlar: number[]): void {
    const w = this.w, c = this.cagri;
    for (const y of [...this.yola]) {
      if ((y.t -= dt) > 0) continue;
      this.yola.splice(this.yola.indexOf(y), 1);
      if (c) w.traffic.dispatchYol([...y.path], OLAYLAR[c.olay.tur].arac, y.task);
    }
    if (!c || c.evre === 'bitti') return;
    c.gecen += dt;
    if (c.evre !== 'yolda' && c.evre !== 'is') return;
    let varan = c.varan + varanlar.filter((id) => id === c.olay.id).length;
    // Araç yolda kaybolduysa (beklenmez) varmış sayılır: çağrı askıda kalmasın
    const yolda = w.traffic.cars.filter((x) => x.task === c.olay.id).length + this.yola.filter((y) => y.task === c.olay.id).length;
    varan = Math.max(varan, c.giden - yolda);
    if (varan > c.varan) {
      if (!c.varan) {
        c.evre = 'is';
        c.olay.durum = 'mudahale';
        c.mazeret = Math.max(0, c.gecen - this.cikis - this.sn(c.rota!, c) - 1);
        w.events.version++;
      }
      c.varan = varan;
      this.version++;
    }
    if (c.evre === 'is') {
      c.is -= dt * Math.min(c.varan, c.siddet);
      if (c.is <= 0) this.bitir(c);
    }
  }

  private bitir(c: Cagri): void {
    const yolSn = this.sn(c.rota!, c), enHizliSn = this.sn(c.enHizli, c), sureSn = c.gecen - c.mazeret;
    const yol = yolSn <= enHizliSn * MERKEZ.yolPay, ekip = c.ekipSayisi === c.siddet, sure = sureSn <= c.hedef;
    c.is = 0;
    c.evre = 'bitti';
    c.sonuc = { yol, ekip, sure, yildiz: Math.max(1, +yol + +ekip + +sure), yolSn, enHizliSn, gonderilen: c.ekipSayisi, gereken: c.siddet, sureSn, hedefSn: c.hedef };
    this.w.events.cikar(c.olay);
    // Ekipler merkeze döner
    const donus = this.w.traffic.sirenRota(c.son, c.bas);
    if (donus) for (let n = 0; n < c.varan; n++) this.yola.push({ t: 1 + n * MERKEZ.aralik, path: donus });
    this.version++;
  }
}
