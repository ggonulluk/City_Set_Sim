import { Rng } from './rng';
import type { Building, World } from './world';
import { HIZMETLER } from '../data/hizmetler';
import { OLAY, OLAYLAR, OLAY_TURLERI, type OlayTuru } from '../data/olaylar';

export type OlayDurumu = 'bekliyor' | 'yolda' | 'mudahale';

export interface Olay {
  id: number;
  tur: OlayTuru;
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
}

/** Çocuğa gösterilecek kısa haber (ör. "İtfaiye yangını söndürdü"). */
export interface Haber { text: string; i: number; j: number }

/**
 * Olaylar: arka planda sayılarla. Kayda yazılmaz (yoldaki araçlar gibi); yüklenince yenileri çıkar.
 * Kendi RNG'si var: dünyanın tohumlu akışını bozmaz.
 */
export class Events {
  readonly list: Olay[] = [];
  readonly news: Haber[] = [];
  cozulen = 0;
  /** Görüntü katmanı için: olay listesi değişince artar. */
  version = 0;
  private nextId = 1;
  /** Şimdiye kadar başlayan olay sayısı + 1 (testler için). */
  get nextIdForTest(): number { return this.nextId; }
  private rng: Rng;
  private acc = 0;
  private match = false;

  constructor(private w: World, seed: number) {
    this.rng = new Rng(seed ^ 0x2545f491);
  }

  /** Dünyanın her tikinde (dt sn). */
  step(dt: number): void {
    const arrivals = this.w.traffic.taskArrivals.splice(0);
    for (const id of arrivals) {
      const ev = this.list.find((e) => e.id === id);
      if (ev && ev.durum === 'yolda') { ev.durum = 'mudahale'; ev.kalan = OLAYLAR[ev.tur].sure * (ev.yardim ? OLAY.yardimCarpani : 1); this.version++; }
    }

    const match = this.w.traffic.matchOn;
    if (match && !this.match) this.news.push({ text: 'Bu akşam maç var! Herkes stadyuma gidiyor ⚽', i: -1, j: -1 });
    this.match = match;

    // Bir saniyede bir: yeni olay, sevk, süreler.
    this.acc += dt;
    if (this.acc < 1) return;
    const sec = this.acc;
    this.acc = 0;

    for (const ev of [...this.list]) {
      if (!this.w.buildings.has(ev.key)) { this.remove(ev); continue; } // bina yıkıldı
      if (ev.durum === 'yolda') {
        // Araç yolda kayboldu (yol yıkıldı): yeniden gönder.
        if (!this.w.traffic.cars.some((c) => c.id === ev.arac)) { ev.durum = 'bekliyor'; ev.arac = undefined; }
        continue;
      }
      if (ev.durum === 'bekliyor' && this.send(ev)) continue;
      ev.kalan -= sec;
      if (ev.kalan <= 0) this.finish(ev);
    }
    this.spawn(sec);
  }

  /** Çocuk olaya dokundu: süreyi kısalt. Yardım yoksa ne yapacağını söyle. Gösterilecek metni döndürür. */
  help(i: number, j: number): string | null {
    const b = this.w.buildingAt(i, j);
    const ev = b ? this.list.find((e) => e.key === this.w.idx(b.i, b.j)) : undefined;
    if (!ev) return null;
    const def = OLAYLAR[ev.tur];
    if (ev.durum === 'bekliyor' && ev.istasyon === undefined && !this.station(ev)) return def.yardimYok;
    if (!ev.yardim) {
      ev.yardim = true;
      if (ev.durum !== 'yolda') ev.kalan *= OLAY.yardimCarpani;
    }
    return ev.durum === 'yolda' ? `${def.ad}: ekip yolda, acele ediyor!` : `${def.ad}: ek ekip geldi, iş hızlandı!`;
  }

  private spawn(sec: number): void {
    const n = this.w.buildings.size;
    const max = Math.min(OLAY.azamiTavan, OLAY.azamiTaban + Math.floor(n / OLAY.azamiBolen));
    if (this.list.length >= max || n === 0) return;
    if (this.rng.next() > n * OLAY.oran * sec) return;
    // Rastgele bir bina ve tür (bölgeye uygun olanlardan)
    const keys = [...this.w.buildings.keys()];
    const key = keys[Math.floor(this.rng.next() * keys.length)];
    const b = this.w.buildings.get(key)!;
    if (!b.zone || this.list.some((e) => e.key === key)) return;
    const kinds = OLAY_TURLERI.filter((t) => !OLAYLAR[t].bolgeler || OLAYLAR[t].bolgeler!.includes(b.zone as 1 | 2 | 3));
    let r = this.rng.next() * kinds.reduce((s, t) => s + OLAYLAR[t].agirlik, 0);
    const tur = kinds.find((t) => (r -= OLAYLAR[t].agirlik) <= 0) ?? kinds[0];
    // İyi kapsamlı mahallede olay seyrek: kapsamla orantılı olarak vazgeç.
    const cov = this.w.coverageAt(b.i, b.j, OLAYLAR[tur].kapsam);
    if (this.rng.next() < cov * (1 - OLAY.kapsamEtkisi)) return;
    this.start(b, tur);
  }

  /** Bir binada olay başlat (rastgele çıkışta, hazır şehirde ve testlerde). */
  start(b: Building, tur: OlayTuru): Olay {
    const ev: Olay = { id: this.nextId++, tur, key: this.w.idx(b.i, b.j), i: b.i, j: b.j, durum: 'bekliyor', kalan: OLAYLAR[tur].kendiliginden, yardim: false };
    this.list.push(ev);
    this.version++;
    this.send(ev);
    return ev;
  }

  /** Olaya en yakın uygun istasyon. */
  private station(ev: Olay): Building | null {
    const want = OLAYLAR[ev.tur].hizmet;
    let best: Building | null = null, bd = Infinity;
    for (const b of this.w.buildings.values()) {
      if (b.service !== want) continue;
      const d = Math.abs(b.i - ev.i) + Math.abs(b.j - ev.j);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  /** Ekip gönder. Gönderildiyse true. */
  private send(ev: Olay): boolean {
    const st = this.station(ev);
    const target = this.w.buildings.get(ev.key);
    if (!st || !target) return false;
    const from = this.w.roadAccess(st), to = this.w.roadAccess(target);
    if (from < 0 || to < 0) return false;
    const id = this.w.traffic.dispatch(from, to, OLAYLAR[ev.tur].arac, ev.id);
    if (id < 0) return false;
    ev.durum = 'yolda';
    ev.arac = id;
    ev.istasyon = this.w.idx(st.i, st.j);
    this.version++;
    return true;
  }

  private finish(ev: Olay): void {
    const def = OLAYLAR[ev.tur];
    if (ev.durum === 'mudahale') {
      this.cozulen++;
      this.news.push({ text: def.cozuldu, i: ev.i, j: ev.j });
      // Ekip istasyona döner (görev yok, varınca kaybolur).
      const st = ev.istasyon !== undefined ? this.w.buildings.get(ev.istasyon) : undefined;
      const target = this.w.buildings.get(ev.key);
      if (st && target && HIZMETLER[st.service!]) this.w.traffic.dispatch(this.w.roadAccess(target), this.w.roadAccess(st), def.arac);
    }
    this.remove(ev);
  }

  private remove(ev: Olay): void {
    this.list.splice(this.list.indexOf(ev), 1);
    this.version++;
  }
}
