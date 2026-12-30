import type { Eylem } from '../data/eylem';
import { MEVSIM_IZI } from '../data/mevsim';
import { izSaglam, kediIzi, type KediIz } from './kediIz';
import { Rng } from './rng';
import type { Building, World } from './world';
import { cagaGore, ekipCikar, HIZMETLER } from '../data/hizmetler';
import { DEPREM, EKIPLER, EKIP_METIN, ETKI, KOMSU, KOMSU_METIN, MAC_HABER, KEDI, KEDI_METIN, OLAY, OLAYLAR, OLAY_TEKRAR, OLAY_TURLERI, olayTanimi, type OlayTuru, OLAY_SAAT, YAS_SEYREK, olaySaati, saatte } from '../data/olaylar';
import type { HizmetId } from '../data/hizmetler';
import { GUN } from '../data/zaman';
import { OTOYOL } from '../data/yollar';
import { Tile, tileAt } from './terrain';
import type { Yas } from '../data/yas';
import { kacakYeri } from './boru';
import { SEHIR_SAHNE, YONET_METIN } from '../data/merkez';
import { SehirSahne } from './sehirSahne';

/** Olay bu yaş kümesinde çıkar mı (SORULAR 164). */
export const olayUygun = (t: OlayTuru, yas: Yas): boolean => OLAYLAR[t].yaslar?.includes(yas) ?? true;

export type OlayDurumu = 'bekliyor' | 'yolda' | 'mudahale';

export interface Olay {
  id: number;
  tur: OlayTuru;
  /** Trafik kazası: yol karesi (SORULAR 164). */
  yol?: number;
  /** Boru sızıntısı: sızdıran boru karesi (SORULAR 94); yoksa olay binada kalır. */
  boru?: number;
  /** Görev Merkezi: çağrının büyüklüğü (1-3); alev ve duman buna göre çizilir. */
  siddet?: 1 | 2 | 3;
  /** Kendi şehrinde çocuğun yönettiği çağrı: ekibi, süresi ve bitişi `World.yonetim` belirler. */
  yonet?: boolean;
  /** Sonbaharda Gönüllü günü yaprak toplamadır (SORULAR 208). */
  yaprak?: boolean;
  /** Kayıp kedi (SORULAR 208): evden kediye pati izi; çocuk arıyor mu, buldu mu. */
  iz?: KediIz;
  ara?: boolean;
  bulan?: boolean;
  /** Olayın olduğu bina (anahtar ve konum). */
  key: number;
  i: number;
  j: number;
  durum: OlayDurumu;
  /** Kalan süre (sn): bekliyorsa kendiliğinden geçmesine, müdahaledeyse bitmesine. */
  kalan: number;
  /** Ekibin geldiği istasyon binası (dönüş için). */
  istasyon?: number;
  /** Yoldaki aracın kimliği. */
  arac?: number;
  /** Çocuk yardım etti mi (bir kez). */
  yardim: boolean;
  /** Ekip kendiliğinden yola çıkmadan önce kalan bekleme (sn): çocuk seçebilsin (Not 16). */
  bekle?: number;
}

/** Çocuğa gösterilecek kısa haber (ör. "İtfaiye yangını söndürdü"). */
export interface Haber {
  text: string; i: number; j: number;
  /** Okuyan ses (yoksa haber spikeri); isimli komşular kendi sesiyle konuşur */
  kim?: 'rehber' | 'haber';
  /** Okunan hâl (yoksa text): komşunun adı balonda görünür, okunmaz */
  soz?: string;
  /** Arcade yardımda balona dokununca açılacak araç. */
  eylem?: Eylem;
}

/** Kayıttaki olay hafızası (olayların kendisi yazılmaz). */
export interface OlayHafiza { r: number; son: OlayTuru[]; haber: OlayTuru[] }

/**
 * Olaylar: arka planda sayılarla. Kayda yazılmaz (yoldaki araçlar gibi); yüklenince yenileri çıkar.
 * Kendi RNG'si var: dünyanın tohumlu akışını bozmaz.
 */
export class Events {
  readonly list: Olay[] = [];
  readonly news: Haber[] = [];
  /** Şehir Günlüğü için çözülen olaylar [ikon, metin]; dünya saatte bir alır */
  readonly gunluk: [string, string][] = [];
  cozulen = 0;
  /** Görüntü katmanı için: olay listesi değişince artar. */
  version = 0;
  private nextId = 1;
  /** Şimdiye kadar başlayan olay sayısı + 1 (testler için). */
  get nextIdForTest(): number { return this.nextId; }
  private rng: Rng;
  private acc = 0;
  private match = false;
  /** Olay haberleri (Not 28): saniye sayacı, son haber, haberi verilmiş türler. */
  private clock = 0;
  private haberSon = -Infinity;
  private haberTur = new Set<OlayTuru>();
  /** SORULAR 157: torba. Bu turda çıkmış türler; uygun türlerin hepsi çıkmadan aynısı gelmez. */
  private sonTurler: OlayTuru[] = [];
  /** SORULAR 164: yeni olaylar bu yaşa göre seçilir (main ayardan yazar; şehrin değil cihazın ayarı, kayda girmez). */
  yas: Yas = 'kucuk';

  constructor(private w: World, seed: number) {
    this.rng = new Rng(seed ^ 0x2545f491);
    this.sahne = new SehirSahne(w, (k) => this.sahneOlur(k));
  }

  /** Bu yol karesinde olay yeri canlandırılabilir mi. */
  sahneOlur(k: number): boolean { return this.duzSokak(k) && !this.w.crossings[k]; }

  /** Etkisi süren olaylar (SORULAR 164): kaza kareleri, kapalı binalar, karanlık yerler (dünya x, z, yarıçap). */
  readonly kazalar = new Set<number>();
  readonly kapali = new Set<number>();
  karanlik: [number, number, number][] = [];

  private etkiYenile(): void {
    this.kazalar.clear(); this.kapali.clear(); this.karanlik = [];
    for (const e of this.list) {
      const et = OLAYLAR[e.tur].etki, b = this.w.buildings.get(e.key);
      if (!et || !b) continue;
      if (et === 'yavas') { if (e.yol !== undefined) this.kazalar.add(e.yol); continue; }
      if (et === 'kapali') this.kapali.add(e.key);
      this.karanlik.push([b.i + (b.w ?? 1) / 2, b.j + (b.d ?? b.w ?? 1) / 2, et === 'karanlik' ? ETKI.karanlikYaricap : 0.3]);
    }
  }

  /** Kaza yeri: binanın önündeki, araç geçen düz sokak karesi (kavşak, köprü, tünel, ray, gişe, otoyol olmaz). Yoksa -1. */
  kazaYeri(b: Building): number {
    const k = this.w.roadAccess(b);
    return k >= 0 && this.w.traffic.load[k] > 0 && this.duzSokak(k) && !this.w.suda?.has(k) ? k : -1;
  }

  private duzSokak(k: number): boolean {
    const w = this.w;
    return !!w.roads[k] && w.roads[k] !== OTOYOL.tur && !w.traffic.isJunctionTile(k) && !w.tunnels[k] && !w.viaduct[k] && !w.rails[k] && !w.gise[k] && !w.otobus[k] && !w.yayaUst[k]
      && tileAt(w.terrain, k % w.size, Math.floor(k / w.size)) !== Tile.Water;
  }

  private boruYeri(ev: Olay): void {
    const b = this.w.buildings.get(ev.key), k = b ? kacakYeri(this.w.boru, b, ev.id, (x) => this.duzSokak(x)) : -1;
    ev.boru = k >= 0 ? k : undefined;
  }

  /** Bu boru karesinde sızıntı var mı (yoldaki su birikintisine dokunuş). */
  sizintiAt(k: number): Olay | undefined { return this.list.find((e) => e.boru === k); }

  /** Olay yerinde canlandırılan işler (SORULAR 221). */
  readonly sahne: SehirSahne;

  /** Kalan sakin açılış süresi (sn): yeni olay çıkmaz (SORULAR 155). */
  sakin = 0;

  /** Kayda: rastgelelik nerede kaldı, son türler, haberi verilmiş türler. */
  kayit(): OlayHafiza {
    return { r: this.rng.state, son: [...this.sonTurler], haber: [...this.haberTur] };
  }

  /**
   * Kayıtlı şehir açıldı (SORULAR 155): rastgelelik kaldığı yerden sürer (yoksa her açılışta aynı olaylar çıkardı),
   * verilen haberler hatırlanır. Eski kayıtta hafıza yok: tikten türetilir, türler bilinir sayılır.
   */
  yuklendi(h: OlayHafiza | undefined, tick: number): void {
    const gecerli = (a: unknown): OlayTuru[] => (Array.isArray(a) ? a.filter((t): t is OlayTuru => OLAY_TURLERI.includes(t)) : []);
    this.rng.state = typeof h?.r === 'number' ? h.r : this.rng.state ^ Math.imul(tick, 0x9e3779b1);
    this.sonTurler = gecerli(h?.son);
    this.haberTur = new Set(h ? gecerli(h.haber) : OLAY_TURLERI);
    this.haberSon = this.clock;
  }

  /** Maç başlarken ve biterken haber (Not 24): stadyumun yeri, otopark durumu. */
  private matchNews(start: boolean): void {
    const t = this.w.traffic;
    const st = [...this.w.buildings.values()].find((b) => b.service === 'stadyum');
    const i = st ? st.i + 1 : -1, j = st ? st.j + 1 : -1;
    if (start) {
      this.news.push({ text: t.hasMatchParking() ? MAC_HABER.basOtopark : MAC_HABER.basYok, i, j });
      return;
    }
    const { parked, circled } = t.matchStats;
    if (circled >= MAC_HABER.azDolasan && circled > parked) this.news.push({ text: MAC_HABER.bitDolasti(circled), soz: MAC_HABER.bitDolastiSoz, i, j });
    else if (parked > 0) this.news.push({ text: MAC_HABER.bitPark(parked), soz: MAC_HABER.bitParkSoz, i, j });
    else this.news.push({ text: MAC_HABER.bit, i, j });
  }

  /** Dünyanın her tikinde (dt sn). */
  step(dt: number): void {
    const arrivals = this.w.traffic.taskArrivals.splice(0);
    for (const id of arrivals) {
      const ev = this.list.find((e) => e.id === id);
      if (ev && ev.durum === 'yolda' && !ev.yonet) { ev.durum = 'mudahale'; ev.kalan = this.sahne.vardi(ev) ?? OLAYLAR[ev.tur].sure * (ev.yardim ? OLAY.yardimCarpani : 1); this.version++; }
    }

    // Görev Merkezi açıkken şehrin kendi olayları durur (SORULAR 160)
    if (this.w.merkez) { this.w.merkez.step(dt, arrivals); return; }
    this.w.yonetim?.step(dt, arrivals);
    this.sahne.step(dt, (s) => { if (s.donus >= 0) this.w.traffic.dispatch(s.son, s.donus, OLAYLAR[s.olay.tur].arac); });
    for (const s of this.sahne.list) if (s.evre === 'is') { const ev = this.list.find((e) => e.id === s.olay.id); if (ev) ev.kalan = s.is / s.hiz; }

    const match = this.w.traffic.matchOn;
    if (match !== this.match) this.matchNews(match);
    this.match = match;

    // Bir saniyede bir: yeni olay, sevk, süreler.
    this.acc += dt;
    if (this.acc < 1) return;
    const sec = this.acc;
    this.acc = 0;
    this.clock += sec;

    for (const ev of [...this.list]) {
      if (ev.yonet) continue; // çocuğun çağrısı
      if (!this.w.buildings.has(ev.key) || (ev.yol !== undefined && !this.w.roads[ev.yol])) { this.remove(ev); continue; } // bina ya da yol yıkıldı
      if (ev.boru !== undefined && !this.duzSokak(ev.boru)) { this.boruYeri(ev); if (ev.durum === 'bekliyor') this.sahneKur(ev); this.version++; } // yolu değişti: kaçak borunun başka yerinde
      if (ev.durum === 'yolda') {
        // Araç yolda kayboldu (yol yıkıldı): yeniden gönder.
        if (!this.w.traffic.cars.some((c) => c.id === ev.arac)) { ev.durum = 'bekliyor'; ev.arac = undefined; this.sahneKur(ev); }
        continue;
      }
      if (ev.durum === 'bekliyor' && !(ev.bekle! > 0) && this.send(ev)) continue;
      if (ev.iz && !ev.bulan && ev.durum === 'bekliyor' && !izSaglam(this.w, ev.iz)) this.kediIzle(ev); // yol değişti: kedi başka yerde
      const arama = !!ev.ara, bekliyor = ev.bekle! > 0;
      if (ev.bekle) ev.bekle = Math.max(0, ev.bekle - (arama ? sec / Math.max(1, this.w.hiz) : sec));
      if (ev.iz && ev.durum === 'bekliyor' && bekliyor) {
        if (arama && !ev.bekle) { ev.ara = false; this.version++; } // bulunamadı: izler söner, polis arar
        continue;
      }
      const def = olayTanimi(ev);
      // Not 82: çocuğu bekleyen komşu olayı gerçek saniyeyle geçer (⏩ kısaltmaz). Bekleyen iş 📍 düğmesinde görünür, ayrıca haber olmaz (SORULAR 157).
      if (def.komsu && ev.durum === 'bekliyor') {
        ev.kalan -= sec / Math.max(1, this.w.hiz);
        // SORULAR 259: sergi, limonata tezgâhı gece açık kalmaz (ceza yok, süresi dolmuş gibi)
        if (OLAY_SAAT.acik && OLAY_SAAT.tur[ev.tur] && !ev.yaprak && KOMSU.bekle - ev.kalan >= OLAY_SAAT.enAz && saatte(OLAY_SAAT.gece, this.w.hour)) ev.kalan = 0;
      } else if (this.sahne.bul(ev.id)?.evre !== 'is') ev.kalan -= sec; // sahnede kalan süreyi iş belirler
      if (ev.kalan <= 0) this.finish(ev);
    }
    this.spawn(sec);
  }

  /**
   * Çocuğun dokunarak bir şey yapabileceği olaylar (Not 82, 📍 düğmesi): yardım bekleyen komşu olayları
   * ve ekip seçimi bekleyenler. En az kalan süre önce.
   */
  bekleyenler(): Olay[] {
    return this.list
      .filter((e) => e.durum === 'bekliyor' && (OLAYLAR[e.tur].komsu || ((e.bekle ?? 0) > 0 && (!!e.iz || !!this.station(e)))))
      .sort((a, b) => (a.yonet ? -1 : a.kalan) - (b.yonet ? -1 : b.kalan)); // çocuğun çağrısı önce
  }

  /** Ekip bekleyen olay (dokununca ekip seçme kartı açılır, Not 16). */
  waitingAt(i: number, j: number): Olay | null {
    const b = this.w.buildingAt(i, j);
    const ev = b ? this.list.find((e) => e.key === this.w.idx(b.i, b.j)) : undefined;
    return ev && ev.durum === 'bekliyor' && !OLAYLAR[ev.tur].komsu && !ev.iz && !ev.yonet ? ev : null;
  }

  /** Çocuk ekip seçti. Doğruysa ekip hemen ve hızlı gider. Gösterilecek metin ve doğru mu. */
  choose(ev: Olay, h: HizmetId): { text: string; ok: boolean; soz?: string } {
    const def = olayTanimi(ev);
    const ekip = (x: HizmetId) => { const e = EKIPLER.find((k) => k.hizmet === x)!; return `${e.ikon} ${e.ad}`; };
    const ad = (x: HizmetId) => EKIPLER.find((k) => k.hizmet === x)!.ad;
    if (h !== def.hizmet) return { text: EKIP_METIN.yanlis(`${def.ikon} ${def.ad}`, ekip(def.hizmet)), ok: false, soz: `${EKIP_METIN.yanlisSoz} ${ad(def.hizmet)}. ${EKIP_METIN.tekrar}` };
    ev.bekle = 0;
    if (!ev.yardim) { ev.yardim = true; ev.kalan *= OLAY.yardimCarpani; }
    if (!this.send(ev)) return { text: this.yardimYok(ev), ok: false };
    return { text: EKIP_METIN.dogru(ekip(h)), ok: true, soz: EKIP_METIN.dogruSoz };
  }

  /** Çocuk olaya dokundu: süreyi kısalt. Yardım yoksa ne yapacağını söyle. Gösterilecek metni döndürür. */
  help(i: number, j: number): string | null {
    const b = this.w.buildingAt(i, j);
    const ev = b ? this.list.find((e) => e.key === this.w.idx(b.i, b.j)) : undefined;
    if (!ev) return null;
    const def = olayTanimi(ev);
    // Komşu olayı (Not 56): çocuk yardım etti, birazdan çözülür
    if (def.komsu) {
      if (ev.durum === 'bekliyor') { ev.durum = 'mudahale'; ev.kalan = def.sure; ev.yardim = true; this.version++; }
      return def.yolda;
    }
    // Kayıp kedi: dokununca izler parlar (yeniden dokunmak süreyi uzatmaz)
    if (ev.bulan) return KEDI_METIN.bulundu;
    if (ev.iz && ev.durum === 'bekliyor') {
      if (!ev.ara) { ev.ara = true; ev.yardim = true; ev.bekle = KEDI.ara; this.version++; }
      return KEDI_METIN.ara;
    }
    if (ev.durum === 'bekliyor' && ev.istasyon === undefined && !this.station(ev)) return this.yardimYok(ev);
    if (!ev.yardim) {
      ev.yardim = true;
      if (ev.durum !== 'yolda') ev.kalan *= OLAY.yardimCarpani;
      this.sahne.yardim(ev);
    }
    return `${def.ad}: ${ev.durum === 'yolda' ? EKIP_METIN.yolda : EKIP_METIN.ekGeldi}`;
  }

  /** Çocuk kediye dokundu: kedi izlerden eve döner. Söylenecek metin (kedi artık aranmıyorsa null). */
  kediBul(id: number): string | null {
    const ev = this.list.find((e) => e.id === id);
    if (!ev?.iz || !ev.ara || ev.durum !== 'bekliyor') return null;
    ev.ara = false; ev.bulan = true; ev.bekle = 0; ev.durum = 'mudahale'; ev.kalan = KEDI.donus;
    this.version++;
    return KEDI_METIN.bulundu;
  }

  private kediIzle(ev: Olay): void {
    const b = this.w.buildings.get(ev.key), iz = b && kediIzi(this.w, b, ev.id);
    if (iz) ev.iz = iz; else { delete ev.iz; ev.ara = false; }
    this.version++;
  }

  private spawn(sec: number): void {
    if (this.sakin > 0) { this.sakin = Math.max(0, this.sakin - sec); return; }
    const n = this.w.buildings.size;
    if (n === 0) return;
    this.maybeQuake(sec, n);
    const max = Math.min(OLAY.azamiTavan, OLAY.azamiTaban + Math.floor(n / OLAY.azamiBolen));
    if (this.list.length >= max) return;
    if (this.rng.next() > n * OLAY.oran * sec * (OLAY_SAAT.acik && saatte(OLAY_SAAT.gece, this.w.hour) ? OLAY_SAAT.gecePay : 1)) return;
    // Önce tür (ağırlıkla), sonra ona uygun bina
    // Not 130: yalnız şehirde uygun binası olan türler seçilir (boşa deneme olmasın)
    const bolge = new Set<number>(), hizmet = new Set<HizmetId>();
    let uretim = false;
    for (const c of this.w.buildings.values()) {
      if (c.zone) bolge.add(c.zone);
      if (c.service) { hizmet.add(c.service); if (HIZMETLER[c.service].uretim) uretim = true; }
    }
    const hepsi = OLAY_TURLERI.filter((t) => {
      const d = OLAYLAR[t];
      if (!(d.agirlik > 0) || !olayUygun(t, this.yas) || (this.w.suda && (t === 'yangin' || t === 'kaza')) || d.cagYok?.includes(this.w.cag) || !olaySaati(t, this.w.hour)) return false;
      if (d.gonullu) return d.gonullu.some((h) => hizmet.has(h));
      if (d.hedef === 'altyapi') return uretim;
      return d.bolgeler ? d.bolgeler.some((z) => bolge.has(z)) : bolge.size > 0;
    });
    if (!hepsi.length) return;
    // SORULAR 157: torba boşaldıysa yeniden doldur; son birkaç tür yine dışarıda (Not 130)
    let taze = hepsi.filter((t) => !this.sonTurler.includes(t));
    if (!taze.length) {
      // Saati olmayan türler torbada nasılsa öyle kalır: gece torba dolunca gündüzün olayları baştan başlamasın
      const son = this.sonTurler.slice(-OLAY_TEKRAR);
      this.sonTurler = OLAY_SAAT.acik ? this.sonTurler.filter((t) => son.includes(t) || !olaySaati(t, this.w.hour)) : son;
      taze = hepsi.filter((t) => !this.sonTurler.includes(t));
    }
    const kinds = taze.length ? taze : hepsi;
    let r = this.rng.next() * kinds.reduce((s, t) => s + OLAYLAR[t].agirlik, 0);
    let tur = kinds.find((t) => (r -= OLAYLAR[t].agirlik) <= 0) ?? kinds[0];
    // SORULAR 260: bu yaşta seyrek tür sırasını savabilir; yerine torbadan başkası gelir (olay sayısı azalmaz)
    if (YAS_SEYREK.acik && OLAYLAR[tur].seyrek?.includes(this.yas) && !this.rng.chance(YAS_SEYREK.pay)) {
      this.sonTurler = [...this.sonTurler.filter((t) => t !== tur), tur];
      const yerine = kinds.filter((t) => !OLAYLAR[t].seyrek?.includes(this.yas));
      if (!yerine.length) return;
      tur = yerine[this.rng.int(0, yerine.length - 1)];
    }
    const def = OLAYLAR[tur];
    // Bina doğrudan uygun olanlardan: nadir türler (gönüllü günü, arıza) yer bulamayıp torbayı tıkamasın
    const dolu = new Set(this.list.map((e) => e.key));
    const uygun: Building[] = [];
    for (const [k, c] of this.w.buildings) {
      const ok = def.gonullu ? !!c.service && def.gonullu.includes(c.service)
        : def.hedef === 'altyapi'
        ? !!(c.service && HIZMETLER[c.service].uretim)
        : def.hedef === 'yol' ? !!c.zone && this.kazaYeri(c) >= 0
        : !!c.zone && (!def.bolgeler || def.bolgeler.includes(c.zone as 1 | 2 | 3));
      if (ok && !dolu.has(k)) uygun.push(c);
    }
    // Sırası geldi: aşağıda kapsam yüzünden vazgeçilse de bu tur için kullanılmış sayılır
    this.sonTurler = [...this.sonTurler.filter((t) => t !== tur), tur];
    if (!uygun.length) return;
    const b = uygun[Math.floor(this.rng.next() * uygun.length)];
    // İyi kapsamlı mahallede olay seyrek: kapsamla orantılı olarak vazgeç.
    if (def.kapsam && this.rng.next() < this.w.coverageAt(b.i, b.j, def.kapsam) * (1 - OLAY.kapsamEtkisi)) return;
    if (this.w.yonetim?.al(tur, b)) return;
    this.start(b, tur, OLAY.kendiGonder);
  }

  /** Ekran sarsıntısının kalan süresi (sn); görüntü katmanı okur. */
  shake = 0;

  private maybeQuake(sec: number, n: number): void {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - sec);
    if (n < DEPREM.enAzBina || this.w.suda) return; // SORULAR 262: su basmışken büyük çağrı üst üste binmesin
    if (this.rng.next() < sec / (DEPREM.gun * GUN.saniye)) this.quake();
  }

  /** Hafif deprem: sarsıntı, haber ve birkaç binada hasar kontrolü. */
  quake(): void {
    this.shake = DEPREM.sarsinti;
    this.news.push({ text: DEPREM.haber, i: -1, j: -1 });
    this.w.traffic.toplanma.sarsinti(); // SORULAR 270
    const homes = [...this.w.buildings.values()].filter((b) => b.zone && !this.list.some((e) => e.key === this.w.idx(b.i, b.j)));
    for (let k = 0; k < DEPREM.kontrol && homes.length; k++) {
      const [b] = homes.splice(Math.floor(this.rng.next() * homes.length), 1);
      this.start(b, 'hasar');
    }
  }

  /** Simgenin altındaki işaret (Not 28): ekip yolda/işte → araç; hiç ekip gelemiyorsa gereken bina. */
  status(ev: Olay): string {
    const def = olayTanimi(ev);
    if (ev.yonet && ev.durum === 'bekliyor') return '🚨';
    if (ev.iz && (ev.durum === 'bekliyor' || ev.bulan)) return '🐾';
    if (ev.durum !== 'bekliyor' || def.komsu) return def.aracIkon;
    if ((ev.bekle ?? 0) > 0 && this.station(ev)) return '❓'; // ekip seçimi bekliyor (Not 16): cevabı ele verme
    return this.station(ev) ? def.aracIkon : this.gelemez(ev) ? '🛣️' : HIZMETLER[ekipCikar('saglikOcagi', def.hizmet) ? 'saglikOcagi' : def.hizmet].ikon;
  }

  /** Arızalı tesis üretmez. */
  broken(key: number): boolean {
    return this.list.some((e) => e.key === key && e.tur === 'ariza');
  }

  /** Bir binada olay başlat (rastgele çıkışta, hazır şehirde ve testlerde). */
  start(b: Building, tur: OlayTuru, bekle = 0): Olay {
    const ev: Olay = { id: this.nextId++, tur, key: this.w.idx(b.i, b.j), i: b.i, j: b.j, durum: 'bekliyor', kalan: OLAYLAR[tur].komsu ? KOMSU.bekle : OLAYLAR[tur].kendiliginden, yardim: false, ...(bekle ? { bekle } : {}) };
    if (OLAYLAR[tur].hedef === 'yol') { const k = this.kazaYeri(b); if (k >= 0) ev.yol = k; }
    if (tur === 'sizinti') this.boruYeri(ev);
    if (tur === 'kedi' && bekle) { this.kediIzle(ev); if (ev.iz) ev.bekle = KEDI.bekle; }
    if (tur === 'yangin' && SEHIR_SAHNE.acik) ev.siddet = 1; // küçük alev, görüntü için
    if (tur === 'parkTemizlik' && this.w.yaprakBoyu(ev.key) >= MEVSIM_IZI.yaprakEsik) ev.yaprak = true;
    this.list.push(ev);
    this.sahneKur(ev);
    this.etkiYenile();
    this.version++;
    const sent = bekle ? false : this.send(ev);
    const secilebilir = bekle > 0 && !OLAYLAR[tur].komsu && !!this.station(ev);
    // Not 28: olay kendini anlatsın. Depremdeki kontroller ayrı haberle gelir.
    // Not 82: komşu olayları hep haber verir (çocuk yapabilsin diye), aralık sınırına takılmaz.
    if (tur !== 'hasar' && (OLAYLAR[tur].komsu || !this.haberTur.has(tur) || this.clock - this.haberSon >= OLAY.haberAra)) {
      const def = olayTanimi(ev);
      this.news.push({ text: `${def.basladi} ${sent ? def.yolda : secilebilir && !ev.iz ? EKIP_METIN.dokun : this.yardimYok(ev)}`, i: b.i, j: b.j });
      this.haberTur.add(tur);
      this.haberSon = this.clock;
    }
    return ev;
  }

  /** Ekip gelemeyince ne kurulacağı; ambulans için en küçük yeterli yapı, eski çağda dispanser. */
  private yardimYok(ev: Olay): string {
    const n = ev.iz ? null : this.gelemez(ev);
    if (n) return EKIP_METIN.gelemez[n];
    const m = olayTanimi(ev).yardimYok;
    return ev.tur !== 'hastalik' ? m : ekipCikar('saglikOcagi', 'hastane') ? cagaGore(m, this.w.cag) : EKIP_METIN.hastaneYok;
  }

  /** Olaya en yakın uygun istasyon (ambulans hastaneden ya da sağlık ocağından). */
  private station(ev: Olay): Building | null {
    const want = OLAYLAR[ev.tur].hizmet;
    const aday: { b: Building; d: number }[] = [];
    for (const b of this.w.buildings.values()) {
      if (!ekipCikar(b.service, want) || this.w.roadAccess(b) < 0) continue; // yola bağlı olmayan istasyondan araç çıkamaz
      aday.push({ b, d: Math.abs(b.i - ev.i) + Math.abs(b.j - ev.j) });
    }
    aday.sort((a, b) => a.d - b.d);
    return aday.find((a) => this.ulasir(a.b, ev))?.b ?? null; // en yakını gelemiyorsa sıradaki (SORULAR 296)
  }

  /** İstasyondan olay yerine yol var mı (yol değişince yeniden bakılır). */
  private ulasBellek = { iz: '', m: new Map<string, boolean>() };
  private ulasir(st: Building, ev: Olay): boolean {
    const v = this.w.version, iz = `${v.roads}|${v.paths}|${v.terrain}|${v.buildings}`, hedef = this.w.buildings.get(ev.key);
    if (iz !== this.ulasBellek.iz) this.ulasBellek = { iz, m: new Map() };
    const from = this.w.roadAccess(st), to = hedef ? this.w.roadAccess(hedef) : -1, ad = `${from}>${to}>${ev.boru ?? ''}`;
    let ok = this.ulasBellek.m.get(ad);
    if (ok === undefined) {
      const git = (k: number) => k >= 0 && (k === from || !!this.w.traffic.sirenRota(from, k));
      this.ulasBellek.m.set(ad, ok = to >= 0 && (git(to) || (ev.boru !== undefined && git(ev.boru))));
    }
    return ok;
  }

  /** Doğru ekibin binası var ama gelemiyor: nedeni. Bina hiç yoksa ya da ekip gelebiliyorsa null (SORULAR 296). */
  private gelemez(ev: Olay): keyof typeof EKIP_METIN.gelemez | null {
    const want = OLAYLAR[ev.tur].hizmet, var_ = [...this.w.buildings.values()].filter((b) => ekipCikar(b.service, want)), hedef = this.w.buildings.get(ev.key);
    if (OLAYLAR[ev.tur].komsu || !var_.length || !hedef || this.station(ev)) return null;
    return this.w.roadAccess(hedef) < 0 ? 'binaYolu' : var_.some((b) => this.w.roadAccess(b) >= 0) ? 'rota' : 'bagla';
  }

  /** Bekleyen olayın sahnesi: ekip hangi yönden gelecekse ona göre (gelince yer değiştirmesin). */
  private sahneKur(ev: Olay): void {
    if (OLAYLAR[ev.tur].komsu) return;
    const st = this.station(ev), b = this.w.buildings.get(ev.key), from = st ? this.w.roadAccess(st) : -1, to = ev.boru ?? (b ? this.w.roadAccess(b) : -1);
    this.sahne.kur(ev, from >= 0 && to >= 0 && from !== to ? this.w.traffic.sirenRota(from, to) : null, false);
  }

  /** Ekip gönder. Gönderildiyse true. */
  private send(ev: Olay): boolean {
    if (OLAYLAR[ev.tur].komsu) return false;
    const st = this.station(ev);
    const target = this.w.buildings.get(ev.key);
    if (!st || !target) return false;
    const from = this.w.roadAccess(st), to = this.w.roadAccess(target);
    if (from < 0 || to < 0) return false;
    // Tamir ekibi kaçağın olduğu kareye gider; oraya araç giremiyorsa eskisi gibi binaya
    let id = ev.boru !== undefined ? this.w.traffic.dispatch(from, ev.boru, OLAYLAR[ev.tur].arac, ev.id) : -1;
    if (id < 0) id = this.w.traffic.dispatch(from, to, OLAYLAR[ev.tur].arac, ev.id);
    if (id < 0) return false;
    ev.durum = 'yolda';
    ev.arac = id;
    ev.istasyon = this.w.idx(st.i, st.j);
    this.sahne.kur(ev, this.w.traffic.cars.find((c) => c.id === id)?.path ?? null, true);
    this.version++;
    return true;
  }

  private finish(ev: Olay): void {
    const def = olayTanimi(ev);
    if (ev.durum === 'mudahale') {
      this.cozulen++;
      if (ev.yaprak) this.w.yaprakTemiz.set(ev.key, this.w.day);
      if (ev.tur === 'yavru') this.w.hayvanDostu++; // Not 56 rozeti
      if (def.komsu) {
        if (def.gonullu) this.w.gonullu++; else this.w.iyiKomsu++;
        // Not 82: ödül. Mahalle bir gün daha mutlu; bütçeli modda bağış.
        const bagis = this.w.komsuSevinci(ev.i, ev.j);
        this.news.push({ text: `${def.cozuldu} ${bagis ? KOMSU_METIN.bagis : KOMSU_METIN.sevinc}`, i: ev.i, j: ev.j });
        this.gunluk.push([def.ikon, def.cozuldu]);
        this.remove(ev);
        return;
      }
      // Kediyi çocuk buldu: ödül para değil, mahallenin sevinci (SORULAR 208, karar D)
      if (ev.bulan) this.w.sevincEkle(ev.i, ev.j);
      this.news.push({ text: ev.bulan ? `${def.cozuldu} ${KOMSU_METIN.sevinc}` : def.cozuldu, i: ev.i, j: ev.j });
      this.gunluk.push([def.ikon, def.cozuldu]);
      // Ekip istasyona döner (görev yok, varınca kaybolur).
      const st = ev.istasyon !== undefined ? this.w.buildings.get(ev.istasyon) : undefined;
      const target = this.w.buildings.get(ev.key);
      const don = st && HIZMETLER[st.service!] ? this.w.roadAccess(st) : -1;
      if (this.sahne.bitti(ev, don)) { this.remove(ev); return; } // araç sahneden ayrılınca döner
      if (st && target && HIZMETLER[st.service!]) this.w.traffic.dispatch(ev.boru ?? this.w.roadAccess(target), this.w.roadAccess(st), def.arac);
    }
    else if (def.komsu) this.gunluk.push(['🏡', KOMSU_METIN.gecti]); // Not 82: ceza yok; haber değil, günlüğe (SORULAR 157)
    this.remove(ev);
  }

  private remove(ev: Olay): void {
    this.list.splice(this.list.indexOf(ev), 1);
    this.sahne.sil(ev.id, false);
    this.yenile();
  }

  yenile(): void {
    this.etkiYenile();
    this.version++;
  }

  /** Görev Merkezi: çağrının olayı. Ekibi çocuk seçer; kendiliğinden bitmez. */
  cagriOlayi(b: Building, tur: OlayTuru, siddet: 1 | 2 | 3): Olay {
    const ev: Olay = { id: this.nextId++, tur, key: this.w.idx(b.i, b.j), i: b.i, j: b.j, durum: 'bekliyor', kalan: Infinity, yardim: false, bekle: Infinity, siddet };
    this.list.push(ev);
    this.yenile();
    return ev;
  }
  /** Kendi şehrinde yönetilecek çağrının haberi: ekran açılmaz, çocuk isterse dokunur. */
  cagriHaber(ev: Olay, b: Building): void {
    this.news.push({ text: `${OLAYLAR[ev.tur].basladi} ${YONET_METIN.cagri}`, i: b.i, j: b.j });
    this.haberTur.add(ev.tur);
    this.haberSon = this.clock;
  }
  /** Çocuk ilgilenmedi: olağan olay olur, ekip bir sonraki adımda çıkar. */
  devral(ev: Olay): void {
    delete ev.yonet;
    ev.bekle = 0; ev.durum = 'bekliyor'; ev.kalan = OLAYLAR[ev.tur].kendiliginden;
    if (ev.tur === 'yangin') ev.siddet = 1; else delete ev.siddet;
    if (ev.tur === 'sizinti') this.boruYeri(ev);
    this.sahneKur(ev);
    this.yenile();
  }
  /** Çocuğun çağrısı bitti: olağan olay gibi sayılır. haber: kart kapalıysa haberi de verilir. */
  cozuldu(ev: Olay, haber: boolean): void {
    const def = olayTanimi(ev);
    this.cozulen++;
    if (ev.tur === 'yavru') this.w.hayvanDostu++;
    if (haber) this.news.push({ text: def.cozuldu, i: ev.i, j: ev.j });
    this.gunluk.push([def.ikon, def.cozuldu]);
  }
  cikar(ev: Olay): void { if (this.list.includes(ev)) this.remove(ev); }
}
